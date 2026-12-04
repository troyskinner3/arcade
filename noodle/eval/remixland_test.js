// Owner, 4 Dec: (1) made a remix link from the Share sheet, opened it from Chrome back into Noodle: the remix opened but the Share sheet
// was still up. Opening a link now lands on the timeline with nothing left open (sheet, pads, note editor). (2) The remix is called
// "Remix of <the song's name>"; an untitled song gives "Remix of Untitled" (was "Remix of a song"). Uses the local takes service (:8787).
const {chromium,devices}=require('playwright');
(async()=>{ const b=await chromium.launch(); const errs=[], out={};
  const p=await (await b.newContext({...devices['iPhone 13']})).newPage(); p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ localStorage.setItem('noodle.api','http://localhost:8787'); ['noodle.onboard','noodle.shareAsk'].forEach(k=>localStorage.setItem(k,'1')); });
  await p.goto('http://localhost:8800/noodle-s2.html?studio'); await p.waitForTimeout(1000);
  const share=async(title)=>p.evaluate(async(title)=>{ await projNew(); S.title=title; S.bars=2; S.tracks.push(mkTrack('lead',{id:S.nextId++,off:0,len:2,rep:false,lenSet:true,notes:[{s:0,l:4,p:60,v:.8}]})); save(); flushSave(); renderTracks();
    s2ShareSheet(); await new Promise(q=>setTimeout(q,200)); document.querySelector('[data-k="link"]').click(); await new Promise(q=>setTimeout(q,150)); const ok=$('s2LkOk'); if(ok) ok.click();
    for(let i=0;i<60&&!(S.link&&shareUrl);i++) await new Promise(q=>setTimeout(q,250)); return shareUrl; },title);
  const url=await share('Night bus');
  out.sheetUp=await p.evaluate(()=>!$('nxScrim').hidden);
  // back from Chrome: the app is handed the link while the Share sheet is still up
  out.opened=await p.evaluate(async(u)=>{ const ok=await window.noodleOpenLink(u); await new Promise(q=>setTimeout(q,400)); return ok; },url);
  out.after=await p.evaluate(()=>({title:S.title, sheet:!$('nxScrim').hidden, studio:!$('s2').hidden, ed:!$('s2Ed').hidden, pads:!!tapIn, rec:!$('recSheet').hidden}));
  // with a pad open too
  const url2=await share('');
  out.untitled=await p.evaluate(async(u)=>{ nxClose(); const L=s2Lanes()[0]; await tapOpen('notes',L.id); await new Promise(q=>setTimeout(q,200)); const padsUp=!!tapIn;
    await window.noodleOpenLink(u); await new Promise(q=>setTimeout(q,400)); return {padsUp, title:S.title, pads:!!tapIn, sheet:!$('nxScrim').hidden}; },url2);
  const want=(c,m)=>{ if(!c) errs.push(m); };
  want(out.sheetUp,'share sheet was not up before'); want(out.opened&&out.after.title==='Remix of Night bus','remix title '+out.after.title);
  want(!out.after.sheet&&out.after.studio&&!out.after.ed&&!out.after.pads&&!out.after.rec,'something left open '+JSON.stringify(out.after));
  want(out.untitled.padsUp&&!out.untitled.pads&&!out.untitled.sheet,'pads left open '+JSON.stringify(out.untitled)); want(out.untitled.title==='Remix of Untitled','untitled: '+out.untitled.title);
  console.log(JSON.stringify(out),errs); process.exitCode=errs.length?1:0; await b.close(); })();
