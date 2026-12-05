// headless check: page errors, recommendations for a few boards, every tab renders
const {chromium}=require('playwright'); const path=require('path');
(async()=>{
  const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1300,height:1800}});
  const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
  await p.goto('file://'+path.resolve(__dirname,'..','index.html')); await p.waitForTimeout(800);
  const r=await p.evaluate(()=>{
    const out={};
    out.units=U.length; out.decks=D.length; out.stats=D.filter(d=>d.s).length;
    out.force=forceTop().map(x=>x.d.n+" "+x.d.s[0]);
    const test=(owned,lv={},inv={},sp=[],aug=[])=>{state.example=false;state.owned=new Set(owned);state.lv=lv;state.inv=inv;state.sp=new Set(sp);state.aug=new Set(aug);renderAll();return [...document.querySelectorAll('#decks .deck .name')].slice(0,3).map(e=>e.textContent);};
    out.t1=test(["Neeko","Lillia","Gragas"],{Neeko:2});
    out.t2=test(["Gnar","Olaf","Kayle"],{},{BF:1,Bow:2});
    out.t3=test(["Ziggs","Kobuko","Seraphine"],{Ziggs:3,Kobuko:2});
    out.t4=test([],{},{},["PentakillEmblem"]);
    out.t5=test(["Olaf"],{},{},[],["도끼 크레센도"]);
    out.t6=test(["Smeech","Galio","Jinx"]);
    ["emb","art","aug","patch","decks"].forEach(t=>showTab(t));
    out.aug=document.querySelectorAll('#auglist .arow2').length; out.emb=document.querySelectorAll('#xc-emb .xcard').length; out.art=document.querySelectorAll('#xc-art .xcard').length;
    out.patch=document.querySelectorAll('#plist .prow').length;
    out.noUM=D.flatMap(d=>[...d.b.map(x=>x[0]),...d.e5,...d.e6,...d.e7]).filter(id=>!UM[id]);
    out.noItem=[...new Set(D.flatMap(d=>d.b.flatMap(x=>x[2])).filter(n=>!I[n]&&!SPECIAL[n]&&!N2K[n]))];
    out.noAug=[...new Set(AUG.flat(2).flatMap(c=>c[1]).filter(n=>!AUGX[n]))];
    out.fix=Object.keys(AUGFIX).filter(n=>!AUGX[n]); out.fixd=Object.values(AUGFIX).flat().filter(k=>!D.some(d=>d.k.startsWith(k)));
    out.noimg=Object.keys(UM).filter(id=>!REMOTE["c/"+id+".jpg"]);
    return out;});
  console.log(JSON.stringify(r,null,1)); console.log('errors',errs.slice(0,10));
  await p.screenshot({path:path.resolve(__dirname,'..','..','chk','top.png')});
  await b.close();})();
