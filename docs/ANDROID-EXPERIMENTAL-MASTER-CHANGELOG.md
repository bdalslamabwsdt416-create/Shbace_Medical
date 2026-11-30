# SHBACE Medical — Android Experimental Build Master Change Log

**Purpose:** the single index of Android fixes assembled for the unified experimental build.  
**Target:** the existing Android ECG integration PR, without changing the iOS app folder.  
**Build line:** Android v1.3.13 Debug APK. A Debug APK is not a signed production release.

## 1. Onboarding, Grade 5 and Splash

- Grade 5 is no longer assigned automatically to a fresh installation.
- A grade is restored only for a student whose onboarding is already complete and whose saved grade is valid.
- A stale grade is cleared when onboarding is unfinished.
- Grade selection continues to animate sequentially from Grade 1 through the chosen grade, including Grade 5.
- The seven-second splash hold remains separate from the shared Splash-to-Home portal transition.
- The Android native splash stays visible until the web splash artwork is ready.
- The Home destination is prepared before the onboarding handoff.
- The splash backdrop is no longer blurred; this matches the requested clear artwork.

**Source files:** `to me/js/04-app-main.js`, `to me/js/31-android-v13.js`, `to me/js/25-shb-portal-js.js`, `to me/css/bundle-core.css`, `to me/css/bundle-late.css`, `to me/index.html`, `android/app/src/main/java/com/shbace/medical/MainActivity.java`.

## 2. Android navigation and study experience

- Hide the bottom navigation while the Android keyboard is open, using the native IME visibility event.
- Keep an exam planner entry neutral when it has no exam date; do not show a misleading progress status.
- Keep the drawer brand readable in Light mode.
- Keep Study Hub cards and count pills consistent in Light mode.
- Keep Statistics tabs on one scrollable row.
- Show a neutral planner state when no exam date is selected.
- Keep the Quiz start action visible above the bottom navigation.
- Animate topic opening and returning without losing the selected topic or scroll position.
- Keep answer feedback visible after answering.
- Simplify Question Bank filter labels.
- Keep question navigation and study state intact.

**Source files:** `to me/css/bundle-late.css`, `to me/js/06-drawer-menu.js`, `to me/js/09-app-features-v6.js`, `to me/js/17-motion-v2.js`, `to me/js/37-study-hub-linkage.js`.

## 3. Offline updates and remote content

- Stage remote content updates and apply them after the student enters the app, rather than restarting the active Splash.
- Keep staged content activation atomic and preserve the existing package validation flow.
- Keep offline download/install state and recovery behavior intact.
- Retain the native remote-content safety checks.

**Source files:** `to me/js/29-offline-setup.js`, `to me/js/45-android-remote-content.js`, `for ApK/native/com/shbace/medical/RemoteContentManager.java`.

## 4. ECG library and visual corrections

- Preserve the full ECG learning library and all interpretation tabs.
- ECG comparison strips use the latest phone layout: wider traces, three visible beats, 240px height, readable labels and preserved square grid.
- LVH/RVH lead restrictions and automatic Lead selection remain in the ECG Changes lab.
- Rhythm Library keeps the `ventricularTiming` import and cache-busted module URL.
- Pediatric reference rows remain single-column on phones.
- ECG thorax lead labels are separated around the anatomy and connected to their projected points with leader lines.
- ECG Changes identifies when the displayed schematic graph lead differs from the student's selected lead.
- Measurement paper uses one Pointer Events gesture path for pinch, midpoint-anchored zoom and two-axis panning.
- Normal page scrolling remains available at 100%; the zoomed ECG paper owns its gestures.
- Immersive paper mode retains its own zoom dimensions and Reset behavior.
- Light-mode styling improves the study surfaces while explicitly protecting the 3D heart, thorax and rhythm viewports.
- The ECG paper itself keeps its clinical paper colours in both app themes.

**Source files:** `to me/js/56-android-ecg-library.js`, `to me/js/ecg/ecg-changes-lab.js`, `to me/js/ecg/ecg-education-lab.js`, `to me/js/ecg/ecg-measurement.js`, `to me/js/ecg/ecg.js`, `to me/js/ecg/rhythm-ui.js`, `to me/js/ecg/scene.js`, `to me/js/ecg/shbace-ecg-core.css`, `to me/js/ecg/shbace-ecg-specialty.css`, `to me/js/ecg/shbace-ecg-ui.js`.

## 5. Auscultation visual and runtime corrections

- Keep the Heart/Lung library integrated in the native SHBACE drawer.
- Retain the offline audio/model package behavior.
- Add the complete Auscultation Light Theme v6 surface and waveform tokens without changing the Dark-mode palette.

**Source files:** `to me/js/55-android-auscultation-library.js`, `to me/js/auscultation/heart/auscultation-pro.js`, `to me/js/auscultation/shbace-integrated.css`.

## 6. Regression and build coverage

- Startup-flow tests cover Splash, portal timing, Android startup and remote-update staging.
- Grade 5 has its own regression test to prevent default selection from returning.
- ECG pointer tests cover Pointer Events, pinch zoom, panning, Reset and installed-state messaging.
- ECG phone tests cover strip geometry, hypertrophy leads, thorax leader lines and mobile pediatric rows.
- Auscultation tests protect the Light Theme v6 tokens and surfaces.
- Theme tests cover in-place switching without rebuilding the active screen.
- Android packaging validates ECG runtime assets inside the APK.
- PWA checks validate To Me, Chrome and Computer builds.

**Source files:** `to me/tests/android-startup-flow.test.mjs`, `to me/tests/android-settings-layout.test.mjs`, `to me/tests/grade-five-onboarding.test.mjs`, `to me/tests/startup-cache-and-splash-timing.test.mjs`, `to me/tests/ecg-lab-phone-regressions.test.mjs`, `to me/tests/ecg-measurement-pointer-gestures.test.mjs`, `to me/tests/theme-design-token-contract.test.mjs`, `.github/workflows/android-build.yml`, `.github/workflows/android-experimental-apk.yml`, `.github/workflows/ecg-node-check.yml`.

## 7. Repository organization

This document is the canonical index. The source modules stay in their runtime locations because the APK loads them as separate modules; combining them into one giant JavaScript file would break module loading and cache boundaries.

Superseded branch snapshots and investigation notes are catalogued under `docs/archive/2026-11-30-android-branches/`. The production source tree contains no duplicate copies of these JavaScript modules to delete. The existing `2r2/` backup folder is left untouched.

## 8. Release gate

Do not treat the experimental build as a production release until a physical Android device check confirms:
- First-run onboarding starts without a preselected grade.
- Selecting Grade 5 visibly lights/climbs Grades 1, 2, 3, 4, then 5.
- Splash timing, home handoff and offline staged updates behave correctly.
- ECG strips, Light/Dark theme, pinch zoom and panning work on the actual Android WebView.
- Auscultation, drawer, keyboard and existing student data remain intact.
