# Git Branching & Release Strategy

## Table of Contents

1. [Branch Overview](#branch-overview)
2. [Golden Rules](#golden-rules)
3. [Daily Development Workflow](#daily-development-workflow)
4. [Release Workflow](#release-workflow)
5. [Hotfix Workflow](#hotfix-workflow)
6. [Handling Overlapping Releases](#handling-overlapping-releases)
7. [UAT Bug Fixes](#uat-bug-fixes)
8. [Command Reference](#command-reference)
9. [Common Mistakes to Avoid](#common-mistakes-to-avoid)

---

## Branch Overview

| Branch | Environment | Purpose |
|--------|------------|---------|
| `staging` | Development/QA | Active development. All feature branches merge here first. |
| `preprod` | UAT | User Acceptance Testing. Only receives code from release branches. |
| `production` | Production | Live application. Only receives code from preprod. |
| `release/vX.Y.Z` | N/A | Temporary branch that isolates a specific release scope. Created from staging, merged into preprod. |
| `BAL-XXXX/feature-name` | N/A | Feature/ticket branches. Created from staging. |
| `hotfix/BAL-XXXX-description` | N/A | Emergency fixes. Created from production. |

### Branch Hierarchy

```
production  (most stable - what users see)
    ^
    |  merge preprod -> production (release day)
    |
preprod  (UAT testing)
    ^
    |  merge release/vX.Y.Z -> preprod
    |
release/vX.Y.Z  (release scope freeze)
    ^
    |  cut from staging when release scope is ready
    |
staging  (development + QA)
    ^
    |  merge feature branches -> staging
    |
BAL-XXXX/feature-name  (individual ticket work)
```

---

## Golden Rules

1. **Never cherry-pick** between main branches (staging, preprod, production).
2. **Never commit directly** to staging, preprod, or production. Always use PRs.
3. **Code flows UP** through merges: staging -> preprod -> production.
4. **Hotfixes flow DOWN** after deployment: production -> preprod -> staging.
5. **Feature branches** are always created from `staging`.
6. **Release branches** are the ONLY thing that gets merged into `preprod`.
7. **One release branch at a time** in preprod/production pipeline.

---

## Daily Development Workflow

### Starting a new ticket

```bash
# 1. Make sure staging is up to date
git checkout staging
git pull origin staging

# 2. Create your feature branch
git checkout -b BAL-5678/add-user-avatar

# 3. Work on your changes, commit as needed
git add .
git commit -m "BAL-5678 feat: add avatar upload endpoint"

# 4. Push and create PR targeting staging
git push -u origin BAL-5678/add-user-avatar
# Create PR on Bitbucket: BAL-5678/add-user-avatar -> staging
```

### PR Review and Merge

1. Create PR on Bitbucket: `BAL-5678/add-user-avatar` -> `staging`
2. Coworker reviews and approves
3. Merge on Bitbucket (creates merge commit)
4. Pipeline runs: tests + deploy to staging environment
5. QA the feature in the staging environment
6. **If reviewer requests changes BEFORE merging:** fix on the same branch, commit,
   and push. The open PR on Bitbucket updates automatically (no need to create a new PR).
7. **If QA fails AFTER the PR was merged to staging:** go back to the same feature branch,
   fix the issue, push, and create a new PR to staging. Example:
   ```bash
   git checkout BAL-5678/add-user-avatar
   git merge staging    # get latest staging changes
   # make your fixes
   git commit -m "BAL-5678 fix: correct validation after QA"
   git push origin BAL-5678/add-user-avatar
   # Create new PR: BAL-5678/add-user-avatar -> staging
   ```
8. If QA passes: ticket is approved for release

### Working on multiple tickets

Each ticket gets its own branch from staging. Work on them independently.

```bash
# Ticket A
git checkout staging && git pull origin staging
git checkout -b BAL-1111/ticket-a
# ... work, push, create PR to staging

# Ticket B (independent of A)
git checkout staging && git pull origin staging
git checkout -b BAL-2222/ticket-b
# ... work, push, create PR to staging
```

---

## Release Workflow

### Phase 1: Cut the Release Branch

**When:** All tickets for the release are merged and tested in staging.

```bash
# 1. Ensure staging is up to date
git checkout staging
git pull origin staging

# 2. Create the release branch
git checkout -b release/v1.1.0
git push -u origin release/v1.1.0
```

After this point, staging is "unlocked" for the next release's work.

### Phase 2: Merge Release Branch into Preprod (UAT)

Create a PR on Bitbucket:

- **Source:** `release/v1.1.0`
- **Target:** `preprod`
- **Title:** `Release v1.1.0 - [brief description of release scope]`

Merge the PR. Pipeline deploys to preprod environment. UAT begins.

### Phase 3: UAT Testing

The QA team or stakeholders test in the preprod environment.

- **If a bug is found during UAT:** See [UAT Bug Fixes](#uat-bug-fixes) below.
- **If UAT is approved:** Proceed to Phase 4.

### Phase 4: Deploy to Production

Create a PR on Bitbucket:

- **Source:** `preprod`
- **Target:** `production`
- **Title:** `Deploy Release v1.1.0 to production`

Merge the PR. Pipeline deploys to production.

### Phase 5: Tag the Release

```bash
git checkout production
git pull origin production
git tag -a v1.1.0 -m "Release v1.1.0 - [description]"
git push origin v1.1.0
```

### Phase 6: Cleanup

```bash
# Delete the release branch (history is preserved in git + the tag)
git push origin --delete release/v1.1.0
git branch -D release/v1.1.0
```

### Complete Release Example

```
Sprint 131 tickets (BAL-5550, BAL-5159, BAL-5534) all merged to staging and QA'd.

 staging ──BAL-5550──BAL-5159──BAL-5534──┐
                                          │ git checkout -b release/v1.1.0
                                          ▼
                               release/v1.1.0
                                          │
                                          │ PR: release/v1.1.0 -> preprod
                                          ▼
 preprod ─────────────────────────────────● (UAT testing)
                                          │
                                          │ PR: preprod -> production
                                          ▼
 production ──────────────────────────────● (deployed!)
                                          │
                                          │ git tag v1.1.0
                                          ▼
                                     Tag: v1.1.0
```

---

## Hotfix Workflow

**When:** A critical bug is found in production that can't wait for the next release.

### Step 1: Create hotfix branch from production

```bash
git checkout production
git pull origin production
git checkout -b hotfix/BAL-9999-fix-login-crash
```

### Step 2: Fix, commit, push

```bash
# Make the fix
git add .
git commit -m "BAL-9999 fix: prevent crash on null user token"
git push -u origin hotfix/BAL-9999-fix-login-crash
```

### Step 3: Create PR to production

- **Source:** `hotfix/BAL-9999-fix-login-crash`
- **Target:** `production`
- **Title:** `Hotfix BAL-9999: fix login crash`

Review, approve, merge. Pipeline deploys the fix to production.

### Step 4: Sync DOWN (mandatory)

After the hotfix is in production, it MUST flow down to prevent branch divergence.

```bash
# Sync production -> preprod
# Create PR on Bitbucket: production -> preprod
# Title: "Sync: merge production into preprod (hotfix BAL-9999)"
# Merge it.

# Sync preprod -> staging
# Create PR on Bitbucket: preprod -> staging
# Title: "Sync: merge preprod into staging (hotfix BAL-9999)"
# Merge it.
```

If there are merge conflicts during sync-down, resolve them keeping the
**production version** for the hotfixed files (since that's what's deployed).

### Hotfix Example

```
 production ──────────●──HOTFIX──●
                                  │
                                  │ PR: production -> preprod (sync down)
                                  ▼
 preprod ─────────────────────────● (now has the hotfix)
                                  │
                                  │ PR: preprod -> staging (sync down)
                                  ▼
 staging ─────────────────────────● (now has the hotfix)
```

---

## Handling Overlapping Releases

### Scenario: Dev B wants to start Release 3 while Release 2 is still in progress

#### Option A: Dev B can test locally (simplest, preferred)

Dev B creates the feature branch from staging but does NOT merge it.

```bash
# Dev B starts Release 3 work
git checkout staging && git pull origin staging
git checkout -b BAL-5361/call-voting-export-data

# Dev B works and tests locally. Does NOT create PR to staging yet.
# Meanwhile, Dev A finishes Release 2 tickets in staging.

# When Release 2 is cut into release/v1.1.0:
# Dev B can now safely merge into staging
git push -u origin BAL-5361/call-voting-export-data
# Create PR: BAL-5361/call-voting-export-data -> staging
```

Timeline:

```
staging ──R2──R2──R2──R2──────────R3──R3──R3──
                   │               ▲
                   │               │
       release/v1.1.0 ──────      Dev B merges after cut
                   │
preprod ───────────●
```

#### Option B: Dev B NEEDS the staging environment to test

Cut the release branch early, before all Release 2 tickets are done.

```bash
# Cut release branch NOW (even with remaining R2 tickets)
git checkout staging && git pull origin staging
git checkout -b release/v1.1.0
git push -u origin release/v1.1.0
```

From this point:
- **Remaining Release 2 tickets:** merge into BOTH `release/v1.1.0` AND `staging`
- **Release 3 tickets:** merge into `staging` ONLY

```bash
# Dev A finishes a Release 2 ticket
# PR 1: BAL-5159/twilio-service -> staging        (for continued dev testing)
# PR 2: BAL-5159/twilio-service -> release/v1.1.0 (for the release)

# Dev B finishes a Release 3 ticket
# PR: BAL-5361/call-voting-export -> staging       (only staging, NOT release branch)
```

Timeline:

```
staging ──R2──R2──R2──R3──R2──R3──R3──  (mixed, but OK)
                   │       ▲
                   │       │
       release/v1.1.0 ───R2──R2         (pure Release 2)
                           │
preprod ───────────────────●             (clean Release 2 only)
```

---

## UAT Bug Fixes

**When:** A bug is found during UAT testing in preprod.

### Step 1: Fix on the release branch

```bash
git checkout release/v1.1.0
git pull origin release/v1.1.0
git checkout -b BAL-6000/fix-uat-validation-bug

# Make the fix
git add .
git commit -m "BAL-6000 fix: correct validation logic for poll creation"
git push -u origin BAL-6000/fix-uat-validation-bug
```

### Step 2: Merge fix into release branch

- **PR:** `BAL-6000/fix-uat-validation-bug` -> `release/v1.1.0`
- Review and merge.

### Step 3: Merge updated release branch into preprod

- **PR:** `release/v1.1.0` -> `preprod`
- Merge. Pipeline redeploys to preprod. Re-test.

### Step 4: Also merge the fix into staging

So staging doesn't lose the fix when future releases come through.

- **PR:** `BAL-6000/fix-uat-validation-bug` -> `staging`
- Or merge `release/v1.1.0` -> `staging`

---

## Command Reference

### Daily commands

```bash
# Update your local staging
git checkout staging && git pull origin staging

# Create feature branch
git checkout -b BAL-XXXX/description

# Push feature branch
git push -u origin BAL-XXXX/description
```

### Release commands

```bash
# Cut release branch
git checkout staging && git pull origin staging
git checkout -b release/vX.Y.Z
git push -u origin release/vX.Y.Z

# Tag after production deploy
git checkout production && git pull origin production
git tag -a vX.Y.Z -m "Release vX.Y.Z"
git push origin vX.Y.Z

# Cleanup release branch
git push origin --delete release/vX.Y.Z
git branch -D release/vX.Y.Z
```

### Hotfix commands

```bash
# Create hotfix from production
git checkout production && git pull origin production
git checkout -b hotfix/BAL-XXXX-description
```

### Useful diagnostic commands

```bash
# See what's different between staging and preprod
git diff --name-only origin/staging origin/preprod

# See commits in staging not in preprod
git log --oneline origin/preprod..origin/staging

# Check if any branch is missing commits from another
git log --oneline origin/staging..origin/production  # should be empty

# Compare a specific file across branches
git diff origin/staging origin/preprod -- src/path/to/file.js
```

---

## Common Mistakes to Avoid

| Mistake | Why it's bad | What to do instead |
|---------|-------------|-------------------|
| Cherry-picking between main branches | Creates diverged histories, causes phantom diffs in PRs | Always merge. Use release branches to control scope. |
| Creating feature branches from preprod | Feature goes to preprod before staging testing | Always branch from staging. |
| Merging staging directly into preprod | May include unreleased work from the next release | Use a release branch as an intermediary. |
| Forgetting to sync down after hotfix | Branches diverge, next release may overwrite the fix | Always merge production -> preprod -> staging after hotfixes. |
| Committing directly to staging/preprod/production | No review, no audit trail, pipeline may not trigger | Always use PRs, even for small changes. |
| Merging next-release work into staging before cutting the release branch | Contaminates the release scope | Either keep work in feature branches (local) or cut the release branch early. |
| Not tagging releases | No way to quickly identify what code is in each release | Always tag production after a release deploy. |

---

## Quick Decision Guide

```
"I need to start a new feature"
  └─> Branch from staging

"All release tickets are tested in staging"
  └─> Cut release/vX.Y.Z from staging

"Release is ready for UAT"
  └─> Merge release/vX.Y.Z -> preprod via PR

"UAT found a bug"
  └─> Fix on release branch, merge to preprod AND staging

"UAT approved"
  └─> Merge preprod -> production via PR, then tag

"Production has a critical bug"
  └─> Hotfix from production, merge to production, sync DOWN

"Coworker wants to start next release while current isn't done"
  └─> Can they test locally? Keep branch unmerged.
  └─> Need staging env? Cut release branch early.
```

---

*Last updated: February 2026*
