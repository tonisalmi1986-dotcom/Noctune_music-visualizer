[CmdletBinding()]
param(
  [ValidateSet("doctor","setup","validate","deploy","open")]
  [string]$Action = "setup",
  [switch]$NoBrowser
)
$ErrorActionPreference = "Stop"
$Repo = "tonisalmi1986-dotcom/Noctune_music-visualizer"
$SiteUrl = "https://tonisalmi1986-dotcom.github.io/Noctune_music-visualizer/"
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

function Say($Message) { Write-Host "  $Message" -ForegroundColor Cyan }
function Good($Message) { Write-Host "  [OK] $Message" -ForegroundColor Green }
function Warn($Message) { Write-Host "  [!] $Message" -ForegroundColor Yellow }
function Fail($Message) { throw $Message }
function Need-Command($Name,$InstallHint) {
  if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) { Warn "$Name not found. $InstallHint"; return $false }
  Good "$Name available"; return $true
}
function Test-GitRepo {
  if (-not (Test-Path (Join-Path $Root ".git"))) { Fail "This folder is not a Git clone. Clone $Repo first, then run this script inside that folder." }
  $remote = git remote get-url origin 2>$null
  if ($LASTEXITCODE -ne 0) { Fail "No origin remote is configured." }
  if ($remote -notmatch "Noctune_music-visualizer") { Warn "Origin is '$remote' rather than the expected NOCTUNE repository." }
  Good "Git repository: $remote"
}
function Test-Site {
  $index = Join-Path $Root "docs/index.html"
  $workflow = Join-Path $Root ".github/workflows/deploy-pages.yml"
  if (-not (Test-Path $index)) { Fail "Missing docs/index.html" }
  if (-not (Test-Path $workflow)) { Fail "Missing Pages workflow: .github/workflows/deploy-pages.yml" }
  $html = Get-Content $index -Raw
  if ($html -notmatch "<html") { Fail "docs/index.html does not look like an HTML document." }
  Good "Website entry point and deployment workflow exist."
  $bad = @()
  $refs = [regex]::Matches($html,'(?:href|src)=["'']([^"'']+)["'']')
  foreach ($ref in $refs) {
    $value = $ref.Groups[1].Value
    if ($value -match '^(https?:|mailto:|#|data:|javascript:|//)') { continue }
    $path = ($value -split '[?#]')[0]
    if ([string]::IsNullOrWhiteSpace($path)) { continue }
    $target = Join-Path (Split-Path $index -Parent) ($path -replace '/', [IO.Path]::DirectorySeparatorChar)
    if (-not (Test-Path $target)) { $bad += $value }
  }
  if ($bad.Count) { $bad | ForEach-Object { Warn "Local link target not found: $_" } }
  else { Good "No missing local links found in the home page." }
}
function Test-GitHub {
  if (-not (Need-Command "gh" "Install GitHub CLI from https://cli.github.com/")) { return }
  gh auth status
  if ($LASTEXITCODE -ne 0) { Warn "Run: gh auth login" } else { Good "GitHub CLI is authenticated." }
}
function Show-Doctor {
  Say "NOCTUNE environment check"
  Need-Command "git" "Install Git for Windows from https://git-scm.com/download/win" | Out-Null
  Need-Command "gh" "Install GitHub CLI from https://cli.github.com/" | Out-Null
  if (Test-Path (Join-Path $Root ".git")) { Test-GitRepo } else { Warn "No .git folder. Run from a cloned repository." }
  Test-Site
  Test-GitHub
}
function Enable-Pages {
  if (-not (Get-Command gh -ErrorAction SilentlyContinue)) { Fail "GitHub CLI is required. Install it and run gh auth login." }
  gh auth status
  if ($LASTEXITCODE -ne 0) { Fail "GitHub CLI is not authenticated. Run: gh auth login" }
  Say "Requesting GitHub Pages to use GitHub Actions (requires repository admin permission)..."
  gh api --method POST "repos/$Repo/pages" -f build_type=workflow 2>$null | Out-Null
  if ($LASTEXITCODE -eq 0) { Good "GitHub Pages configured for Actions." }
  else { Warn "Pages could not be enabled automatically. Open repository Settings > Pages and choose GitHub Actions as the source." }
}
function Deploy-Site {
  Test-GitRepo
  Test-Site
  Test-GitHub
  if (-not (Get-Command gh -ErrorAction SilentlyContinue)) { Fail "Install GitHub CLI first." }
  $changes = git status --porcelain
  if ($changes) {
    Warn "There are local changes:"
    git status --short
    $answer = Read-Host "Stage and commit ALL changes in this repository? (y/N)"
    if ($answer -notmatch '^(y|yes)$') { Fail "Deployment cancelled. Commit your changes and run again." }
    git add .
    $message = Read-Host "Commit message (Enter for 'Update NOCTUNE Pages')"
    if ([string]::IsNullOrWhiteSpace($message)) { $message = "Update NOCTUNE Pages" }
    git commit -m $message
    if ($LASTEXITCODE -ne 0) { Fail "Git commit failed." }
  }
  $branch = git branch --show-current
  if ($branch -ne "main") { Warn "Current branch is '$branch'. The Pages workflow currently deploys pushes to main." }
  git push origin $branch
  if ($LASTEXITCODE -ne 0) { Fail "Git push failed. Check your remote and permissions." }
  gh workflow run deploy-pages.yml --repo $Repo
  if ($LASTEXITCODE -ne 0) { Warn "Could not dispatch workflow. Check Actions permissions and workflow availability." }
  else { Good "Deployment workflow dispatched." }
  Say "Watch deployment: https://github.com/$Repo/actions"
}
switch ($Action) {
  "doctor" { Show-Doctor }
  "validate" { Test-Site }
  "setup" { Show-Doctor; Enable-Pages; Say "Setup checks finished. If Pages was already configured, the API may report that it exists." }
  "deploy" { Deploy-Site }
  "open" {
    if (-not $NoBrowser) {
      Start-Process "https://github.com/$Repo/actions"
      Start-Process $SiteUrl
    }
    Say "Site: $SiteUrl"
  }
}
