import * as vscode from "vscode";
import { isTextFile } from "./textFiles";

const STATE_ROOTS = "bookCounter.lockedRoots";
const STATE_UNLOCKED = "bookCounter.unlockedIds";
const STATE_LAST_TOTAL = "bookCounter.lastTotal";

export interface ProjectState {
  /** Absolute fs paths locked at first activation — scope never grows. */
  lockedRoots: string[];
  unlockedIds: string[];
  lastTotal: number;
}

export function loadState(ctx: vscode.ExtensionContext): ProjectState {
  return {
    lockedRoots: ctx.workspaceState.get<string[]>(STATE_ROOTS, []),
    unlockedIds: ctx.workspaceState.get<string[]>(STATE_UNLOCKED, []),
    lastTotal: ctx.workspaceState.get<number>(STATE_LAST_TOTAL, 0),
  };
}

export async function saveUnlocked(
  ctx: vscode.ExtensionContext,
  unlockedIds: string[]
): Promise<void> {
  await ctx.workspaceState.update(STATE_UNLOCKED, unlockedIds);
}

export async function saveLastTotal(
  ctx: vscode.ExtensionContext,
  total: number
): Promise<void> {
  await ctx.workspaceState.update(STATE_LAST_TOTAL, total);
}

export async function resetAchievements(
  ctx: vscode.ExtensionContext
): Promise<void> {
  await ctx.workspaceState.update(STATE_UNLOCKED, []);
}

/**
 * Lock workspace folders present at first run.
 * Later "Add Folder to Workspace" / visibility expansion does not add roots.
 */
export async function ensureLockedRoots(
  ctx: vscode.ExtensionContext
): Promise<string[]> {
  const existing = ctx.workspaceState.get<string[]>(STATE_ROOTS, []);
  if (existing.length > 0) {
    return existing;
  }

  const folders = vscode.workspace.workspaceFolders ?? [];
  const roots = folders.map((f) => f.uri.fsPath);
  await ctx.workspaceState.update(STATE_ROOTS, roots);
  return roots;
}

function normalize(p: string): string {
  return p.replace(/\\/g, "/").toLowerCase();
}

/** True if uri is under one of the locked roots (not newly added folders). */
export function isUnderLockedRoot(uri: vscode.Uri, lockedRoots: string[]): boolean {
  if (lockedRoots.length === 0) {
    return false;
  }
  const path = normalize(uri.fsPath);
  return lockedRoots.some((root) => {
    const r = normalize(root);
    return path === r || path.startsWith(r.endsWith("/") ? r : r + "/");
  });
}

export function getExcludeGlobs(): string[] {
  const cfg = vscode.workspace.getConfiguration("bookCounter");
  return cfg.get<string[]>("excludeGlobs", []);
}

/**
 * Count characters in text files under locked roots only.
 */
export async function countProjectChars(lockedRoots: string[]): Promise<{
  totalChars: number;
  fileCount: number;
}> {
  if (lockedRoots.length === 0) {
    return { totalChars: 0, fileCount: 0 };
  }

  const excludes = getExcludeGlobs();
  // VS Code findFiles exclude is a single glob; combine with braces
  const exclude =
    excludes.length > 0 ? `{${excludes.join(",")}}` : undefined;

  let totalChars = 0;
  let fileCount = 0;

  const folders = vscode.workspace.workspaceFolders ?? [];
  const lockedSet = new Set(lockedRoots.map(normalize));

  for (const folder of folders) {
    if (!lockedSet.has(normalize(folder.uri.fsPath))) {
      // Folder added after lock — ignore entirely
      continue;
    }

    const files = await vscode.workspace.findFiles(
      new vscode.RelativePattern(folder, "**/*"),
      exclude,
      100_000
    );

    for (const uri of files) {
      if (!isTextFile(uri.fsPath)) {
        continue;
      }
      try {
        const data = await vscode.workspace.fs.readFile(uri);
        // UTF-8 byte length ≈ character count for ASCII-heavy code;
        // decode for proper Unicode character count
        const text = Buffer.from(data).toString("utf8");
        // Strip BOM if present; length ≈ characters for source code
        const body = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
        totalChars += body.length;
        fileCount += 1;
      } catch {
        // unreadable / deleted mid-scan
      }
    }
  }

  return { totalChars, fileCount };
}
