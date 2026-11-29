// Owner, 29 Nov: the felt metronome (buzz) was half a beat early after the +50 ms guess, and it has been re-tuned by ear four times.
// Now it is measured: in a Mic take's count-in the phone's mic hears the click (1.5-2 kHz, from the speaker) and the vibration motor
// (a low thump through the phone), and buzzLearn sets the buzz from the gap. Here made-up count-ins: thumps 250 ms before the clicks ->
// the buzz moves 250 ms later; thumps on time -> no change; no thumps, or thumps that disagree -> nothing learned; a guided take's
// arpeggio or a pre-roll -> not measured. Buzz timing still nudges it. Pads no longer tap at the start of their count-in. Prints {..., errs:[]}.
const {chromium,devices}=require('playwright');
(async()=>{ const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const p=await (await b.newContext({...devices['iPhone 13']})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ ['noodle.onboard','noodle.shareAsk','noodle.kitOffer'].forEach(k=>localStorage.setItem(k,'1')); window.__m=[]; window.webkit={messageHandlers:{noodleNative:{postMessage:m=>window.__m.push(m)}}}; });
  await p.goto('http://localhost:8800/noodle-s2.html?studio'); await p.waitForTimeout(1200);
  const r=await p.evaluate(async()=>{ const o={}, sr=48000, beat=0.5, pad=Math.min(0.8*beat,0.7), micLat=0.03;
    const make=(off,opt={})=>{ const n=Math.round((pad+4*beat+0.6)*sr), x=new Float32Array(n); let seed=7; const rnd=()=>((seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff-0.5);
      for(let i=0;i<n;i++) x[i]=0.002*rnd();
      for(let k=0;k<4;k++){ const c=Math.round((pad+k*beat+micLat)*sr), f=k===0?2000:1500; for(let i=0;i<0.03*sr;i++) x[c+i]+=0.3*Math.sin(2*Math.PI*f*i/sr)*Math.exp(-i/(0.008*sr));
        if(opt.noThump) continue; const j=opt.jitter?(k%2?0.06:-0.06):0, t=Math.round((pad+k*beat+micLat+off+j)*sr); for(let i=0;i<0.05*sr;i++) if(t+i>=0&&t+i<n) x[t+i]+=0.25*Math.sin(2*Math.PI*160*i/sr)*Math.exp(-i/(0.012*sr)); }
      return x; };
    const R=(extra={})=>Object.assign({buzz:50, countStart:1, start:1+4*beat, calib:false, teach:null, preroll:false, arp:false},extra);
    delete S.buzzAuto; o.early=buzzLearn(R(),sr,make(-0.25)); delete S.buzzAuto; o.halfBeat=buzzLearn(R(),sr,make(-0.27)); o.late=(delete S.buzzAuto, buzzLearn(R(),sr,make(0.15))); delete S.buzzAuto; buzzLearn(R(),sr,make(-0.25)); o.autoEarly=S.buzzAuto;
    delete S.buzzAuto; o.onTime=buzzLearn(R(),sr,make(0)); o.autoOnTime=S.buzzAuto;
    delete S.buzzAuto; o.none=buzzLearn(R(),sr,make(0,{noThump:true})); o.disagree=buzzLearn(R(),sr,make(0,{jitter:true})); o.arp=buzzLearn(R({arp:true}),sr,make(-0.25)); o.preroll=buzzLearn(R({preroll:true}),sr,make(-0.25)); o.autoAfterNothing=S.buzzAuto;
    // the offset used: measured value, nudged by Buzz timing (its default means no change)
    S.buzzAuto=300; delete S.buzzMs; o.off1=buzzOffset(); S.buzzMs=BUZZ_MS+20; o.off2=buzzOffset(); delete S.buzzMs; delete S.buzzAuto; o.offDefault=buzzOffset();
    // pads: no extra tap when the count-in starts; the buzz goes one bar at a time
    await projNew(); S.bpm=120; S.bars=1; const lead=mkTrack('lead',{id:S.nextId++,sound:'Saw'}); S.tracks.push(lead); renderTracks(); ensureCtx();
    await tapOpen('notes',s2LaneId(lead)); await new Promise(q=>setTimeout(q,300)); window.__m.length=0; tapRec();
    for(let i=0;i<300&&!(tapIn&&tapIn.start&&ctx.currentTime>tapIn.start+0.5);i++) await new Promise(q=>setTimeout(q,10));
    o.padStartTap=window.__m.filter(m=>m.type==='haptic').length; o.padMetro=window.__m.filter(m=>m.type==='metro').map(m=>m.beats).join(','); tapClose(); o.stopped=window.__m.some(m=>m.type==='metroStop');
    return o; });
  if(!r.early||Math.abs(r.early.gap+0.25)>0.01||Math.abs(r.autoEarly-300)>10) errs.push('early: '+JSON.stringify(r.early)+' '+r.autoEarly);
  if(!r.halfBeat||Math.abs(r.halfBeat.gap+0.27)>0.01) errs.push('about half a beat early: '+JSON.stringify(r.halfBeat)); if(!r.late||Math.abs(r.late.gap-0.15)>0.01) errs.push('late: '+JSON.stringify(r.late));
  if(!r.onTime||Math.abs(r.autoOnTime-50)>10) errs.push('on time: '+JSON.stringify(r.onTime)+' '+r.autoOnTime);
  for(const k of ['none','disagree','arp','preroll']) if(r[k]!==null) errs.push(k+' learned '+JSON.stringify(r[k])); if(r.autoAfterNothing!=null) errs.push('auto set from nothing');
  if(r.off1!==300||r.off2!==320||r.offDefault!==50) errs.push('offsets '+r.off1+' '+r.off2+' '+r.offDefault);
  if(r.padStartTap!==0) errs.push('pad start tap '+r.padStartTap); if(!/^4,4/.test(r.padMetro)) errs.push('pad buzz bars '+r.padMetro); if(!r.stopped) errs.push('no metroStop');
  console.log(JSON.stringify({...r,errs})); await b.close(); })();
