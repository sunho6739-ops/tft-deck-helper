// Paste into the browser (on https://lolchess.gg/meta?hl=ko) and copy the JSON it returns into data/stats-YYYY-MM-DD.json.
// Matches LoLCHESS.GG meta-statistics decks to the guide decks in the page (board overlap) and pulls dak.gg emblem/artifact stats.
await (async()=>{
const nd=h=>JSON.parse(h.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)[1]);
const qs=async u=>nd(await (await fetch(u)).text()).props.pageProps.dehydratedState.queries;
const find=(Q,k)=>{const q=Q.find(q=>JSON.stringify(q.queryKey).includes(k)); return q&&q.state.data;};
const m=await qs('/meta?hl=ko'), dk=await qs('/decks?hl=ko');
const ch=find(m,'championRefs').champions, gd=find(m,'getGuideDecks'), it=find(m,'itemRefs').items, ms=find(dk,'meta-statistics')||find(dk,'deck-list'); // 12/24: lolchess renamed the query to deck-list
const UMx=Object.fromEntries(ch.filter(c=>c.cost[0]>0).map(c=>[c.key,c]));
const i2k=Object.fromEntries(ch.map(c=>[c.imageUrl,c.key])), chm=Object.fromEntries(ms.refs.champions.map(c=>[c.key,i2k[c.imageUrl]]));
const MS=ms.metaDeckList.metaDecks.map(x=>({m:x,ids:new Set(x.deck.champions.map(c=>chm[c.key]).filter(k=>UMx[k])),car:chm[x.deckChampionKey]}));
const STATS={}, who={}; // one stat deck -> the best-matching guide deck only
gd.guideDecks.forEach(g=>{
  const b=g.data.slots.filter(s=>UMx[s.champion]); const A=new Set(b.map(s=>s.champion)); const H=new Set(b.filter(s=>(s.items||[]).length>=2).map(s=>s.champion));
  const br=g.name.match(/^\[([^\]]+)\]/); const cond=!!(br&&br[1]==='상징'); const aug=(br&&!cond)||/^티버!/.test(g.name);
  const three=b.filter(s=>(s.items||[]).length>=3); const pos=s=>g.name.indexOf(UMx[s.champion].name);
  const named=three.filter(s=>pos(s)>=0).sort((x,y)=>pos(x)-pos(y)); const car=(named.find(s=>UMx[s.champion].attackRange>1)||named[0]||three.find(s=>UMx[s.champion].attackRange>1)||three[0]||b[b.length-1]);
  const cn=UMx[car.champion].name; let best=null,bs=0,bj=0;
  MS.forEach(x=>{const nm=x.m.deckNameKo; const isAug=/^\[(영증|문제)/.test(nm); if(aug!==isAug)return; if(/^\[상징\]/.test(nm)&&!cond)return; if(aug&&!nm.includes(cn))return;
    let n=0; A.forEach(a=>{if(x.ids.has(a))n++;}); const j=n/(A.size+x.ids.size-n);
    if(!aug&&!nm.includes(cn)&&j<0.8)return; const cm=!x.car||H.has(x.car); if(!aug&&!cm&&j<0.9)return; const sc=j+(cm?0.2:0); // 12/31: prefer stats whose carry holds items in the guide deck
    if(sc>bs||(sc===bs&&best&&x.m.plays>best.m.plays)){bs=sc;bj=j;best=x;}});
  if(best&&bj>=(aug?0.4:0.6)) /* threshold on raw Jaccard; bs includes +0.2 carry bonus */{const x=best.m, w=x.deckNameKo+'|'+x.plays; if(who[w]&&who[w][1]>=bs)return; if(who[w])delete STATS[who[w][0]]; who[w]=[g.teamBuilderKey,bs]; STATS[g.teamBuilderKey]=[x.avgPlacement,+x.winRate.toFixed(1),+x.topRate.toFixed(1),x.plays,x.deckNameKo];}});
// dt=0: whole patch revision for emblem/artifact stats (default dt=3 = last 3 days only)
const j=await (await fetch('https://tft.dakgg.io/api/v1/meta-deck-items?tierId=1&queueId=1100&from=web&dt=0')).json();
const mst=await (await fetch('https://tft.dakgg.io/api/v1/meta-statistics?tierId=1&queueId=1100&from=web&dt=3')).json(); // deck stats exist only for dt=3; this gives the match count
const n2k=Object.fromEntries(it.map(i=>[i.name,i.key])), dk2k={}; ms.refs.items.forEach(i=>{dk2k[i.key]=n2k[i.name];}); it.forEach(i=>{dk2k[i.ingameKey]=dk2k[i.ingameKey]||i.key;});
const ck=Object.fromEntries(ch.map(c=>[c.ingameKey,c.key]));
const want=new Set(it.filter(i=>/상징$/.test(i.name)||!/Standard|Radiant/.test(i.ingameIcon||'')).map(i=>i.key));
const ISTAT={};
j.metaDeckItem.metaDeckItemStats.forEach(s=>{const k=dk2k[s.key]; if(!k||!want.has(k)||s.plays<20)return;
  ISTAT[k]=[+(+s.avgPlacement).toFixed(2),+(s.tops/s.plays*100).toFixed(1),+(s.wins/s.plays*100).toFixed(1),s.plays,(s.itemChampionStats||[]).slice(0,3).map(c=>[ck[c.key]||c.key,c.plays,+(+c.avgPlacement).toFixed(2)])];});
const pv=ms.patchRevisions[0].patchVersion;
// matches: dak.gg meta-statistics (lolchess deck-list lost the field on 12/24); fallback = median plays/pickRate
const est=ms.metaDeckList.metaDecks.filter(x=>x.pickRate>0).map(x=>x.plays/x.pickRate).sort((a,b)=>a-b);
const out={patch:pv,matches:(mst.metaDeckList&&mst.metaDeckList.matches)||ms.metaDeckList.matches||Math.round(est[Math.floor(est.length/2)]),itemGames:j.metaDeckItem.matchCount,STATS,ISTAT};
const s=JSON.stringify(out); let x=0; for(let i=0;i<s.length;i++)x=(x*31+s.charCodeAt(i))>>>0;
return s+'\nHASH '+x+'\nNAMES '+JSON.stringify(gd.guideDecks.filter(g=>STATS[g.teamBuilderKey]).map(g=>g.name+'→'+STATS[g.teamBuilderKey][4]));
})()
