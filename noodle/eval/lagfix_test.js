// Owner, 28 Nov: after switching apps, the Play pad's sound came nearly a second after the touch until the pad was closed (the delay check
// only ran while nothing played; the pad's take loops). A grown delay is faked here (the output clock reported 0.5 s behind) and the check
// must restart the audio: in the Studio while stopped and while playing (playback carries on from about the same spot), on the pad screen
// while its take plays (it plays again) and while ready (the next touch sounds); never during a pad take or while a video is recorded.
// Leaving Noodle (29 Nov) stops everything, drops a pad take, and coming back makes fresh audio at once, keeping the parts already made.
// Prints {..., errs:[]}.
const {chromium,devices}=require('playwright');
(async()=>{ const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const p=await (await b.newContext({...devices['iPhone 13']})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ ['noodle.onboard','noodle.shareAsk','noodle.kitOffer'].forEach(k=>localStorage.setItem(k,'1')); });
  await p.goto('http://localhost:8800/noodle-s2.html?studio'); await p.waitForTimeout(1200);
  const r=await p.evaluate(async()=>{ const w=ms=>new Promise(q=>setTimeout(q,ms)), o={}, until=async f=>{ for(let i=0;i<800&&!f();i++) await w(10); };
    const lag=()=>{ const c=ctx; c._base=0.01; c.getOutputTimestamp=()=>({contextTime:Math.max(0.001,c.currentTime), performanceTime:performance.now()+500});   /* heard 0.5 s after it's sent */ };
    const restarted=async(f)=>{ const c0=ctx, n0=audioRestarts; lag(); await f(); audioLagCheck(); await w(50); return ctx!==c0 && audioRestarts===n0+1; };
    await nxExample(); await w(600); ensureCtx(); await w(200);
    o.stopped=await restarted(()=>{});
    await togglePlay(); await w(1200); const pos0=((ctx.currentTime-t0)%loopLen()+loopLen())%loopLen();
    o.playing=await restarted(()=>{}); await until(()=>playing&&renderedLen>0); await w(300); const pos1=((ctx.currentTime-t0)%loopLen()+loopLen())%loopLen(); o.resumed=playing; o.posJump=+Math.abs(pos1-pos0).toFixed(2); await togglePlay(); await w(200);
    // the pad: ready, then a take (no restart), then its take playing (restart, plays again)
    const lead=S.tracks.find(t=>t.inst==='lead'); await tapOpen('xy',s2LaneId(lead)); await until(()=>tapIn&&tapIn.xy); await w(200);
    o.padReady=await restarted(()=>{});
    const box=$('tiXY'), R=box.getBoundingClientRect(), an=()=>{ const a=ctx.createAnalyser(); a.fftSize=2048; chain.gate.connect(a); return a; };
    { const A=an(), buf=new Float32Array(2048); box.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:R.left+R.width/2,clientY:R.top+R.height/2,pointerId:1})); let m=0; for(let k=0;k<5;k++){ await w(40); A.getFloatTimeDomainData(buf); for(const x of buf) m=Math.max(m,Math.abs(x)); } box.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:1})); o.padSoundsAfter=+m.toFixed(3); }
    tapRec(); await until(()=>tapIn.state==='take'); const T=tapIn;
    o.noRestartInTake=!(await restarted(()=>{}));
    box.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:R.left+R.width/3,clientY:R.top+R.height/2,pointerId:1})); await w(400); box.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:1}));
    await w(300); document.querySelector('#tiBar [data-a="stop"]').click(); await until(()=>tapIn.state==='review'&&tapIn.playing); await w(300);
    o.padPlaying=await restarted(()=>{}); await until(()=>tapIn.playing); o.padPlaysAgain=tapIn.playing&&playing; tapClose(); await w(200);
    audioBusy++; o.noRestartInVideo=!(await restarted(()=>{})); audioBusy--;
    // leaving Noodle and coming back (owner, 29 Nov): everything stops on leaving, a pad take is dropped, and coming back makes a fresh
    // audio context at once, keeping the parts already made (no re-render), so Play starts straight away
    let hid=false; Object.defineProperty(document,'hidden',{configurable:true,get:()=>hid}); const vis=h=>{ hid=h; document.dispatchEvent(new Event('visibilitychange')); };
    await togglePlay(); await w(500); vis(true); await w(1600); o.stopsOnLeave=!playing;
    const bufs=S.tracks.map(t=>t._buf), c1=ctx; vis(false); await w(100); o.freshOnReturn=ctx!==c1; o.keptParts=S.tracks.every((t,i)=>t._buf===bufs[i]&&!t._dirty);
    await togglePlay(); await w(80); o.playsAtOnce=playing&&!!S.tracks.find(t=>t._src); await togglePlay(); await w(200);
    await tapOpen('drums',s2LaneId(S.tracks.find(t=>t.hits))); await until(()=>tapIn&&tapIn.pads); tapRec(); await until(()=>tapIn.state==='count'||tapIn.state==='take');
    vis(true); await w(1600); o.padTakeDropped=tapIn&&tapIn.state!=='count'&&tapIn.state!=='take'; const c2=ctx; vis(false); await w(100); o.freshAfterPad=ctx!==c2;
    { const an=ctx.createAnalyser(); an.fftSize=2048; chain.gate.connect(an); const a=new Float32Array(2048); const pad=document.querySelector('#tapIn .ti-pad'); pad.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1})); let m=0; for(let k=0;k<5;k++){ await w(30); an.getFloatTimeDomainData(a); for(const x of a) m=Math.max(m,Math.abs(x)); } o.padSoundsOnReturn=+m.toFixed(3); }
    tapClose(); delete document.hidden;
    return o; });
  for(const k of ['stopped','playing','resumed','padReady','noRestartInTake','padPlaying','padPlaysAgain','noRestartInVideo','stopsOnLeave','freshOnReturn','keptParts','playsAtOnce','padTakeDropped','freshAfterPad']) if(!r[k]) errs.push(k);
  if(!(r.padSoundsAfter>0.02)) errs.push('pad silent after the restart '+r.padSoundsAfter); if(!(r.padSoundsOnReturn>0.02)) errs.push('pad silent after coming back '+r.padSoundsOnReturn); if(!(r.posJump<1.5)) errs.push('playback jumped '+r.posJump+' s');
  console.log(JSON.stringify({...r,errs})); await b.close(); })();
