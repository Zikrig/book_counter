import * as vscode from "vscode";
import { isTextFile } from "./textFiles";
import {
  getExcludeGlobs,
  getNameExcludePatterns,
  isExcludedByGlob,
  isExcludedByName,
} from "./excludes";

const STATE_ROOTS = "bookCounter.lockedRoots";
const STATE_UNLOCKED = "bookCounter.unlockedIds";
const STATE_LAST_TOTAL = "bookCounter.lastTotal";
const STATE_FILE_CACHE = "bookCounter.fileCache";

export const BULK_CHANGE_THRESHOLD = 20;

export interface FileEntry {
  chars: number;
  lines: number;
}

export interface PersistedCache {
  fingerprint: string;
  files: Record<string, FileEntry>;
  totalChars: number;
  lineCount: number;
  fileCount: number;
}

export interface ProjectTotals {
  totalChars: number;
  lineCount: number;
  fileCount: number;
}

export type FileChangeKind = "create" | "change" | "delete";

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

export function loadCache(
  ctx: vscode.ExtensionContext
): PersistedCache | undefined {
  return ctx.workspaceState.get<PersistedCache>(STATE_FILE_CACHE);
}

export async function saveCache(
  ctx: vscode.ExtensionContext,
  cache: PersistedCache
): Promise<void> {
  await ctx.workspaceState.update(STATE_FILE_CACHE, cache);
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

export function normalizePath(p: string): string {
  return p.replace(/\\/g, "/").toLowerCase();
}

/** True if uri is under one of the locked roots (not newly added folders). */
export function isUnderLockedRoot(
  uri: vscode.Uri,
  lockedRoots: string[]
): boolean {
  if (lockedRoots.length === 0) {
    return false;
  }
  const path = normalizePath(uri.fsPath);
  return lockedRoots.some((root) => {
    const r = normalizePath(root);
    return path === r || path.startsWith(r.endsWith("/") ? r : r + "/");
  });
}

export function computeFingerprint(lockedRoots: string[]): string {
  return JSON.stringify({
    roots: [...lockedRoots].sort(),
    globs: [...getExcludeGlobs()].sort(),
    names: getNameExcludePatterns(),
  });
}

export function isCacheValid(
  cache: PersistedCache | undefined,
  lockedRoots: string[]
): cache is PersistedCache {
  if (!cache) {
    return false;
  }
  return cache.fingerprint === computeFingerprint(lockedRoots);
}

export function restoreTotals(cache: PersistedCache): ProjectTotals {
  return {
    totalChars: cache.totalChars,
    lineCount: cache.lineCount,
    fileCount: cache.fileCount,
  };
}

export function shouldCount(filePath: string): boolean {
  if (!isTextFile(filePath)) {
    return false;
  }
  if (isExcludedByGlob(filePath, getExcludeGlobs())) {
    return false;
  }
  if (isExcludedByName(filePath, getNameExcludePatterns())) {
    return false;
  }
  return true;
}

function bodyFromBytes(data: Uint8Array): string {
  const text = Buffer.from(data).toString("utf8");
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

function entryFromBody(body: string): FileEntry {
  return {
    chars: body.length,
    lines: body.length > 0 ? body.split(/\r\n|\n|\r/).length : 0,
  };
}

export async function countSingleFile(
  uri: vscode.Uri
): Promise<FileEntry | null> {
  if (!shouldCount(uri.fsPath)) {
    return null;
  }
  try {
    const data = await vscode.workspace.fs.readFile(uri);
    return entryFromBody(bodyFromBytes(data));
  } catch {
    return null;
  }
}

function subtractEntry(cache: PersistedCache, key: string): void {
  const old = cache.files[key];
  if (!old) {
    return;
  }
  cache.totalChars -= old.chars;
  cache.lineCount -= old.lines;
  cache.fileCount -= 1;
  delete cache.files[key];
}

function addEntry(cache: PersistedCache, key: string, entry: FileEntry): void {
  cache.files[key] = entry;
  cache.totalChars += entry.chars;
  cache.lineCount += entry.lines;
  cache.fileCount += 1;
}

/** Apply a single file change (async read for create/change). */
export async function applyChangeAsync(
  cache: PersistedCache,
  uri: vscode.Uri,
  kind: FileChangeKind
): Promise<PersistedCache> {
  const key = normalizePath(uri.fsPath);

  if (kind === "delete") {
    subtractEntry(cache, key);
    return cache;
  }

  subtractEntry(cache, key);
  const entry = await countSingleFile(uri);
  if (entry) {
    addEntry(cache, key, entry);
  }
  return cache;
}

export async function buildFullCache(
  lockedRoots: string[]
): Promise<PersistedCache> {
  const cache: PersistedCache = {
    fingerprint: computeFingerprint(lockedRoots),
    files: {},
    totalChars: 0,
    lineCount: 0,
    fileCount: 0,
  };

  if (lockedRoots.length === 0) {
    return cache;
  }

  const excludes = getExcludeGlobs();
  const exclude =
    excludes.length > 0 ? `{${excludes.join(",")}}` : undefined;

  const folders = vscode.workspace.workspaceFolders ?? [];
  const lockedSet = new Set(lockedRoots.map(normalizePath));

  for (const folder of folders) {
    if (!lockedSet.has(normalizePath(folder.uri.fsPath))) {
      continue;
    }

    const files = await vscode.workspace.findFiles(
      new vscode.RelativePattern(folder, "**/*"),
      exclude,
      100_000
    );

    for (const uri of files) {
      const entry = await countSingleFile(uri);
      if (!entry) {
        continue;
      }
      const key = normalizePath(uri.fsPath);
      if (cache.files[key]) {
        subtractEntry(cache, key);
      }
      addEntry(cache, key, entry);
    }
  }

  return cache;
}

/** @deprecated Use buildFullCache — kept for callers expecting totals only. */
export async function countProjectChars(
  lockedRoots: string[]
): Promise<ProjectTotals> {
  const cache = await buildFullCache(lockedRoots);
  return restoreTotals(cache);
}
