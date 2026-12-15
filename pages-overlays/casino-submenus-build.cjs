const fs=require('node:fs'),crypto=require('node:crypto');
const dir='public/',overlay='pages-overlays/';
const get=(n)=>fs.readFileSync(dir+n,'utf8');
const put=(n,s)=>fs.writeFileSync(dir+n,s);
const hash=(len,bytes)=>crypto.createHash('sha256').update(bytes).digest('hex').slice(0,len);
const prev={release:'ac181737df6c6d7c',js:'fe2ff95d5b31',css:'3a888084c5b7'};
const index=get('index.html'),sw=get('empire-sw.js');
if(!index.includes('legacy-network.css?v=46a4a8924aaf')||!index.includes('app.js?v='+prev.js)||
 !index.includes('salon.css?v='+prev.css)||!sw.includes("const release='"+prev.release+"';")||
 !get('app.js').includes('cash: () => s.cash'))throw Error('Expected live casino and Legacy baseline');
const jsFiles=['salon.js','salon-state.js'],styles=fs.readFileSync(overlay+'submenus-salon.css','utf8');
const src=Object.fromEntries(jsFiles.map(n=>[n,fs.readFileSync(overlay+'submenus-'+n,'utf8')]));
const match=/from '\.\/(?:atelier-assets|salon-state|settings)\.js'/g;
if([...src['salon.js'].matchAll(match)].length!==3||!src['salon.js'].includes('salon-editorial-sheet'))throw Error('Expected tested menu and imports');
const art=Object.fromEntries(['housing','rotor','marker','model'].map(n=>{const name='salon-machined-'+n+'.webp';return [name,fs.readFileSync(overlay+name)]}));
const versions=Object.fromEntries(Object.entries(art).map(([n,b])=>[n,hash(12,b)]));
const js=hash(12,[prev.js,...Object.values(src),JSON.stringify(versions)].join('\0'));
const css=hash(12,styles),release=hash(16,[prev.release,js,css].join('\0'));
const stamp=(s)=>s.replaceAll('?v='+prev.js,'?v='+js).replaceAll('salon.css?v='+prev.css,'salon.css?v='+css);
for(const n of fs.readdirSync(dir).filter(x=>x.endsWith('.js')&&x!=='empire-sw.js')){
 let s=stamp(src[n]??get(n));
 if(n==='salon.js')s=s.replace(match,(v)=>v.slice(0,-1)+'?v='+js+"'");
 if(n==='atelier-assets.js'){
  const key='const revisions = {';
  if(s.split(key).length!==2||Object.keys(art).some(n=>s.includes(n)))throw Error('Unexpected art baseline');
  s=s.replace(key,key+JSON.stringify(versions).slice(1,-1)+',');
 }
 put(n,s);
}
for(const [name,b] of Object.entries(art))put('assets/'+name,b);
put('salon.css',styles);put('index.html',stamp(index));
const tag='const base=new URL(self.registration.scope);';
if(sw.split(tag).length!==2)throw Error('Expected service worker manifest');
put('empire-sw.js',stamp(sw).replace("const release='"+prev.release+"';","const release='"+release+"';")
 .replace(tag,'files.push(...'+JSON.stringify(Object.entries(versions).map(([n,v])=>'assets/'+n+'?v='+v))+');\n'+tag));
console.log(JSON.stringify({release,js,css,versions}));
