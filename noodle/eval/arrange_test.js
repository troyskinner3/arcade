// Finish song on one short loop (owner, 4-5 Dec: "the snippet is a seed"; "feel limitless"): about 16 bars in one of five shapes (Build-up,
// Half-time verse, Intro first, Hook first, Breakdown and drop), picked at random, with Another version. The example song (2 bars) with
// Build-up forced: Verse 0-8 / Chorus 8-16; the loop as made in the chorus; lighter verse drums (quarter-note hats), the Bell hook from bar 5,
// a fill in bar 8, the Low pass on the verse, a riser and an impact, a crash, the pad layer; its own whooshes once per section; the verse
// darker than the chorus; one Undo. Every shape: its sections, 16 bars, no overlapping parts, each section's treatment. Another version: a
// different shape, Undo still goes back to the loop. A loop with nothing missing gets the button; a 3-bar loop becomes 15 bars, an 8-bar loop 24; the owner's
// seed (four 1-bar drum parts, 5 Dec) and a looping part followed by another part: no parts overlap. Prints {..., errs:[]}.
const {chromium,devices}=require('playwright');
(async()=>{ const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const p=await (await b.newContext({...devices['iPhone 13']})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ ['noodle.onboard','noodle.shareAsk','noodle.kitOffer'].forEach(k=>localStorage.setItem(k,'1')); });
  await p.goto('http://localhost:8800/noodle-s2.html?studio'); await p.waitForTimeout(1200);
  const r=await p.evaluate(async()=>{ const w=ms=>new Promise(q=>setTimeout(q,ms)), out={};
    const snd=d=>(S.kit.slots.find(x=>x.id===d)||{sound:d}).sound, on=(t,a,b2)=>(t.off||0)>=a*16&&(t.off||0)+(t.len||1)*16<=b2*16;
    const secsOf=()=>(S.secs||[]).map(x=>x.name+':'+x.a+'-'+x.b).join(' ');
    const overlaps=()=>{ const by={}; S.tracks.filter(t=>hasContent(t)).forEach(t=>(by[s2LaneId(t)]=by[s2LaneId(t)]||[]).push(t)); let n=0; Object.values(by).forEach(a=>{ a.sort((x,y)=>(x.off||0)-(y.off||0)); for(let i=1;i<a.length;i++) if((a[i-1].off||0)+pBars(a[i-1])*pLoops(a[i-1])*16>(a[i].off||0)+1e-6) n++; }); return n; };
    const force={shape:'build',layer:'pad',rise:'riser',hold:'half'};
    await nxExample(); await w(700); flushSave(); const u0=hist.undo.length, n0=S.tracks.length;
    const ok=await finishSong({force}); await w(400); flushSave();
    const kits=S.tracks.filter(t=>t.inst==='kit'), lead=S.tracks.filter(t=>t.inst==='lead'&&t.sound==='Bell'), lead0=S.tracks.find(t=>t.inst==='lead'&&t.sound==='Bell'&&t.copyOf==null);
    const leadSteps=lead.flatMap(t=>t.notes.map(n=>n.s+(t.off||0)));
    const verseKits=kits.filter(t=>on(t,0,8)), chorusKit=kits.find(t=>t.off===128);
    const mix=S.tracks.find(t=>t.inst==='mix'), fxAll=S.tracks.filter(t=>t.inst==='fx').flatMap(t=>t.fxs.map(f=>({...f,s:f.s+(t.off||0)}))), pad=S.tracks.find(t=>t.inst==='pad');
    const fillBar=kits.find(t=>(t.off||0)<=112&&(t.off||0)+(t.len||1)*16>=128);
    out.ex={ok, bars:S.bars, secs:secsOf(), origInChorus:!!lead0&&lead0.off===128,
      verseHatsQuarter:verseKits.length>0&&verseKits.every(t=>t.hits.filter(h=>/hat/.test(snd(h.d))).every(h=>h.s%4===0)),
      chorusHatsFull:!!chorusKit&&chorusKit.hits.some(h=>/hat/.test(snd(h.d))&&h.s%4!==0),
      hookLater:leadSteps.length>0&&!leadSteps.some(s=>s<64)&&leadSteps.some(s=>s>=64&&s<128),
      fill:!!fillBar&&fillBar.hits.filter(h=>h.s+(fillBar.off||0)>=120&&h.s+(fillBar.off||0)<128&&snd(h.d)==='snare').length>=4,
      crash:!!chorusKit&&chorusKit.hits.some(h=>h.s===0&&snd(h.d)==='crash'),
      pad:!!pad&&pad.off===128&&pad.notes.length>0, darkVerse:!!mix&&(mix.off||0)===0&&mix.len===8&&mix.mfx.k==='lp',
      lift:fxAll.some(f=>f.k==='riser'&&f.s===112)&&fxAll.some(f=>f.k==='impact'&&f.s===128),
      risers:fxAll.filter(f=>f.k==='riser').length, overlaps:overlaps(), oneUndo:hist.undo.length===u0+1, missing:finishMissing().join(','), again:finishAgainOn(),
      againBtn:!!document.querySelector('#s2Again'), finishBtn:!!document.querySelector('#s2Finish')};
    if(playing) await togglePlay(); await renderDirty(); const m=await renderMix(1,false), d=m.getChannelData(0), n=Math.round(loopLen()*m.sampleRate), half=Math.floor(n/2);
    const bright=(a,b2)=>{ let q=0; for(let i=a+1;i<b2;i++) q+=(d[i]-d[i-1])**2; return 10*Math.log10(q/(b2-a)+1e-12); };
    out.loud={verseBright:+bright(0,half).toFixed(1), chorusBright:+bright(half,n).toFixed(1)};
    // Another version: a different shape; Undo goes back to the loop
    const shape1=s2.finishMem.used.slice(-1)[0]; await finishAgain(); await w(400); flushSave();
    out.againRun={shape:s2.finishMem.used.slice(-1)[0], differs:s2.finishMem.used.slice(-1)[0]!==shape1, secs:secsOf(), oneUndo:hist.undo.length===u0+1, overlaps:overlaps()};
    undo(); await w(400); out.undone=S.tracks.length===n0&&S.bars===2&&!(S.secs||[]).length;
    // an edit after finishing: Another version is gone, nothing is undone behind your back
    await finishSong({force}); await w(300); flushSave(); S.bpm=101; save(); flushSave(); out.staleAgain={on:finishAgainOn(), ran:await finishAgain(), bpm:S.bpm, bars:S.bars};
    // every shape on the example song
    out.shapes={};
    for(const shape of ['build','half','intro','hook','drop']){ await nxExample(); await w(400); await finishSong({force:{...force,shape}}); await w(300); flushSave();
      const secs=S.secs||[], sec=nm=>secs.find(x=>x.name===nm), parts=(nm,f)=>{ const x=sec(nm); return x?S.tracks.filter(t=>f(t)&&(t.off||0)>=x.a*16&&(t.off||0)<x.b*16):[]; };
      const o={secs:secs.map(x=>x.name).join(','), bars:S.bars, overlaps:overlaps(), inKey:true};
      if(shape==='half') o.halfSnares=parts('Verse',t=>t.inst==='kit').every(t=>t.hits.filter(h=>snd(h.d)==='snare').every(h=>h.s%16===8||(h.s%16>=8&&(t.off||0)+h.s>=sec('Verse').b*16-16)));
      if(shape==='intro') o.introNoBass=!parts('Intro',t=>t.inst==='bass').length&&!parts('Intro',t=>t.inst==='lead'&&t.sound==='Bell').length;
      if(shape==='drop') o.breakNoDrums=!parts('Breakdown',t=>t.inst==='kit').length&&S.tracks.some(t=>t.inst==='fx'&&(t.fxs||[]).some(f=>f.k==='down'));
      if(shape==='hook') o.loopFirst=S.tracks.some(t=>t.inst==='lead'&&t.copyOf==null&&(t.off||0)===0);
      out.shapes[shape]=o; }
    // a loop with nothing missing: Finish song still offered and arranges it
    await nxExample(); await w(500); S.tracks.push(mkTrack('fx',{id:S.nextId++,off:0,len:2,lenSet:true,rep:false,fxs:[{...fxNew('sweepUp',16,32),v:.3}]}));
    { const t=mkTrack('mix',{id:S.nextId++,off:16,len:1,lenSet:true,rep:false}); t.mfx={k:'lp',curve:{nodes:[{t:0,v:0},{t:1,v:.3}],curves:[null]},params:{}}; S.tracks.push(t); }
    save(); flushSave(); renderTracks(); await w(300);
    out.full={missing:finishMissing().join(','), button:!!document.querySelector('#s2Finish')}; await finishSong({force}); await w(300); flushSave(); renderTracks(); await w(100);
    out.full.secs=(S.secs||[]).map(x=>x.name).join(','); out.full.bars=S.bars; out.full.after=!!document.querySelector('#s2Finish'); out.full.againBtn=!!document.querySelector('#s2Again'); out.full.overlaps=overlaps();
    // a 3-bar loop: 15 bars
    await projNew(); await w(100); S.bars=3; S.tracks.push(mkTrack('kit',{id:S.nextId++,off:0,len:3,rep:false,lenSet:true,hits:[0,16,32].flatMap(s=>[{s,d:'kick',v:1},{s:s+4,d:'snare',v:.9},{s:s+2,d:'hat',v:.6},{s:s+8,d:'openhat',v:.5}])})); save(); flushSave();
    await finishSong({force}); await w(300); flushSave(); out.three={bars:S.bars, secs:secsOf()};
    // the owner's seed (5 Dec): four separate 1-bar drum parts and a 4-bar lead; and a looping part followed by another part on its row
    await projNew(); await w(100); S.bpm=116; S.bars=4; S.key='9'; S.scale='minor'; keyCache=null; scaleCache=null;
    const kit0=mkTrack('kit',{id:S.nextId++,off:0,len:1,rep:false,lenSet:true,hits:[{s:0,d:'kick',v:1},{s:4,d:'snare',v:.9},{s:8,d:'kick',v:1},{s:12,d:'snare',v:.9},{s:2,d:'hat',v:.6},{s:6,d:'hat',v:.6}]}); S.tracks.push(kit0);
    for(let k=1;k<4;k++){ const c=JSON.parse(JSON.stringify(kit0)); c.id=S.nextId++; c.lane=kit0.id; c.off=k*16; c.copyOf=kit0.id; S.tracks.push(c); }
    S.tracks.push(mkTrack('lead',{id:S.nextId++,off:0,len:4,rep:false,lenSet:true,notes:[[0,4,69],[8,4,72],[16,8,76],[32,4,74],[40,8,72],[48,8,69]].map(([s2,l,pp])=>({s:s2,l,p:pp,v:.8}))}));
    save(); flushSave(); await finishSong({force}); await w(300); flushSave();
    out.seed={bars:S.bars, overlaps:overlaps(), kitParts:S.tracks.filter(t=>t.inst==='kit').length, kitLen:[...new Set(S.tracks.filter(t=>t.inst==='kit').map(t=>t.len))].join(',')};
    await projNew(); await w(100); S.bars=4; const lp=mkTrack('kit',{id:S.nextId++,off:0,len:1,hits:[{s:0,d:'kick',v:1},{s:8,d:'snare',v:.9}]}); S.tracks.push(lp);
    S.tracks.push(mkTrack('kit',{id:S.nextId++,lane:lp.id,off:32,len:2,rep:false,lenSet:true,hits:[{s:0,d:'kick',v:1},{s:4,d:'clap',v:.9}]})); save(); flushSave();
    await finishSong({force}); await w(300); flushSave(); out.loopThen={bars:S.bars, overlaps:overlaps(), kitParts:S.tracks.filter(t=>t.inst==='kit').length};
    // an 8-bar loop (owner, 5 Dec: "full 4 or 8 bar loops" as the seed): arranged too, 24 bars
    await projNew(); await w(100); S.bars=8; const k8=mkTrack('kit',{id:S.nextId++,off:0,len:8,rep:false,lenSet:true,hits:Array.from({length:8},(_,b2)=>[{s:b2*16,d:'kick',v:1},{s:b2*16+4,d:'snare',v:.9},{s:b2*16+2,d:'hat',v:.6}]).flat()}); S.tracks.push(k8);
    S.tracks.push(mkTrack('keys',{id:S.nextId++,off:0,len:8,rep:false,lenSet:true,notes:[0,32,64,96].map((s2,i)=>({s:s2,l:32,p:[57,53,48,55][i],v:.7}))})); save(); flushSave();
    out.eight={can:finishCan(), missing:finishMissing().length}; await finishSong({force:{...force,shape:'intro'}}); await w(300); flushSave(); out.eight.bars=S.bars; out.eight.secs=secsOf(); out.eight.overlaps=overlaps();
    // random picks: every shape comes up
    const seen=new Set(); for(let k=0;k<80;k++) seen.add(finishPick(2,[]).shape); out.randomShapes=[...seen].sort().join(',');
    return out; });
  const X=r.ex; if(!(X.ok&&X.bars===16&&X.secs==='Verse:0-8 Chorus:8-16'&&X.origInChorus&&X.verseHatsQuarter&&X.chorusHatsFull&&X.hookLater&&X.fill&&X.crash&&X.pad&&X.darkVerse&&X.lift&&X.risers<=2&&X.overlaps===0&&X.oneUndo&&X.missing===''&&X.again&&X.againBtn&&!X.finishBtn)) errs.push('example: '+JSON.stringify(X));
  if(!(r.loud.verseBright<r.loud.chorusBright-2)) errs.push('verse not darker: '+JSON.stringify(r.loud));
  const A=r.againRun; if(!(A.differs&&A.oneUndo&&A.overlaps===0)) errs.push('another version: '+JSON.stringify(A)); if(!r.undone) errs.push('undo');
  if(!(r.staleAgain.on===false&&r.staleAgain.ran===false&&r.staleAgain.bpm===101&&r.staleAgain.bars===16)) errs.push('stale another version: '+JSON.stringify(r.staleAgain));
  const want={build:'Verse,Chorus',half:'Verse,Chorus',intro:'Intro,Verse,Chorus',hook:'Chorus,Verse,Chorus',drop:'Chorus,Breakdown,Drop'};
  for(const [k,v] of Object.entries(want)){ const o=r.shapes[k]; if(!(o&&o.secs===v&&o.bars===16&&o.overlaps===0&&o.halfSnares!==false&&o.introNoBass!==false&&o.breakNoDrums!==false&&o.loopFirst!==false)) errs.push('shape '+k+': '+JSON.stringify(o)); }
  const F=r.full; if(!(F.missing===''&&F.button&&F.secs==='Verse,Chorus'&&F.bars===16&&!F.after&&F.againBtn&&F.overlaps===0)) errs.push('nothing missing: '+JSON.stringify(F));
  if(!(r.three.bars===15&&r.three.secs==='Verse:0-6 Chorus:6-15')) errs.push('3 bars: '+JSON.stringify(r.three));
  if(!(r.seed.bars===16&&r.seed.overlaps===0&&r.seed.kitParts===16&&r.seed.kitLen==='1')) errs.push('owner seed: '+JSON.stringify(r.seed));
  if(!(r.loopThen.bars===16&&r.loopThen.overlaps===0&&r.loopThen.kitParts===12)) errs.push('loop then part: '+JSON.stringify(r.loopThen));
  if(!(r.eight.can&&r.eight.bars===24&&r.eight.secs==='Intro:0-8 Verse:8-16 Chorus:16-24'&&r.eight.overlaps===0)) errs.push('8-bar loop: '+JSON.stringify(r.eight));
  if(r.randomShapes!=='build,drop,half,hook,intro') errs.push('random shapes: '+r.randomShapes);
  console.log(JSON.stringify({...r,errs})); await b.close(); })();
