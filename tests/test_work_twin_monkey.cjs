// Both desktop entries use the same cosmetic mascot renderer.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const source=fs.readFileSync(path.join(root,'shell/app.js'),'utf8');
const css=fs.readFileSync(path.join(root,'shell/styles.css'),'utf8');
const html=fs.readFileSync(path.join(root,'shell/index.html'),'utf8');
const elements=new Map();
const $=id=>{if(!elements.has(id))elements.set(id,{dataset:{},removeAttribute(name){delete this.dataset[name.replace('data-','')];}});return elements.get(id);};
let reduced=false,nextId=0;
const timers=new Map();
const state={petInteractionToken:0,petInteractionTimer:null,petInteractionResolve:null};
const ctx={state,$,window:{matchMedia:()=>({matches:reduced}),setTimeout:fn=>{timers.set(++nextId,fn);return nextId;},clearTimeout:id=>timers.delete(id)}};
vm.createContext(ctx);
vm.runInContext(source.slice(source.indexOf('const PET_POSES'),source.indexOf('function invokeDesktop')),ctx);
const tick=()=>{const [id,fn]=timers.entries().next().value;timers.delete(id);fn();};
async function test(){
  const wave=ctx.playPetInteraction(['hello','nod','idle'],380);await new Promise(setImmediate);
  assert.equal($('petCharacter').dataset.frame,'hello');assert.equal($('brandMonkey').dataset.frame,'hello');
  tick();assert.equal($('brandMonkey').dataset.frame,'nod');tick();tick();await wave;
  assert.equal(timers.size,0);assert.equal($('petCharacter').dataset.frame,'idle');
  const pending=ctx.playPetInteraction(['hello','peek'],380);await new Promise(setImmediate);
  ctx.stopPetInteraction();await pending;assert.equal(timers.size,0);assert.equal($('brandMonkey').dataset.frame,'idle');
  reduced=true;await ctx.playPetInteraction(['hello']);assert.equal(timers.size,0);
  const art=fs.readFileSync(path.join(root,'shell/orchard.js'),'utf8');
  for(const entry of [html,fs.readFileSync(path.join(root,'shell/en/index.html'),'utf8')]){
    assert.equal((entry.match(/id="brandMonkey"/g)||[]).length,1,'one dashboard portrait');
    assert.equal((entry.match(/id="petCharacter"/g)||[]).length,1,'one desktop tree');
    assert.equal((entry.match(/class="tree-fruit" hidden/g)||[]).length,5,'bounded fruit overlay');
    assert.match(entry,/class="tree-companion"><span class="tree-monkey-sprite"/);
    assert.match(entry,/<script src="\/shell\/orchard\.js" defer><\/script>/);
    assert.doesNotMatch(entry+art+css,/(?:monkey-banana-2026-09-07|monkex-coins-2026-09-07)\/[^"']+\.png|zinx-monkey-imagegen-v2\.png/,'live artwork comes from the renderer');
  }
  assert.ok(!/zinx-monkey-left-.*png|data-pet-frame/.test(html+source));
  assert.ok(!(html+source+css).includes('zinx-monkey.svg'));
  assert.match(css,/@media\(prefers-reduced-motion:reduce\).*animation:none!important/);
  assert.match(fs.readFileSync(path.join(root,'scripts/build_monkex_release.py'),'utf8'),/WEB_FILES\s*=\s*\[[^\]]*"orchard\.js"/,'release includes the shared renderer');
  assert.match(css,/\.monkey-art\[data-frame=hello\] \.orchard-monkey/);
  assert.ok(!css.includes('pet-working'),'remove the old whole-body continuous bounce');
  assert.match(source,/petCharacter"\)\.dataset\.running=String\(activity\.running\)/);
  assert.match(css,/\.tree-companion,\.tree-monkey-sprite\{display:block;position:absolute;inset:0/);
  assert.ok(!/\.tree-companion\{display:none/.test(css),'show the climber when resting, including reduced motion');
  assert.ok(art.includes('reduce.matches')&&art.includes('cancelAnimationFrame(frame)'));
  const atlas=fs.readFileSync(path.join(root,'shell/assets/monkey-run-2026-09-07/run-atlas.png'));
  assert.equal(atlas[25],6);assert.equal(atlas.readUInt32BE(16),256);assert.equal(atlas.readUInt32BE(20),64);
  const frameQA=JSON.parse(fs.readFileSync(path.join(root,'shell/assets/monkey-run-2026-09-07/frame-qa.json')));
  assert.equal(frameQA.frames.length,4);assert.ok(frameQA.frames.every(f=>f.marker_pixels===0&&f.key_pixels===0));
}
test().then(()=>console.log('PASS: shared dashboard/tree renderer, pose sequence, cancellation, reduced motion and bounded fruit overlay')).catch(e=>{console.error(e);process.exitCode=1;});
