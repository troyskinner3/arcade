// Owner, 4 Dec (PADS.md): swipe the pads for another octave; the pads follow the finger (second round, 4 Dec): drag and the next page
// comes in beside them, let go past a third (or flick) to land, drag back or let go early to stay. A strip between the two halves (no buttons) swipes without playing; a fast
// swipe from a pad changes octave while its note keeps sounding (kept in a take); a slow slide doesn't; 2 octaves up and 2 down, a bump at
// the end; dots and note names with octaves (C4); remembered with the track; Chord pads too, one chord at a time; Drum pads swipe between
// Drums and Percussion (not during a take, like its buttons). Prints {..., errs:[]}.
const {chromium,devices}=require('playwright');
(async()=>{ const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const p=await (await b.newContext({...devices['iPhone 13']})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ ['noodle.onboard','noodle.shareAsk','noodle.kitOffer'].forEach(k=>localStorage.setItem(k,'1')); });
  await p.goto('http://localhost:8800/noodle-s2.html?studio'); await p.waitForTimeout(1200);
  const r=await p.evaluate(async()=>{ const w=ms=>new Promise(q=>setTimeout(q,ms)), o={};
    const ev=(el,type,x,id=1)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:id,isPrimary:id===1,clientX:x,clientY:10}));
    const swipe=async(el,dx,ms,id=1)=>{ const r=el.getBoundingClientRect(), x0=r.left+r.width/2; ev(el,'pointerdown',x0,id); for(let k=1;k<=6;k++){ await w(ms/6); ev(el,'pointermove',x0+dx*k/6,id); } return ()=>ev(el,'pointerup',x0+dx,id); };
    await projNew(); S.bpm=120; S.bars=2; S.key='0'; S.scale='major'; keyCache=null; scaleCache=null;
    const lead=mkTrack('lead',{id:S.nextId++,sound:'Saw'}); S.tracks.push(lead); renderTracks(); ensureCtx();
    await tapOpen('notes',s2LaneId(lead)); await w(300); let T=tapIn; const names=()=>T.pads.map(c=>c.name).join(' '), strip=()=>document.querySelector('#tapIn .ti-strip'), pad=i=>document.querySelector(`#tapIn .ti-pad[data-i="${i}"]`);
    o.names0=names(); o.dots=document.querySelectorAll('#tapIn .ti-dot').length; o.dotOn=[...document.querySelectorAll('#tapIn .ti-dot')].findIndex(d=>d.classList.contains('on'));
    // the strip: swipe left = up an octave, plays nothing
    let played=0; const lv=leadNote; window.leadNote=(...a)=>{ played++; return lv(...a); };
    (await swipe(strip(),-80,120))(); await w(250); o.stripUp={po:T.po, names:names(), played, label:pad(0).textContent};
    // the end: two more up, then a bump (no change)
    (await swipe(strip(),-80,120))(); await w(250); (await swipe(strip(),-80,120))(); await w(250); o.top=T.po; o.bump=true;
    // following the finger: mid-drag the pads have moved and the next octave is beside them; dragging back and letting go stays
    { const r=strip().getBoundingClientRect(), x0=r.left+r.width/2; T.po=0; padSwipe(T,1,true); padSwipe(T,-1,true); ev(strip(),'pointerdown',x0); for(let k=1;k<=5;k++){ await w(40); ev(strip(),'pointermove',x0+12*k); }
      const half=document.querySelector('#tapIn .ti-half'), g=document.querySelector('#tapIn .ti-ghost'); o.follow={moved:/translateX\(60px\)/.test(half.style.transform), ghost:!!g, ghostName:g&&g.querySelector('.ti-pad')&&g.querySelector('.ti-pad').textContent};
      for(let k=4;k>=0;k--){ await w(40); ev(strip(),'pointermove',x0+12*k); } await w(200); ev(strip(),'pointerup',x0); await w(300); o.changedMind={po:T.po, ghost:!!document.querySelector('#tapIn .ti-ghost'), tf:half.style.transform}; }
    T.po=2;
    (await swipe(strip(),300,300))(); await w(250); o.back=T.po; /* one long swipe right: 30 px per step */
    T.po=0; padSwipe(T,1); padSwipe(T,-1);
    // a fast swipe from a pad: octave changes, the note keeps sounding until lifted
    let rels=0; window.leadNote=(...a)=>{ played++; const f=lv(...a); return ()=>{ rels++; f(); }; }; played=0;
    const w0=pad(0).getBoundingClientRect().width, lift=await swipe(pad(0),-2*w0,150); await w(50); o.padSwipe={po:T.po, held:T.held.size, rels, played}; lift(); await w(300); o.padSwipe.po=T.po; o.padLift=rels;
    // a slow slide from a pad: no octave change
    const po1=T.po, lift2=await swipe(pad(1),-10,300); await w(50); o.slow={held:T.held.size}; lift2(); await w(300); o.slow.changed=T.po!==po1; /* a small wobble while playing never drags */
    // remembered with the track
    tapClose(); await w(150); await tapOpen('notes',s2LaneId(lead)); await w(300); T=tapIn; o.remembered={po:T.po, track:S.tracks.find(t=>t.id===lead.id).po};
    // in a take: hold pad 0, swipe from it, the note is kept
    tapRec(); for(let i=0;i<600&&!(T.state==='take'&&ctx.currentTime>T.start+0.1);i++) await w(10);
    const p0=T.pads[0].p, lift3=await swipe(pad(0),-2*w0,150); await w(300); lift3(); await w(300); o.inTake=T.po; tapStopTake(); await w(400);
    o.takeNotes=(T.tr&&T.tr.notes||[]).map(n=>({s:n.s,l:n.l,p:n.p})); o.p0=p0; window.leadNote=lv; tapClose(); await w(150);
    // Chord pads: one at a time; swipe changes octave
    const keys=mkTrack('keys',{id:S.nextId++}); S.tracks.push(keys); renderTracks(); await tapOpen('chords',s2LaneId(keys)); await w(300); const C=tapIn;
    ev(pad(0),'pointerdown',10,1); await w(100); ev(pad(1),'pointerdown',20,2); await w(100); o.oneChord=[...C.held.values()].filter(h=>!h.ducked).length; ev(pad(1),'pointerup',20,2); ev(pad(0),'pointerup',10,1);
    const r0=C.pads[0].root; (await swipe(strip(),-80,120))(); await w(300); o.chordUp=C.pads[0].root-r0; tapClose(); await w(150);
    // Drum pads: swipe = the other set; not during a take
    const kit=S.tracks.find(t=>t.inst==='kit')||(()=>{ const t=mkTrack('kit',{id:S.nextId++}); S.tracks.push(t); renderTracks(); return t; })();
    await tapOpen('drums',s2LaneId(kit)); await w(300); const D=tapIn; (await swipe(strip(),-80,120))(); await w(250); o.drumSet=D.set; o.drumPad0=pad(0).textContent;
    (await swipe(strip(),80,120))(); await w(250); o.drumBack=D.set||0; tapClose();
    return o; });
  const want=(c,m)=>{ if(!c) errs.push(m); };
  want(r.names0==='C4 D4 E4 F4 G4 A4 B4 C5','names with octaves: '+r.names0); want(r.dots===5&&r.dotOn===2,'dots '+r.dots+' on '+r.dotOn);
  want(r.stripUp.po===1&&r.stripUp.label==='C5'&&r.stripUp.played===0,'strip swipe: '+JSON.stringify(r.stripUp));
  want(r.top===2,'top end: '+r.top); want(r.follow.moved&&r.follow.ghost&&r.follow.ghostName==='G3','follows the finger: '+JSON.stringify(r.follow));
  want(r.changedMind.po===0&&!r.changedMind.ghost&&!r.changedMind.tf,'dragged back: '+JSON.stringify(r.changedMind)); want(r.back<2,'swipe right: '+r.back);
  want(r.padSwipe.po===1&&r.padSwipe.held===1&&r.padSwipe.rels===0&&r.padSwipe.played===1,'pad swipe: '+JSON.stringify(r.padSwipe)); want(r.padLift===1,'lift after a pad swipe');
  want(!r.slow.changed&&r.slow.held===1,'slow slide: '+JSON.stringify(r.slow));
  want(r.remembered.po===1&&r.remembered.track===1,'remembered: '+JSON.stringify(r.remembered));
  want(r.inTake===2&&r.takeNotes.length===1&&r.takeNotes[0].p===r.p0&&r.takeNotes[0].l>=3,'note held through a swipe in a take: '+JSON.stringify(r.takeNotes));
  want(r.oneChord===1,'two chords at once: '+r.oneChord); want(r.chordUp===12,'chord octave '+r.chordUp);
  want(r.drumSet===1&&r.drumBack===0,'drum sets '+r.drumSet+' '+r.drumBack);
  console.log(JSON.stringify({...r,errs})); await b.close(); })();
