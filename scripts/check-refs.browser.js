// Paste into the browser on https://lolchess.gg/meta?hl=ko (every update).
// Returns the same canonical lists/hashes as `node scripts/site-sig.js` and `node scripts/site-desc.js`;
// any category whose [count, hash] differs has changed on LoLCHESS.GG and must be updated in the site.
// It also compares every item/augment/trait/champion description with the last check saved in this browser
// (localStorage "tftDeckHelperSig") and lists the names whose text changed; save the new baseline after updating.
(async()=>{
const nd=h=>JSON.parse(h.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)[1]);
const qs=async u=>nd(await (await fetch(u)).text()).props.pageProps.dehydratedState.queries;
const find=(Q,k)=>{const q=Q.find(q=>JSON.stringify(q.queryKey).includes(k)); return q&&q.state.data;};
const m=await qs('/meta?hl=ko'), dk=await qs('/decks?hl=ko');
const ch=find(m,'championRefs').champions, tr=find(m,'traitsRefs').traits, it=find(m,'itemRefs').items, au=(find(dk,'augmentRefs')||find(m,'augmentRefs')).augments;
const TRN=Object.fromEntries(tr.map(t=>[t.key,t.name]));
const CMAP={BFSword:'BF',RecurveBow:'Bow',NeedlesslyLargeRod:'Rod',TearOfTheGoddess:'Tear',ChainVest:'Vest',NegatronCloak:'Cloak',GiantsBelt:'Belt',SparringGloves:'Glove'};
const CKO={BF:'대검',Bow:'곡궁',Rod:'지팡이',Tear:'눈물',Vest:'조끼',Cloak:'망토',Belt:'허리띠',Glove:'장갑'};
const clean=s=>(s||'').replace(/<br\s*\/?>/g,' ').replace(/<[^>]+>/g,'').replace(/%i:[A-Za-z]+%/g,'').replace(/\(\s*\)/g,'').replace(/\s+/g,' ').trim();
const short=(s,n)=>{s=clean(s); if(s.length<=n)return s; const c=s.slice(0,n); const p=Math.max(c.lastIndexOf('. '),c.lastIndexOf('다.')); return p>n*0.5?c.slice(0,p+(c[p]==='다'?2:1)).trim():c.replace(/\s\S*$/,'')+'…';};
const fix=s=>s.replace(/[⁠​ ‌‍﻿]/g,'');
const hs=s=>{let x=0;for(let i=0;i<s.length;i++)x=(x*31+s.charCodeAt(i))>>>0;return x;};
const artKeys=it.filter(i=>!/Standard|Radiant/.test(i.ingameIcon||'')&&!/상징/.test(i.name)&&!i.isNormal).map(i=>i.key); const cut=artKeys.indexOf('Bard19UniqueItem'); const ARTK=(cut>0?artKeys.slice(0,cut):artKeys).filter(k=>k!=='RadientStatikkShiv');
const AXo={}; au.forEach(a=>{AXo[a.name]=a.tier-1;});
const S={
 champs:ch.filter(c=>c.cost[0]>0).map(c=>`${c.key}|${c.name}|${c.cost[0]}|${c.traits.map(t=>TRN[t]||t).join(',')}`).sort(),
 items:it.filter(i=>i.isNormal&&(i.compositions||[]).every(x=>CMAP[x])).map(i=>`${i.name}|${i.compositions.map(x=>CMAP[x]).join(',')}`).sort(),
 emblems:it.filter(i=>/상징$/.test(i.name)).map(i=>{const t=i.name.replace(/ 상징$/,''); const cs=i.compositions||[]; let rc=''; if(cs.length===2){const o=cs.find(x=>CMAP[x]); const s=cs.find(x=>!CMAP[x]); rc=CKO[CMAP[o]]+' + '+(s==='Spatula'?'뒤집개':'프라이팬');} return [i.key,t,rc].join('|');}).sort(),
 artifacts:ARTK.map(k=>k+'|'+it.find(i=>i.key===k).name).sort(),
 augments:Object.entries(AXo).map(([n,t])=>n+'|'+t).sort(),
 unlock:ch.filter(c=>c.cost[0]>0&&c.unlock).map(c=>c.key+'|'+(c.unlock.level||0)).sort(),
 traits:tr.map(t=>[t.name,(t.styles||[]).map(s=>s.min).filter(x=>x>0)]).filter(([n,mm])=>mm.length&&mm[0]>=2).map(([n,mm])=>n+'|'+mm[0]).sort()};
const AXd={}; au.forEach(a=>{AXd[a.name]=fix(short(a.desc,90));});
const L={aug:Object.entries(AXd),art:ARTK.map(k=>{const i=it.find(x=>x.key===k); return [i.name,fix(short(i.desc,150))];}),
 emb:it.filter(i=>/상징$/.test(i.name)).map(i=>{const t=i.name.replace(/ 상징$/,''); const T=tr.find(x=>x.name===t); return [t,T?fix(short(T.desc,170)):''];})};
const desc={}; for(const [k,l] of Object.entries(L)){ l.sort((a,b)=>a[0]<b[0]?-1:1); desc[k]=[]; for(let i=0;i<l.length;i+=20)desc[k].push(hs(l.slice(i,i+20).map(x=>x[0]+'='+x[1]).join('\n'))); }
const D={}; it.forEach(i=>D['i:'+i.name]=hs((i.desc||'')+(i.fromDesc||''))); au.forEach(a=>D['a:'+a.name]=hs(a.desc||'')); tr.forEach(t=>D['t:'+t.name]=hs(t.desc||'')); ch.forEach(c=>D['c:'+c.name+c.key]=hs(JSON.stringify(c.skill||'')+JSON.stringify(c.unlock||'')));
let prev=null; try{prev=JSON.parse(localStorage.getItem('tftDeckHelperSig')||'null');}catch(e){}
window.REFS={S,L,D};
window.saveRefsBaseline=date=>localStorage.setItem('tftDeckHelperSig',JSON.stringify({date,D}));
return JSON.stringify({sig:Object.fromEntries(Object.entries(S).map(([k,v])=>[k,[v.length,hs(v.join('\n'))]])),desc,
  since:prev&&prev.date, changedText:prev?Object.keys(D).filter(k=>prev.D[k]!==undefined&&prev.D[k]!==D[k]):'no baseline',
  newNames:prev?Object.keys(D).filter(k=>prev.D[k]===undefined):[]});
})()
