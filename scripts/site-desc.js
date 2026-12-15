// hashes of the description texts in the site, in chunks of 20 names, to compare with LoLCHESS.GG
const fs=require('fs'), path=require('path');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const g=n=>JSON.parse(h.match(new RegExp('^const '+n+'=(.*);$','m'))[1]);
const hs=s=>{let x=0;for(let i=0;i<s.length;i++)x=(x*31+s.charCodeAt(i))>>>0;return x;};
const AX=g('AX'), ART=g('ART19'), EMB=g('EMBTIP');
const L={aug:Object.entries(AX).map(([n,v])=>[n,v[2]]),art:ART.map(a=>[a[1],a[3]]),emb:Object.entries(EMB)};
const out={}; for(const [k,l] of Object.entries(L)){ l.sort((a,b)=>a[0]<b[0]?-1:1); out[k]=[]; for(let i=0;i<l.length;i+=20)out[k].push(hs(l.slice(i,i+20).map(x=>x[0]+'='+x[1]).join('\n'))); }
if(process.argv[2])console.log(JSON.stringify(L[process.argv[2]].sort((a,b)=>a[0]<b[0]?-1:1).slice(+process.argv[3]*20,+process.argv[3]*20+20)));
else console.log(JSON.stringify(out));
