# Android ECG Integration — Migration Contract

Status: preparation branch; implementation has not started.

## Scope

Integrate the complete Medara ECG learning system into SHBACE Medical for the Android APK only. Preserve its existing features, calculations, content, data relationships, and internal workflows. Change the presentation layer to SHBACE visual identity; do not redesign or simplify the medical tools.

Target branch: `feat/android-ecg-library-20261129`
Base: `main` at `ad016162e1288c2853d26fb63a7c91a36c06c824` (latest main observed during preparation, 2026-11-29).

## Required navigation

Add **Electrocardiography** directly below **Auscultation Library** in the SHBACE Android drawer.

Opening Electrocardiography shows exactly these six top-level entries:

1. ECG Knowledge & Review
2. Cardiac Electrophysiology
3. Cardiac Conduction & ECG Intervals
4. 12-Lead ECG
5. ECG Measurement Lab
6. ECG Interpretation

Opening ECG Interpretation shows its own subcategory screen:

1. ECG Changes
2. Rhythm Library
3. Clinical Cases
4. Pacemaker ECG
5. Pediatric ECG

Each entry opens its own page. `ECG Practice Quiz` must not be added as a seventh top-level item. Existing quizzes and practice functions inside their original Medara sections must be preserved.

Navigation must remain inside one ECG runtime with a predictable back stack:
- section page -> its parent list;
- Interpretation subcategory -> Interpretation list;
- main ECG list -> SHBACE home.

Do not reinitialize the whole ECG runtime on every internal navigation or discard its shared clinical state.

## Functional preservation

Transfer every real Medara ECG feature, not just the visible category cards. The migration inventory must include:
- every input, selector, button, tab, dialog, hidden/conditional field, and nested view;
- all calculation, measurement, analysis, simulation, and visualization logic;
- all teaching material, reference data, questions, quizzes, and clinical cases;
- all 2D/3D models, textures, fonts, sounds, and vendor dependencies;
- all shared state and cross-section dependencies.

Maintain one authoritative shared state for values that are intentionally shared (for example, patient context, ECG trace, measurements, and active case). A change to a shared module requires regression tests for every dependent section.

Do not modify medical logic merely to make the files easier to port. Any proposed clinical change is a separate, reviewed change.

## Visual identity

- SHBACE owns the final UI appearance: colors, backgrounds, gradients, glow, typography, cards, buttons, inputs, tabs, spacing, and page chrome.
- Preserve ECG-specific clinical color conventions where color carries meaning.
- Keep Medara functionality and semantics, while replacing user-facing branding with SHBACE.
- Remove Medara branding from user-visible labels, headings, controls, help text, status messages, and generated UI text.
- Do not remove legally required source/license attribution from internal metadata or attribution documents.

Use a scoped ECG stylesheet/runtime root to prevent style leakage into other SHBACE sections.

## Offline package and executable-code policy

The Android app's current content-feed contract explicitly allows declarative JSON and verified media, but does not download or execute remote JavaScript, HTML, or CSS. Do not bypass that rule.

Therefore:
- ECG executable runtime code must be reviewed, versioned, and shipped as part of an approved APK build.
- The user receives one in-app **ECG package** download for the full ECG data/model/media payload (not six separate downloads).
- That single package contains all required ECG data, question/case/reference files, 3D model files, textures, images, audio, and other non-executable assets.
- The installed APK runtime and the one downloaded ECG package together provide full offline ECG functionality.
- The package must be versioned, integrity checked, staged, and activated atomically; failed or interrupted updates must leave the previous valid package available.
- Keep student progress, attempts, notes, bookmarks, and settings outside the downloaded package so updates cannot erase them.

The current generic content manager and the Auscultation manager are not automatically suitable as-is. The Auscultation manager is hard-coded for separate heart/lung packs and currently enforces limits of 120 files, 24 MiB per file, and 40 MiB total. ECG requires a separate, one-package contract with measured size limits, chunking where needed, and a single install/update state.

## Repository findings at preparation

- The supported Android-only area is `for ApK/`.
- `android/app/build.gradle` compiles Java sources from `for ApK/native`.
- `ShbaceNative.java` currently exposes dedicated bridge methods for the existing Auscultation pack manager.
- The Android web build is copied from `to me/www`; Android-only JavaScript must be explicitly included in the web boot sequence and guarded so non-Android clients do not activate it.
- The existing Auscultation drawer/runtime integration is in `to me/js/55-android-auscultation-library.js`.
- The current main tree does **not** contain the Medara ECG source project or its ECG runtime files. A tree audit found no ECG source paths; the only ECG-like path was an Auscultation attribution file. Do not create placeholder pages and describe them as migrated ECG.

## Required source-import gate

Before functional migration, the complete Medara ECG source must be made available in GitHub (preferably as a source snapshot or a dedicated source branch). Once present:
1. inventory all source files and assets;
2. build a static and runtime dependency map;
3. map each of the six categories and Interpretation subcategories to its entry points and dependencies;
4. identify shared state, event listeners, global names, imports, dynamic fetches, and 3D resource lifecycles;
5. produce a feature-coverage matrix before changing any source file.

No source file may be omitted solely because it appears unused until references and runtime usage have been checked.

## Acceptance gates

- All Medara ECG features in the source snapshot are accounted for and functionally tested.
- Six main categories and five Interpretation subcategories follow the navigation contract above.
- No separate ECG Practice Quiz top-level item exists; embedded practice features remain.
- Shared state and cross-section behavior remain intact.
- SHBACE visual identity is consistent without altering the medical calculations.
- One ECG package download installs all required non-executable assets and data.
- Full ECG workflow works offline after package installation and app installation/update.
- Package interruption, checksum failure, low storage, update, and rollback scenarios are tested.
- User progress survives package updates.
- Existing Auscultation and all other SHBACE Android features pass regression testing.
- The release APK is tested on a physical Android device before publication.

## Current checkpoint

- [x] Confirmed the GitHub repository and `for ApK/` path.
- [x] Created an isolated Android ECG preparation branch from current `main`.
- [x] Audited the current Android content-package policy and existing Auscultation download architecture.
- [x] Confirmed the Medara ECG source is not currently present in this repository tree.
- [ ] Import Medara ECG source into GitHub.
- [ ] Complete dependency and feature inventory.
- [ ] Implement the ECG runtime, UI, single-package manager, native bridge, and tests.
