// Before and after video (js/beforeafter.js, noodle/SHARE_VIDEO.md). A hummed lead at bar 1 with a drum part: the video's audio is bar 1 of the
// hum as the mic heard it (its notes where they were sung), then the song from bar 2; the hum's recording is kept on the phone (src+id) so it
// still works after Noodle reopens; with no recording (a drawn part) the before is that part alone. Also the Share rows, the 1.5 s end card,
// the watermark (free only) and the usage events. Saves frames to results/ba_*.png. Prints {..., errs:[]}.
const {chromium,devices}=require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const c=await b.newContext({...devices['iPhone 13'],colorScheme:'dark'}); const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8800/noodle-s2.html?studio'); await p.waitForTimeout(1000);
  const r=await p.evaluate(async()=>{ const o={}; ensureCtx(); PRO.owned=false; S.tracks=[]; S.bpm=100; S.bars=4; window.statsSent=[];
    const sr=ctx.sampleRate, sd=60/S.bpm/4, al=0.3, x=new Float32Array(Math.round(sr*(al+4*16*sd+0.5))), hz=[220,247,262,294];   /* four hummed notes, one a beat, from 0.3 s */
    for(let n=0;n<4;n++){ const t0=al+n*4*sd; for(let i=0;i<sr*3*sd;i++){ const t=i/sr; x[Math.floor((t0+t)*sr)]=0.3*Math.sin(2*Math.PI*hz[n]*t)*Math.min(1,t*60)*Math.min(1,(3*sd-t)*60); } }
    const l=mkTrack('lead',{id:S.nextId++}); S.tracks.push(l); S.target=l.id; await addTake(x,sr,'lead',{align:al,notch:true,live:true}); S.target=null; if(playing) togglePlay();
    const d=mkTrack('kit',{id:S.nextId++,len:4,lenSet:true}); d.hits=[]; for(let s=0;s<64;s+=4) d.hits.push({s,d:S.kit.slots[0].id,v:0.9}); S.tracks.push(d); keyChanged(); save(); renderTracks();
    { const h=x=>Uint8Array.from(x.match(/../g).map(v=>parseInt(v,16))), hx=b=>[...b].map(v=>v.toString(16).padStart(2,'0')).join('');
      o.aac=[hx(aacConfig(h('038080802200000004808080144014001800000000000000000005808080021190068080800102'),48000)),hx(aacConfig(null,44100)),hx(aacConfig(null,48000))].join(','); } /* iPhone Safari's AAC settings come wrapped (silent videos, 5 Dec) */
    o.kept=l.srcAlign!=null && !!(await takeStore.get('src'+l.id));
    await renderDirty(); const m=await baMix(); const A=m._ba, bar=16*stepDur();
    o.type=A.type; o.cut=+A.cut.toFixed(3); o.bar=+bar.toFixed(3); o.window=A.w0+'-'+A.w1; o.secs=+m.duration.toFixed(2);
    /* the before is the hum as recorded: loud where each note was sung (beats), quiet between */
    const L=m.getChannelData(0), rms=(a,b)=>{ let s=0; for(let i=Math.round(a*sr);i<Math.round(b*sr);i++) s+=L[i]*L[i]; return Math.sqrt(s/Math.max(1,Math.round((b-a)*sr))); };
    o.onNote=[0,1,2,3].map(n=>+rms(n*4*sd+0.05,n*4*sd+0.25).toFixed(3)); o.gap=+rms(3*sd+0.02,4*sd-0.02).toFixed(4);
    /* after a reload (nothing in memory) the kept recording is used */
    const keepRaw=l._raw, keepAn=l._an; l._raw=null; l._an=null; const src=await baSource(l); o.afterReload=!!src && Math.abs(src.at-l.srcAlign)<1e-3 && src.x.length===keepRaw.x.length; l._raw=keepRaw; l._an=keepAn;
    /* frames: before, just after the cut, the song, the end card */
    const f=withEndCard(m), {cv,draw,W,H}=baPainter(f,1080); o.size=W+'x'+H; o.png={};
    for(const [k,t] of [['before',A.cut*0.6],['cut',A.cut+0.05],['after',A.cut+2],['end',f._songEnd+1]]){ draw(t); o.png[k]=cv.toDataURL('image/png'); }
    draw(A.cut*0.5); const wm=cv.getContext('2d').getImageData(Math.round(60*1.5),Math.round(112*1.5),40,20).data; let lit=0; for(let i=0;i<wm.length;i+=4) lit=Math.max(lit,wm[i]); o.watermarkFree=lit>60;
    PRO.owned=true; draw(A.cut*0.5); const wp=cv.getContext('2d').getImageData(Math.round(60*1.5),Math.round(112*1.5),40,20).data; let lp=0; for(let i=0;i<wp.length;i+=4) lp=Math.max(lp,wp[i]); o.watermarkPro=lp>60; o.proEnd=+(withEndCard(m).duration-m.duration).toFixed(2); PRO.owned=false;
    o.freeEnd=+(f.duration-m.duration).toFixed(2);
    /* a beatbox take too: the hum still comes first; More settings can pick the beatbox (kept with the song) */
    { const bx=new Float32Array(Math.round(sr*(al+64*sd+0.5))); for(let s=0;s<64;s+=4){ const t0=al+s*sd; let ph=0; for(let i=0;i<sr*0.15;i++){ const t=i/sr; ph+=2*Math.PI*(50+100*Math.exp(-t*30))/sr; bx[Math.floor(t0*sr)+i]=0.8*Math.sin(ph)*Math.exp(-t*18)+0.15*(Math.random()*2-1)*Math.exp(-t*80); } }
      const k=mkTrack('kit',{id:S.nextId++}); S.tracks.push(k); S.mergeDrums=false; S.target=k.id; await addTake(bx,sr,'kit',{align:al,notch:false,live:false}); S.target=null; if(playing) togglePlay(); await renderDirty();
      const cs=await baChoices(); o.choices=cs.map(c=>c.type).join(','); o.firstPick=(await baPick()).type; S.baPart=k.id; o.chosen=(await baPick()).type; o.chosenMix=(await baMix())._ba.type;
      /* a second part on the hum's track (a copy at bar 3): still one choice per track */
      const l2=mkTrack('lead',{id:S.nextId++,lane:l.id,off:32,copyOf:l.id,len:l.len,lenSet:true,notes:copyJ(l.notes)}); S.tracks.push(l2); await renderDirty(); o.perTrack=(await baChoices()).map(c=>c.type).join(',');
      o.lanes=vLanes().map(x=>x.ts.length).join(',');
      /* tapping Before and after first asks what it starts with (one row per track, the pick ticked), then Make video makes it (owner, 5 Dec) */
      const waitGo=async()=>{ for(let j=0;j<300&&$('s2ShGo').hidden;j++) await new Promise(q=>setTimeout(q,100)); };
      const cs0=navigator.canShare; navigator.canShare=()=>true; s2ShareSheet(); await new Promise(q=>setTimeout(q,300)); o.oldRowGone=!document.querySelector('#s2BaMore,[data-pick="baStart"],#nxSheet [data-more]');
      document.querySelector('#nxSheet [data-k="ba"]').click(); await new Promise(q=>setTimeout(q,300)); o.sheet=document.querySelector('#nxSheet h2')?.textContent;
      o.list=[...document.querySelectorAll('#nxSheet .pk-row')].map(x=>x.querySelector('span').textContent+' '+x.querySelector('em').textContent).join('|'); o.ticked=document.querySelector('#nxSheet .pk-row[aria-pressed="true"] span')?.textContent;
      document.querySelector('#nxSheet .pk-row').click(); await new Promise(q=>setTimeout(q,100)); o.pickedBack=S.baPart===l.id&&/hummed/.test(document.querySelector('#nxSheet .pk-row[aria-pressed="true"] span')?.textContent||'');
      document.querySelector('#baGo').click(); await new Promise(q=>setTimeout(q,100)); o.making=!$('s2ShBar').hidden||!$('s2ShGo').hidden; await waitGo(); o.made=!$('s2ShGo').hidden&&!document.querySelector('#nxSheet [data-v]'); o.madeType=shareKind;
      o.startEv=statsSent.concat(statsQ).some(e=>e.e==='export'&&e.p==='video ba start hum'); navigator.canShare=cs0;
      S.tracks=S.tracks.filter(t=>t!==l2);
      nxClose(); S.tracks=S.tracks.filter(t=>t!==k); S.baPart=null; }
    /* no recording: a drawn lead starting at bar 3 beats a bass at bar 1 (Lead > Keys > Bass > drums) */
    const keep=S.tracks; S.tracks=[mkTrack('bass',{id:S.nextId++,off:0,len:1,lenSet:true,notes:[{s:0,l:4,p:40,v:.8}]}), mkTrack('lead',{id:S.nextId++,off:32,len:1,lenSet:true,notes:[{s:0,l:4,p:64,v:.8},{s:8,l:4,p:67,v:.8}]}), d]; S.tracks.forEach(t=>t._dirty=true); await renderDirty();
    const m2=await baMix(); o.drawn={type:m2._ba.type, window:m2._ba.w0+'-'+m2._ba.w1, beforeLoud:+(Math.sqrt(m2._ba.before.reduce((a,v)=>a+v*v,0)/m2._ba.before.length)).toFixed(3)}; S.tracks=keep; S.tracks.forEach(t=>t._dirty=true);
    /* the drop (owner, 5 Dec): with a Chorus section the cut lands on it, the before is the bars just before it; with no sections, where 2+
       tracks come in at once. A drawn before is the track through its whole sound (here panned hard left), not the bare part. */
    { const keep2=S.tracks, bars0=S.bars; S.bars=8; S.secs=[{a:0,b:4,name:'Verse'},{a:4,b:8,name:'Chorus'}];
      const ld=mkTrack('lead',{id:S.nextId++,off:0,len:8,lenSet:true,notes:[0,8,16,24,32,40,48,56,64,72,80,88,96,104,112,120].map(s=>({s,l:6,p:64+(s/8)%5,v:.8}))}); ld.pan=-100;
      const kt=mkTrack('kit',{id:S.nextId++,off:64,len:4,lenSet:true}); kt.hits=[]; for(let s=0;s<64;s+=4) kt.hits.push({s,d:S.kit.slots[0].id,v:.9});
      const ks=mkTrack('keys',{id:S.nextId++,off:64,len:4,lenSet:true,notes:[{s:0,l:16,p:60,v:.7},{s:16,l:16,p:62,v:.7}]});
      const fx=mkTrack('fx',{id:S.nextId++,off:48,len:1,lenSet:true}); fx.fxs=[{s:0,l:16,k:'riser'}];
      S.tracks=[ld,kt,ks,fx]; S.tracks.forEach(t=>t._dirty=true); await renderDirty();
      const nb=baBeforeBars(), cs=await baChoices(); o.dropSec={how:baDrop()&&baDrop().how, bar:baDrop()&&baDrop().bar, first:cs[0]&&cs[0].tr.id===ld.id, B:cs[0]&&cs[0].B, cut:cs[0]&&cs[0].cut, nb};
      const m3=await baMix(); const L3=m3.getChannelData(0), R3=m3.getChannelData(1), n3=Math.round(m3._ba.cut*ctx.sampleRate); let el=0, er=0; for(let i=0;i<n3;i++){ el+=L3[i]*L3[i]; er+=R3[i]*R3[i]; }
      o.beforeLeft=+(el/Math.max(er,1e-9)).toFixed(1); o.dropWin=m3._ba.w0+'-'+m3._ba.w1; o.dropTag=m3._ba.drop;
      { const f3=withEndCard(m3), P=baPainter(f3,720); P.draw(m3._ba.cut+0.2); o.png.drop=P.cv.toDataURL('image/png'); P.draw(f3._songEnd+1); o.png.end=P.cv.toDataURL('image/png'); }
      S.secs=[]; o.dropJump=baDrop(); S.tracks=keep2; S.bars=bars0; S.tracks.forEach(t=>t._dirty=true); await renderDirty(); }
    /* the Share sheet and the whole path to a file */
    s2ShareSheet(); await new Promise(q=>setTimeout(q,200)); o.rows=[...document.querySelectorAll('#nxSheet .sh-a span')].map(x=>x.childNodes[0].textContent).join('|');
    /* after a video: just Share, no text and no Save to Files, where the phone can share files (owner, 5 Dec) */
    { const cs=navigator.canShare; navigator.canShare=()=>true; document.querySelector('#nxSheet [data-k="ba"]').click();
      for(let i=0;i<300&&$('s2ShGo').hidden;i++) await new Promise(q=>setTimeout(q,100));
      o.afterVideo={share:!$('s2ShNow').hidden, save:!$('s2ShSave').hidden, text:!$('s2ShSt').hidden&&$('s2ShSt').textContent.trim()!==''};
      navigator.canShare=()=>false; document.querySelector('#nxSheet [data-k="ba"]').click(); await new Promise(q=>setTimeout(q,50));
      for(let i=0;i<300&&$('s2ShGo').hidden;i++) await new Promise(q=>setTimeout(q,100)); o.noShareApi={share:!$('s2ShNow').hidden, save:!$('s2ShSave').hidden}; navigator.canShare=cs; window.statsSent=[]; statsQ.length=0; }
    await prepareShare('ba');
    /* the iPhone app shares the MP4 itself (Save Video): the whole file goes to the app; where it went comes back as one word */
    { const sent=[]; window.webkit={messageHandlers:{noodleNative:{postMessage:m=>sent.push(m)}}}; window.NOODLE_SHARE=1; await shareNow(); await new Promise(q=>setTimeout(q,300));
      const m=sent.find(x=>x.type==='shareFile'); o.nativeShare=m?{name:/\.mp4$/.test(m.name), bytes:atob(m.b64).length===shareFile.size}:null;
      $('toast').textContent=''; window.noodleShared(false,''); o.toastCancel=$('toast').textContent; window.noodleShared(true,'photos'); o.toastPhotos=$('toast').textContent; window.noodleShared(true,'other'); o.toastOther=$('toast').textContent; window.noodleShared(false,'photos',true); o.toastFail=$('toast').textContent; delete window.webkit; delete window.NOODLE_SHARE; } o.file=shareFile?{name:shareFile.name, type:shareFile.type, mb:+(shareFile.size/1048576).toFixed(2)}:null; o.events=statsSent.concat(statsQ).filter(e=>e.e==='export'||e.e==='x').map(e=>e.p+':'+e.v).join(','); nxClose();
    return o; });
  for(const k in r.png) fs.writeFileSync(__dirname+'/results/ba_'+k+'.png',Buffer.from(r.png[k].split(',')[1],'base64')); delete r.png;
  const bad=[]; if(!r.kept) bad.push('recording not kept'); if(r.type!=='hum') bad.push('type '+r.type); if(Math.abs(r.cut-r.bar)>0.01) bad.push('cut '+r.cut+' vs bar '+r.bar);
  if(r.window!=='16-64') bad.push('window '+r.window); if(r.onNote.some(v=>v<0.05)||r.gap>0.02) bad.push('before audio '+r.onNote+' gap '+r.gap); if(!r.afterReload) bad.push('reload');
  if(r.size!=='1080x1920') bad.push('size '+r.size); if(!r.watermarkFree||r.watermarkPro) bad.push('watermark '+r.watermarkFree+'/'+r.watermarkPro); if(r.freeEnd!==1.5||r.proEnd!==0) bad.push('end '+r.freeEnd+'/'+r.proEnd);
  if(r.choices!=='hum,beatbox'||r.firstPick!=='hum'||r.chosen!=='beatbox'||r.chosenMix!=='beatbox') bad.push('choices '+r.choices+' '+r.firstPick+' '+r.chosen+' '+r.chosenMix);
  if(r.perTrack!=='hum,beatbox'||r.lanes!=='2,1,1') bad.push('per track '+r.perTrack+' lanes '+r.lanes);
  if(!r.oldRowGone||r.sheet!=='Starts with'||!/^.+ \(hummed\) Bar 1\|.+ \(beatboxed\) Bar 1$/.test(r.list)||!/beatboxed/.test(r.ticked||'')||!r.pickedBack) bad.push('starts with '+r.oldRowGone+' '+r.sheet+' '+r.list+' '+r.ticked+' '+r.pickedBack);
  if(r.dropSec.how!=='section'||r.dropSec.bar!==4||!r.dropSec.first||r.dropSec.cut!==4||r.dropSec.B!==4-r.dropSec.nb||r.dropWin!=='64-128'||r.dropTag!=='section') bad.push('drop '+JSON.stringify(r.dropSec)+' '+r.dropWin+' '+r.dropTag);
  if(!(r.beforeLeft>20)) bad.push('before not through the track (pan) '+r.beforeLeft); if(!r.dropJump||r.dropJump.how!=='jump'||r.dropJump.bar!==4) bad.push('jump '+JSON.stringify(r.dropJump));
  if(r.toastCancel!==''||r.toastPhotos!=='Video saved to Photos'||r.toastOther!=='Shared'||!/didn’t save to Photos/.test(r.toastFail||'')) bad.push('saved notice '+r.toastCancel+'/'+r.toastPhotos+'/'+r.toastOther+'/'+r.toastFail);
  if(!r.making||!r.made||!r.startEv) bad.push('make video '+r.making+' '+r.made+' '+r.startEv);
  if(r.aac!=='1190,1210,1190') bad.push('aac config '+r.aac);
  if(r.drawn.type!=='part'||r.drawn.window!=='48-128'||r.drawn.beforeLoud<0.01) bad.push('drawn '+JSON.stringify(r.drawn)); if(r.rows!=='Before and after|Song video|Audio|Link to remix|DAW pack') bad.push('rows '+r.rows);
  if(JSON.stringify(r.afterVideo)!=='{"share":true,"save":false,"text":false}'||JSON.stringify(r.noShareApi)!=='{"share":false,"save":true}') bad.push('buttons '+JSON.stringify(r.afterVideo)+' '+JSON.stringify(r.noShareApi));
  if(JSON.stringify(r.nativeShare)!=='{"name":true,"bytes":true}') bad.push('native share '+JSON.stringify(r.nativeShare)); if(!/shared video ba hum photos/.test(r.events)) bad.push('shared event '+r.events);
  if(!r.file||!/before and after\.(mp4|webm)$/.test(r.file.name)) bad.push('file '+JSON.stringify(r.file)); if(!/video ba hum:\d+/.test(r.events)) bad.push('events '+r.events);
  errs.push(...bad); console.log(JSON.stringify({...r,errs})); await b.close(); })();
