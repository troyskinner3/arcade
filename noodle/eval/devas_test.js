// "Test as" Free / Pro (owner, 5 Dec: at the bottom of More, in TestFlight builds too; before only builds run from Xcode): switches the
// whole app at once, and the pressed button is what the app is using; hidden and ignored in App Store builds, even if a choice was stored.
const {chromium,devices}=require('playwright');
(async()=>{ const b=await chromium.launch(); const errs=[], out={};
  const run=async flag=>{ const c=await b.newContext({...devices['iPhone 13']}); await c.addInitScript(f=>{ if(f) window[f]=true; }, flag); const p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message));
    await p.goto('http://localhost:8800/noodle-s2.html?studio'); await p.waitForTimeout(900); return p; };
  for(const flag of ['NOODLE_DEV','NOODLE_TESTER']){
    const p=await run(flag), o=out[flag]={};
    o.shown=await p.evaluate(()=>!$('nxDevC').hidden&&!$('nxDevG').hidden&&$('nxDevC').nextElementSibling.classList.contains('nx-foot'));   /* at the bottom */
    o.startFree=await p.evaluate(()=>[isPro(), document.querySelector('#nxDev [data-dv="free"]').getAttribute('aria-pressed')]);
    await p.evaluate(()=>document.querySelector('#nxDev [data-dv="pro"]').click());
    o.pro=await p.evaluate(()=>[isPro(), proLocked('Glass'), /Testing/.test($('nxProS').textContent), document.querySelector('#nxDev [data-dv="pro"]').getAttribute('aria-pressed')]);
    await p.evaluate(()=>document.querySelector('#nxDev [data-dv="free"]').click());
    o.free=await p.evaluate(()=>{ PRO.owned=true; return [isPro(), proLocked('Glass')]; });   /* Free even with a real purchase */
    await p.evaluate(()=>document.querySelector('#nxDev [data-dv="pro"]').click());
    await p.reload(); await p.waitForTimeout(900); o.kept=await p.evaluate(()=>isPro());
    await p.context().close(); }
  const r=await run(null); out.release=await r.evaluate(()=>{ localStorage.setItem('noodle.devAs','pro'); return [isPro(), $('nxDevC').hidden, $('nxDevG').hidden]; });
  const want={shown:true,startFree:[false,'true'],pro:[true,false,true,'true'],free:[false,true],kept:true};
  for(const f of ['NOODLE_DEV','NOODLE_TESTER']) for(const k in want) if(JSON.stringify(out[f][k])!==JSON.stringify(want[k])) errs.push(f+' '+k+': '+JSON.stringify(out[f][k]));
  if(JSON.stringify(out.release)!=='[false,true,true]') errs.push('App Store build: '+JSON.stringify(out.release));
  console.log(JSON.stringify(out),errs); await b.close(); })();
