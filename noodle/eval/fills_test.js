// Drum fills you place (owner, 5 Dec; replaces the Fills setting, every 4 or 8 bars): the drum editor has a Fill row under the drums; tapping
// a step there writes a fill as real hits from that step to the end of its bar (8ths, then 16ths in the last beat; toms at the end when the
// kit has them; a kick on the tapped step stays), and a crash on the next bar. Every hit is an ordinary hit (delete one: it's gone). No Fills
// setting any more. A part made with the old setting is written out as real hits when its editor opens (same fills, crash included).
// Prints {..., errs:[]}.
const {chromium,devices}=require('playwright');
(async()=>{ const b=await chromium.launch(); const c=await b.newContext({...devices['iPhone 13']}); const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ ['noodle.onboard','noodle.shareAsk','noodle.kitOffer'].forEach(k=>localStorage.setItem(k,'1')); });
  await p.goto('http://localhost:8800/noodle-s2.html?studio'); await p.waitForTimeout(1000);
  const r=await p.evaluate(async()=>{ const w=ms=>new Promise(q=>setTimeout(q,ms)), out={};
    S.bars=8; S.bpm=120; const beat=()=>[0,8,16,24].map(s=>({s,d:'kick',v:1})).concat([4,12,20,28].map(s=>({s,d:'snare',v:.9})),Array.from({length:16},(_,i)=>({s:i*2,d:'hat',v:.6})));
    const k=mkTrack('kit',{id:S.nextId++,off:0,len:2,rep:false,lenSet:true,hits:beat()}); S.tracks.push(k); renderTracks();
    s2Edit(k); await w(300); const G=k._grid;
    out.noSetting=!document.querySelector('#edFill'); out.fillRow=G.rows[0]===FILL_ROW; out.label=[...document.querySelectorAll('.glabels .fillrow')].map(x=>x.textContent).join();
    // tap the Fill row at bar 1, beat 3 (step 8)
    const cr=k._cv.getBoundingClientRect(), x=cr.left+G.gut+(8.5)*G.cw, y=cr.top+1+0.5*G.rh;
    k._cv.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1,clientX:x,clientY:y})); k._cv.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:1,clientX:x,clientY:y})); await w(200);
    const at=(a,b2)=>k.hits.filter(h=>h.s>=a&&h.s<b2).map(h=>h.s+':'+soundOf(h.d)).join(' ');
    out.bar1=at(8,16); out.crash=k.hits.some(h=>h.s===16&&soundOf(h.d)==='crash'); out.bar2=at(17,32); out.noFillHits=!k.hits.some(h=>h.d===FILL_ROW);
    // a fill hit is an ordinary hit: delete one
    const n0=k.hits.length; k.hits=k.hits.filter(h=>!(h.s===16&&soundOf(h.d)==='crash')); evChanged(k); out.deleted=k.hits.length===n0-1;
    s2EdClose(); await w(100);
    // a part made with the old setting (looping 1 bar, fills every 4 bars): written out when its editor opens
    const o=mkTrack('kit',{id:S.nextId++,off:0,len:1,rep:true,fill:4,hits:beat().filter(h=>h.s<16)}); S.tracks.push(o); renderTracks();
    const before=withFills(o,songEvents(o,o.hits)).map(h=>h.s+':'+soundOf(h.d)).sort().join(' ');
    s2Edit(o); await w(300);
    const after=o.hits.map(h=>h.s+':'+soundOf(h.d)).sort().join(' ');
    out.old={fill:o.fill, len:o.len, rep:o.rep, same:before===after, toms:o.hits.filter(h=>h.s>=60&&h.s<64).map(h=>soundOf(h.d)).join(','), crash5:o.hits.some(h=>h.s===64&&soundOf(h.d)==='crash')};
    s2EdClose(); return out; });
  if(!(r.noSetting&&r.fillRow&&r.label==='Fill')) errs.push('editor: '+JSON.stringify([r.noSetting,r.fillRow,r.label]));
  if(r.bar1!=='8:kick 8:snare 10:snare 12:tomhi 13:tommid 14:tomlo'&&!/^8:kick 8:snare 10:snare 12:snare 13:snare 14:snare 15:snare$/.test(r.bar1)&&!/^8:kick 8:snare 10:snare 12:snare 13:tomhi 14:tommid 15:tomlo$/.test(r.bar1)) errs.push('fill: '+r.bar1);
  if(!r.crash||!/hat/.test(r.bar2)||!r.noFillHits||!r.deleted) errs.push('after fill: '+JSON.stringify([r.crash,r.bar2,r.noFillHits,r.deleted]));
  const O=r.old; if(!(O.fill===undefined&&O.len===8&&O.rep===false&&O.same&&O.crash5)) errs.push('old setting: '+JSON.stringify(O));
  console.log(JSON.stringify({...r,errs})); await b.close(); })();
