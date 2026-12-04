// Owner, 4 Dec (screenshots): after a Play pad take the pad got shorter (Keep / Retake below) but its canvas kept the old height: a
// second row of note names and a smeared dot. Now the canvas follows the pad's height too and is redrawn when the size changes.
// Checks the canvas size matches the pad after the pad shrinks, and only one row of note names is drawn. Prints {..., errs:[]}.
const {chromium,devices}=require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext({...devices['iPhone 13']})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ ['noodle.onboard','noodle.shareAsk','noodle.kitOffer'].forEach(k=>localStorage.setItem(k,'1')); });
  await p.goto('http://localhost:8800/noodle-s2.html?studio'); await p.waitForTimeout(1200);
  const r=await p.evaluate(async()=>{ const w=ms=>new Promise(q=>setTimeout(q,ms)), o={};
    await projNew(); const t=mkTrack('lead',{id:S.nextId++,sound:'Saw'}); S.tracks.push(t); renderTracks(); await tapOpen('xy',s2LaneId(t)); await w(300);
    const box=$('tiXY'), cv=box.querySelector('canvas'), dpr=Math.min(2,devicePixelRatio||1);
    const h0=box.getBoundingClientRect().height; $('tiBar').style.paddingBottom='160px'; await w(300); /* what Keep / Retake do: the pad gets shorter */
    const h1=box.getBoundingClientRect().height; o.shrunk=Math.round(h0-h1); o.match=cv.height===Math.round(h1*dpr)&&cv.width===Math.round(box.getBoundingClientRect().width*dpr);
    // rows with note-name ink: only near the bottom
    const g=cv.getContext('2d'), d=g.getImageData(0,0,cv.width,cv.height).data, W=cv.width, H=cv.height; let midInk=0;
    for(let y=Math.round(H*0.2);y<Math.round(H*0.8);y++) for(let x=0;x<W;x++){ const i=(y*W+x)*4; if(d[i+3]>200&&d[i]>120&&Math.abs(d[i]-d[i+2])<30) midInk++; }
    o.midInk=midInk; tapClose(); return o; });
  if(r.shrunk<50) errs.push('pad did not shrink: '+r.shrunk); if(!r.match) errs.push('canvas size does not follow the pad'); if(r.midInk>20) errs.push('stale drawing in the middle: '+r.midInk);
  console.log(JSON.stringify({...r,errs})); await b.close(); })();
