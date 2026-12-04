// Owner, 4 Dec (new build, Bluetooth speakers): "Playback hit a problem here (TypeError: null is not an object (evaluating
// 'chain.input'))" after Finish song. The reverb was kept from an earlier audio context; Bluetooth can run at another sound rate
// (44.1 kHz vs 48 kHz), and when the audio was made fresh at the other rate the old reverb didn't fit, so the main output was never
// built. Now the reverb is remade for the new rate. Here: play at 48 kHz, make the audio fresh at 44.1 kHz, play again. Prints {..., errs:[]}.
const {chromium,devices}=require('playwright');
(async()=>{ const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const p=await (await b.newContext({...devices['iPhone 13']})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ ['noodle.onboard','noodle.shareAsk','noodle.kitOffer'].forEach(k=>localStorage.setItem(k,'1'));
    const AC=window.AudioContext; let rate=48000; window.__rate=r=>{ rate=r; }; window.AudioContext=function(o){ return new AC({...(o||{}),sampleRate:rate}); }; window.AudioContext.prototype=AC.prototype; });
  await p.goto('http://localhost:8800/noodle-s2.html?studio'); await p.waitForTimeout(1200);
  const r=await p.evaluate(async()=>{ const w=ms=>new Promise(q=>setTimeout(q,ms)), o={}, toasts=[]; const tw=toast; window.toast=(m,...a)=>{ toasts.push(m); return tw(m,...a); };
    await projNew(); S.bars=2; S.tracks.push(mkTrack('kit',{id:S.nextId++,hits:[{s:0,d:'kick',v:.9},{s:8,d:'snare',v:.9}]})); S.tracks.push(mkTrack('bass',{id:S.nextId++,notes:[{s:0,l:8,p:40,v:.8}]})); renderTracks();
    ensureCtx(); o.r1=ctx.sampleRate; await togglePlay(); await w(600); await togglePlay(); await w(100);
    __rate(44100); audioRestart(); o.r2=ctx.sampleRate; o.chain=!!chain;
    await togglePlay(); await w(800); o.playing=playing; await togglePlay(); o.toasts=toasts.filter(t=>/problem/.test(t)); return o; });
  const want=(c,m)=>{ if(!c) errs.push(m); };
  want(r.r1===48000&&r.r2===44100,'rates '+r.r1+' '+r.r2); want(r.chain,'no main output after the rate changed'); want(!r.toasts.length,'toast: '+r.toasts.join());
  console.log(JSON.stringify({...r,errs})); await b.close(); })();
