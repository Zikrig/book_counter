import * as vscode from "vscode";

export type LocaleCode = "en" | "ru";

export type LString = Record<LocaleCode, string>;

const UI = {
  statusTooltip: {
    en: "Book Counter — click for progress",
    ru: "Book Counter — нажмите, чтобы увидеть прогресс",
  },
  openFolder: {
    en: "Book Counter: open a folder to start counting.",
    ru: "Book Counter: откройте папку, чтобы начать подсчёт.",
  },
  nothingYet: {
    en: "nothing yet — keep typing",
    ru: "пока ничего — продолжайте писать",
  },
  scaleComplete: {
    en: "You've topped the scale.",
    ru: "Вы прошли всю шкалу.",
  },
  recountSummary: {
    en: "Book Counter: {chars} chars ({lines} lines in {files} text files){gitSuffix}. Level: {level}. {next}",
    ru: "Book Counter: {chars} знаков ({lines} строк в {files} текстовых файлах){gitSuffix}. Уровень: {level}. {next}",
  },
  gitCommits: {
    en: " · Git commits: {count}",
    ru: " · Коммитов в git: {count}",
  },
  gitCommitsLine: {
    en: "Git commits: {count}",
    ru: "Коммитов в git: {count}",
  },
  nextLine: {
    en: "Next: {title} at {at} ({left} to go)",
    ru: "Дальше: {title} при {at} (осталось {left})",
  },
  bulkUnlock: {
    en: "Congratulations! Your project's volume has surpassed {object} — and {extra} more milestones along the way. {joke}",
    ru: "Поздравляем! Объём проекта превысил {object} — и ещё {extra} ступеней по пути. {joke}",
  },
  showAll: {
    en: "Show all",
    ru: "Показать все",
  },
  unlockOne: {
    en: "Congratulations! Your project's volume has surpassed {object}. {joke}",
    ru: "Поздравляем! Объём проекта превысил {object}. {joke}",
  },
  unlockCongrats: {
    en: "Congratulations!",
    ru: "Поздравляем!",
  },
  unlockCaption: {
    en: "Your project's volume has surpassed {object}. {joke}",
    ru: "Объём проекта превысил {object}. {joke}",
  },
  unlockExtra: {
    en: "+ {extra} more milestones unlocked along the way.",
    ru: "+ ещё {extra} ступеней открыто по пути.",
  },
  unlockNotify: {
    en: "📖 {title} · {volume} — {caption}",
    ru: "📖 {title} · {volume} — {caption}",
  },
  showAchievements: {
    en: "Show achievements",
    ru: "Показать ачивки",
  },
  beforeFirst: {
    en: "before {title}",
    ru: "до «{title}»",
  },
  progressVolume: {
    en: "Text volume: {chars} characters ({lines} lines in {files} files)",
    ru: "Объём текста: {chars} знаков ({lines} строк в {files} файлах)",
  },
  progressRoots: {
    en: "Locked roots: {roots}",
    ru: "Зафиксированные корни: {roots}",
  },
  none: {
    en: "(none)",
    ru: "(нет)",
  },
  progressCurrent: {
    en: "Current: {title} — {author}",
    ru: "Сейчас: {title} — {author}",
  },
  progressCurrentNone: {
    en: "Current: (below first threshold)",
    ru: "Сейчас: (ниже первого порога)",
  },
  progressNext: {
    en: "Next: {title} at {at} — {left} remaining",
    ru: "Дальше: {title} при {at} — осталось {left}",
  },
  progressNextDone: {
    en: "Next: scale complete",
    ru: "Дальше: шкала пройдена",
  },
  progressUnlocked: {
    en: "Unlocked: {have} / {total}",
    ru: "Открыто: {have} / {total}",
  },
  reachChars: {
    en: "Reach {chars} characters",
    ru: "Наберите {chars} знаков",
  },
  achievementsTitle: {
    en: "Book Counter — {have}/{total} unlocked · {chars} chars",
    ru: "Book Counter — {have}/{total} открыто · {chars} знаков",
  },
  resetConfirm: {
    en: "Reset all Book Counter achievements for this project? Character count is kept; milestones can unlock again.",
    ru: "Сбросить все ачивки Book Counter для этого проекта? Объём сохранится; ступени можно открыть снова.",
  },
  resetButton: {
    en: "Reset",
    ru: "Сбросить",
  },
  resetDone: {
    en: "Book Counter: achievements reset.",
    ru: "Book Counter: ачивки сброшены.",
  },
} as const satisfies Record<string, LString>;

export type UiKey = keyof typeof UI;

function configuredLocale(): LocaleCode | "auto" {
  const v = vscode.workspace
    .getConfiguration("bookCounter")
    .get<string>("locale", "auto");
  if (v === "en" || v === "ru") {
    return v;
  }
  return "auto";
}

/** Active UI locale: setting override, else VS Code/Cursor language. */
export function getLocale(): LocaleCode {
  const cfg = configuredLocale();
  if (cfg !== "auto") {
    return cfg;
  }
  const lang = (vscode.env.language || "en").toLowerCase();
  return lang === "ru" || lang.startsWith("ru-") ? "ru" : "en";
}

export function L(s: LString): string {
  return s[getLocale()] ?? s.en;
}

export function t(
  key: UiKey,
  vars?: Record<string, string | number>
): string {
  let out: string = UI[key][getLocale()] ?? UI[key].en;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      out = out.split(`{${k}}`).join(String(v));
    }
  }
  return out;
}
