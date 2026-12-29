# NOCTUNE Windows scripts

Run from the repository root on Windows 10/11.

## First-time setup
1. Install Git for Windows: https://git-scm.com/download/win
2. Install GitHub CLI: https://cli.github.com/
3. Open PowerShell in this repository and run `gh auth login`.
4. Double-click `NOCTUNE_SETUP.cmd`, or run `powershell -ExecutionPolicy Bypass -File .\scripts\noctune.ps1 -Action setup`.

## Commands
- `-Action doctor` — check tools, Git remote, site files and GitHub authentication.
- `-Action validate` — validate the website entry point and local links referenced by it.
- `-Action setup` — run checks and try to enable GitHub Pages with GitHub Actions.
- `-Action deploy` — review, commit and push local changes, then dispatch the Pages workflow.
- `-Action open` — open the Actions page and published-site URL.

## Safety
The deploy command asks before staging and committing all repository changes. Review `git status` first if you have unrelated work. It never reads or writes Supabase secrets. The website's Supabase browser configuration must contain only the public anon/publishable key, with Row Level Security enabled. Never put service-role keys, database passwords or payment secrets in this repository.

The setup command may need repository administrator permissions to enable Pages through GitHub's API. If it cannot, configure **Settings → Pages → Build and deployment → Source: GitHub Actions** manually once.
