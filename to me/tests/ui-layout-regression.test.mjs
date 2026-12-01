import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read=(path)=>readFileSync(new URL(path,import.meta.url),"utf8");
const index=read("../index.html"),layout=read("../css/shbace-ui-layout-fixes.css"),theme=read("../js/ecg/shbace-ecg-theme.css"),auscultation=read("../js/auscultation/shbace-integrated.css");
test("splash backdrop uses atmospheric CSS only and cannot duplicate the poster",()=>{
 assert.match(index,/css\/shbace-ui-layout-fixes\.css/);
 const bundleLate=index.indexOf('css/bundle-late.css'),fixes=index.indexOf('css/shbace-ui-layout-fixes.css');
 assert.ok(fixes>bundleLate);
 const backdrop=layout.slice(layout.indexOf("#startupSplash .splash-backdrop{"));
 assert.match(backdrop,/background-image:[\s\S]*radial-gradient/);
 assert.doesNotMatch(backdrop,/var\(--splash-bg\)/);
 assert.match(backdrop,/background-color:#030b1f/);
});
test("Study Timer welcome group is raised while its overlay remains full-card",()=>{
 assert.match(layout,/\.rs\.tm \.tm-intro \.ti-in\{[\s\S]*translateY\(clamp\(-100px,-7vh,-56px\)\)/);
});
test("ECG route content uses the full app canvas without inherited gutters",()=>{
 assert.match(theme,/#phoneContent>\.screen\.app-shell:has\(\.shb-ecg-route\)\{[\s\S]*padding-left:0!important;[\s\S]*padding-right:0!important/);
 assert.match(theme,/\.app-scroll:has\(\.shb-ecg-route\)\{[\s\S]*max-width:none!important;[\s\S]*padding-left:0!important/);
 assert.match(theme,/#shbEcgOriginalRoot#shbEcgOriginalRoot \.ecg-main\{[\s\S]*padding:10px 12px 30px!important/);
 assert.match(theme,/#phoneContent \.shb-ecg-route>\.backb\{[\s\S]*position:relative!important/);
});
test("ECG chest-electrode markers are compact circles and V6 has no connector stub",()=>{
 assert.match(theme,/body-marker\{[\s\S]*width:22px!important;[\s\S]*height:22px!important;[\s\S]*border-radius:50%!important/);
 assert.match(theme,/body-marker\[data-title="V6"\]::before\{[\s\S]*content:none!important/);
});
test("ECG lessons use an interactive summary card rather than a frame around the expanded lesson",()=>{
 assert.match(theme,/details\.cell-ap-module\{[\s\S]*overflow:visible!important;[\s\S]*border:0!important/);
 assert.match(theme,/details\.cell-ap-module>summary\{[\s\S]*border:1px solid[\s\S]*border-radius:15px/);
 assert.match(theme,/details\.cell-ap-module>summary>em\{[\s\S]*background:linear-gradient/);
 assert.match(theme,/details\.cell-ap-module\[open\]>:not\(summary\)\{[\s\S]*padding-inline:12px!important/);
});
test("Auscultation mobile viewer loses only its outer frame and teaching text receives side spacing",()=>{
 assert.match(auscultation,/@media\(max-width:540px\)\s*\{[\s\S]*\.shb-ausc-layout \.library-viewer\{[\s\S]*border:0!important;[\s\S]*border-radius:0!important;[\s\S]*box-shadow:none!important/);
 assert.match(auscultation,/\.shb-ausc-layout \.teaching-card\{[\s\S]*width:100%!important;[\s\S]*padding:18px 16px 16px!important/);
 assert.match(auscultation,/\.shb-ausc-layout \.teaching-quick\{\s*padding:10px 12px!important/);
});
