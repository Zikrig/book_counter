# Book Counter

How big is your project? Book Counter measures the text in your workspace and unlocks literary volume achievements as it grows — from a tweet and a school essay to Eugene Onegin, the New York Times, Harry Potter, and beyond. See progress in the status bar; each milestone unlocks once per project.

VS Code / Cursor extension. Counts **text** files only; non-text (images, PDFs…) ignored.

## Localization

`bookCounter.locale`: `auto` | `en` | `ru`

## Scale

| Chars | Milestone |
|------:|-----------|
| 280 | A Tweet |
| 2.5k | A Newspaper Brief |
| 7.2k | Action Comics #1 (first Superman) |
| 12k | A School Essay (~2000 words) |
| 18k | Rick and Morty (one episode) |
| 80k | The Epic of Gilgamesh |
| 120k | Batman vs Superman |
| 180k | Eugene Onegin |
| 280k | The Great Gatsby |
| 530k | 1984 |
| 650k | The New York Times |
| 940k | The Two Towers |
| 1.12M | Dune |
| 1.6M | Ulysses |
| 1.8M | A Game of Thrones |
| 2.9M | The Lord of the Rings |
| 3.5M | War and Peace |
| 4M | Atlas Shrugged |
| 4.8M | Dune (complete) |
| 5.5M | All of Shakespeare |
| 6.5M | All of Harry Potter |
| 7.5M | The Dark Tower |
| 11M | A Song of Ice and Fire |
| 17M | One Piece |
| 22M | Discworld |
| 30M | Minecraft source code |
| 50M | The Original Star Trek |
| 70M | All of Stephen King |
| 115M | All of Asimov |
| 150M | Blender source code |
| 210M | The Loud House: Revamped |
| 264M | Encyclopædia Britannica |
| 400M | FreeBSD source code |
| 900M | The Doctor Who franchise |
| 1.5B | Linux source code |

## Rules

- Each achievement once per project · locked roots from first run · text files only
- Optional: custom scale, name-based excludes, git commit count in progress

## Settings

### How to configure

1. Press `Ctrl+Shift+P` to open the Command Palette.
2. Run **Preferences: Open Settings (UI)**.
3. Enter `bookCounter` in the search field.
4. Select the **User** tab to apply settings globally, or the **Workspace** tab
   to apply them only to the current project.

User settings are shared by all projects. Workspace settings override them for
the current project. Achievements, counters, and the file cache are always
stored separately for each project.

| Setting | Description |
|---------|-------------|
| `bookCounter.excludeGlobs` | Glob patterns to skip (folders like `node_modules`) |
| `bookCounter.excludeNamePatterns` | Exclude by substring or regex on path / name / segment |
| `bookCounter.scaleMode` | `default` or `custom` |
| `bookCounter.customScaleFile` | JSON file with milestones (when custom); relative to workspace, or absolute / `${userHome}` / `${workspaceFolder}` |
| `bookCounter.customScale` | Inline milestones array (when custom) |
| `bookCounter.locale` | `auto` \| `en` \| `ru` |
| `bookCounter.reconcileIntervalMinutes` | Full cache reconcile interval in minutes (`0` = off, default `30`) |

Custom scale JSON example:

```json
[
  {
    "id": "note",
    "chars": 1000,
    "title": "A note",
    "author": "You",
    "object": "a note",
    "joke": "Keep writing."
  }
]
```

Each field can be a plain string or `{ "en": "...", "ru": "..." }`.

For one custom scale shared by all projects, put the file outside the project and
set the option in your user settings:

```json
{
  "bookCounter.scaleMode": "custom",
  "bookCounter.customScaleFile": "${userHome}/.config/book-counter/scale.json"
}
```

`customScaleFile` also accepts an absolute path. `${workspaceFolder}` resolves
to the current workspace folder. User settings and project state are separate:
the settings can be global, while achievements and counting cache remain
stored independently for each project.

Name exclude example:

```json
[
  { "pattern": ".spec.", "kind": "regex", "target": "name" },
  { "pattern": "fixtures", "kind": "substring", "target": "segment" }
]
```

## Develop

**F5** to run. Rebuild: `npm install && npm run compile`
