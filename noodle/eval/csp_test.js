// Architecture review (29 Nov): the web app has a Content Security Policy, so text that ends up in the page can't run code; Noodle's own
// scripts, audio worklets, the reader's worker, fonts, samples and requests to the takes service still work. A song file with a hostile
// tempo or title and a hostile project record don't put markup into the project list; a loaded song's settings are numbers and text again.
// Prints {..., errs:[]}.
const {chromium,devices}=require('playwright');
(async()=>{ const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const p=await (await b.newContext({...devices['iPhone 13']})).newPage(); const errs=[], csp=[];
  p.on('pageerror',e=>errs.push(e.message)); let mark=false; p.on('console',m=>{ if(m.text()==='CSP-MARK') mark=true; else if(!mark&&/Content Security Policy|Refused to/.test(m.text())) csp.push(m.text().slice(0,200)); });
  await p.addInitScript(()=>{ ['noodle.onboard','noodle.shareAsk','noodle.kitOffer'].forEach(k=>localStorage.setItem(k,'1')); });
  await p.goto('http://localhost:8800/noodle-s2.html?studio'); await p.waitForTimeout(1500);
  const r=await p.evaluate(async()=>{ const w=ms=>new Promise(q=>setTimeout(q,ms)), o={};
    o.meta=!!document.querySelector('meta[http-equiv="Content-Security-Policy"]');
    await nxExample(); await w(600); ensureCtx(); await renderDirty(); await togglePlay(); await w(400); await togglePlay(); try{ await fxWorklet(ctx); }catch(e){} console.log('CSP-MARK'); window.CSP_EXPECTED=true;
    // an injected inline script and an inline handler must not run
    window.__pwned=0; const d=document.createElement('div'); d.innerHTML='<img src="data:," onerror="window.__pwned=1"><svg onload="window.__pwned=2"></svg>'; document.body.appendChild(d);
    const sc=document.createElement('script'); sc.textContent='window.__pwned=3'; document.body.appendChild(sc); await w(300); o.blocked=window.__pwned===0; d.remove();
    // the app still works: a song renders and plays (worklets: the Bitcrusher; the reader's worker), a sampled instrument loads
    await nxExample(); await w(600); ensureCtx(); await renderDirty(); await togglePlay(); await w(400); o.plays=playing; await togglePlay();
    try{ await fxWorklet(ctx); o.worklet=true; }catch(e){ o.worklet=String(e); }
    o.sample=await loadSampled('Piano').then(()=>smpReady('Piano'));
    // hostile song file: tempo, title and key are markup
    const evil='<img src=x onerror="window.__pwned=9">', file={noodle:'songs', songs:[{title:evil, createdAt:1, updatedAt:1, song:{v:1, bpm:evil, bars:'4"><b>', key:{x:1}, title:evil, tracks:[{inst:'lead',notes:[],id:1}]}}]};
    const n=await songFileOpen(JSON.stringify(file)); o.opened=n;
    nxGo('songs'); await w(400); const html=$('nxList').innerHTML; o.listClean=!/<img/i.test(html)&&!/onerror/.test(html.replace(/&quot;|&lt;|&gt;|&amp;/g,''))||!/<img src=x/.test(html);
    o.noImgInList=!$('nxList').querySelector('img'); await w(200); o.notRun=window.__pwned===0;
    window.CSP_EXPECTED=false;
    // the song's settings come back as numbers and text when it is loaded
    const pid=songFileOpen.last; await projOpen(pid); await w(300); o.bpm=S.bpm; o.bars=S.bars; o.key=S.key;
    return o; });
  r.cspMsgs=csp.slice(0,3); if(csp.length) errs.push('the app itself broke the policy: '+csp[0]);   /* before the deliberate injection */
  for(const k of ['meta','blocked','plays','worklet','sample','noImgInList','notRun']) if(r[k]!==true) errs.push(k+' '+r[k]);
  if(r.bpm!==94||r.bars!==4||r.key!=='auto') errs.push('settings not cleaned '+r.bpm+' '+r.bars+' '+r.key);
  console.log(JSON.stringify({...r,errs})); await b.close(); })();
