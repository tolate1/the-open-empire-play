'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public');
const old={js:'f4226ff7eda9',css:'26a58a634923',release:'6f329fd0dbbacab8'};
const hash=(n,s)=>crypto.createHash('sha256').update(s).digest('hex').slice(0,n);
const read=n=>fs.readFileSync(path.join(root,n),'utf8');
const input=n=>fs.readFileSync(path.join(__dirname,'overnight-'+n));
const html=read('index.html'),sw=read('empire-sw.js');
assert.ok(html.includes('app.js?v='+old.js)&&html.includes('salon.css?v='+old.css)&&sw.includes(old.release));
const models=['salon-machined-rotor.webp',...['ir','os','rh','ru','xag','xau','xpd','xpt'].map(x=>'invest-metal-'+x+'.webp')];
const art={};
const stamps={};
for(const n of models){
  const next=input(n),prior=fs.readFileSync(path.join(root,'assets',n));
  assert.equal(next.toString('ascii',8,12),'WEBP');
  art[n]=hash(12,next);const prev=hash(12,prior);
  stamps[n+'?v='+prev]=n+'?v='+art[n];
  fs.writeFileSync(path.join(root,'assets',n),next);
}
const files=['salon.js','salon-state.js','legacy-network-camera.js'];
const code=Object.fromEntries(files.map(n=>[n,input(n).toString('utf8')]));
const css=input('salon.css');
const v={js:hash(12,old.js+JSON.stringify(code)+JSON.stringify(art)),css:hash(12,css),versions:art};
v.release=hash(16,old.release+v.js+v.css);
for(const n of fs.readdirSync(root).filter(n=>n.endsWith('.js')||n==='index.html')){
 let s=code[n]??read(n);
 s=s.replaceAll('?v='+old.js,'?v='+v.js).replaceAll('salon.css?v='+old.css,'salon.css?v='+v.css).replaceAll(old.release,v.release);
 for(const [a,b] of Object.entries(stamps))s=s.replaceAll(a,b);
 if(n==='atelier-assets.js'){
   const at=s.indexOf('const revisions = {');
   assert.ok(at>=0);
   const from=at+'const revisions = '.length, end=s.indexOf('};',from)+1;
   let rev=JSON.parse(s.slice(from,end));
   s=s.slice(0,from)+JSON.stringify({...rev,...art})+s.slice(end);
 }
 if(n==='empire-sw.js'){
   assert.equal(s.split('const base=new URL').length,2);
   s=s.replace('const base=new URL','files.push('+Object.entries(art).filter(([a,b])=>!s.includes('assets/'+a+'?v='+b)).map(([a,b])=>JSON.stringify('assets/'+a+'?v='+b)).join(',')+');\nconst base=new URL');
 }
 fs.writeFileSync(path.join(root,n),s);
}
fs.writeFileSync(path.join(root,'salon.css'),css);
console.log(JSON.stringify(v));
