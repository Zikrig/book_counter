# Changelog

## [0.2.0] - 2026-08-03

### Added
- **Incremental counting** — per-file cache; save/watcher update one file; full rescan on first run, settings change, Recount, or reconcile timer (`bookCounter.reconcileIntervalMinutes`, default 30 min).
- **Name-based excludes** — `bookCounter.excludeNamePatterns` (substring or regex on path, file name, or path segment).
- **Git commit count** — shown in progress for locked roots with `.git` (nested repos not double-counted).
- **Custom scale** — `bookCounter.scaleMode`, `customScaleFile`, or inline `customScale`.
- **Global custom scale files** — `customScaleFile` accepts absolute paths and `${userHome}` / `${workspaceFolder}` variables.

### Changed
- Performance on large workspaces due to incremental cache.
