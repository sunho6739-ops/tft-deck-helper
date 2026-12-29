// daily update: node scripts/update.js data/stats-YYYY-MM-DD.json
// JSON: {date, patch, matches, itemGames, STATS (object or null = unchanged), ISTAT}
const fs=require('fs'), path=require('path');
const root=path.join(__dirname,'..'), f=path.join(root,'index.html');
const inp=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
let h=fs.readFileSync(f,'utf8');
const line=(re,txt)=>{const m=h.match(re); if(!m)throw new Error('missing '+re); h=h.replace(re,()=>txt);};
const get=name=>{const m=h.match(new RegExp('^const '+name+'=(.*);$','m')); return m&&JSON.parse(m[1]);};
// keep only emblems/artifacts the page knows
const known=new Set([...h.match(/^const EMBL=(.*);$/m)[1].matchAll(/\["([A-Za-z0-9]+)",/g)].map(m=>m[1]).concat([...h.match(/^const ART19=(.*);$/m)[1].matchAll(/\["([A-Za-z0-9]+)",/g)].map(m=>m[1])));
const IS=Object.fromEntries(Object.entries(inp.ISTAT||{}).filter(([k])=>known.has(k)));
if(Object.keys(IS).length)line(/^const ISTAT=.*;$/m,'const ISTAT='+JSON.stringify(IS)+';');
if(inp.STATS){ const old=get('STATS'); if(JSON.stringify(old)!==JSON.stringify(inp.STATS)){
  const prev=Object.fromEntries(Object.entries(old).map(([k,v])=>[k.slice(0,8),v]));
  line(/^const STATS_PREV=.*;$/m,'const STATS_PREV='+JSON.stringify(prev)+';');
  line(/^const STATS=.*;$/m,'const STATS='+JSON.stringify(inp.STATS)+';'); } }
const kn=x=>x>=10000?(Math.round(x%10000/1000)?`${Math.floor(x/10000)}만 ${Math.round(x%10000/1000)}천`:`${Math.floor(x/10000)}만`):x>=1000?`${Math.round(x/1000)}천`:`${Math.round(x/10)*10}`;
const n=kn(inp.itemGames);
h=h.replace(/약 [0-9만천, ]+? 판 기준입니다/g,`약 ${n} 판 기준입니다`).replace(/통계\(약 [0-9만천, ]+? 판\)/g,`통계(약 ${n} 판)`);
const mt=inp.matches>=10000?`${Math.floor(inp.matches/10000)}만 ${Math.round(inp.matches%10000/1000)}천 판`:`${inp.matches}판`;
h=h.replace(/메타 통계\(([0-9.a-z]+), 약 [^)]*판\)/g,`메타 통계(${inp.patch}, 약 ${mt})`);
h=h.replace(/패치 [0-9.]+[a-z]? · 롤체지지 추천 메타 기준 · \d{4}-\d{2}-\d{2} 반영/,`패치 ${inp.patch} · 롤체지지 추천 메타 기준 · ${inp.date} 반영`);
fs.writeFileSync(f,h); console.log('updated', inp.date, Object.keys(IS).length,'item stats', inp.STATS?'deck stats given':'deck stats unchanged');
// patch version in the fixed texts
{let t=fs.readFileSync(f,'utf8'); t=t.replace(/(아이템 통계\(마스터 이상, 패치 )[0-9.]+[a-z]?/g,'$1'+inp.patch).replace(/[0-9]+\.[0-9]+[a-z]? 평균 등수가 좋은/g,inp.patch+' 평균 등수가 좋은'); fs.writeFileSync(f,t);}
