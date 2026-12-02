// Owner, 28-29 Nov (KIT.md, PADS.md): the 16-drum kit (open hat, triangle and more, all free), two sets of 8 Drum pads with a switch,
// Your kit: add any drum (Pro ones tried, then put back for free users), remove unused ones, up to 24; new drum sounds (the bells on the
// song's key note); the beatbox reader: a sung "ding" -> triangle / bell / agogo by how high, "tsss" -> open hat, "k-shhh" stays crash;
// the pad screen: Sound and Instrument dropdowns that change the whole track, ‹ › through the sounds, a Pro sound needs Pro to keep the
// take, locked during a take. An old 5-drum kit becomes the 16 with what was taught kept. Prints {..., errs:[]}.
const {chromium,devices}=require('playwright');
(async()=>{ const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const p=await (await b.newContext({...devices['iPhone 13']})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ ['noodle.onboard','noodle.shareAsk','noodle.kitOffer'].forEach(k=>localStorage.setItem(k,'1')); });
  await p.goto('http://localhost:8800/noodle-s2.html?studio'); await p.waitForTimeout(1200);
  const r=await p.evaluate(async()=>{ const w=ms=>new Promise(q=>setTimeout(q,ms)), o={};
    o.kit=S.kit.slots.map(x=>x.sound).join(','); o.free=S.kit.slots.every(x=>!PRO_DRUMS.has(x.sound));
    // an old kit (5 drums, a taught snare, an extra voice slot) becomes the 16, keeping what was taught and the extra
    const old={next:2, mig4:1, slots:[{id:'kick',sound:'kick',say:'B'},{id:'snare',sound:'snare',say:'ch',ex:[[1],[2],[3]]},{id:'clap',sound:'clap'},{id:'hat',sound:'hat'},{id:'crash',sound:'crash'},{id:'v1',sound:'voice',say:'pff'}]};
    const m=kitMigrate(JSON.parse(JSON.stringify(old))); o.migN=m.slots.length; o.migTaught=!!m.slots.find(x=>x.id==='snare').ex; o.migExtra=m.slots.some(x=>x.id==='v1'); o.migOrder=m.slots.slice(0,6).map(x=>x.sound).join(',');
    // every new drum makes sound; the bells ring on the key note
    await projNew(); S.key='2'; S.scale='major'; keyCache=null; ensureCtx();
    const peak=async(d)=>{ const oc=new OfflineAudioContext(1,48000,48000); drumHit(oc,oc.destination,d,0.01,0.9,'808',0.5); const bf=await oc.startRendering(), x=bf.getChannelData(0); let m=0; for(const v of x) m=Math.max(m,Math.abs(v)); return {m, x}; };
    o.loud={}; for(const d of ['triangle','bell','agogo','claves','bongo','chimes','openhat']) o.loud[d]=+(await peak(d)).m.toFixed(3);
    const pitch=(x,sr)=>{ let best=0,bl=0; for(let L=Math.floor(sr/2000);L<Math.ceil(sr/100);L++){ let c=0,e0=0,e1=0; for(let i=2400;i<2400+4096;i++){ c+=x[i]*x[i+L]; e0+=x[i]*x[i]; e1+=x[i+L]*x[i+L]; } const r=c/Math.sqrt(e0*e1+1e-12); if(r>best){best=r;bl=L;} } return sr/bl; };
    const midi=f=>12*Math.log2(f/440)+69; o.bellNote=Math.round(midi(pitch((await peak('bell')).x,48000)))%12; o.agogoNote=Math.round(midi(pitch((await peak('agogo')).x,48000)))%12;
    // the reader: made-up beatbox hits
    const sr=48000, gap=0.7, kinds=[['ding',800],['ding',400],['ding',200],['tsss'],['kshh'],['ts'],['B']], x=new Float32Array(Math.round((kinds.length+1)*gap*sr)); let seed=3; const rnd=()=>((seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff-0.5);
    const hp=(n,fc)=>{ const out=new Float32Array(n); let px=0,py=0; const a=1/(1+2*Math.PI*fc/sr); for(let i=0;i<n;i++){ const v=rnd(); py=a*(py+v-px); px=v; out[i]=py; } return out; };
    kinds.forEach(([k,f],j)=>{ const t0=Math.round((0.3+j*gap)*sr); const put=(i,v)=>{ if(t0+i<x.length) x[t0+i]+=v; };
      if(k==='ding'){ for(let i=0;i<0.5*sr;i++) put(i,0.5*Math.sin(2*Math.PI*f*i/sr)*Math.min(1,i/(0.004*sr))*Math.exp(-i/(0.18*sr))); }
      if(k==='tsss'){ const n=hp(0.35*sr,7000); for(let i=0;i<n.length;i++) put(i,1.6*n[i]*Math.min(1,i/(0.005*sr))*(i<0.25*sr?1:Math.exp(-(i-0.25*sr)/(0.03*sr)))); }
      if(k==='kshh'){ for(let i=0;i<0.012*sr;i++) put(i,0.6*rnd()); const n=hp(0.7*sr,2000); let l1=0,l2=0; for(let i=0;i<n.length;i++){ l1+=0.3*(n[i]-l1); l2+=0.3*(l1-l2); put(i+0.012*sr,3*l2*(i<0.45*sr?1:Math.exp(-(i-0.45*sr)/(0.05*sr)))); } }   /* "sh": a hiss around 2-4.5 kHz */
      if(k==='ts'){ const n=hp(0.05*sr,7000); for(let i=0;i<n.length;i++) put(i,1.4*n[i]*Math.exp(-i/(0.015*sr))); }
      if(k==='B'){ for(let i=0;i<0.12*sr;i++) put(i,0.9*Math.sin(2*Math.PI*(60+60*Math.exp(-i/(0.02*sr)))*i/sr)*Math.exp(-i/(0.04*sr))); } });
    S.kit.slots.push({id:'bell',sound:'bell'},{id:'agogo',sound:'agogo'}); const an=analyzeTake(x,sr,'kit',55,false); S.kit=defaultKit(); o.read=an.onsets.map(q=>(slotOf(q.cls)||{}).sound||q.cls).join(',');
    // Your kit: add a free drum? (none left: all 16 free are in) add a Pro drum as a free user: tried, then put back
    PRO.owned=false; await nxExample(); await w(500); const kit=S.tracks.find(t=>t.inst==='kit'); const n0=S.kit.slots.length;
    s2.more=true; s2TrackSheet(s2Lane(s2LaneId(kit))); await w(200); const sub=document.querySelector('#nxSheet [data-sub="kit"]'); if(sub) sub.click(); await w(150);
    const add=$('kdAdd'); o.addList=add?add.options.length-1:0; add.value='bongo'; add.dispatchEvent(new Event('change',{bubbles:true})); await w(250); o.tried=S.kit.slots.some(x=>x.sound==='bongo'); nxClose(); await w(250); o.putBack=!S.kit.slots.some(x=>x.sound==='bongo')&&S.kit.slots.length===n0;
    PRO.owned=true; kitAdd('claves'); o.proAdded=S.kit.slots.some(x=>x.sound==='claves'); const usedId=S.kit.slots.find(x=>x.sound==='kick').id; kitRemove(usedId); o.usedKept=S.kit.slots.some(x=>x.id===usedId); kitRemove(S.kit.slots.find(x=>x.sound==='claves').id); o.removed=!S.kit.slots.some(x=>x.sound==='claves');
    while(S.kit.slots.length<MAX_SLOTS) S.kit.slots.push({id:'x'+S.kit.slots.length,sound:'rim'}); kitAdd('chimes'); o.cap=S.kit.slots.length===MAX_SLOTS&&!S.kit.slots.some(x=>x.sound==='chimes'); S.kit=defaultKit(); PRO.owned=false;
    // Drum pads: two sets of 8 with a switch
    await tapOpen('drums',s2LaneId(kit)); await w(200); o.sets=[...document.querySelectorAll('#tiSets [data-set]')].map(b=>b.textContent).join('|'); o.pads0=[...document.querySelectorAll('#tapIn .ti-pad')].map(b=>b.textContent).join(',');
    document.querySelector('#tiSets [data-set="1"]').click(); await w(100); o.pads1=[...document.querySelectorAll('#tapIn .ti-pad')].map(b=>b.textContent).join(','); tapClose(); await w(150);
    // the pad screen's Sound and Instrument
    const lead=S.tracks.find(t=>t.inst==='lead'); const laneN=S.tracks.filter(t=>s2LaneId(t)===s2LaneId(lead)).length; await tapOpen('xy',s2LaneId(lead)); await w(250);
    o.insts=[...$('tiInst').options].map(x=>x.value).join(','); const snd=$('tiSnd'); const free=INST.lead.sounds.find(x=>!proLocked(x)&&x!==lead.sound); snd.value=free; snd.dispatchEvent(new Event('change',{bubbles:true})); await w(300);
    o.laneSound=S.tracks.filter(t=>s2LaneId(t)===s2LaneId(lead)).every(t=>t.sound===free)&&tapIn.sound===free;
    const before=tapIn.sound; document.querySelector('#tiPick [data-snd="1"]').click(); await w(300); o.arrow=tapIn.sound===INST.lead.sounds[(INST.lead.sounds.indexOf(before)+1)%INST.lead.sounds.length];
    const pro=INST.lead.sounds.find(x=>proLocked(x)); const keep=S.tracks.find(t=>s2LaneId(t)===s2LaneId(lead)).sound; $('tiSnd').value=pro; $('tiSnd').dispatchEvent(new Event('change',{bubbles:true})); await w(300); o.proOnPadOnly=tapIn.sound===pro&&S.tracks.find(t=>s2LaneId(t)===s2LaneId(lead)).sound===keep;
    tapIn.state='take'; tapUI(); o.lockedInTake=$('tiSnd').disabled&&(!$('tiInst')||$('tiInst').disabled); tapIn.state='ready'; tapUI();
    tapIn.tr=mkTrack('lead',{id:S.nextId++}); let asked=false; const ps=window.proSheet; window.proSheet=()=>{ asked=true; }; tapKeep(); window.proSheet=ps; o.keepNeedsPro=asked&&!!tapIn; tapIn.tr=null;
    $('tiSnd').value=free; $('tiSnd').dispatchEvent(new Event('change',{bubbles:true})); await w(200);
    $('tiInst').value='bass'; $('tiInst').dispatchEvent(new Event('change',{bubbles:true})); await w(600); o.instChanged=S.tracks.filter(t=>s2LaneId(t)===s2LaneId(lead)||t.id===lead.id).every(t=>t.inst==='bass')&&tapIn&&tapIn.inst==='bass'&&tapIn.kind==='xy'; tapClose();
    // MIDI notes for the new drums
    o.midi=['openhat','triangle','agogo','claves','bongo'].map(d=>drumNote(d)).join(',');
    return o; });
  const want={kit:'kick,snare,clap,hat,openhat,crash,rim,ride,triangle,shaker,tamb,cowbell,tomhi,tommid,tomlo,conga', free:true, migN:17, migTaught:true, migExtra:true, migOrder:'kick,snare,clap,hat,openhat,crash',
    read:'triangle,bell,agogo,openhat,crash,hat,kick', tried:true, putBack:true, proAdded:true, usedKept:true, removed:true, cap:true, sets:'Drums|Percussion',
    pads0:'Kick,Snare,Clap,Hat,Open hat,Crash,Rim,Ride', pads1:'Triangle,Shaker,Tamb,Cowbell,Tom hi,Tom mid,Tom lo,Conga', insts:'lead,bass', laneSound:true, arrow:true, proOnPadOnly:true, lockedInTake:true, keepNeedsPro:true, instChanged:true, midi:'46,81,67,75,60'};
  for(const k in want) if(JSON.stringify(r[k])!==JSON.stringify(want[k])) errs.push(k+': '+JSON.stringify(r[k]));
  for(const d in r.loud) if(!(r.loud[d]>0.02)) errs.push('silent '+d); if(r.bellNote!==2||r.agogoNote!==2) errs.push('bells not on the key note (D): '+r.bellNote+' '+r.agogoNote);
  if(!(r.addList>=9)) errs.push('add list '+r.addList);
  console.log(JSON.stringify({...r,errs})); await b.close(); })();
