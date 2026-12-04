// Owner, 4 Dec: Note pads play as long as they're held, like a MIDI keyboard: the live note sounds until the finger lifts, and in a take
// each note is as long as its pad was held (to the nearest 16th, at least one); a pad still held when the take stops lasts to the end.
// Before, every tap played a fixed short note and the part's notes lasted until the next tap. Prints {..., errs:[]}.
const {chromium,devices}=require('playwright');
(async()=>{ const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const p=await (await b.newContext({...devices['iPhone 13']})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ ['noodle.onboard','noodle.shareAsk','noodle.kitOffer'].forEach(k=>localStorage.setItem(k,'1')); });
  await p.goto('http://localhost:8800/noodle-s2.html?studio'); await p.waitForTimeout(1200);
  const r=await p.evaluate(async()=>{ const w=ms=>new Promise(q=>setTimeout(q,ms)), o={};
    const ev=(el,type)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:1,isPrimary:true}));
    await projNew(); S.bpm=120; S.bars=2; S.key='0'; S.scale='major'; keyCache=null; scaleCache=null; const lead=mkTrack('lead',{id:S.nextId++,sound:'Saw'}); S.tracks.push(lead); renderTracks(); ensureCtx();
    await tapOpen('notes',s2LaneId(lead)); await w(300); const T=tapIn, pad=i=>document.querySelector(`#tapIn .ti-pad[data-i="${i}"]`);
    // live, outside a take: the note keeps sounding while held, stops when lifted
    let rels=0; const lv=leadNote; window.leadNote=(...a)=>{ const f=lv(...a); return ()=>{ rels++; f(); }; };
    ev(pad(0),'pointerdown'); await w(400); o.heldLive=T.held&&T.held.size===1&&rels===0; ev(pad(0),'pointerup'); await w(50); o.liftedLive=T.held.size===0&&rels===1;
    // a take: count-in, then hold pad 0 for 0.75 s (6 sixteenths at 120), tap pad 2 briefly, hold pad 4 through Stop
    tapRec(); for(let i=0;i<600&&!(T.state==='take'&&ctx.currentTime>T.start+0.1);i++) await w(10);
    ev(pad(0),'pointerdown'); await w(750); ev(pad(0),'pointerup'); await w(250); ev(pad(2),'pointerdown'); await w(40); ev(pad(2),'pointerup'); await w(300);
    ev(pad(4),'pointerdown'); await w(400); tapStopTake(); await w(400); ev(pad(4),'pointerup'); await w(100);
    window.leadNote=lv; const tr=T.tr, ns=(tr&&tr.notes||[]).slice().sort((a,b)=>a.s-b.s); o.notes=ns.map(n=>({s:n.s,l:n.l,p:n.p})); o.len=tr&&tr.len;
    o.pads=[0,2,4].map(i=>T.pads[i].p); tapClose(); return o; });
  if(!r.heldLive) errs.push('live note did not keep sounding while held'); if(!r.liftedLive) errs.push('live note not released on lift');
  const n=r.notes; if(n.length!==3) errs.push('expected 3 notes, got '+JSON.stringify(n));
  else { if(n[0].l<5||n[0].l>7) errs.push('held note length '+n[0].l+' (want about 6)'); if(n[1].l!==1) errs.push('quick tap length '+n[1].l+' (want 1)');
    if(n[2].s+n[2].l!==r.len*16) errs.push('held through Stop should reach the end: '+JSON.stringify(n[2])+' len '+r.len); }
  console.log(JSON.stringify({...r,errs})); await b.close(); })();
