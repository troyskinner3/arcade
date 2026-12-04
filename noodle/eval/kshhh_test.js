// Owner's beatbox take (4 Dec, KIT.md): their "k-shhh" rang 0.26-0.32 s (a crash needed 0.35 s or more), so it read as a hat or snare.
// A crash now needs 0.22 s. Fed here with the reader's own measurements from the owner's take (16 kHz shared copy): the six "k-shhh"s
// become crashes, the "tsss"s stay open hats, short hits stay what they were. Prints {..., errs:[]}.
const {chromium,devices}=require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext({...devices['iPhone 13']})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ ['noodle.onboard','noodle.shareAsk','noodle.kitOffer'].forEach(k=>localStorage.setItem(k,'1')); });
  await p.goto('http://localhost:8800/noodle-s2.html?studio'); await p.waitForTimeout(1200);
  const r=await p.evaluate(()=>{ S.kit=defaultKit();
    const o=(cls,cen,tail,hi,ton,f0)=>({t:0,cls,cen,tail,hi,ton,f0,dur:Math.min(tail,0.4)});
    const kshhh=[o('snare',4060,0.3,0.3,0.2,1423),o('snare',3524,0.32,0.15,0.3,774),o('snare',3587,0.26,0.18,0.19,596),o('snare',3466,0.3,0.16,0.31,774),o('snare',3973,0.28,0.26,0.21,774),o('hat',3633,0.24,0.19,0.22,1423)];
    const tsss=[o('snare',5712,0.38,0.92,0.28,1378),o('snare',5434,0.28,0.78,0.18,1336),o('hat',5409,0.26,0.82,0.21,639)];
    const short=[o('snare',3914,0.04,0.67,0.54,1633),o('hat',5208,0.01,0.67,0.36,459),o('clap',2785,0,0.31,0.19,469),o('snare',4573,0.08,0.68,0.29,231),o('kick',1502,0.47,0.15,0.34,1378)];
    const name=(x)=>(slotOf(x.cls)||{}).sound||x.cls, all=[...kshhh,...tsss,...short]; crashRule(all); percRules(all);
    return {kshhh:kshhh.map(name).join(','), tsss:tsss.map(name).join(','), short:short.map(name).join(',')}; });
  const want=(c,m)=>{ if(!c) errs.push(m); };
  want(r.kshhh==='crash,crash,crash,crash,crash,crash','k-shhh: '+r.kshhh); want(r.tsss==='openhat,openhat,openhat','tsss: '+r.tsss); want(r.short==='snare,hat,clap,snare,kick','short: '+r.short);
  console.log(JSON.stringify({...r,errs})); await b.close(); })();
