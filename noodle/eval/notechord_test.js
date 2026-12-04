// Owner, 4 Dec: Note pads on Keys (chords: Triad) played one note live, but the recorded part played chords. Now a note pad on an
// instrument that plays chords sounds the chord live too; Lead and Bass stay single notes. Prints {..., errs:[]}.
const {chromium,devices}=require('playwright');
(async()=>{ const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const p=await (await b.newContext({...devices['iPhone 13']})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ ['noodle.onboard','noodle.shareAsk','noodle.kitOffer'].forEach(k=>localStorage.setItem(k,'1')); });
  await p.goto('http://localhost:8800/noodle-s2.html?studio'); await p.waitForTimeout(1200);
  const r=await p.evaluate(async()=>{ const w=ms=>new Promise(q=>setTimeout(q,ms)), o={}; ensureCtx();
    const ev=(el,type)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:1,isPrimary:true}));
    let got=null; const pv=padVoice; window.padVoice=(T,ps,...a)=>{ got=ps.slice(); return pv(T,ps,...a); };
    for(const inst of ['keys','pad','lead','bass']){ await projNew(); S.key='0'; S.scale='major'; keyCache=null; scaleCache=null; const t=mkTrack(inst,{id:S.nextId++}); S.tracks.push(t); renderTracks();
      await tapOpen('notes',s2LaneId(t)); await w(250); got=null; const pad=document.querySelector('#tapIn .ti-pad[data-i="0"]'); ev(pad,'pointerdown'); await w(50); ev(pad,'pointerup');
      o[inst]=got?got.length:0; tapClose(); await w(100); }
    window.padVoice=pv; return o; });
  if(r.keys!==3||r.pad!==3) errs.push('chord instruments should play 3 notes: '+JSON.stringify(r)); if(r.lead!==1||r.bass!==1) errs.push('lead / bass should play 1 note: '+JSON.stringify(r));
  console.log(JSON.stringify({...r,errs})); await b.close(); })();
