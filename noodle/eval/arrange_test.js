// Finish song on one short loop (owner, 4 Dec: "the snippet is a seed"): a verse that builds into a fuller chorus. The example song:
// Verse 0-4 / Chorus 4-8; the loop as made plays in the chorus; the verse has lighter drums (quarter-note hats), the hook (Bell) only in
// its second half, a fill in bar 4, the Low pass slightly closed; the chorus gets a pad layer, a crash, a riser and an impact; the verse is
// darker (less high end) than the chorus; one Undo. A loop with nothing missing still offers Finish song; a 3-bar loop becomes 12 bars; the owner's
// seed (four 1-bar drum parts, 5 Dec) and a looping part followed by another part: no parts overlap. Prints {..., errs:[]}.
const {chromium,devices}=require('playwright');
(async()=>{ const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const p=await (await b.newContext({...devices['iPhone 13']})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ ['noodle.onboard','noodle.shareAsk','noodle.kitOffer'].forEach(k=>localStorage.setItem(k,'1')); });
  await p.goto('http://localhost:8800/noodle-s2.html?studio'); await p.waitForTimeout(1200);
  const r=await p.evaluate(async()=>{ const w=ms=>new Promise(q=>setTimeout(q,ms)), out={};
    const snd=d=>(S.kit.slots.find(x=>x.id===d)||{sound:d}).sound, on=(t,a,b2)=>(t.off||0)>=a*16&&(t.off||0)+(t.len||1)*16<=b2*16;
    await nxExample(); await w(700); flushSave(); const u0=hist.undo.length, n0=S.tracks.length;
    const ok=await finishSong(); await w(400); flushSave();
    const kits=S.tracks.filter(t=>t.inst==='kit'), lead=S.tracks.filter(t=>t.inst==='lead'&&t.sound==='Bell'), lead3=S.tracks.find(t=>t.inst==='lead'&&t.sound==='Bell'&&t.copyOf==null);
    const leadSteps=lead.flatMap(t=>t.notes.map(n=>n.s+(t.off||0)));
    const verseKits=kits.filter(t=>on(t,0,4)), chorusKit=kits.find(t=>t.off===64);
    const mix=S.tracks.find(t=>t.inst==='mix'), fxAll=S.tracks.filter(t=>t.inst==='fx').flatMap(t=>t.fxs.map(f=>({...f,s:f.s+(t.off||0)}))), pad=S.tracks.find(t=>t.inst==='pad');
    const fillBar=kits.find(t=>(t.off||0)<=48&&(t.off||0)+(t.len||1)*16>=64);
    out.ex={ok, bars:S.bars, secs:(S.secs||[]).map(x=>x.name+':'+x.a+'-'+x.b).join(' '), origInChorus:lead3&&lead3.off===64,
      verseHatsQuarter:verseKits.length>0&&verseKits.every(t=>t.hits.filter(h=>/hat/.test(snd(h.d))).every(h=>h.s%4===0)),
      chorusHatsFull:!!chorusKit&&chorusKit.hits.some(h=>/hat/.test(snd(h.d))&&h.s%4!==0),
      hookLater:leadSteps.length>0&&!leadSteps.some(s=>s<32)&&leadSteps.some(s=>s>=32&&s<64),
      fill:!!fillBar&&fillBar.hits.filter(h=>h.s+(fillBar.off||0)>=56&&h.s+(fillBar.off||0)<64&&snd(h.d)==='snare').length>=4,
      crash:!!chorusKit&&chorusKit.hits.some(h=>h.s===0&&snd(h.d)==='crash'),
      pad:!!pad&&pad.off===64&&pad.notes.length>0, darkVerse:!!mix&&(mix.off||0)===0&&mix.len===4&&mix.mfx.k==='lp',
      lift:fxAll.some(f=>f.k==='riser'&&f.s===48)&&fxAll.some(f=>f.k==='impact'&&f.s===64), verseFxOnlyLift:fxAll.filter(f=>f.s<64).every(f=>f.k==='riser'&&f.s===48),
      oneUndo:hist.undo.length===u0+1, missing:finishMissing().join(','), button:finishCan()};
    if(playing) await togglePlay(); await renderDirty(); const m=await renderMix(1,false), d=m.getChannelData(0), n=Math.round(loopLen()*m.sampleRate), half=Math.floor(n/2);
    const rms=(a,b2)=>{ let q=0; for(let i=a;i<b2;i++) q+=d[i]*d[i]; return 10*Math.log10(q/(b2-a)+1e-12); }, bright=(a,b2)=>{ let q=0; for(let i=a+1;i<b2;i++) q+=(d[i]-d[i-1])**2; return 10*Math.log10(q/(b2-a)+1e-12); };
    out.loud={verse:+rms(0,half).toFixed(1), chorus:+rms(half,n).toFixed(1), verseBright:+bright(0,half).toFixed(1), chorusBright:+bright(half,n).toFixed(1)};
    undo(); await w(400); out.undone=S.tracks.length===n0&&S.bars===2&&!(S.secs||[]).length;
    // a loop with nothing missing: Finish song still offered and arranges it
    await nxExample(); await w(500); S.tracks.push(mkTrack('fx',{id:S.nextId++,off:0,len:2,lenSet:true,rep:false,fxs:[{...fxNew('sweepUp',16,32),v:.3}]}));
    { const t=mkTrack('mix',{id:S.nextId++,off:16,len:1,lenSet:true,rep:false}); t.mfx={k:'lp',curve:{nodes:[{t:0,v:0},{t:1,v:.3}],curves:[null]},params:{}}; S.tracks.push(t); }
    save(); flushSave(); renderTracks(); await w(300);
    out.full={missing:finishMissing().join(','), button:!!document.querySelector('#s2Finish')}; await finishSong(); await w(300); flushSave();
    out.full.secs=(S.secs||[]).map(x=>x.name).join(','); out.full.bars=S.bars; out.full.after=!!document.querySelector('#s2Finish');
    // a 3-bar loop: 12 bars, 6 + 6
    await projNew(); await w(100); S.bars=3; S.tracks.push(mkTrack('kit',{id:S.nextId++,off:0,len:3,rep:false,lenSet:true,hits:[0,16,32].flatMap(s=>[{s,d:'kick',v:1},{s:s+4,d:'snare',v:.9},{s:s+2,d:'hat',v:.6},{s:s+8,d:'openhat',v:.5}])})); save(); flushSave();
    await finishSong(); await w(300); flushSave(); out.three={bars:S.bars, secs:(S.secs||[]).map(x=>x.name+':'+x.a+'-'+x.b).join(' ')};
    // the owner's seed (5 Dec): four separate 1-bar drum parts and a 4-bar lead; and a looping part followed by another part on its row
    const overlaps=()=>{ const by={}; S.tracks.filter(t=>hasContent(t)&&t.inst!=='mix'&&t.inst!=='fx').forEach(t=>(by[s2LaneId(t)]=by[s2LaneId(t)]||[]).push(t)); let n=0; Object.values(by).forEach(a=>{ a.sort((x,y)=>(x.off||0)-(y.off||0)); for(let i=1;i<a.length;i++) if((a[i-1].off||0)+pBars(a[i-1])*pLoops(a[i-1])*16>(a[i].off||0)+1e-6) n++; }); return n; };
    await projNew(); await w(100); S.bpm=116; S.bars=4; S.key='9'; S.scale='minor'; keyCache=null; scaleCache=null;
    const kit0=mkTrack('kit',{id:S.nextId++,off:0,len:1,rep:false,lenSet:true,hits:[{s:0,d:'kick',v:1},{s:4,d:'snare',v:.9},{s:8,d:'kick',v:1},{s:12,d:'snare',v:.9},{s:2,d:'hat',v:.6},{s:6,d:'hat',v:.6}]}); S.tracks.push(kit0);
    for(let k=1;k<4;k++){ const c=JSON.parse(JSON.stringify(kit0)); c.id=S.nextId++; c.lane=kit0.id; c.off=k*16; c.copyOf=kit0.id; S.tracks.push(c); }
    S.tracks.push(mkTrack('lead',{id:S.nextId++,off:0,len:4,rep:false,lenSet:true,notes:[[0,4,69],[8,4,72],[16,8,76],[32,4,74],[40,8,72],[48,8,69]].map(([s2,l,pp])=>({s:s2,l,p:pp,v:.8}))}));
    save(); flushSave(); await finishSong(); await w(300); flushSave();
    out.seed={bars:S.bars, overlaps:overlaps(), kitParts:S.tracks.filter(t=>t.inst==='kit').length, kitLen:[...new Set(S.tracks.filter(t=>t.inst==='kit').map(t=>t.len))].join(',')};
    await projNew(); await w(100); S.bars=4; const lp=mkTrack('kit',{id:S.nextId++,off:0,len:1,hits:[{s:0,d:'kick',v:1},{s:8,d:'snare',v:.9}]}); S.tracks.push(lp);
    S.tracks.push(mkTrack('kit',{id:S.nextId++,lane:lp.id,off:32,len:2,rep:false,lenSet:true,hits:[{s:0,d:'kick',v:1},{s:4,d:'clap',v:.9}]})); save(); flushSave();
    await finishSong(); await w(300); flushSave(); out.loopThen={bars:S.bars, overlaps:overlaps(), kitParts:S.tracks.filter(t=>t.inst==='kit').length};
    return out; });
  const X=r.ex; if(!(X.ok&&X.bars===8&&X.secs==='Verse:0-4 Chorus:4-8'&&X.origInChorus&&X.verseHatsQuarter&&X.chorusHatsFull&&X.hookLater&&X.fill&&X.crash&&X.pad&&X.darkVerse&&X.lift&&X.verseFxOnlyLift&&X.oneUndo&&!X.button)) errs.push('example: '+JSON.stringify(X));
  if(!(r.loud.verseBright<r.loud.chorusBright-2)) errs.push('verse not darker: '+JSON.stringify(r.loud)); if(!r.undone) errs.push('undo');
  const F=r.full; if(!(F.missing===''&&F.button&&F.secs==='Verse,Chorus'&&F.bars===8&&!F.after)) errs.push('nothing missing: '+JSON.stringify(F));
  if(!(r.three.bars===12&&r.three.secs==='Verse:0-6 Chorus:6-12')) errs.push('3 bars: '+JSON.stringify(r.three));
  if(!(r.seed.bars===8&&r.seed.overlaps===0&&r.seed.kitParts===8&&r.seed.kitLen==='1')) errs.push('owner seed: '+JSON.stringify(r.seed));
  if(!(r.loopThen.bars===8&&r.loopThen.overlaps===0&&r.loopThen.kitParts===6)) errs.push('loop then part: '+JSON.stringify(r.loopThen));
  console.log(JSON.stringify({...r,errs})); await b.close(); })();
