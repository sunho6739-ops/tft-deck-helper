// sync guide decks after LoLCHESS.GG changes them:
// node scripts/sync-decks.js data/decks-DATE.raw.json data/decks-DATE.meta.json
//  raw: new guide decks (D format + aug [+ ov]); meta: {removed:[key prefixes], renames:{old name:new name}, tips:{name:tip}}
// A new deck with the same (or renamed) name as a removed one takes its place and keeps its tip unless meta.tips has one.
const fs=require('fs'), path=require('path'); const f=path.join(__dirname,'..','index.html');
let h=fs.readFileSync(f,'utf8'); const raw=JSON.parse(fs.readFileSync(process.argv[2],'utf8')), meta=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
const get=n=>JSON.parse(h.match(new RegExp('^const '+n+'=(.*);$','m'))[1]);
const set=(n,v)=>{h=h.replace(new RegExp('^const '+n+'=.*;$','m'),()=>'const '+n+'='+JSON.stringify(v)+';');};
let D=get('D19'), AUG=get('AUG'), AUGI=get('AUGI'), GMEN=get('GMEN'); const tm=h.match(/^const TIPS=\[\n([\s\S]*?)\];$/m); let TIPS=JSON.parse('['+tm[1]+']');
const fix=h.match(/^const AUGFIX=(\{[\s\S]*?\});$/m); let AUGFIX=JSON.parse(fix[1].replace(/\n\s*/g,''));
D.forEach((d,i)=>{d._tip=TIPS[+d.tip.slice(1)];});
const keyMap={}, log=[];
raw.forEach(nd=>{const {aug,ov,...o}=nd; delete o.tier;
  const i=D.findIndex(d=>meta.removed.includes(d.k.slice(0,8))&&(d.n===o.n||meta.renames[d.n]===o.n));
  o._tip=meta.tips[o.n]||(i>=0?D[i]._tip:null); if(!o._tip)throw new Error('no tip for '+o.n);
  if(i>=0){keyMap[D[i].k.slice(0,8)]=o.k.slice(0,8); log.push('replace '+D[i].n+' -> '+o.n); D[i]=o;} else {D.push(o); log.push('add '+o.n);}
  const j=JSON.stringify(aug); let ai=AUG.findIndex(a=>JSON.stringify(a)===j); if(ai<0){ai=AUG.length;AUG.push(aug);} AUGI[o.k]=ai;});
D=D.filter(d=>{const gone=meta.removed.includes(d.k.slice(0,8)); if(gone)log.push('remove '+d.n); return !gone;});
const keys=new Set(D.map(d=>d.k)); Object.keys(AUGI).forEach(k=>{if(!keys.has(k))delete AUGI[k];});
const used=new Set(Object.values(AUGI)); const re=[]; AUG=AUG.filter((a,i)=>{if(used.has(i)){re[i]=re.length?Math.max(...re.filter(x=>x!==undefined))+1:0; return true;} return false;});
let n=0; const remap={}; [...used].sort((a,b)=>a-b).forEach(i=>{remap[i]=n++;}); Object.keys(AUGI).forEach(k=>{AUGI[k]=remap[AUGI[k]];});
Object.keys(AUGFIX).forEach(a=>{AUGFIX[a]=[...new Set(AUGFIX[a].map(p=>keyMap[p]||p).filter(p=>D.some(d=>d.k.startsWith(p))))]; if(!AUGFIX[a].length)delete AUGFIX[a];});
// emblem holders of [상징] decks
const EMBL=get('EMBL'); const N2K=Object.fromEntries(EMBL.map(e=>[e[1]+' 상징',e[0]]));
GMEN=[]; D.forEach(d=>d.b.forEach(([id,,its])=>{const ks=its.map(x=>N2K[x]).filter(Boolean); if(ks.length)GMEN.push(d.k.slice(0,8)+':'+id+':'+(d.cond?'M':'A')+':'+ks.join(','));}));
TIPS=D.map((d,i)=>{const t=d._tip; d.tip='@'+i; delete d._tip; return t;});
set('D19',D); set('AUG',AUG); set('AUGI',AUGI); set('GMEN',GMEN);
h=h.replace(/^const TIPS=\[\n[\s\S]*?\];$/m,()=>'const TIPS=[\n'+TIPS.map(t=>JSON.stringify(t)).join(',\n')+'];');
h=h.replace(/^const AUGFIX=\{[\s\S]*?\};$/m,()=>'const AUGFIX='+JSON.stringify(AUGFIX)+';');
fs.writeFileSync(f,h); console.log(log.join('\n')); console.log('decks',D.length);
