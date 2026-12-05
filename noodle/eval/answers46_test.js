// Owner's answers, 4 Dec (5 Dec: lifting the newer pad brings the held one back; Bass, Keys and Pad one at a time; Lead and Arp several at once): (1) Lead and Bass play one note at a time on Note pads: a second pad stops the first, live and in the part
// (no more flipping between two notes live that the part didn't keep); on the Play pad the newest finger plays and another finger is
// ignored. (2) Keys, Pad and Arp: "How do you want to record?" lists Mic and Pads (opening on Chords); a Chords | Notes switch on the pad
// screen flips between them, remembered for the track, locked during a take. (3) The Kit row says "Your kit*" once the kit is changed,
// and the kit's name again once it's saved as a preset. Prints {..., errs:[]}.
const {chromium,devices}=require('playwright');
(async()=>{ const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const p=await (await b.newContext({...devices['iPhone 13']})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ ['noodle.onboard','noodle.shareAsk','noodle.kitOffer'].forEach(k=>localStorage.setItem(k,'1')); });
  await p.goto('http://localhost:8800/noodle-s2.html?studio'); await p.waitForTimeout(1200);
  const r=await p.evaluate(async()=>{ const w=ms=>new Promise(q=>setTimeout(q,ms)), o={};
    const ev=(el,type,id=1,x)=>{ const r=el.getBoundingClientRect(); el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:id,isPrimary:id===1,clientX:x!=null?r.left+x*r.width:r.left+r.width/2,clientY:r.top+r.height/2})); };
    await projNew(); S.bpm=120; S.bars=2; S.key='0'; S.scale='major'; keyCache=null; scaleCache=null; ensureCtx();
    // (1) Bass note pads: one at a time
    const bass=mkTrack('bass',{id:S.nextId++}); S.tracks.push(bass); renderTracks();
    await tapOpen('notes',s2LaneId(bass)); await w(300); let T=tapIn; const pad=i=>document.querySelector(`#tapIn .ti-pad[data-i="${i}"]`);
    ev(pad(0),'pointerdown',1); await w(100); ev(pad(2),'pointerdown',2); await w(100); o.monoHeld=[...T.held.values()].filter(h=>!h.ducked).length; ev(pad(0),'pointerup',1); ev(pad(2),'pointerup',2);
    o.monoList=tapNoteList([{st:0,p:40,en:6},{st:2,p:43,en:8},{st:8.2,p:45,en:10},{st:8.4,p:47,en:12}],16,true).map(n=>n.s+'+'+n.l+':'+n.p).join(' ');
    o.polyList=tapNoteList([{st:0,p:40,en:6},{st:0.2,p:43,en:6}],16,false).length;
    tapClose();
    // owner, 5 Dec: hold A, press B (A goes quiet), lift B: A comes back, live and in the take (a new note from that moment)
    await tapOpen('notes',s2LaneId(bass)); await w(300); T=tapIn; tapRec(); for(let i=0;i<600&&!(T.state==='take'&&ctx.currentTime>T.start+0.1);i++) await w(10);
    const pA=T.pads[0].p, pB=T.pads[2].p; ev(pad(0),'pointerdown',1); await w(300); ev(pad(2),'pointerdown',2); await w(300); o.bbDuring=[...T.held.values()].filter(h=>!h.ducked).map(h=>h.i).join(',');
    ev(pad(2),'pointerup',2); await w(300); const hA=T.held.get('0'); o.bbBack=!!hA&&!hA.ducked; ev(pad(0),'pointerup',1); await w(100); tapStopTake(); await w(400);
    o.bbTake=(T.tr&&T.tr.notes||[]).slice().sort((a,c)=>a.s-c.s).map(n=>n.p===pA?'A':n.p===pB?'B':'?').join(''); tapClose();
    // keys note pads still make chords from two pads
    const keys=mkTrack('keys',{id:S.nextId++}); S.tracks.push(keys); renderTracks();
    await tapOpen('notes',s2LaneId(keys)); await w(300); T=tapIn; ev(pad(0),'pointerdown',1); await w(50); ev(pad(2),'pointerdown',2); await w(50); o.keysHeld=[...T.held.values()].filter(h=>!h.ducked).length; ev(pad(0),'pointerup',1); ev(pad(2),'pointerup',2); tapClose();
    // owner, 5 Dec: Keys and Pad one chord at a time (above); Lead and Arp play several notes at once
    o.polyHeld={}; for(const inst of ['lead','arp','pad']){ const t=mkTrack(inst,{id:S.nextId++}); S.tracks.push(t); renderTracks(); await tapOpen('notes',s2LaneId(t)); await w(300); T=tapIn; if(T.kind!=='notes'){ padSetWay&&padSetWay(T,'notes'); await w(200); T=tapIn; } ev(pad(0),'pointerdown',1); await w(50); ev(pad(2),'pointerdown',2); await w(50); o.polyHeld[inst]=T.kind+':'+[...T.held.values()].filter(h=>!h.ducked).length; ev(pad(0),'pointerup',1); ev(pad(2),'pointerup',2); tapClose(); }
    // Play pad: the newest finger plays
    const lead=mkTrack('lead',{id:S.nextId++}); S.tracks.push(lead); renderTracks();
    await tapOpen('xy',s2LaneId(lead)); await w(300); T=tapIn; const box=$('tiXY');
    ev(box,'pointerdown',1,0.1); await w(50); const n1=T.xy.cur; ev(box,'pointerdown',2,0.9); await w(50); const n2=T.xy.cur;
    ev(box,'pointermove',1,0.12); await w(50); o.xyNewest=n1!==n2&&T.xy.cur===n2; ev(box,'pointerup',1); await w(30); o.xyStill=T.xy.down&&T.xy.cur===n2;
    ev(box,'pointerup',2); await w(30); o.xyOff=!T.xy.down&&T.xy.cur==null; tapClose();
    // (2) the ask lists Mic and Pads; the switch
    const L=s2Lane(s2LaneId(keys)); keys.rin=null; recWaySheet(L,()=>{}); await w(100);
    o.ask=[...document.querySelectorAll('#nxSheet [data-rin]')].map(b=>b.textContent.trim()).join('|');
    document.querySelector('#nxSheet [data-rin="chords"]').click(); await w(50); o.rinAfterPads=keys.rin;
    await tapOpen(keys.rin,L.id); await w(300); o.ways=[...document.querySelectorAll('#tiSets [data-way]')].map(b=>b.textContent+(b.getAttribute('aria-pressed')==='true'?'*':'')).join('|');
    document.querySelector('#tiSets [data-way="notes"]').click(); await w(400); o.switched=tapIn&&tapIn.kind==='notes'&&keys.rin==='notes';
    o.notesWays=[...document.querySelectorAll('#tiSets [data-way]')].map(b=>b.textContent+(b.getAttribute('aria-pressed')==='true'?'*':'')).join('|');
    tapRec(); await w(100); o.lockedLive=[...document.querySelectorAll('#tiSets [data-way]')].every(b=>b.disabled); tapClose(); await w(100);
    recWaySheet(L,()=>{}); await w(100); o.padsKeepsNotes=document.querySelector('#nxSheet [data-rin="chords"]').getAttribute('aria-pressed')==='true'; document.querySelector('#nxSheet [data-rin="chords"]').click(); o.rinKept=keys.rin; nxClose();
    // bass keeps its own list (Note pads, Play pad), no switch
    await tapOpen('notes',s2LaneId(bass)); await w(200); o.bassSwitch=!!document.querySelector('#tiSets [data-way]'); tapClose();
    // (3) Your kit*
    S.kit=defaultKit(); const kit=mkTrack('kit',{id:S.nextId++}); S.tracks.push(kit); renderTracks(); PRO.owned=true;
    const kitRow=async()=>{ s2TrackSheet(s2Lane(s2LaneId(kit))); await w(150); const t=document.querySelector('#nxSheet [data-pick="sound"] b').textContent; nxClose(); return t; };
    o.kit0=await kitRow(); kitAdd('claves'); await w(50); o.kit1=await kitRow();
    const x=presetPut('kit','Clave kit',kitPresetData(kit)); kit.kp=x.id; o.kit2=await kitRow();
    S.kit.slots=S.kit.slots.filter(sl=>sl.sound!=='claves'); o.kit3=await kitRow();
    return o; });
  const want=(c,m)=>{ if(!c) errs.push(m); };
  want(r.monoHeld===1,'bass held two notes'); want(r.monoList==='0+2:40 2+6:43 8+4:47','mono list '+r.monoList); want(r.polyList===2,'poly chord lost');
  want(r.bbDuring==='2'&&r.bbBack&&r.bbTake==='ABA','bring A back: '+JSON.stringify([r.bbDuring,r.bbBack,r.bbTake])); want(r.keysHeld===1,'keys: one chord at a time'); want(r.polyHeld.lead==='notes:2'&&r.polyHeld.arp==='notes:2'&&r.polyHeld.pad==='notes:1','lead/arp several, pad one: '+JSON.stringify(r.polyHeld)); want(r.xyNewest&&r.xyStill&&r.xyOff,'play pad fingers '+JSON.stringify([r.xyNewest,r.xyStill,r.xyOff]));
  want(r.ask==='Mic|Pads','ask: '+r.ask); want(r.rinAfterPads==='chords','Pads opens chords'); want(r.ways==='Chords*|Notes','ways '+r.ways);
  want(r.switched&&r.notesWays==='Chords|Notes*','switch '+r.notesWays); want(r.lockedLive,'switch not locked in a take'); want(r.padsKeepsNotes&&r.rinKept==='notes','Pads again should keep Notes');
  want(!r.bassSwitch,'bass shows a switch');
  want(r.kit1==='Your kit*'&&r.kit0!=='Your kit*'&&r.kit2==='Clave kit'&&r.kit3==='Your kit*','kit names '+[r.kit0,r.kit1,r.kit2,r.kit3].join(' / '));
  console.log(JSON.stringify({...r,errs})); await b.close(); })();
