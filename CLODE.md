# Book Counter — карта проекта

## Что это
Расширение Cursor/VS Code: объём текста → ачивки (бытовые + знакомые франшизы; без повторов одной серии подряд). Локализация **en/ru**.

## Куда лезть
| Путь | Зачем |
|------|--------|
| `src/extension.ts` | activate / deactivate |
| `src/achievements.ts` | toast unlock, status bar, команды, debounce recount |
| `src/counter.ts` | locked roots, file cache, incremental/full scan, workspaceState |
| `src/scale.ts` | пороги + `title` / `object` (для «превысил…») / `joke` |
| `src/customScale.ts` | своя шкала из settings / JSON-файла |
| `src/excludes.ts` | исключение файлов по имени (substring / regex) |
| `src/gitStats.ts` | подсчёт коммитов git в locked roots |
| `src/i18n.ts` | `getLocale` / `t` / `L` — UI-строки |
| `src/textFiles.ts` | whitelist/blacklist расширений |
| `package.json` + `package.nls*.json` | команды, settings, nls для манифеста |
| `CHANGELOG.md` | release notes для Marketplace (последняя секция = что нового) |
| `README.md` | публичная документация на странице расширения |

## Инварианты
- Ачивка с одним `id` — **один раз на проект** (`bookCounter.unlockedIds`).
- Считаются только **locked roots** с первого запуска; Add Folder позже не расширяет scope.
- Не-текст не считается.
- Язык: `bookCounter.locale` = `auto`|`en`|`ru` (auto → `vscode.env.language`).
- Пороги ≈ объём англ. текста (слова × ~6), не «круглые» фантазии.
- Своя шкала: `bookCounter.scaleMode` = `custom` + `customScaleFile` или `customScale`; файл может быть относительным к workspace, абсолютным или использовать `${userHome}` / `${workspaceFolder}`.
- Исключения по имени: `bookCounter.excludeNamePatterns` (substring / regex).
- Git-коммиты считаются только для locked roots с `.git`; вложенные репо не дублируются.
- Подсчёт **инкрементальный**: кэш per-file в `bookCounter.fileCache`; save/watcher обновляют один файл.
- Полный scan: первый запуск, смена exclude-настроек, Recount, bulk >20 файлов, reconcile-таймер (`reconcileIntervalMinutes`, default 30).
- Fingerprint кэша = locked roots + excludeGlobs + excludeNamePatterns; при несовпадении — full scan.

## Команды
- `bookCounter.showProgress` / `showAchievements` / `recount` / `resetAchievements`

## Ловушки
- Смена шкалы/id: старые unlocked id просто «висят» безвредно; новые id открываются заново при достижении.
- Bulk unlock на огромном репо → один toast.
- `findFiles` ≤ 100_000 файлов на папку.
- Без расширения файла → не текст.
