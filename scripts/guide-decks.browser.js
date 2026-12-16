// Paste into the browser on https://lolchess.gg/meta?hl=ko when guide decks changed.
// Set KEYS to the 8-char prefixes of new guide decks; returns raw decks (D19 format + aug) for scripts/sync-decks.js.
// c/t (carry/tank) are guesses: check them before syncing.
await (async(KEYS)=>{
const nd=h=>JSON.parse(h.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)[1]);
const qs=async u=>nd(await (await fetch(u)).text()).props.pageProps.dehydratedState.queries;
const find=(Q,k)=>{const q=Q.find(q=>JSON.stringify(q.queryKey).includes(k)); return q&&q.state.data;};
const m=await qs('/meta?hl=ko');
const ch=find(m,'championRefs').champions, it=find(m,'itemRefs').items, gd=find(m,'getGuideDecks').guideDecks;
const CH=Object.fromEntries(ch.map(c=>[c.key,c])), IT=Object.fromEntries(it.map(i=>[i.key,i.name]));
const txt=s=>s.replace(/<br\s*\/?>/g,'\n').replace(/<\/(p|h1)>/g,'\n').replace(/<h1>/g,'\n#').replace(/<[^>]+>/g,'').replace(/&middot;/g,'·').replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
const isZ=k=>!CH[k]||!(CH[k].cost[0]>0);
const units=s=>(s||[]).filter(x=>!isZ(x.champion)).sort((a,b)=>a.index-b.index);
const out=[];
for(const g of gd.filter(g=>KEYS.includes(g.teamBuilderKey.slice(0,8)))){
  const Q=await qs('/builder/guide/'+g.teamBuilderKey+'?hl=ko'); const T=find(Q,'teamBuilder'); const tb=T.teamBuilder;
  const C=Object.fromEntries(tb.guide.contents.map(c=>[c.title,txt(c.content)]));
  const main=C[tb.name]||Object.values(C)[0], augT=C['추천 증강체']||'';
  const dm=(main.match(/덱 난이도:\s*(\S+)/)||[])[1]; const d={'쉬움':'E','보통':'M','어려움':'H'}[dm]||'M';
  const lvPart=main.split('#레벨업')[1]||''; const lvs=[...lvPart.matchAll(/·\s*(.+?)\s*▶\s*([\d,\s]+)레벨/g)].map(x=>[x[1].replace(/\s*~\s*/g,'~').replace(/(\d)단계 챔피언 3성작 후/,'$1코스트 3성 뒤').trim(),x[2].replace(/\s/g,'')]);
  const rr=lvs.find(l=>/코스트 3성 뒤/.test(l[0])); const st=rr?'r'+rr[0][0]:(lvs.some(l=>l[0]==='4-5~5-1'&&l[1]==='9')?'f9':'f8');
  const aug=['실버','골드','프리즘'].map(tn=>{const sec=(augT.split('#'+tn)[1]||'').split('#')[0]; return [...sec.matchAll(/·\s*(공통|전투|경제|아이템):\s*(.+)/g)].map(x=>[x[1],x[2].split('/').map(s=>s.trim()).filter(Boolean)]);});
  const brd=s=>units(s).map(x=>[x.champion,x.star,(x.items||[]).map(k=>IT[k]||k)]);
  const hold=s=>units(s).filter(x=>(x.items||[]).length).map(x=>[x.champion,x.items.map(k=>IT[k]||k)]);
  const b=brd(tb.slots); const z=[...new Set((tb.slots||[]).filter(x=>isZ(x.champion)).map(x=>CH[x.champion]?CH[x.champion].name:x.champion))];
  const holders=b.filter(x=>x[2].length>=2); const carry=holders.find(x=>tb.name.includes(CH[x[0]].name)&&(CH[x[0]].stats||{}).range>1)||holders.find(x=>tb.name.includes(CH[x[0]].name))||holders[holders.length-1];
  const tank=holders.find(x=>x!==carry&&((CH[x[0]].stats||{}).range||1)<=1)||holders.find(x=>x!==carry)||carry;
  const o={k:tb.slots?g.teamBuilderKey:g.teamBuilderKey,n:tb.name,d,st,lvs,cond:/^\[상징\]/.test(tb.name),b,
    e5:units(T.lv5TeamBuilder&&T.lv5TeamBuilder.slots).map(x=>x.champion),e6:units(T.lv6TeamBuilder&&T.lv6TeamBuilder.slots).map(x=>x.champion),e7:units(T.lv7TeamBuilder&&T.lv7TeamBuilder.slots).map(x=>x.champion),
    h5:hold(T.lv5TeamBuilder&&T.lv5TeamBuilder.slots),h6:hold(T.lv6TeamBuilder&&T.lv6TeamBuilder.slots),h7:hold(T.lv7TeamBuilder&&T.lv7TeamBuilder.slots),
    c:carry&&carry[0],t:tank&&tank[0]};
  if(z.length)o.z=z; const ca=(tb.name.match(/^\[([^\]]+)\]/)||[])[1]; if(ca&&ca!=='상징')o.ca=ca; if(/^티버!/.test(tb.name))o.ca='티버! 무대가 안 보여';
  o.aug=aug; o._guide=main.slice(0,1500); out.push(o);
}
const s=JSON.stringify(out.map(({_guide,...o})=>o)); let x=0; for(let i=0;i<s.length;i++)x=(x*31+s.charCodeAt(i))>>>0;
window.RAW=out; return s+'\nHASH '+x;
})(['97635f91','f989a09c','79f43733','6210a52e'])
