// Owner, 4 Dec (third round on the pads): (1) a pad stays lit while held, until the finger lifts; (2) hold a note with one finger and
// swipe with another (Lead, one note at a time): the swipe works, the held note keeps sounding and stays one note in the take, the
// swiping finger plays nothing; (3) partly swipe and the page peeking in plays: its pads sound their own octave while visible, and a
// finger holding one is lifted cleanly even after the page slides away; (5) a held pad is lit only on its own page (owner's video); (4) Bass goes down to octave 0 and opens an octave lower (A1 in A minor) where the low end is. Prints {..., errs:[]}.
const {chromium,devices}=require('playwright');
(async()=>{ const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const p=await (await b.newContext({...devices['iPhone 13']})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ ['noodle.onboard','noodle.shareAsk','noodle.kitOffer'].forEach(k=>localStorage.setItem(k,'1')); });
  await p.goto('http://localhost:8800/noodle-s2.html?studio'); await p.waitForTimeout(1200);
  const r=await p.evaluate(async()=>{ const w=ms=>new Promise(q=>setTimeout(q,ms)), o={};
    const ev=(el,type,x,id=1)=>{ const r=el.getBoundingClientRect(); el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:id,isPrimary:id===1,clientX:x??r.left+r.width/2,clientY:r.top+r.height/2})); };
    await projNew(); S.bpm=120; S.bars=2; S.key='0'; S.scale='major'; keyCache=null; scaleCache=null; ensureCtx();
    const lead=mkTrack('lead',{id:S.nextId++,sound:'Saw'}); S.tracks.push(lead); renderTracks();
    const played=[]; const pv=padVoice; window.padVoice=(T,ps,...a)=>{ played.push(ps[0]); return pv(T,ps,...a); };
    await tapOpen('notes',s2LaneId(lead)); await w(300); const T=tapIn, pad=i=>document.querySelector(`#tapIn .ti-pads > .ti-half .ti-pad[data-i="${i}"]`), strip=()=>document.querySelector('#tapIn .ti-pads > .ti-strip');
    // (1) lit while held
    ev(pad(0),'pointerdown'); await w(500); o.litHeld=pad(0).classList.contains('held'); ev(pad(0),'pointerup'); await w(50); o.offAfter=!pad(0).classList.contains('held');
    // (2) hold pad 0, swipe with a second finger from pad 2, in a take
    tapRec(); for(let i=0;i<600&&!(T.state==='take'&&ctx.currentTime>T.start+0.1);i++) await w(10);
    const po0=T.po, p0=T.pads[0].p; ev(pad(0),'pointerdown',null,1); await w(200);
    const r2=pad(2).getBoundingClientRect(), x0=r2.left+r2.width/2, W=document.querySelector('#tapIn .ti-pads').getBoundingClientRect().width;
    ev(pad(2),'pointerdown',x0,2); for(let k=1;k<=6;k++){ await w(25); ev(pad(2),'pointermove',x0-W*0.6*k/6,2); } ev(pad(2),'pointerup',x0-W*0.6,2); await w(300);
    const h0=T.held.get('0'); o.swiped=T.po===po0+1; o.stillSounding=!!h0&&!h0.ducked; o.heldN=T.held.size;
    await w(300); ev(pad(0),'pointerup',null,1); await w(100); tapStopTake(); await w(400);
    o.takeNotes=(T.tr&&T.tr.notes||[]).map(n=>n.p+':'+n.l); o.oneNote=o.takeNotes.length===1&&+o.takeNotes[0].split(':')[0]===p0&&+o.takeNotes[0].split(':')[1]>=3;
    tapClose(); await w(100);
    // (3) the page peeking in plays
    await tapOpen('notes',s2LaneId(lead)); await w(300); const U=tapIn; U.po=0; padSwipe(U,1,true); padSwipe(U,-1,true); const sr=strip().getBoundingClientRect(), sx=sr.left+sr.width/2;
    ev(strip(),'pointerdown',sx,1); for(let k=1;k<=4;k++){ await w(30); ev(strip(),'pointermove',sx-25*k,1); } await w(50);
    const g=document.querySelector('#tapIn .ti-ghost'), gp=g&&g.querySelector('.ti-half .ti-pad[data-i="0"]'); o.ghost=!!gp;
    played.length=0; if(gp){ ev(gp,'pointerdown',null,2); await w(100); } o.ghostPitch=played[0]; o.wantPitch=U.pads[0].p+12; o.ghostHeld=[...U.held.keys()].join(',');
    ev(strip(),'pointerup',sx-100,1); await w(300); o.poBack=U.po; o.ghostGone=!document.querySelector('#tapIn .ti-ghost');
    document.body.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:2})); await w(50); o.liftedAfter=U.held.size;
    // (5) owner's video: hold a pad, swipe to another page with the other finger on the strip: the button in its place doesn't light
    // (it now shows another note that was never tapped); swipe back: lit again
    ev(pad(4),'pointerdown',null,5); await w(50); const litA=pad(4).classList.contains('held');
    const drag=async(dx)=>{ const r=strip().getBoundingClientRect(), x=r.left+r.width/2; ev(strip(),'pointerdown',x,6); for(let k=1;k<=6;k++){ await w(25); ev(strip(),'pointermove',x+dx*k/6,6); } ev(strip(),'pointerup',x+dx,6); await w(350); };
    const W2=document.querySelector('#tapIn .ti-pads').getBoundingClientRect().width;
    await drag(W2*0.6); const awayPo=U.po, litAway=pad(4).classList.contains('held'); await drag(-W2*0.6); o.litFollows={litA,awayPo,litAway,back:U.po,litBack:pad(4).classList.contains('held')};
    ev(pad(4),'pointerup',null,5); await w(50);
    window.padVoice=pv; tapClose();
    // (5) a held pad is lit only on its own page (owner's video); (4) Bass goes down to octave 0 (owner, 4 Dec): in A minor its lowest page starts on A0; Lead still stops above it
    S.key='9'; S.scale='minor'; keyCache=null; scaleCache=null; const bass=mkTrack('bass',{id:S.nextId++}); S.tracks.push(bass); renderTracks();
    await tapOpen('notes',s2LaneId(bass)); await w(200); const B=tapIn; o.bassStart=B.po+':'+B.pads[0].name; o.bassPages=padPages(B).join(','); B.po=Math.min(...padPages(B)); B.pads=tapNotePads(B.K,B); o.bassLow=B.pads[0].name; tapClose();
    await tapOpen('notes',s2LaneId(lead)); await w(200); o.leadPages=padPages(tapIn).join(','); tapClose();
    return o; });
  const want=(c,m)=>{ if(!c) errs.push(m); };
  want(r.litHeld&&r.offAfter,'lit while held '+[r.litHeld,r.offAfter]);
  want(r.swiped&&r.stillSounding&&r.heldN===1,'hold + swipe '+JSON.stringify([r.swiped,r.stillSounding,r.heldN])); want(r.oneNote,'take: '+r.takeNotes.join(' '));
  want(r.ghost&&r.ghostPitch===r.wantPitch&&/^g1:0$/.test(r.ghostHeld),'peeking pad '+JSON.stringify([r.ghost,r.ghostPitch,r.wantPitch,r.ghostHeld]));
  want(r.poBack===0&&r.ghostGone&&r.liftedAfter===0,'after spring back '+JSON.stringify([r.poBack,r.ghostGone,r.liftedAfter]));
  want(r.litFollows.litA&&r.litFollows.awayPo===-1&&!r.litFollows.litAway&&r.litFollows.back===0&&r.litFollows.litBack,'lit follows its page '+JSON.stringify(r.litFollows));
  want(r.bassStart==='-1:A1','bass opens on '+r.bassStart); want(r.bassLow==='A0'&&/^-2,/.test(r.bassPages),'bass low '+r.bassLow+' pages '+r.bassPages);
  console.log(JSON.stringify({...r,errs})); await b.close(); })();
