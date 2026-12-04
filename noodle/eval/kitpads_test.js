// Owner, 4 Dec: (1) changing Your kit (add / remove a drum) jumped the track sheet back to the top: it now stays where you were;
// (2) after kit changes kick and snare ended up on different Drum pad sets: the main drums (kick, snare, clap, hat, open hat, crash,
// rim, ride) are always on the first set, the rest after them. Prints {..., errs:[]}.
const {chromium,devices}=require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext({...devices['iPhone 13']})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ ['noodle.onboard','noodle.shareAsk','noodle.kitOffer'].forEach(k=>localStorage.setItem(k,'1')); });
  await p.goto('http://localhost:8800/noodle-s2.html?studio'); await p.waitForTimeout(1200);
  const r=await p.evaluate(async()=>{ const w=ms=>new Promise(q=>setTimeout(q,ms)), o={};
    await projNew(); PRO.owned=true; S.kit=defaultKit(); const kit=mkTrack('kit',{id:S.nextId++}); S.tracks.push(kit); renderTracks();
    // the kit after changes: snare removed and added back (now last), two extra drums
    S.kit.slots=S.kit.slots.filter(x=>x.sound!=='snare'); S.kit.slots.push({id:'snare',sound:'snare'}); kitAdd('claves'); kitAdd('bongo');
    o.sets=padDrumSets().map(s=>s.map(x=>x.sound).join(',')); o.set0=tapDrumPads(0).map(c=>c.id).join(',');
    // the sheet keeps its place
    s2.more=true; s2TrackSheet(s2Lane(s2LaneId(kit))); await w(200); const sub=document.querySelector('#nxSheet [data-sub="kit"]'); if(sub) sub.click(); await w(200);
    const sh=$('nxSheet'); sh.scrollTop=sh.scrollHeight; await w(50); const y0=sh.scrollTop; o.canScroll=y0>50;
    const add=$('kdAdd'); add.value='chimes'; add.dispatchEvent(new Event('change',{bubbles:true})); await w(250); o.kept=Math.abs($('nxSheet').scrollTop-y0)<5; o.y=[y0,$('nxSheet').scrollTop];
    o.stillKit=!!$('kdAdd'); nxClose(); await w(100); s2TrackSheet(s2Lane(s2LaneId(kit))); await w(100); o.freshTop=$('nxSheet').scrollTop===0; nxClose();
    return o; });
  const want=(c,m)=>{ if(!c) errs.push(m); };
  want(r.sets[0]==='kick,snare,clap,hat,openhat,crash,rim,ride','first set: '+r.sets[0]); want(!/kick|snare/.test(r.sets.slice(1).join()),'main drum on a later set');
  want(r.canScroll&&r.kept&&r.stillKit,'scroll kept: '+JSON.stringify(r.y)+' kit page '+r.stillKit); want(r.freshTop,'a newly opened sheet starts at the top');
  console.log(JSON.stringify({...r,errs})); await b.close(); })();
