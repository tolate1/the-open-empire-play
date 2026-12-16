const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const dir='public/',over=__dirname+'/';
const get=n=>fs.readFileSync(dir+n,'utf8'),put=(n,s)=>fs.writeFileSync(dir+n,s);
const hash=(n,s)=>crypto.createHash('sha256').update(s).digest('hex').slice(0,n);
const old={js:'db4d4cd223ff',css:'f78a804efa50',rel:'5090624ac5c94fac'};
if(!get('empire-sw.js').includes("const release='"+old.rel+"';")||
 !get('index.html').includes('app.js?v='+old.js)||!get('index.html').includes('salon.css?v='+old.css)||
 !get('index.html').includes('legacy-network.css?v=46a4a8924aaf'))throw Error('Casino motion baseline mismatch');
const js=fs.readFileSync(over+'chip-motion-salon.js','utf8'),css=fs.readFileSync(over+'chip-motion-salon.css','utf8');
const models=['salon-foundry-red','salon-foundry-black','salon-foundry-zero','salon-clay-single-red','salon-clay-single-green','salon-clay-single-pink','salon-clay-single-blue','salon-clay-pile-25'];
const versions=Object.fromEntries(models.map(n=>{const key=n+'.webp',bytes=fs.readFileSync(over+key);fs.copyFileSync(over+key,dir+'assets/'+key);return [key,hash(12,bytes)]}));
const next={js:hash(12,old.js+'\0'+js+'\0'+JSON.stringify(versions)),css:hash(12,css)};next.rel=hash(16,old.rel+next.js+next.css);
const imports=/from '\.\/(?:atelier-assets|salon-state|settings)\.js'/g;
if([...js.matchAll(imports)].length!==3||!js.includes('salon-stake-piece')||!js.includes('data-payout-delta'))throw Error('Missing reviewed runtime');
for(const n of fs.readdirSync(dir).filter(n=>n.endsWith('.js')||n==='index.html')){
 let source=n==='salon.js'?js.replace(imports,v=>v.slice(0,-1)+'?v='+next.js+"'"):get(n);
 if(n==='atelier-assets.js'){
  const key='const revisions = {';
  if(source.split(key).length!==2||Object.keys(versions).some(k=>source.includes(k)))throw Error('Unexpected image manifest');
  source=source.replace(key,key+JSON.stringify(versions).slice(1,-1)+',');
 }
 if(n==='empire-sw.js'){
  if(source.split('const base=new URL').length!==2)throw Error('Unexpected worker entry');
  source=source.replace('const base=new URL','files.push(...'+JSON.stringify(Object.entries(versions).map(([k,v])=>'assets/'+k+'?v='+v))+');\nconst base=new URL');
 }
 put(n,source.replaceAll('?v='+old.js,'?v='+next.js).replaceAll('salon.css?v='+old.css,'salon.css?v='+next.css).replaceAll(old.rel,next.rel));
}
put('salon.css',css);console.log(JSON.stringify({...next,versions}));
