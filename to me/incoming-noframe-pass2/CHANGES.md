# noframe pass 2 — drop-in replacements (same paths as the original zip)
1. js/ecg/shbace-ecg-ui.js — only change: new "Pass 2" CSS appended at the END of the NOFRAME template string (before the closing backtick).
2. js/auscultation/heart/teaching.css and lung/teaching.css — last "noframe" section replaced (rest unchanged; both files stay identical).
   Verified against GitHub main: in-app, Auscultation runs under js/auscultation/shbace-integrated.css (theme vars --sa-*), which re-adds
   a background on .guide-section with !important; the new selectors are specific enough to win. No colour overrides (theme already handles dark/light).
Checks run: node --check on the JS; class audit of the ECG markup+CSS on branch feat/android-ecg-library-20261129 (545 classes used, 11 text-container candidates left after pass 2; the remaining uncovered classes are buttons, tabs, figures and state classes, kept on purpose). Not run: any visual test.
