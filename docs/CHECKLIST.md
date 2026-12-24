# The 5-step Claude Code checklist

Use this for every feature, on any codebase.

## 1. Context
Give Claude a `CLAUDE.md` with the stack, a folder map, the run/test commands and your rules.
Claude reads it at the start of every session, so you stop repeating yourself.

## 2. Plan
Ask for a plan **before** any code: *"Plan this feature. List the files you'll change per layer (database, API, UI, tests). Don't write code yet."*
Correct the plan while it is still cheap to correct.

## 3. Build in layers
Approve one layer at a time: database → API → UI → tests.
Small steps mean small diffs you can actually read.

## 4. Review the diff
Read every change (`git diff`) before you accept it. Look for:
- validation that only exists in the UI, not on the server
- a new field that the update route silently ignores
- missing tests, new dependencies you didn't ask for, secrets in code

## 5. Test, commit, and know how to undo
Run the tests, then commit one feature per commit.
If a change turns out bad: `git revert <sha>` creates a clean undo commit without rewriting history.
