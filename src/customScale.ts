import * as vscode from "vscode";
import * as path from "path";
import { LString } from "./i18n";
import { MILESTONES, Milestone } from "./scale";

type RawLString = string | LString;

interface RawMilestone {
  id: string;
  chars: number;
  title: RawLString;
  author: RawLString;
  object: RawLString;
  joke: RawLString;
}

function toLString(value: RawLString, field: string, index: number): LString {
  if (typeof value === "string") {
    return { en: value, ru: value };
  }
  if (
    value &&
    typeof value === "object" &&
    typeof value.en === "string" &&
    typeof value.ru === "string"
  ) {
    return value;
  }
  throw new Error(
    `Milestone #${index}: "${field}" must be a string or { en, ru } object.`
  );
}

function parseMilestone(raw: unknown, index: number): Milestone {
  if (!raw || typeof raw !== "object") {
    throw new Error(`Milestone #${index}: expected an object.`);
  }
  const m = raw as Partial<RawMilestone>;
  if (!m.id || typeof m.id !== "string") {
    throw new Error(`Milestone #${index}: missing string "id".`);
  }
  if (typeof m.chars !== "number" || m.chars < 0) {
    throw new Error(`Milestone #${index}: "chars" must be a non-negative number.`);
  }
  if (!m.title || !m.author || !m.object || !m.joke) {
    throw new Error(
      `Milestone #${index}: "title", "author", "object", and "joke" are required.`
    );
  }

  return {
    id: m.id,
    chars: m.chars,
    title: toLString(m.title, "title", index),
    author: toLString(m.author, "author", index),
    object: toLString(m.object, "object", index),
    joke: toLString(m.joke, "joke", index),
  };
}

function sortMilestones(items: Milestone[]): readonly Milestone[] {
  return [...items].sort((a, b) => a.chars - b.chars);
}

function parseMilestones(raw: unknown[]): readonly Milestone[] {
  const parsed = raw.map((item, index) => parseMilestone(item, index));
  const ids = new Set<string>();
  for (const m of parsed) {
    if (ids.has(m.id)) {
      throw new Error(`Duplicate milestone id: "${m.id}".`);
    }
    ids.add(m.id);
  }
  return sortMilestones(parsed);
}

function expandPath(value: string, folder?: vscode.WorkspaceFolder): string {
  const home =
    process.env.USERPROFILE?.trim() || process.env.HOME?.trim() || "";
  let expanded = value;

  if (home) {
    expanded = expanded.replaceAll("${userHome}", home);
  }
  if (folder) {
    expanded = expanded.replaceAll("${workspaceFolder}", folder.uri.fsPath);
  }

  return expanded;
}

async function loadScaleFile(configuredPath: string): Promise<readonly Milestone[]> {
  const folders = vscode.workspace.workspaceFolders;
  if (!folders?.length && !path.isAbsolute(expandPath(configuredPath))) {
    throw new Error(
      "Open a workspace folder or use an absolute custom scale file path."
    );
  }

  let lastError: unknown;
  const candidates = folders?.length
    ? folders.map((folder) => {
        const expanded = expandPath(configuredPath, folder);
        return path.isAbsolute(expanded)
          ? vscode.Uri.file(expanded)
          : vscode.Uri.joinPath(folder.uri, expanded);
      })
    : [vscode.Uri.file(expandPath(configuredPath))];

  for (const uri of candidates) {
    try {
      const data = await vscode.workspace.fs.readFile(uri);
      const json = JSON.parse(Buffer.from(data).toString("utf8"));
      if (!Array.isArray(json)) {
        throw new Error("Custom scale file must contain a JSON array.");
      }
      return parseMilestones(json);
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error(`Could not read custom scale file: ${configuredPath}`);
}

/** Built-in scale or user-defined milestones from settings / JSON file. */
export async function loadMilestones(): Promise<readonly Milestone[]> {
  const cfg = vscode.workspace.getConfiguration("bookCounter");
  const mode = cfg.get<string>("scaleMode", "default");
  if (mode !== "custom") {
    return MILESTONES;
  }

  const file = cfg.get<string>("customScaleFile", "").trim();
  if (file) {
    try {
      return await loadScaleFile(file);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      void vscode.window.showWarningMessage(`Book Counter: ${msg}`);
    }
  }

  const inline = cfg.get<unknown[]>("customScale", []);
  if (inline.length > 0) {
    try {
      return parseMilestones(inline);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      void vscode.window.showWarningMessage(`Book Counter: ${msg}`);
    }
  }

  return MILESTONES;
}
