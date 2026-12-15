// canonical lists of the site's set data, for comparing with LoLCHESS.GG (see scripts/check-refs.js)
const fs=require('fs'), path=require('path');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const g=n=>JSON.parse(h.match(new RegExp('^const '+n+'=(.*);$','m'))[1]);
const U=g('U19'), I=g('I'), EMBL=g('EMBL'), ART=g('ART19'), AX=g('AX'), BP=g('BP'), UNL=g('UNLOCK');
const S={
 champs:U.map(u=>`${u[0]}|${u[1]}|${u[2]}|${u[3].join(',')}`).sort(),
 items:Object.entries(I).map(([n,c])=>`${n}|${c.join(',')}`).sort(),
 emblems:EMBL.map(e=>e.join('|')).sort(),
 artifacts:ART.map(a=>a[0]+'|'+a[1]).sort(),
 augments:Object.entries(AX).map(([n,v])=>n+'|'+v[1]).sort(),
 unlock:Object.entries(UNL).map(([k,v])=>k+'|'+v[0]).sort(),
 traits:Object.entries(BP).map(([k,v])=>k+'|'+v).sort()};
const hs=s=>{let x=0;for(let i=0;i<s.length;i++)x=(x*31+s.charCodeAt(i))>>>0;return x;};
if(process.argv[2]==='list')console.log(JSON.stringify(S[process.argv[3]]));
else console.log(JSON.stringify(Object.fromEntries(Object.entries(S).map(([k,v])=>[k,[v.length,hs(v.join('\n'))]]))));
