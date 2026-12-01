import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const read = (path) => readFileSync(resolve(here, path), 'utf8');

const app = read('../js/04-app-main.js');
const androidPatch = read('../js/31-android-v13.js');

function block(source, start, end) {
  const from = source.indexOf(start);
  assert.notEqual(from, -1, 'missing block start: ' + start);
  const to = source.indexOf(end, from + start.length);
  assert.notEqual(to, -1, 'missing block end: ' + end);
  return source.slice(from, to);
}

test('Grade 5 is never preselected for a new onboarding session', () => {
  assert.doesNotMatch(
    androidPatch,
    /setItem\(['"]shbace_onboarding_v3_grade['"],\s*['"]5['"]\)/,
    'Android must not write Grade 5 as a default'
  );
  assert.doesNotMatch(
    androidPatch,
    /selectedGrade\s*=\s*Number\(localStorage\.getItem\(['"]shbace_onboarding_v3_grade['"]\)\)\s*\|\|\s*5/,
    'Android must not silently select Grade 5 when no grade is saved'
  );

  const route = block(app, 'function routeAfterSplash(){', 'function restartFirstRun()');
  assert.match(route, /const complete=onboardingDone\(\)/);
  assert.match(route, /if\(complete\)\{try\{const g=Number\(localStorage\.getItem\(OB_GRADE_KEY\)\)/);
  assert.match(route, /else\{selectedGrade=null;try\{localStorage\.removeItem\(OB_GRADE_KEY\)/);
});

test('The grade staircase animates every preceding step up to Grade 5', () => {
  assert.match(app, /const heights=\[62,94,126,158,190\]/);
  assert.match(app, /for\(let i=1;i<=n;i\+\+\)/);
  assert.match(app, /Climbing… Grade \$\{i\} of \$\{n\}/);
  assert.match(app, /You reached Grade \$\{n\}/);
});
