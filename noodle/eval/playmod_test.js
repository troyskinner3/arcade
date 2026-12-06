// Owner, 5 Dec: the Play pad gets a Mod picker in place of the ‹ › sound arrows: what moving the finger up changes, per track. Brightness
// (default), Wah and Echo are free; Vibrato, Wobble, Drive, Tremolo and the two-at-once ones (Wah + Echo, Brightness + Drive) are Pro
// (tried on the pad, kept with Pro, as a Pro sound). Here: the picker is there and the arrows are gone; choosing Wah is kept on the
// track; a take records the sweep under the chosen setting (tr.mods.wah, no Brightness); switching Mod after a take moves the sweep;
// every setting changes the rendered part; Echo rings on after the note; each goes to MIDI on its own controller; Pro gating; a combo
// moves both. Prints {..., errs:[]}.
const {chromium,devices}=require('playwright');
(async()=>{ const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const p=await (await b.newContext({...devices['iPhone 13']})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ ['noodle.onboard','noodle.shareAsk','noodle.kitOffer'].forEach(k=>localStorage.setItem(k,'1')); });
  await p.goto('http://localhost:8800/noodle-s2.html?studio'); await p.waitForTimeout(1200);
  const r=await p.evaluate(async()=>{ const w=ms=>new Promise(q=>setTimeout(q,ms)), o={};
    const until=async f=>{ for(let i=0;i<1500&&!f();i++) await w(10); };
    const ev=[]; const tk=window.track; window.track=(...a)=>{ ev.push(a.slice(0,2).join(' ')); try{ return tk(...a); }catch(e){} };
    PRO.owned=false;
    await projNew(); await w(100); S.bpm=100; S.bars=1; S.key='0'; S.scale='major'; keyCache=null; scaleCache=null;
    const lead=mkTrack('lead',{id:S.nextId++,sound:'Saw'}); S.tracks.push(lead); renderTracks(); lead.rin='xy'; s2.armId=lead.id; s2Record();
    await until(()=>$('tiXY')&&tapIn&&tapIn.xy); await w(200);
    const sel=$('tiMod'); o.picker=!!sel&&!document.querySelector('#tiPick [data-snd]');
    o.options=sel?[...sel.options].map(x=>x.textContent).join('|'):'';
    o.defaultMod=tapIn.xyMod; o.info=!!document.querySelector('#tiPick .ti-mod .s2-inf, #tiPick .ti-mod button');
    const pick=v=>{ $('tiMod').value=v; $('tiMod').dispatchEvent(new Event('change',{bubbles:true})); };
    pick('wah'); await w(100);
    o.wahKept=lead.xyMod==='wah'&&tapIn.xyMod==='wah'; padBus(tapIn); o.busKeys=Object.keys(tapIn.bus.mods).join(','); o.hint=$('tiHint').textContent; o.aria=$('tiXY').getAttribute('aria-label');
    o.tracked=ev.includes('take play pad mod wah');
    // a take: hold one note, sweep up
    const box=$('tiXY'), R=box.getBoundingClientRect(), pe=(type,y)=>box.dispatchEvent(new PointerEvent(type,{bubbles:true,clientX:R.left+R.width*0.45,clientY:R.top+y*R.height,pointerId:1}));
    tapRec(); await until(()=>tapIn.start); const T=tapIn, waitSt=async st=>until(()=>ctx.currentTime>=T.start+st*stepDur()+T.lat);
    await waitSt(0.5); pe('pointerdown',0.95); for(let k=0;k<=12;k++){ await waitSt(2+k*0.8); pe('pointermove',0.95-0.9*k/12); } await waitSt(13); pe('pointerup',0.05);
    await until(()=>ctx.currentTime>=T.start+16*stepDur()+T.lat); document.querySelector('#tiBar [data-a="stop"]').click();
    await until(()=>tapIn&&tapIn.state==='review'); const tr=tapIn.tr;
    o.keys=Object.keys(tr.mods||{}).join(','); const P=modPts(tr,'wah')||[]; o.rises=P.length>4&&P[0][1]<0.2&&P[P.length-1][1]>0.8; o.noteTn=tr.notes.some(n=>n.tn!=null);
    o.reviewHint=$('tiHint').textContent;
    // switch after the take: the sweep moves to Echo, then back
    pick('echo'); await w(100); o.toEcho=Object.keys(tr.mods).join(',')+':'+((modPts(tr,'echo')||[]).length===P.length);
    pick('wah'); await w(100); o.backWah=Object.keys(tr.mods).join(',');
    tapKeep(); await w(200); o.kept=!tapIn&&S.tracks.includes(tr)&&tr.xyMod==='wah';
    // each setting changes the part, compared with the same part without its curve
    const n0=tr.notes[0], sd=stepDur(), rms=(buf,a,b2)=>{ const d=buf.getChannelData(0), sr=buf.sampleRate; let s=0,n=0; for(let i=Math.round(a*sr);i<Math.round(b2*sr)&&i<d.length;i++){ s+=d[i]*d[i]; n++; } return Math.sqrt(s/Math.max(1,n)); };
    const diff=(x,y)=>{ const a=x.getChannelData(0), c=y.getChannelData(0); let s=0,t=0; for(let i=0;i<a.length;i++){ s+=(a[i]-c[i])**2; t+=c[i]*c[i]; } return s/Math.max(1e-9,t); };
    const keep=tr.mods; tr.mods=null; const off=await renderStem(tr); o.diff={}; const up=P.map(q=>[q[0],1,q[2]]);
    for(const k of Object.keys(MODS)){ tr.mods={[k]:up}; const on=await renderStem(tr); o.diff[k]=+diff(on,off).toFixed(3); if(k==='drive') o.driveLevel=+(rms(on,0,on.duration)/rms(off,0,off.duration)).toFixed(2); if(k==='echo') o.echoTail=[+rms(off,(n0.s+n0.l)*sd+0.05,(n0.s+n0.l)*sd+0.4).toFixed(4),+rms(on,(n0.s+n0.l)*sd+0.05,(n0.s+n0.l)*sd+0.4).toFixed(4)]; }
    tr.mods=keep;
    // MIDI: Wah on CC 75; Brightness (CC 74) not sent
    const mb=midiBytes([tr]); let c75=0,c74=0; for(let i=0;i+2<mb.length;i++) if((mb[i]&0xF0)===0xB0){ if(mb[i+1]===75) c75++; if(mb[i+1]===74) c74++; } o.midi=[c75>4,c74];
    o.ccs=Object.keys(MODS).map(k=>MODS[k].cc).join(',');
    // Pro: Vibrato tried on the pad only; the take needs Pro to keep
    await tapOpen('xy',s2LaneId(lead)); await w(250); o.reopen=tapIn.xyMod;
    pick('vib'); await w(100); o.tryOnly=tapIn.xyMod==='vib'&&tapIn.modTry==='Vibrato'&&lead.xyMod==='wah'&&ev.includes('pro_try mod Vibrato');
    tapIn.tr=mkTrack('lead',{id:S.nextId++}); tapIn.state='review'; tapUI(); o.proHint=$('tiHint').textContent;
    let asked=false; const ps=window.proSheet; window.proSheet=()=>{ asked=true; }; tapKeep(); window.proSheet=ps; o.keepNeedsPro=asked&&!!tapIn; tapIn.tr=null; tapIn.state='ready';
    tapIn.state='take'; tapUI(); o.lockedInTake=$('tiMod').disabled; tapIn.state='ready'; tapUI();
    tapClose(); await w(150);
    // a Pro one left on a track opens as Brightness without Pro
    lead.xyMod='drive'; await tapOpen('xy',s2LaneId(lead)); await w(200); o.lockedOpen=tapIn.xyMod; tapClose(); await w(100);
    // with Pro: a combo is kept and moves both
    PRO.owned=true; await tapOpen('xy',s2LaneId(lead)); await w(200); o.proOpen=tapIn.xyMod; pick('wah+echo'); await w(100);
    padBus(tapIn); o.combo=lead.xyMod+':'+Object.keys(tapIn.bus.mods).join(',');
    padMod(tapIn,'wah',0.9,true); padMod(tapIn,'echo',0.9,true); await w(150); o.comboLive=Math.round(MODS.echo.param(tapIn.bus.mods.echo).value*100)/100;
    tapClose(); await w(100);
    // the drum pads have no arrows and no Mod
    const kit=mkTrack('kit',{id:S.nextId++,hits:[]}); S.tracks.push(kit); renderTracks(); await tapOpen('drums',s2LaneId(kit)); await w(200);
    o.drums=!document.querySelector('#tiPick [data-snd]')&&!$('tiMod'); tapClose(); PRO.owned=false;
    return o; });
  const want={picker:true, options:'Brightness|Wah|Echo|Vibrato ✦|Wobble ✦|Drive ✦|Tremolo ✦|Wah + Echo ✦|Brightness + Drive ✦', defaultMod:'tn', info:true,
    wahKept:true, busKeys:'wah', tracked:true, keys:'wah', rises:true, noteTn:false, toEcho:'echo:true', backWah:'wah', kept:true,
    midi:[true,0], ccs:'74,75,1,76,12,77,92', reopen:'wah', tryOnly:true, keepNeedsPro:true, lockedInTake:true, lockedOpen:'tn', proOpen:'drive', combo:'wah+echo:wah,echo', comboLive:0.68, drums:true};
  for(const k in want) if(JSON.stringify(r[k])!==JSON.stringify(want[k])) errs.push(k+': '+JSON.stringify(r[k]));
  if(!/up for more wah$/.test(r.aria)) errs.push('pad label '+r.aria); if(!/more wah/.test(r.hint)) errs.push('hint '+r.hint); if(!/wah you played/.test(r.reviewHint)) errs.push('review hint '+r.reviewHint);
  if(!/Vibrato is a Pro mod/.test(r.proHint)) errs.push('pro hint '+r.proHint);
  for(const k in r.diff) if(!(r.diff[k]>0.01)) errs.push('no change from '+k+': '+r.diff[k]);
  if(!(r.driveLevel>0.6&&r.driveLevel<2.2)) errs.push('Drive changes the level too much: '+r.driveLevel);
  if(!(r.echoTail&&r.echoTail[1]>r.echoTail[0]*2+0.002)) errs.push('echo tail '+JSON.stringify(r.echoTail));
  console.log(JSON.stringify({...r,errs})); await b.close(); })();
