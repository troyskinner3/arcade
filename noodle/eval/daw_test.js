// Controller tab (noodle/DAW.md, owner 6 Dec): the bottom bar is + → Songs → Controller → More. In the iPhone app (a stand-in bridge here)
// the Controller tab shows and tells the app to show its native controller ({type:'controller', show, navH}); leaving the tab, or
// opening a song, hides it. In a browser (no app) there is no Controller tab. Send to computer is gone from the Studio's pad screens.
// The app's usage reaches window.noodleDaw → track('daw', label, n): labels only (the page strips anything else). Prints {..., errs:[]}.
const {chromium,devices}=require('playwright');
(async()=>{ const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const errs=[], out={};
  const page=async app=>{ const c=await b.newContext({...devices['iPhone 13']});
    await c.addInitScript(a=>{ ['noodle.onboard','noodle.shareAsk','noodle.kitOffer'].forEach(k=>localStorage.setItem(k,'1'));
      if(a){ window.__nat=[]; window.webkit={messageHandlers:{noodleNative:{postMessage:m=>window.__nat.push(m)}}}; } },app);
    const p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message)); await p.goto('http://localhost:8800/noodle-s2.html?studio'); await p.waitForTimeout(1200); return p; };
  const web=await page(false);
  out.web=await web.evaluate(async()=>{ const w=ms=>new Promise(q=>setTimeout(q,ms)), o={}; await nxGo('projects'); await w(100);
    o.order=[...$('nxNav').children].map(x=>x.id).join(' ');
    o.noTab=$('nxTabC').hidden;
    // no Send to computer left on the pad screens
    await projNew(); await nxGo('studio'); await w(100); const t=mkTrack('keys',{id:S.nextId++}); S.tracks.push(t); renderTracks();
    await tapOpen('notes',t.id); await w(200); o.noRow=!$('tiDaw')&&!/Send to computer/.test($('tapIn').textContent)&&typeof dawSend==='undefined'; tapClose();
    return o; });
  const p=await page(true);
  out.app=await p.evaluate(async()=>{ const w=ms=>new Promise(q=>setTimeout(q,ms)), o={}, C=()=>window.__nat.filter(m=>m.type==='controller');
    o.startsHidden=C().length>=1&&C()[0].show===false;   // a reloaded page tells the app to hide it
    await nxGo('projects'); await w(100); window.__nat.length=0;
    o.tab=!$('nxTabC').hidden&&$('nxTabC').textContent.trim()==='Controller';
    $('nxTabC').click(); await w(100);
    const s=C(); o.show=s.length===1&&s[0].show===true&&s[0].navH>40&&!$('nxCtl').hidden&&$('nxProjects').hidden&&!$('nxNav').hidden&&$('nxTabC').getAttribute('aria-current')==='page';
    $('nxTabC').click(); await w(50); o.once=C().length===1;   // picking it again sends nothing new
    $('nxTabM').click(); await w(100); o.hideMore=C().length===2&&C()[1].show===false&&$('nxCtl').hidden;
    $('nxTabC').click(); await w(50); $('nxPlus').click(); await w(300); o.hideSong=C().length===4&&C()[3].show===false&&$('nxNav').hidden;
    // usage from the app
    window.statsSent=[]; statsQ.length=0;
    noodleDaw('open',0); noodleDaw('notes drums',24); noodleDaw('setup ableton',0); noodleDaw('connected cable',1); noodleDaw('IDAM <b>"x"',0);
    const ev=statsQ.filter(x=>x.e==='daw').map(x=>x.p+(x.v?'='+x.v:'')); o.events=ev.join(' | ');
    o.eventsOk=['open','notes drums=24','setup ableton','connected cable=1'].every(k=>ev.includes(k))&&!ev.some(e=>/[<>"]/.test(e));
    return o; });
  const W=out.web, A=out.app;
  const ok=W.order==='nxPlus nxTabP nxTabC nxTabM'&&W.noTab&&W.noRow&&A.startsHidden&&A.tab&&A.show&&A.once&&A.hideMore&&A.hideSong&&A.eventsOk;
  if(!ok) errs.push('daw check failed'); console.log(JSON.stringify(out),errs); await b.close(); })();
