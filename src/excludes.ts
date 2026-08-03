import * as vscode from "vscode";

export interface NameExcludePattern {
  /** Substring or regex source. */
  pattern: string;
  /** `substring` (default) or `regex`. */
  kind?: "substring" | "regex";
  /** What to match: full path, file name, or any folder/file segment. */
  target?: "path" | "name" | "segment";
}

export function getNameExcludePatterns(): NameExcludePattern[] {
  return vscode.workspace
    .getConfiguration("bookCounter")
    .get<NameExcludePattern[]>("excludeNamePatterns", []);
}

export function getExcludeGlobs(): string[] {
  return vscode.workspace
    .getConfiguration("bookCounter")
    .get<string[]>("excludeGlobs", []);
}

export function isExcludedByName(
  filePath: string,
  patterns: NameExcludePattern[]
): boolean {
  if (patterns.length === 0) {
    return false;
  }

  const normalized = filePath.replace(/\\/g, "/");
  const base = normalized.split("/").pop() ?? normalized;
  const segments = normalized.split("/");

  for (const rule of patterns) {
    const kind = rule.kind ?? "substring";
    const target = rule.target ?? "path";

    try {
      if (kind === "regex") {
        const re = new RegExp(rule.pattern, "i");
        if (target === "name" && re.test(base)) {
          return true;
        }
        if (target === "path" && re.test(normalized)) {
          return true;
        }
        if (target === "segment" && segments.some((s) => re.test(s))) {
          return true;
        }
      } else {
        const needle = rule.pattern.toLowerCase();
        if (target === "name" && base.toLowerCase().includes(needle)) {
          return true;
        }
        if (target === "path" && normalized.toLowerCase().includes(needle)) {
          return true;
        }
        if (
          target === "segment" &&
          segments.some((s) => s.toLowerCase().includes(needle))
        ) {
          return true;
        }
      }
    } catch {
      // Invalid regex — skip rule.
    }
  }

  return false;
}

function escapeRegex(ch: string): string {
  return ch.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");
}

/** Convert a VS Code-style glob to a RegExp (case-insensitive). */
function globToRegExp(glob: string): RegExp {
  let regex = "";
  let i = 0;
  while (i < glob.length) {
    const ch = glob[i]!;
    if (ch === "*") {
      if (glob[i + 1] === "*") {
        if (glob[i + 2] === "/") {
          regex += "(?:.*/)?";
          i += 3;
        } else if (i + 2 < glob.length && glob[i + 2] === "*") {
          regex += ".*";
          i += 3;
        } else {
          regex += ".*";
          i += 2;
        }
      } else {
        regex += "[^/]*";
        i += 1;
      }
    } else if (ch === "?") {
      regex += "[^/]";
      i += 1;
    } else if (ch === "/") {
      regex += "/";
      i += 1;
    } else if (ch === "{") {
      const end = glob.indexOf("}", i);
      if (end > i) {
        const alts = glob.slice(i + 1, end).split(",");
        regex += `(?:${alts.map((a) => escapeRegex(a)).join("|")})`;
        i = end + 1;
      } else {
        regex += escapeRegex(ch);
        i += 1;
      }
    } else {
      regex += escapeRegex(ch);
      i += 1;
    }
  }
  return new RegExp(`^${regex}$`, "i");
}

/**
 * Relative path from a workspace folder root, or null if not under any folder.
 */
export function relativePathFromWorkspace(
  filePath: string
): string | null {
  const normalized = filePath.replace(/\\/g, "/");
  const folders = vscode.workspace.workspaceFolders ?? [];
  for (const folder of folders) {
    const root = folder.uri.fsPath.replace(/\\/g, "/");
    const prefix = root.endsWith("/") ? root : root + "/";
    if (normalized === root || normalized.toLowerCase() === root.toLowerCase()) {
      return "";
    }
    if (
      normalized.startsWith(prefix) ||
      normalized.toLowerCase().startsWith(prefix.toLowerCase())
    ) {
      return normalized.slice(prefix.length);
    }
  }
  return null;
}

/** True if relativePath matches any exclude glob. */
export function isExcludedByGlob(
  filePath: string,
  globs: string[]
): boolean {
  if (globs.length === 0) {
    return false;
  }
  const relative = relativePathFromWorkspace(filePath);
  if (relative === null) {
    return false;
  }
  const normalized = relative.replace(/\\/g, "/");
  for (const glob of globs) {
    try {
      if (globToRegExp(glob).test(normalized)) {
        return true;
      }
    } catch {
      // Invalid glob — skip.
    }
  }
  return false;
}
