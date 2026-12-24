# Case study: Claude Code MERN walkthrough

> Own demo project built by Muhammad Abdullah. Not client work.

A MERN notes app plus a recorded walkthrough of adding a tags feature with Claude Code in reviewed layers, taking the API tests from 14 to 20, all passing.

▶️ [Demo video (46 s)](docs/demo.mp4)

## Problem
Clients want AI-assisted development to be faster without being sloppy. Unreviewed AI code tends to skip server-side validation, miss fields in update routes and arrive without tests.

## What the walkthrough shows
1. **Context:** `CLAUDE.md` with the stack, folder map, commands and rules
2. **Plan before code:** files to change, per layer
3. **Build in layers:** database → API → UI → tests, each approved separately
4. **Review the diff:** catch a new field missing from the update whitelist
5. **Test, commit, undo:** one feature per commit, `git revert` to roll back

## Results
| Measure | Result |
|---|---|
| API tests before the feature | 14 of 14 passing |
| API tests after adding tags | 20 of 20 passing |
| New npm dependencies | 0 |

![The notes app](docs/app.png)
