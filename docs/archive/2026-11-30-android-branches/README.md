# Archived Android fix branches — 30 November 2026

This folder groups the source branches that were used while preparing the unified Android experimental build. Their fixes are now catalogued in:

- `docs/ANDROID-EXPERIMENTAL-MASTER-CHANGELOG.md`

## Branch snapshots

| Previous branch | Main contents now carried into the unified build |
|---|---|
| `fix/android-startup-flow-20261130` | 16-commit startup/study-flow batch, splash timing, staged updates, Android keyboard/navigation, ECG Pointer Events and runtime checks |
| `fix/android-startup-polish-20261130` | Grade 5 default removal, splash handoff, keyboard navigation polish and regression coverage |
| `fix/splash-7s-independent-transition-20261130` | Independent seven-second splash hold and shared Home portal transition |
| `fix/ecg-light-dark-visual-20261130` | ECG Light/Dark visual corrections and 3D viewport protections |
| `fix/ecg-auscultation-rhythm-visual-20261130` | ECG strip phone layout, readable labels, hypertrophy leads, rhythm fixes and pediatric row stacking |
| `fix/auscultation-light-theme-20261130` | Heart/Lung Light-mode waveform and surface polish |

## Preservation policy

These entries are archived for traceability, not discarded. Their commit history remains useful for auditing and rollback. The app source files are not moved into this folder because the build and runtime load the canonical files from `to me/`, `android/` and `for ApK/`.

The repository's branch-management connection does not currently expose a delete-ref operation. Therefore the original branch refs remain available until a maintainer removes them; the `archive/2026-11-30/` branch namespace and this folder provide the grouped archive index.
