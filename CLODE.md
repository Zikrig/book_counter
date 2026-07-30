# Book Counter — карта проекта

## Что это
Расширение Cursor/VS Code: объём текста → ачивки (бытовые + знакомые франшизы; без повторов одной серии подряд). Локализация **en/ru**.

## Куда лезть
| Путь | Зачем |
|------|--------|
| `src/extension.ts` | activate / deactivate |
| `src/achievements.ts` | toast unlock, status bar, команды, debounce recount |
| `src/counter.ts` | locked roots, scan, workspaceState |
| `src/scale.ts` | пороги + `title` / `object` (для «превысил…») / `joke` |
| `src/i18n.ts` | `getLocale` / `t` / `L` — UI-строки |
| `src/textFiles.ts` | whitelist/blacklist расширений |
| `package.json` + `package.nls*.json` | команды, settings, nls для манифеста |

## Инварианты
- Ачивка с одним `id` — **один раз на проект** (`bookCounter.unlockedIds`).
- Считаются только **locked roots** с первого запуска; Add Folder позже не расширяет scope.
- Не-текст не считается.
- Язык: `bookCounter.locale` = `auto`|`en`|`ru` (auto → `vscode.env.language`).
- Пороги ≈ объём англ. текста (слова × ~6), не «круглые» фантазии.

## Команды
- `bookCounter.showProgress` / `showAchievements` / `recount` / `resetAchievements`

## Ловушки
- Смена шкалы/id: старые unlocked id просто «висят» безвредно; новые id открываются заново при достижении.
- Bulk unlock на огромном репо → один toast.
- `findFiles` ≤ 100_000 файлов на папку.
- Без расширения файла → не текст.
