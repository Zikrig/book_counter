import * as vscode from "vscode";
import {
  MILESTONES,
  Milestone,
  currentMilestone,
  formatChars,
  milestoneAuthor,
  milestoneJoke,
  milestoneObject,
  milestoneTitle,
  nextMilestone,
} from "./scale";
import { getLocale, t } from "./i18n";
import {
  ensureLockedRoots,
  countProjectChars,
  isUnderLockedRoot,
  loadState,
  resetAchievements,
  saveLastTotal,
  saveUnlocked,
} from "./counter";

export class BookCounter {
  private lockedRoots: string[] = [];
  private unlocked = new Set<string>();
  private totalChars = 0;
  private lineCount = 0;
  private fileCount = 0;
  private recountTimer: ReturnType<typeof setTimeout> | undefined;
  private statusBar: vscode.StatusBarItem | undefined;
  private scanning = false;

  constructor(private readonly ctx: vscode.ExtensionContext) {}

  async activate(): Promise<void> {
    this.lockedRoots = await ensureLockedRoots(this.ctx);
    const state = loadState(this.ctx);
    this.unlocked = new Set(state.unlockedIds);
    this.totalChars = state.lastTotal;

    const showBar = vscode.workspace
      .getConfiguration("bookCounter")
      .get<boolean>("showStatusBar", true);
    if (showBar) {
      this.statusBar = vscode.window.createStatusBarItem(
        vscode.StatusBarAlignment.Left,
        10
      );
      this.statusBar.command = "bookCounter.showProgress";
      this.statusBar.tooltip = t("statusTooltip");
      this.statusBar.show();
      this.ctx.subscriptions.push(this.statusBar);
    }

    this.ctx.subscriptions.push(
      vscode.commands.registerCommand("bookCounter.showProgress", () =>
        this.showProgress()
      ),
      vscode.commands.registerCommand("bookCounter.showAchievements", () =>
        this.showAchievements()
      ),
      vscode.commands.registerCommand("bookCounter.recount", () =>
        this.recount(true)
      ),
      vscode.commands.registerCommand("bookCounter.resetAchievements", () =>
        this.reset()
      ),
      vscode.workspace.onDidChangeConfiguration((e) => {
        if (e.affectsConfiguration("bookCounter.locale")) {
          if (this.statusBar) {
            this.statusBar.tooltip = t("statusTooltip");
          }
          this.updateStatusBar();
        }
      })
    );

    this.watch();
    await this.recount(false);
  }

  private watch(): void {
    const watcher = vscode.workspace.createFileSystemWatcher("**/*");
    const schedule = (uri: vscode.Uri) => {
      if (!isUnderLockedRoot(uri, this.lockedRoots)) {
        return;
      }
      this.scheduleRecount();
    };
    watcher.onDidCreate(schedule);
    watcher.onDidChange(schedule);
    watcher.onDidDelete(schedule);
    this.ctx.subscriptions.push(watcher);

    this.ctx.subscriptions.push(
      vscode.workspace.onDidSaveTextDocument((doc) => {
        if (isUnderLockedRoot(doc.uri, this.lockedRoots)) {
          this.scheduleRecount();
        }
      })
    );

    this.ctx.subscriptions.push(
      vscode.workspace.onDidChangeWorkspaceFolders(() => {
        this.scheduleRecount();
      })
    );
  }

  private scheduleRecount(): void {
    if (this.recountTimer) {
      clearTimeout(this.recountTimer);
    }
    this.recountTimer = setTimeout(() => {
      void this.recount(false);
    }, 1500);
  }

  async recount(manual: boolean): Promise<void> {
    if (this.scanning) {
      return;
    }
    this.scanning = true;
    try {
      if (this.lockedRoots.length === 0) {
        this.lockedRoots = await ensureLockedRoots(this.ctx);
      }
      if (this.lockedRoots.length === 0) {
        this.updateStatusBar();
        if (manual) {
          void vscode.window.showWarningMessage(t("openFolder"));
        }
        return;
      }

      const { totalChars, lineCount, fileCount } = await countProjectChars(
        this.lockedRoots
      );
      this.totalChars = totalChars;
      this.lineCount = lineCount;
      this.fileCount = fileCount;
      await saveLastTotal(this.ctx, totalChars);

      const newly = await this.unlockReached();
      this.updateStatusBar();

      if (manual && newly.length === 0) {
        const cur = currentMilestone(totalChars);
        const next = nextMilestone(totalChars);
        const localeTag = getLocale() === "ru" ? "ru-RU" : "en-US";
        const curLabel = cur
          ? `${milestoneTitle(cur)} (${formatChars(cur.chars)})`
          : t("nothingYet");
        const nextLabel = next
          ? t("nextLine", {
              title: milestoneTitle(next),
              at: formatChars(next.chars),
              left: formatChars(next.chars - totalChars),
            })
          : t("scaleComplete");
        void vscode.window.showInformationMessage(
          t("recountSummary", {
            chars: formatChars(totalChars),
            lines: lineCount.toLocaleString(localeTag),
            files: fileCount,
            level: curLabel,
            next: nextLabel,
          })
        );
      }
    } finally {
      this.scanning = false;
    }
  }

  private async unlockReached(): Promise<Milestone[]> {
    const newly: Milestone[] = [];
    for (const m of MILESTONES) {
      if (this.totalChars >= m.chars && !this.unlocked.has(m.id)) {
        this.unlocked.add(m.id);
        newly.push(m);
      }
    }
    if (newly.length > 0) {
      await saveUnlocked(this.ctx, [...this.unlocked]);
      const top = newly[newly.length - 1]!;
      this.announce(top, newly.length > 1 ? newly.length - 1 : 0);
    }
    return newly;
  }

  private announce(m: Milestone, extraCount = 0): void {
    let body = t("unlockNotify", {
      title: milestoneTitle(m),
      volume: formatChars(m.chars),
      caption: t("unlockCaption", {
        object: milestoneObject(m),
        joke: milestoneJoke(m),
      }),
    });
    if (extraCount > 0) {
      body += ` ${t("unlockExtra", { extra: extraCount })}`;
    }
    const showLabel = t("showAchievements");
    void vscode.window
      .showInformationMessage(body, showLabel)
      .then((choice) => {
        if (choice === showLabel) {
          void this.showAchievements();
        }
      });
  }

  private updateStatusBar(): void {
    if (!this.statusBar) {
      return;
    }
    const cur = currentMilestone(this.totalChars);
    if (!cur) {
      const first = MILESTONES[0]!;
      this.statusBar.text = `$(book) ${formatChars(this.totalChars)} · ${t("beforeFirst", { title: milestoneTitle(first) })}`;
    } else {
      this.statusBar.text = `$(book) ${formatChars(this.totalChars)} · ${milestoneTitle(cur)}`;
    }
  }

  private showProgress(): void {
    const cur = currentMilestone(this.totalChars);
    const next = nextMilestone(this.totalChars);
    const localeTag = getLocale() === "ru" ? "ru-RU" : "en-US";
    const parts = [
      t("progressVolume", {
        chars: this.totalChars.toLocaleString(localeTag),
        lines: this.lineCount.toLocaleString(localeTag),
        files: this.fileCount,
      }),
      t("progressRoots", {
        roots: this.lockedRoots.length
          ? this.lockedRoots.join("; ")
          : t("none"),
      }),
      cur
        ? t("progressCurrent", {
            title: milestoneTitle(cur),
            author: milestoneAuthor(cur),
          })
        : t("progressCurrentNone"),
      next
        ? t("progressNext", {
            title: milestoneTitle(next),
            at: formatChars(next.chars),
            left: formatChars(next.chars - this.totalChars),
          })
        : t("progressNextDone"),
      t("progressUnlocked", {
        have: this.unlocked.size,
        total: MILESTONES.length,
      }),
    ];
    void vscode.window.showInformationMessage(parts.join(" · "));
  }

  private async showAchievements(): Promise<void> {
    const items: vscode.QuickPickItem[] = MILESTONES.map((m) => {
      const got = this.unlocked.has(m.id);
      return {
        label: `${got ? "$(check)" : "$(circle-outline)"} ${milestoneTitle(m)}`,
        description: `${formatChars(m.chars)} · ${milestoneAuthor(m)}`,
        detail: got
          ? milestoneJoke(m)
          : t("reachChars", { chars: formatChars(m.chars) }),
      };
    });

    await vscode.window.showQuickPick(items, {
      title: t("achievementsTitle", {
        have: this.unlocked.size,
        total: MILESTONES.length,
        chars: formatChars(this.totalChars),
      }),
      matchOnDescription: true,
      matchOnDetail: true,
    });
  }

  private async reset(): Promise<void> {
    const resetLabel = t("resetButton");
    const confirm = await vscode.window.showWarningMessage(
      t("resetConfirm"),
      { modal: true },
      resetLabel
    );
    if (confirm !== resetLabel) {
      return;
    }
    this.unlocked.clear();
    await resetAchievements(this.ctx);
    const newly = await this.unlockReached();
    this.updateStatusBar();
    if (newly.length === 0) {
      void vscode.window.showInformationMessage(t("resetDone"));
    }
  }

  dispose(): void {
    if (this.recountTimer) {
      clearTimeout(this.recountTimer);
    }
  }
}
