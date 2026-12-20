# 2026-12-20 — Pediatrics previous questions remote update

- Patch ID: pediatrics-remote-content-1-0-7
- Target branch(es): main (`for ApK/android-content/`, Android remote content only)
- Base version: Android remote content 1.0.6 / contentVersionCode 6
- Source commit: 8d333c709adeb342c442dd59c730c8aeb28a0967
- App version: 1.1 (unchanged)

## Purpose
Add the non-duplicate questions from the uploaded `peds_mcq.html` into the existing Previous Questions topics through the established Android remote-content update mechanism.

## Files affected
- `for ApK/android-content/overrides/patches.json`
- `for ApK/android-content/catalog.json`
- `for ApK/android-content/manifest.json`
- `data/qbData_reviewed.json` (restore the pre-task copy; remove the earlier mistaken local-bank insertion)

## Exact changes
- Preserve the 80 Pediatrics questions already delivered by remote content 1.0.6.
- Add 199 new items from `peds_mcq.html` as `questionAdds` targeting `exams` / `previous` and the pre-existing topic names.
- Skip uploaded Q46 (`Apgar score is assessed at:`), whose stem and ordered options exactly match an item in the existing 80-question remote addition.
- Preserve the uploaded explanations, other-option notes, high-yield notes, and the 19 source review notes in the question explanations.
- Publish remote content version 1.0.7 / contentVersionCode 7.

## Must remain unchanged
- The original `data/qbData.json` (399 Previous Questions; 1,718 total questions).
- The existing 80 remote questions and other remote question additions.
- Existing topic names, app version 1.1, APK binaries, and PWA/Chrome/iOS delivery paths.
- Student answers, bookmarks, notes, and progress stores.

## Validation / test results
- Source file: 200 questions; no duplicate stem-plus-ordered-options pairs within the file.
- Comparison basis: 399 base Previous Questions plus 80 existing remote Previous Questions = 479.
- Exact duplicate check (normalized stem and ordered options): one duplicate found (uploaded Q46); 199 unique questions remain.
- All 199 destinations resolve to topic names already present in the existing Previous Questions taxonomy.
- Question IDs and answer indexes are unique/valid; manifest UTF-8 byte counts and SHA-256 values were recomputed and checked against the prepared files.
- The repository's `for ApK/android-content/validate.mjs` workflow is expected to run automatically on the PR/merge; its result is recorded after publication.

## Commit(s)
- To be populated by the publishing commit.
