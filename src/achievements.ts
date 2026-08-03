import * as vscode from "vscode";
import {
  Milestone,
  currentMilestone,
  formatChars,
  milestoneAuthor,
  milestoneJoke,
  milestoneObject,
  milestoneTitle,
  nextMilestone,
} from "./scale";
import { loadMilestones } from "./customScale";
import { countGitCommits } from "./gitStats";
import { getLocale, t } from "./i18n";
import {
  BULK_CHANGE_THRESHOLD,
  FileChangeKind,
  PersistedCache,
  applyChangeAsync,
  buildFullCache,
  ensureLockedRoots,
  isCacheValid,
  isUnderLockedRoot,
  loadCache,
  loadState,
  normalizePath,
  resetAchievements,
  restoreTotals,
  saveCache,
  saveLastTotal,
  saveUnlocked,
} from "./counter";

interface PendingChange {
  uri: vscode.Uri;
  kind: FileChangeKind;
}

export class BookCounter {
  private lockedRoots: string[] = [];
  private unlocked = new Set<string>();
  private totalChars = 0;
  private lineCount = 0;
  private fileCount = 0;
  private gitCommits: number | undefined;
  private milestones: readonly Milestone[] = [];
  private fileCache: PersistedCache | undefined;
  private pending = new Map<string, PendingChange>();
  private flushTimer: ReturnType<typeof setTimeout> | undefined;
  private reconcileTimer: ReturnType<typeof setInterval> | undefined;
  private statusBar: vscode.StatusBarItem | undefined;
  private opQueue: Promise<void> = Promise.resolve();

  constructor(private readonly ctx: vscode.ExtensionContext) {}

  async activate(): Promise<void> {
    this.lockedRoots = await ensureLockedRoots(this.ctx);
    const state = loadState(this.ctx);
    this.unlocked = new Set(state.unlockedIds);
    this.milestones = await loadMilestones();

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
        void this.showProgress()
      ),
      vscode.commands.registerCommand("bookCounter.showAchievements", () =>
        this.showAchievements()
      ),
      vscode.commands.registerCommand("bookCounter.recount", () =>
        void this.fullRecount(true)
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
        if (
          e.affectsConfiguration("bookCounter.scaleMode") ||
          e.affectsConfiguration("bookCounter.customScale") ||
          e.affectsConfiguration("bookCounter.customScaleFile")
        ) {
          void this.onScaleSettingsChanged();
        }
        if (
          e.affectsConfiguration("bookCounter.excludeGlobs") ||
          e.affectsConfiguration("bookCounter.excludeNamePatterns")
        ) {
          void this.onExcludeSettingsChanged();
        }
        if (e.affectsConfiguration("bookCounter.reconcileIntervalMinutes")) {
          this.resetReconcileTimer();
        }
      })
    );

    this.watch();
    this.startReconcileTimer();

    const cached = loadCache(this.ctx);
    if (isCacheValid(cached, this.lockedRoots)) {
      this.fileCache = cached;
      const totals = restoreTotals(cached);
      this.totalChars = totals.totalChars;
      this.lineCount = totals.lineCount;
      this.fileCount = totals.fileCount;
      this.updateStatusBar();
      await this.refreshGitStats();
    } else {
      this.totalChars = state.lastTotal;
      await this.fullRecount(false);
    }
  }

  private async onScaleSettingsChanged(): Promise<void> {
    this.milestones = await loadMilestones();
    this.updateStatusBar();
  }

  private async onExcludeSettingsChanged(): Promise<void> {
    await this.fullRecount(false);
  }

  private watch(): void {
    const watcher = vscode.workspace.createFileSystemWatcher("**/*");
    const schedule = (uri: vscode.Uri, kind: FileChangeKind) => {
      if (!isUnderLockedRoot(uri, this.lockedRoots)) {
        return;
      }
      this.scheduleChange(uri, kind);
    };
    watcher.onDidCreate((uri) => schedule(uri, "create"));
    watcher.onDidChange((uri) => schedule(uri, "change"));
    watcher.onDidDelete((uri) => schedule(uri, "delete"));
    this.ctx.subscriptions.push(watcher);

    this.ctx.subscriptions.push(
      vscode.workspace.onDidSaveTextDocument((doc) => {
        if (isUnderLockedRoot(doc.uri, this.lockedRoots)) {
          this.scheduleChange(doc.uri, "change");
        }
      })
    );
  }

  private scheduleChange(uri: vscode.Uri, kind: FileChangeKind): void {
    const key = normalizePath(uri.fsPath);
    const existing = this.pending.get(key);
    if (kind === "delete") {
      this.pending.set(key, { uri, kind: "delete" });
    } else if (!existing || existing.kind !== "delete") {
      this.pending.set(key, { uri, kind });
    }
    if (this.flushTimer) {
      clearTimeout(this.flushTimer);
    }
    this.flushTimer = setTimeout(() => {
      void this.flushPending();
    }, 1500);
  }

  private enqueue(op: () => Promise<void>): Promise<void> {
    this.opQueue = this.opQueue.then(op, op);
    return this.opQueue;
  }

  private async flushPending(): Promise<void> {
    if (this.pending.size === 0) {
      return;
    }
    const batch = new Map(this.pending);
    this.pending.clear();

    if (batch.size > BULK_CHANGE_THRESHOLD) {
      await this.fullRecount(false);
      return;
    }

    await this.enqueue(async () => {
      await this.applyIncremental(batch);
    });
  }

  private async applyIncremental(batch: Map<string, PendingChange>): Promise<void> {
    if (this.lockedRoots.length === 0) {
      return;
    }

    if (!this.fileCache) {
      await this.fullRecount(false);
      return;
    }

    let cache = this.fileCache;
    for (const { uri, kind } of batch.values()) {
      cache = await applyChangeAsync(cache, uri, kind);
    }

    try {
      await saveCache(this.ctx, cache);
    } catch {
      await this.fullRecount(false);
      return;
    }

    this.fileCache = cache;
    const totals = restoreTotals(cache);
    this.totalChars = totals.totalChars;
    this.lineCount = totals.lineCount;
    this.fileCount = totals.fileCount;
    await saveLastTotal(this.ctx, totals.totalChars);
    await this.unlockReached();
    this.updateStatusBar();
  }

  async fullRecount(manual: boolean): Promise<void> {
    await this.enqueue(async () => {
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

      const [cache, gitCommits] = await Promise.all([
        buildFullCache(this.lockedRoots),
        countGitCommits(this.lockedRoots),
      ]);

      this.fileCache = cache;
      const totals = restoreTotals(cache);
      this.totalChars = totals.totalChars;
      this.lineCount = totals.lineCount;
      this.fileCount = totals.fileCount;
      this.gitCommits = gitCommits;

      try {
        await saveCache(this.ctx, cache);
      } catch {
        // Cache too large — keep in-memory totals for this session.
      }
      await saveLastTotal(this.ctx, totals.totalChars);

      const newly = await this.unlockReached();
      this.updateStatusBar();

      if (manual && newly.length === 0) {
        const cur = currentMilestone(totals.totalChars, this.milestones);
        const next = nextMilestone(totals.totalChars, this.milestones);
        const localeTag = getLocale() === "ru" ? "ru-RU" : "en-US";
        const curLabel = cur
          ? `${milestoneTitle(cur)} (${formatChars(cur.chars)})`
          : t("nothingYet");
        const nextLabel = next
          ? t("nextLine", {
              title: milestoneTitle(next),
              at: formatChars(next.chars),
              left: formatChars(next.chars - totals.totalChars),
            })
          : t("scaleComplete");
        void vscode.window.showInformationMessage(
          t("recountSummary", {
            chars: formatChars(totals.totalChars),
            lines: totals.lineCount.toLocaleString(localeTag),
            files: totals.fileCount,
            gitSuffix: this.gitSuffix(localeTag),
            level: curLabel,
            next: nextLabel,
          })
        );
      }
    });
  }

  private async refreshGitStats(): Promise<void> {
    if (this.lockedRoots.length === 0) {
      return;
    }
    this.gitCommits = await countGitCommits(this.lockedRoots);
  }

  private getReconcileIntervalMs(): number {
    const minutes = vscode.workspace
      .getConfiguration("bookCounter")
      .get<number>("reconcileIntervalMinutes", 30);
    if (minutes <= 0) {
      return 0;
    }
    return minutes * 60 * 1000;
  }

  private startReconcileTimer(): void {
    this.resetReconcileTimer();
  }

  private resetReconcileTimer(): void {
    if (this.reconcileTimer) {
      clearInterval(this.reconcileTimer);
      this.reconcileTimer = undefined;
    }
    const ms = this.getReconcileIntervalMs();
    if (ms <= 0) {
      return;
    }
    this.reconcileTimer = setInterval(() => {
      void this.fullRecount(false);
    }, ms);
  }

  private gitSuffix(localeTag: string): string {
    if (this.gitCommits === undefined) {
      return "";
    }
    return t("gitCommits", {
      count: this.gitCommits.toLocaleString(localeTag),
    });
  }

  private async unlockReached(): Promise<Milestone[]> {
    const newly: Milestone[] = [];
    for (const m of this.milestones) {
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
    const localeTag = getLocale() === "ru" ? "ru-RU" : "en-US";
    const gitPart = this.gitSuffix(localeTag);
    if (gitPart) {
      body += gitPart;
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
    const cur = currentMilestone(this.totalChars, this.milestones);
    if (!cur) {
      const first = this.milestones[0];
      const before = first
        ? t("beforeFirst", { title: milestoneTitle(first) })
        : t("nothingYet");
      this.statusBar.text = `$(book) ${formatChars(this.totalChars)} · ${before}`;
    } else {
      this.statusBar.text = `$(book) ${formatChars(this.totalChars)} · ${milestoneTitle(cur)}`;
    }
  }

  private async showProgress(): Promise<void> {
    await this.refreshGitStats();
    const cur = currentMilestone(this.totalChars, this.milestones);
    const next = nextMilestone(this.totalChars, this.milestones);
    const localeTag = getLocale() === "ru" ? "ru-RU" : "en-US";
    const parts = [
      t("progressVolume", {
        chars: this.totalChars.toLocaleString(localeTag),
        lines: this.lineCount.toLocaleString(localeTag),
        files: this.fileCount,
      }),
      ...(this.gitCommits !== undefined
        ? [
            t("gitCommitsLine", {
              count: this.gitCommits.toLocaleString(localeTag),
            }),
          ]
        : []),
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
        total: this.milestones.length,
      }),
    ];
    void vscode.window.showInformationMessage(parts.join(" · "));
  }

  private async showAchievements(): Promise<void> {
    const items: vscode.QuickPickItem[] = this.milestones.map((m) => {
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
        total: this.milestones.length,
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
    if (this.flushTimer) {
      clearTimeout(this.flushTimer);
    }
    if (this.reconcileTimer) {
      clearInterval(this.reconcileTimer);
    }
  }
}
