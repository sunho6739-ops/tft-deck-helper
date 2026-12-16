// apply description changes: node scripts/apply-refs.js data/refs-DATE.json [renames.json]
// refs: {aug:[[name,desc]],art:[[name,desc]],emb:[[name,desc]], new:{augName:[file,rarity]}, rename:{old:new}}
const fs=require('fs'),path=require('path');
const R=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const files=['index.html','data/data19.js','data/hand.js'].map(f=>path.join(__dirname,'..',f));
for(const f of files){
  let h=fs.readFileSync(f,'utf8');
  for(const [o,n] of Object.entries(R.rename||{})) h=h.split('"'+o+'"').join('"'+n+'"');
  const line=name=>{const m=h.match(new RegExp('^const '+name+'=(.*);$','m')); return m&&{m,v:JSON.parse(m[1])};};
  const put=(name,v)=>{h=h.replace(new RegExp('^const '+name+'=.*;$','m'),()=>'const '+name+'='+JSON.stringify(v)+';');};
  let x=line('AX'); if(x){ for(const [n,d] of R.aug||[]){ if(!x.v[n]){ const nw=(R.new||{})[n]; if(!nw) throw 'no file for '+n; x.v[n]=[nw[0],nw[1],d]; } else x.v[n][2]=d; } put('AX',x.v); }
  x=line('ART19'); if(x){ for(const [n,d] of R.art||[]){ const a=x.v.find(a=>a[1]===n); if(!a) throw 'no art '+n; a[3]=d; } put('ART19',x.v); }
  x=line('EMBTIP'); if(x){ for(const [n,d] of R.emb||[]){ if(x.v[n]===undefined) throw 'no emb '+n; x.v[n]=d; } put('EMBTIP',x.v); }
  fs.writeFileSync(f,h); console.log('ok',path.basename(f));
}
