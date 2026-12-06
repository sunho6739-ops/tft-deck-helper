// add new guide decks: node scripts/add-decks.js data/decks-YYYY-MM-DD.json  (each deck in D format plus "tip" and "aug")
const fs=require('fs'), path=require('path'); const f=path.join(__dirname,'..','index.html');
let h=fs.readFileSync(f,'utf8'); const inp=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const get=n=>JSON.parse(h.match(new RegExp('^const '+n+'=(.*);$','m'))[1]);
const set=(n,v)=>{h=h.replace(new RegExp('^const '+n+'=.*;$','m'),()=>'const '+n+'='+JSON.stringify(v)+';');};
const D=get('D19'), AUG=get('AUG'), AUGI=get('AUGI'); const tm=h.match(/^const TIPS=\[\n([\s\S]*?)\];$/m); const TIPS=JSON.parse('['+tm[1]+']');
inp.decks.forEach(d=>{ if(D.some(x=>x.k===d.k))return; const {tip,aug,...o}=d; o.tip='@'+D.length; D.push(o); TIPS.push(tip);
  const j=JSON.stringify(aug); let i=AUG.findIndex(a=>JSON.stringify(a)===j); if(i<0){i=AUG.length;AUG.push(aug);} AUGI[d.k]=i; });
set('D19',D); set('AUG',AUG); set('AUGI',AUGI);
h=h.replace(/^const TIPS=\[\n[\s\S]*?\];$/m,()=>'const TIPS=[\n'+TIPS.map(t=>JSON.stringify(t)).join(',\n')+'];');
fs.writeFileSync(f,h); console.log('decks',D.length);
