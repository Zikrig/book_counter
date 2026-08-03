import { execFile } from "child_process";
import { existsSync } from "fs";
import { promisify } from "util";
import * as vscode from "vscode";

const execFileAsync = promisify(execFile);

/**
 * Count git commits under locked roots.
 * Separate repos are summed; nested repos inside a parent repo are skipped.
 */
export async function countGitCommits(
  lockedRoots: string[]
): Promise<number | undefined> {
  if (lockedRoots.length === 0) {
    return undefined;
  }

  const git = resolveGitExecutable();
  if (!git) {
    return undefined;
  }

  const normalizedRoots = lockedRoots
    .map((r) => r.replace(/\\/g, "/").toLowerCase())
    .sort((a, b) => a.length - b.length);

  let total = 0;
  let found = false;

  for (const root of lockedRoots) {
    const norm = root.replace(/\\/g, "/").toLowerCase();
    const nested = normalizedRoots.some(
      (other) =>
        other !== norm &&
        norm.startsWith(other.endsWith("/") ? other : `${other}/`)
    );
    if (nested) {
      continue;
    }

    const count = await countCommitsInRoot(root, git);
    if (count !== undefined) {
      total += count;
      found = true;
    }
  }

  return found ? total : undefined;
}

function resolveGitExecutable(): string | undefined {
  const configured = vscode.workspace
    .getConfiguration("bookCounter")
    .get<string>("gitPath", "")
    .trim();
  if (configured) {
    return configured;
  }

  const envGit = process.env.GIT_EXEC_PATH?.trim();
  if (envGit && existsSync(envGit)) {
    return envGit;
  }

  if (process.platform === "win32") {
    const candidates = [
      "C:\\Program Files\\Git\\cmd\\git.exe",
      "C:\\Program Files (x86)\\Git\\cmd\\git.exe",
      process.env.LOCALAPPDATA
        ? `${process.env.LOCALAPPDATA}\\Programs\\Git\\cmd\\git.exe`
        : undefined,
    ];
    for (const path of candidates) {
      if (path && existsSync(path)) {
        return path;
      }
    }
  }

  return "git";
}

async function runGit(
  git: string,
  root: string,
  args: string[]
): Promise<string | undefined> {
  try {
    const { stdout } = await execFileAsync(git, ["-C", root, ...args], {
      timeout: 15_000,
      windowsHide: true,
    });
    return stdout.trim();
  } catch {
    return undefined;
  }
}

async function countCommitsInRoot(
  root: string,
  git: string
): Promise<number | undefined> {
  const inside = await runGit(git, root, [
    "rev-parse",
    "--is-inside-work-tree",
  ]);
  if (inside !== "true") {
    return undefined;
  }

  const headCount = await runGit(git, root, ["rev-list", "--count", "HEAD"]);
  if (headCount !== undefined) {
    const n = parseInt(headCount, 10);
    if (Number.isFinite(n)) {
      return n;
    }
  }

  // Empty repo or detached state — still a git repo with zero commits.
  const hasHead = await runGit(git, root, ["rev-parse", "--verify", "HEAD"]);
  if (hasHead === undefined) {
    return 0;
  }

  return undefined;
}
