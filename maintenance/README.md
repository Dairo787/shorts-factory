# Maintenance & Housekeeping Department

Keeps this project clean, organised, healthy and recoverable. Runs on GitHub (`.github/workflows/maintenance.yml`), free, with no computer switched on and no AI model.

| Agent | What it does | When |
| --- | --- | --- |
| Maintenance Supervisor | Collects the findings, writes the report, says who did not finish | every round |
| System Inspector | Failed and stuck runs, timers that did not fire, abandoned topics, videos that were never posted, unreadable data files; monthly: passwords in files, workflow settings | daily |
| Digital Janitor | Removes build caches unused for 5 days, moves known junk files to quarantine | daily |
| File Organizer | Storage use, duplicate files and videos; weekly: video folders, large and empty files; monthly: where the space goes | daily |
| Database Caretaker | Topic queues, publishing log and results agree with each other | daily |
| Code Maintainer | Broken, unused and near-duplicate scripts, outdated building blocks, documents that contradict the settings | weekly |
| Backup and Recovery Agent | Weekly records backup, monthly full project backup; both are restored in a test before they count | weekly |

Rounds: daily 09:40 UTC, weekly Sunday 10:40 UTC, monthly on the 1st at 11:40 UTC.

## Safety

- `policy.json` lists what is protected. Protected files are refused even with an approval: stories, scripts, narration, videos, topics, logs, documents, settings, backups.
- Alone it may only remove unused build caches (GitHub rebuilds them) and move files on the `clutter` list to `quarantine/`. Nothing is deleted from the project.
- Everything else becomes a proposal in `proposals.json` and waits for the owner.
- Every operation is a line in `activity.jsonl`: what, why, result and how to undo it.

## Owner decisions

GitHub, Actions, maintenance, Run workflow: fill in proposal ids under approve or decline, or a quarantine id under restore. The Maintenance building in AI Town does the same with its approve button.

## Recovery

- Records (topics, publishing log, results, captions, settings): `gh run download <run id> -n maintenance-backup-weekly`, then unpack the `records-*.tar.gz`.
- Whole project with history: download `maintenance-backup-monthly`, then `git clone project-<date>.bundle`.
- Run ids and checksums are in `backups.json`. Backups are kept for 90 days.

`latest.md` in `reports/` is the newest report; weekly and monthly reports are kept by date.
