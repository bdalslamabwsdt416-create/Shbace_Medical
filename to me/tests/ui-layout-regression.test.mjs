import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read=(path)=>readFileSync(new URL(path,import.meta.url),"utf8");
const index=read("../index.html"),layout=read("../css/shbace-ui-layout-fixes.css"),theme=read("../js/ecg/shbace-ecg-theme.css"),auscultation=read("../js/auscultation/shbace-integrated.css"),auscultationLibrary=read("../js/55-android-auscultation-library.js"),ecgUi=read("../js/ecg/shbace-ecg-ui.js"),ecgLibrary=read("../js/56-android-ecg-library.js"),scene=read("../js/ecg/scene.js"),ecgEducation=read("../js/ecg/ecg-education-lab.js"),ecgHeart=read("../js/ecg/ecg-heart.js"),rhythmHeart=read("../js/ecg/rhythm-heart.js"),ecgTemplate=read("../js/ecg/template.html");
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
test("all app pages use the wide frame while ECG restores its original full-width route",()=>{
 assert.ok(layout.includes("body.app-mode #phoneContent>.screen.app-shell{"));
 assert.ok(layout.includes("body.app-mode #phoneContent>.screen.app-shell>.app-scroll{"));
 assert.ok(layout.includes("max-width:none!important;"));
 assert.ok(layout.includes("padding-left:0!important;"));
 assert.ok(layout.includes("padding-right:0!important;"));
 assert.ok(layout.includes("body.app-mode #phoneContent>.screen.app-shell>.app-scroll>.rs{"));
 assert.ok(layout.includes("padding-left:12px!important;"));
 assert.ok(layout.includes("padding-right:12px!important;"));
 assert.ok(theme.includes("body.app-mode #phoneContent>.screen.app-shell:has(.shb-ecg-route){padding-left:0!important;padding-right:0!important}"));
 assert.ok(theme.includes("#phoneContent .shb-ecg-route{display:block!important;width:100%!important;max-width:none!important;"));
 assert.ok(theme.includes("margin:10px 12px 16px!important"));
 assert.ok(theme.includes("#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main{width:100%!important;max-width:none!important;min-width:0!important;margin:0!important;padding:10px 12px 30px!important"));
 assert.ok(!auscultationLibrary.includes(".app-scroll{margin-left:-16px;margin-right:-16px"));
 assert.ok(auscultationLibrary.includes(".phone .shb-ausc-pack-page.is-library{padding:0}"));
 assert.ok(auscultation.includes(".shb-ausc-layout{width:100%;max-width:1480px;margin:0 auto;padding:8px 10px 22px"));
});
test("ECG thorax exposes true front, back and side model views",()=>{
 for(const view of ["front","back","side"])assert.match(ecgTemplate,new RegExp('data-thorax-view="'+view+'"'));
 assert.match(ecgEducation,/thorax\?\.setView\(button\.dataset\.thoraxView\)/);
 assert.match(ecgEducation,/onView:view=>updateThoraxViewUI\(view\)/);
 assert.match(scene,/this\.isBack=next==='back'/);
 assert.match(scene,/if\(next==='side'\)this\.camera\.position\.set\(d,\.05,0\);else this\.camera\.position\.set\(0,\.05,/);
 assert.match(scene,/const view=Math\.abs\(offset\.x\)>Math\.abs\(offset\.z\)\*1\.15\?'side':offset\.z<0\?'back':'front'/);
 assert.match(scene,/const facing=direction\.dot\(p\.normal\)>.2/);
 assert.match(scene,/const visible=p\.system===this\.system&&this\.pointsVisible&&facing/);
 const electrodeDefinitions=ecgEducation.slice(ecgEducation.indexOf("const ELECTRODES = ["),ecgEducation.indexOf("const METHOD_DATA ="));
 assert.ok(electrodeDefinitions.length>0,"the ECG electrode definitions are available for review");
 assert.doesNotMatch(electrodeDefinitions,/,s*backs*:s*true/,"standard 12-lead chest electrodes stay on the anterior chest");
});
test("the two ECG heart models retain distinct real 3D back views",()=>{
 assert.match(ecgTemplate,/data-heart-view="back"/);
 assert.match(ecgTemplate,/data-rhythm-view="back"/);
 assert.match(ecgHeart,/view==='back'\?-6\.5/);
 assert.match(rhythmHeart,/view==='back'\?-6\.7/);
});
test("ECG chest-electrode markers restore the natural 32px circle and V6 has no connector stub",()=>{
 assert.match(theme,/body-marker\{[\s\S]*width:32px!important;[\s\S]*min-width:32px!important;[\s\S]*height:32px!important;[\s\S]*min-height:32px!important;[\s\S]*border-radius:50%!important/);
 assert.match(scene,/width:onModel\?32:labelWidth\(p\.code\)/);
 assert.match(scene,/const halfWidth=row\.width\/2,halfHeight=16;const centerX=[^;]+,centerY=[^;]+;row\.el\.style\.width=row\.width\+'px';row\.el\.style\.height='32px';row\.el\.style\.left=centerX\+'px';row\.el\.style\.top=centerY\+'px'/);
 assert.doesNotMatch(theme,/width:22px!important/);
 assert.match(theme,/body-marker\[data-title="V6"\]::before\{[\s\S]*content:none!important/);
});
test("Measurement Lab header title and 12-lead descriptor stay together",()=>{
 assert.match(ecgUi,/measurement-card-head \.measurement-paper-heading > :is\(span,strong\)\{[\s\S]*flex:0 0 auto!important/);
 assert.doesNotMatch(ecgUi,/measurement-card-head :is\(span,strong\)\{[^}]*flex:1 1 150px/);
 assert.match(ecgUi,/measurement-paper-heading>strong\{color:#f3f8ff!important/);
 assert.match(ecgUi,/measurement-paper-heading>span\{color:#b8cce0!important/);
});
test("ECG Changes questions and section labels are white across all patterns",()=>{
 assert.match(ecgUi,/\.ecg-change-explanation>h3[\s\S]*color:#fff!important/);
 assert.match(ecgUi,/\.ecg-change-detail>strong[\s\S]*color:#fff!important/);
 assert.match(ecgUi,/#ecg-change-question\{[\s\S]*color:#fff!important/);
 assert.match(ecgUi,/\.ecg-change-answer\{color:#fff!important/);
});
test("ECG thorax markers restore the natural 32px circle with an expanded touch target",()=>{
 assert.match(theme,/body-marker\{[\s\S]*width:32px!important;[\s\S]*min-width:32px!important;[\s\S]*height:32px!important;[\s\S]*min-height:32px!important;[\s\S]*border-radius:50%!important/);
 assert.match(theme,/body-marker::after\{[\s\S]*inset:-8px/);
 assert.match(scene,/width:onModel\?32:labelWidth\(p\.code\)/);
 assert.match(scene,/const halfWidth=row\.width\/2,halfHeight=16;const centerX=[^;]+,centerY=[^;]+;row\.el\.style\.width=row\.width\+'px';row\.el\.style\.height='32px';row\.el\.style\.left=centerX\+'px';row\.el\.style\.top=centerY\+'px'/);
});
test("Heart and lung auscultation point markers stay circular despite the shared 42px button minimum",()=>{
 assert.match(auscultation,/#point-labels \.body-marker\{[\s\S]*min-height:27px!important;[\s\S]*height:27px!important;[\s\S]*aspect-ratio:1\/1!important;[\s\S]*border-radius:50%!important/);
});
test("New ECG categories reset the same app scroller to its top while route history remains separate",()=>{
 assert.match(ecgLibrary,/function scrollEcgViewportTop\(\)[\s\S]*app-shell>\.app-scroll:not\(\.pg-ghost\)/);
 assert.match(ecgLibrary,/function openCategory\(id\)[\s\S]{0,1600}scrollEcgViewportTop\(\)/);
 assert.match(ecgLibrary,/function openInterpretationSubcategory\(id\)[\s\S]{0,1000}scrollEcgViewportTop\(\)/);
 assert.match(ecgLibrary,/function showHome\(\)[\s\S]{0,700}scrollEcgViewportTop\(\)/);
 assert.match(ecgLibrary,/function showInterpretationList\(\)[\s\S]{0,700}scrollEcgViewportTop\(\)/);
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


test("ECG selected marker glows through its electrode label without a colored fill or outer halo",()=>{
 const glow=theme.slice(theme.indexOf("/* ECG electrode selection:"));
 assert.ok(glow.length>0,"electrode selection override exists");
 const selected=glow.match(/#shbEcgOriginalRoot[^{}]*\.body-marker\.electrode-focused\s*\{\s*color:#a8e6bc!important;[\s\S]*?text-shadow:[^;]+;/);
 assert.ok(selected,"focused electrode glyph rule exists");
 assert.match(selected[0],/color:#a8e6bc!important/);
 assert.match(selected[0],/rgba\(62,210,130,\.62\)/);
 assert.doesNotMatch(selected[0],/rgba\(91,218,255/);
 assert.match(glow,/background:#152b32e8!important/);
 assert.doesNotMatch(glow,/background:#(?:146f82|8b314b|315e78)/);
 assert.doesNotMatch(glow,/box-shadow:0 0 0/);
});


test("Heart-rate practice New control is aligned with its title and keeps the randomized-tracing hook",()=>{
 const head='<div class="ecg-foundation-card-head hr-practice-header">';
 const row='<div class="hr-practice-title-row">';
 const heading='<h3>Calculate heart rate — four methods</h3>';
 const button='<button type="button" id="hr-method-new" class="hr-new-button" aria-label="Generate a new randomized ECG tracing">';
 const description='<p>Practise on an unsolved ECG paper. Use New for a different randomized tracing, then calculate the rate yourself.</p>';
 assert.ok(ecgTemplate.includes(head),"dedicated heart-rate practice header exists");
 const rowAt=ecgTemplate.indexOf(row),headingAt=ecgTemplate.indexOf(heading),buttonAt=ecgTemplate.indexOf(button);
 assert.ok(rowAt>=0&&headingAt>rowAt&&buttonAt>headingAt,"New follows the section heading on the same title row");
 assert.ok(ecgTemplate.includes(button)&&ecgTemplate.includes("<span>New</span>"),"New keeps its existing button id and accessible label");
 assert.ok(ecgTemplate.includes(description),"practice instructions remain unchanged");
 assert.ok(theme.includes(".hr-practice-title-row .hr-new-button")&&theme.includes("border-radius:999px!important"),"runtime uses the pill-shaped New control");
 assert.ok(theme.includes(".hr-practice-title-row .hr-new-button svg")&&theme.includes("stroke:currentColor"),"runtime styles the refresh icon");
});


test("ECG electrode pointer/focus states never restore the legacy pale ring or hover badge",()=>{
 assert.match(theme,/#shbEcgOriginalRoot#shbEcgOriginalRoot \.ecg-main #ecg-thorax-points \.body-marker:is\(:hover,:focus,:focus-visible,:active\)\{[\s\S]*outline:0!important;[\s\S]*outline-offset:0!important/);
 assert.match(theme,/#shbEcgOriginalRoot#shbEcgOriginalRoot \.ecg-main #ecg-thorax-points \.body-marker:is\(:hover,:focus-visible\)::after\{[\s\S]*content:none!important;[\s\S]*display:none!important/);
 assert.match(theme,/\.body-marker\.electrode-focused\s*\{[\s\S]*color:#a8e6bc!important;[\s\S]*text-shadow:/);
});
