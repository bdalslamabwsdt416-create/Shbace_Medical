# ECG Source Inventory and Migration Map

Branch: `feat/android-ecg-library-20261129`
Source snapshot: `for ApK/ecg-source/`
Android target build: `to me/www` generated from `to me/`; native Java sources: `for ApK/native/`.

## Confirmed Medara entry points and UI map

The source page already defines the six requested top-level tabs:
- `knowledge` → `panel-knowledge`
- `electrophysiology` → `panel-electrophysiology`
- `conduction` → `panel-conduction`
- `leads` → `panel-leads`
- `measurement` → `panel-measurement`
- `interpretation` → `panel-interpretation`

The Interpretation panel already defines five sub-tabs:
- `changes` → `panel-changes`
- `rhythm` → `panel-rhythms`
- `paediatric` → `panel-paediatric`
- `cases` → `panel-interpretation-cases`
- `pacemaker` → `panel-interpretation-pacemaker`

The SHBACE navigation shell will present these as two list screens and use the original Medara tab controls to select the original panels. The original tab/panel implementation is retained; it is not replaced with duplicate feature pages.

## Executable runtime modules (APK-bundled, not downloaded as remote code)

- `ecg.js` — main ECG runtime/orchestrator.
- `ecg-model.js`, `conduction-timing.js` — shared model and conduction timing.
- `ecg-content.js`, `ecg-content-scope.js`, `ecg-glossary.js`, `ecg-glossary-data.js` — educational content, glossary and scope.
- `ecg-education-lab.js`, `ecg-changes-lab.js`, `ecg-axis-hypertrophy.js`, `ecg-measurement.js` — teaching, changes, axis/hypertrophy and measurement modules.
- `rhythm-ui.js`, `rhythm-model.js`, `rhythm-content.js`, `rhythm-learning.js`, `rhythm-activation.js`, `rhythm-heart.js` — rhythm library and embedded rhythm teaching/practice.
- `ecg-clinical-expansion.js`, `ecg-clinical-skills.js` — clinical interpretation skills, pathways and cases.
- `cardiac-electrophysiology.js` — electrophysiology tab.
- `ecg-pediatric-interpreter.js`, `ecg-pediatric-paper-guide.js`, `pediatric-ecg-data.js`, `pediatric-course-reference.js`, `paediatric-ecg-expert-engine.js`, `paediatric-ecg-pattern-catalog.js` — pediatric interpretation and reference engines.
- `ecg-heart.js`, `scene.js`, `anatomy-loader.js`, `listening-points.js` — 3D heart and thorax runtime.

The Medara page uses Three.js revision 170. SHBACE's existing heart and lung vendor bundle is also Three.js revision 170, so the runtime can use the existing Android-bundled vendor instead of shipping a second 1.3 MiB Three.js engine.

## Runtime dependency graph

`ecg.js` imports:
- `ecg-education-lab.js`
- `ecg-changes-lab.js`
- `rhythm-ui.js`
- `ecg-clinical-expansion.js`
- `ecg-model.js`
- `conduction-timing.js`
- `ecg-content.js`
- `ecg-glossary.js`
- `pediatric-ecg-data.js`
- `pediatric-course-reference.js`
- `ecg-axis-hypertrophy.js`
- `ecg-content-scope.js`
- dynamic import: `ecg-heart.js`

`rhythm-ui.js` imports `rhythm-model.js` and `rhythm-learning.js`; the learning module consumes rhythm content and shared ECG state. The rhythm visualization can dynamically import `rhythm-heart.js`.

`ecg-education-lab.js` dynamically imports `scene.js`; that depends on `anatomy-loader.js`, `listening-points.js`, Three.js and OrbitControls. It loads both the thorax and valve-heart model sets.

`ecg.html` loads, in source order, `ecg.js`, `cardiac-electrophysiology.js`, `ecg-measurement.js`, `ecg-clinical-skills.js`, `ecg-pediatric-interpreter.js`, and `ecg-pediatric-paper-guide.js`.

## Shared state and persistence that must be kept

The source currently uses multiple related localStorage keys and shared globals. Before production activation, all keys must be audited and migrated to an SHBACE namespace without discarding existing records. Current examples found during source inspection include:
- `medara.ecg.activeLead.v1`
- `medara.ecg.contentScope`
- `medara.ecg.adaptive-cases.v1`

The shared clinical case bank is read across the Measurement Lab, Adaptive Cases and Report Trainer. Do not split it into independent copies.

## Data and model package contents

The single package ID is `ecg-complete`. The initial package includes:
- 16 clinical ECG case images under `assets/ecg-cases/`.
- Thorax metadata and binary model.
- Valve-heart metadata and binary model.
- Binary models are stored as individually hashed 1 MiB download chunks (final partial chunks smaller), then assembled and verified locally before activation.

The model metadata and binary assets have been re-used from SHBACE's existing checked-in auscultation asset blobs because the hashes match the Medara model assets. They are still listed and installed inside the separate ECG package; an ECG install must not require the user to download Auscultation first.

Initial package payload size is approximately 15.9 MiB (downloaded chunks + metadata + case figures). The package manager must allow enough temporary staging space for download plus assembly.

## Standalone quiz audit

The standalone `ecg-quiz.html` page is not a reliable migration source: it references missing un-hashed `ecg-quiz.js` / `ecg-quiz.css` files. The available hashed quiz bundle imports `ecg-quiz-model.js`, `ecg-quiz-trace.js`, `speed-quiz-core.js`, and `speed-quiz-feedback.js`, which are absent from the source root. This standalone entry is not added to the six-category navigation. The original in-page Knowledge Assessment and Rhythm Learning/practice features remain in scope and must be retained.

## Branding and clinical UI

The source contains user-visible Medara references including:
- Page title and header/icon identity.
- `All Medara content` / `Medara location` course-scope text.
- `Medara 12-lead practice cases` and several generated-pathway descriptions.
- Pediatric interpreter byline.

Active SHBACE runtime copies must replace user-facing Medara branding and remove the standalone quiz link, while keeping internal IDs, source provenance, and third-party license attribution accurate. Preserve clinical waveform colours and colour-coded conduction physiology.

## Current verification status

- Source snapshot imported into GitHub and kept separate from the future transformed runtime.
- Dependency list and entry-point map confirmed statically.
- Actual Android integration, shared-state migration, package download manager, visual transformation, WebView runtime testing, and full offline tests remain incomplete.
