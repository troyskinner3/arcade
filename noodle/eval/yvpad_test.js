// Owner, 4 Dec: "Your voice" on the pad. Opening a pad on a part set to Your voice, or picking it on the pad screen, makes the sound from
// a sung take right away (before, the pad played Choir until the part was first played); with no sung take in the song the pad says so
// ("Sing a take first") instead of quietly playing Choir. Prints {..., errs:[]}.
const {chromium,devices}=require('playwright');
(async()=>{ const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const p=await (await b.newContext({...devices['iPhone 13']})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ ['noodle.onboard','noodle.shareAsk','noodle.kitOffer'].forEach(k=>localStorage.setItem(k,'1')); });
  await p.goto('http://localhost:8800/noodle-s2.html?studio'); await p.waitForTimeout(1200);
  const r=await p.evaluate(async()=>{ const w=ms=>new Promise(q=>setTimeout(q,ms)), o={}; ensureCtx(); PRO.owned=true;
    /* a made-up sung "aah": 2.5 s at A3, harmonics falling off, a soft start and end */
    const sr=48000, n=Math.round(2.5*sr), X=new Float32Array(n); for(let i=0;i<n;i++){ let v=0; for(let h=1;h<=8;h++) v+=Math.sin(2*Math.PI*220*h*i/sr)/h; X[i]=0.3*v*Math.min(1,i/(0.05*sr),(n-i)/(0.05*sr)); }
    const song=(sound,take)=>{ const s=defaultState(); s.tracks=[mkTrack('lead',{id:950,off:0,len:1,rep:false,lenSet:true,sound,notes:[{s:0,l:4,p:57,v:.8}]})]; return s; };
    // 1. a part already on Your voice, with a sung take: opening the pad makes the sound
    S.yv=null; await projLoadState(song('Your voice')); let t=S.tracks[0]; t._raw={x:X,sr}; t._an=analyzeTake(X,sr,'lead',S.sens,true); lastMsg='';
    await tapOpen('xy',s2LaneId(t)); await w(250); o.openMade=!!S.yv&&!!yvBuf(); o.openMsg=lastMsg; tapClose(); await w(150);
    // 2. picked on the pad screen: Saw → Your voice makes it
    S.yv=null; await projLoadState(song('Saw')); t=S.tracks[0]; t._raw={x:X,sr}; t._an=analyzeTake(X,sr,'lead',S.sens,true);
    await tapOpen('xy',s2LaneId(t)); await w(250); o.sawNoYv=!S.yv; await padSetSound(tapIn,'Your voice'); await w(200); o.pickMade=!!S.yv; o.pickSound=S.tracks[0].sound; tapClose(); await w(150);
    // 3. no sung take in the song: the pad says so, plays Choir meanwhile
    S.yv=null; await projLoadState(song('Your voice')); t=S.tracks[0]; lastMsg='';
    await tapOpen('xy',s2LaneId(t)); await w(250); o.noTake={yv:!!S.yv, msg:lastMsg}; tapClose(); await w(150);
    return o; });
  if(!r.openMade) errs.push('opening the pad did not make Your voice'); if(/Sing a take/.test(r.openMsg)) errs.push('said "sing a take" with a take');
  if(!r.sawNoYv) errs.push('Your voice made for a Saw part'); if(!r.pickMade||r.pickSound!=='Your voice') errs.push('picking Your voice on the pad did not make it');
  if(r.noTake.yv||!/Sing a take first/.test(r.noTake.msg)) errs.push('no take: no message');
  console.log(JSON.stringify(r,null,1),errs); await b.close(); })();
