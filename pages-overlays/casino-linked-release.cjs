'use strict';
// Apply the reviewed linked layout to the exact fast-chip public release.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..','public');
const inDir=__dirname;
const old={js:'1a0171b20a3c',css:'bc220ee54e9b',release:'cdf218258b5559ad',legacy:'46a4a8924aaf'};
const hash=(n,s)=>crypto.createHash('sha256').update(s).digest('hex').slice(0,n);
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const input=name=>fs.readFileSync(path.join(inDir,name),'utf8');
const index=read('index.html'),sw=read('empire-sw.js'),assets=read('atelier-assets.js'), oldSalon=read('salon.js');
for(const [ok,label] of [
 [index.includes('salon.css?v='+old.css),'chip CSS'],
 [index.includes('app.js?v='+old.js),'game scripts'],
 [index.includes('legacy-network.css?v='+old.legacy),'Legacy map'],
 [sw.includes(old.release),'SW release'],
 [oldSalon.includes('?v='+old.js),'casino sources'],
 [assets.includes('const revisions = {'),'asset revisions'],
 [sw.split('const base=new URL').length===2,'SW URL anchor']
])if(!ok)throw new Error('Refusing to apply the linked release: expected '+label);
const art=['salon-wallet-classic.webp','salon-table-baize.webp','salon-guide-chips.webp','salon-guide-pick.webp','salon-guide-spin.webp','salon-furniture-wide.webp','salon-furniture-portrait.webp','salon-furniture-mount.webp'];
const revisions=Object.fromEntries(art.map(n=>{
 const from=path.join(inDir,n),data=fs.readFileSync(from);
 if(data.length<64||data.toString('ascii',8,12)!=='WEBP')throw new Error('Bad asset '+n);
 if(assets.includes(JSON.stringify(n)))throw new Error('Duplicate asset '+n);
 fs.copyFileSync(from,path.join(root,'assets',n));return[n,hash(12,data)];
}));
const code={'salon.js':input('linked-salon.js'),'salon-state.js':input('linked-salon-state.js')};
const css=input('linked-salon.css');
const v={js:hash(12,old.js+JSON.stringify(code)+JSON.stringify(revisions)),css:hash(12,css),versions:revisions};
v.release=hash(16,old.release+v.js+v.css);
const replace=s=>s.replaceAll('?v='+old.js,'?v='+v.js).replaceAll('salon.css?v='+old.css,'salon.css?v='+v.css).replaceAll(old.release,v.release);
for(const n of fs.readdirSync(root).filter(n=>n.endsWith('.js')||n==='index.html')){
 let s=code[n]??read(n);
 if(n==='salon.js'){
  s=s.replace(/(from '\.\/(?:atelier-assets|salon-state|settings)\.js)'/g,'$1?v='+old.js+"'");
  if((s.match(/\?v=/g)||[]).length<3)throw new Error('Unstamped casino imports');
 }
 if(n==='atelier-assets.js')s=s.replace('const revisions = {','const revisions = {'+JSON.stringify(revisions).slice(1,-1)+',');
 if(n==='empire-sw.js')s=s.replace('const base=new URL','files.push('+Object.entries(revisions).map(([name,stamp])=>JSON.stringify('assets/'+name+'?v='+stamp)).join(',')+');\nconst base=new URL');
 fs.writeFileSync(path.join(root,n),replace(s));
}
fs.writeFileSync(path.join(root,'salon.css'),css);
console.log(JSON.stringify(v));
