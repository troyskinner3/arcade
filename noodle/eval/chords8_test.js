// Owner, 4 Dec (PADS.md): Chord pads show the key's 7 chords (the diminished one named "Bdim") plus one common chord from outside the
// key, subtly tinted, 4 across like the note pads (the first four on the bottom row). Major key: the flat seven (B♭ in C); minor key:
// the fifth as a major chord (E in A minor). The outside chord plays, records and renders as that chord. Prints {..., errs:[]}.
const {chromium,devices}=require('playwright');
(async()=>{ const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const p=await (await b.newContext({...devices['iPhone 13']})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ ['noodle.onboard','noodle.shareAsk','noodle.kitOffer'].forEach(k=>localStorage.setItem(k,'1')); });
  await p.goto('http://localhost:8800/noodle-s2.html?studio'); await p.waitForTimeout(1200);
  const r=await p.evaluate(async()=>{ const w=ms=>new Promise(q=>setTimeout(q,ms)), o={}, pcs=a=>a.map(m=>((m%12)+12)%12).join(',');
    const open=async(key,scale)=>{ if(tapIn) tapClose(); await projNew(); S.bpm=120; S.bars=2; S.key=key; S.scale=scale; keyCache=null; scaleCache=null; const t=mkTrack('keys',{id:S.nextId++}); S.tracks.push(t); renderTracks(); ensureCtx(); await tapOpen('chords',s2LaneId(t)); await w(300); return tapIn; };
    let T=await open('0','major'); o.cNames=T.pads.map(c=>c.name).join(' '); o.cOut=pcs(padChord(T,T.pads[7].root,T.pads[7].cq)); o.cDim=pcs(padChord(T,T.pads[6].root));
    const btns=[...document.querySelectorAll('#tapIn .ti-pad')]; o.tinted=btns.filter(b=>b.classList.contains('ti-out')).map(b=>b.textContent).join(); o.perRow=document.querySelectorAll('#tapIn .ti-half')[0].children.length;
    o.bottom=[...document.querySelectorAll('#tapIn .ti-half')[1].children].map(b=>b.textContent).join(' ');
    T=await open('9','minor'); o.aNames=T.pads.map(c=>c.name).join(' '); o.aOut=pcs(padChord(T,T.pads[7].root,T.pads[7].cq));
    // record the outside chord: kept as E major
    const pad=i=>document.querySelector(`#tapIn .ti-pad[data-i="${i}"]`), ev=(el,type)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:1,isPrimary:true}));
    tapRec(); for(let i=0;i<600&&!(T.state==='take'&&ctx.currentTime>T.start+0.1);i++) await w(10);
    ev(pad(7),'pointerdown'); await w(400); ev(pad(7),'pointerup'); await w(200); tapStopTake(); await w(400);
    const n=T.tr&&T.tr.notes[0]; o.recorded=n?{cq:n.cq, tones:pcs(notePitches(T.tr,n))}:null;
    T.tr.chordType='seventh'; o.seventh=n?pcs(notePitches(T.tr,n)):null; delete T.tr.chordType; tapClose();
    return o; });
  const want=(c,m)=>{ if(!c) errs.push(m); };
  want(r.cNames==='C Dm Em F G Am Bdim B♭','C major names: '+r.cNames); want(r.cOut==='10,2,5','B♭ chord: '+r.cOut); want(r.cDim==='11,2,5','Bdim: '+r.cDim);
  want(r.tinted==='B♭','tinted: '+r.tinted); want(r.perRow===4&&r.bottom==='C Dm Em F','layout: '+r.perRow+' / '+r.bottom);
  want(r.aNames==='Am Bdim C Dm Em F G E','A minor names: '+r.aNames); want(r.aOut==='4,8,11','E major: '+r.aOut);
  want(r.recorded&&r.recorded.cq==='M'&&r.recorded.tones==='4,8,11','recorded: '+JSON.stringify(r.recorded)); want(r.seventh==='4,8,11,2','E7 with the seventh chord shape: '+r.seventh);
  console.log(JSON.stringify({...r,errs})); await b.close(); })();
