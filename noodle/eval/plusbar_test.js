// Owner, 6 Dec: the New song + at the bottom left is bigger (about 40% over 46 px) and raised so the circle sits above the bar; the
// Controller screen (iPhone app) is told the height up to the top of the +, so it doesn't cover it; a list's last row isn't hidden
// behind it. Prints {..., errs:[]}.
const {chromium,devices}=require('playwright');
(async()=>{ const b=await chromium.launch(); const errs=[]; const c=await b.newContext({...devices['iPhone SE']}); const sent=[];
  await c.addInitScript(()=>{ ['noodle.onboard','noodle.shareAsk','noodle.kitOffer'].forEach(k=>localStorage.setItem(k,'1'));
    window.__sent=[]; window.webkit={messageHandlers:{noodleNative:{postMessage:m=>window.__sent.push(m)}}}; });
  const p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8800/noodle-s2.html'); await p.waitForTimeout(1200);
  const r=await p.evaluate(async()=>{ const P=$('nxPlus').getBoundingClientRect(), N=$('nxNav').getBoundingClientRect(), o={};
    o.size=Math.round(P.width); o.above=Math.round(N.top-P.top); o.navH=Math.round(N.height);
    o.pad=parseFloat(getComputedStyle($('nxProjects')).paddingBottom); o.clear=o.pad>=window.innerHeight-P.top;
    if(!$('nxTabC').hidden){ $('nxTabC').click(); await new Promise(q=>setTimeout(q,200)); const m=window.__sent.find(x=>x.type==='controller'&&x.show); o.ctlH=m?m.navH:null; o.ctlOk=!!m&&m.navH>=Math.round(window.innerHeight-P.top); }
    return o; });
  if(!(r.size>=60&&r.size<=72)) errs.push('size '+r.size); if(!(r.above>=20)) errs.push('not above the bar: '+r.above); if(!(r.navH<=70)) errs.push('bar grew: '+r.navH);
  if(!r.clear) errs.push('list padding '+r.pad); if(r.ctlOk===false) errs.push('Controller covers the +: '+r.ctlH);
  console.log(JSON.stringify({...r,errs})); await b.close(); })();
