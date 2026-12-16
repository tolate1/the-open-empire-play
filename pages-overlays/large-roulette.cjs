'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public');
const old={js:'873f619c3cab',css:'1f6d6b5e373e',release:'01272198555b8b3a'};
const hash=(n,s)=>crypto.createHash('sha256').update(s).digest('hex').slice(0,n);
const read=n=>fs.readFileSync(path.join(root,n),'utf8');
const input=n=>fs.readFileSync(path.join(__dirname,'large-'+n),'utf8');
const write=(n,s)=>fs.writeFileSync(path.join(root,n),s);
const html=read('index.html'),sw=read('empire-sw.js');
assert.ok(html.includes('app.js?v='+old.js)&&html.includes('salon.css?v='+old.css)&&sw.includes(old.release));
const src=input('salon.js'),edge=input('salon-result-edge.js'),css=input('salon.css');
assert.ok(src.includes("salon-result-edge.js?v="+old.js)&&src.includes("Сделать ставку")&&src.includes("stakeVisual"));
const v={js:hash(12,old.js+src+edge),css:hash(12,css)};
v.release=hash(16,old.release+v.js+v.css);
const stamp=s=>s.replaceAll('?v='+old.js,'?v='+v.js).replaceAll('salon.css?v='+old.css,'salon.css?v='+v.css).replaceAll(old.release,v.release);
for(const n of fs.readdirSync(root).filter(n=>n.endsWith('.js')||n==='index.html')){
 let s=stamp(n==='salon.js'?src:read(n));
 if(n==='empire-sw.js'){
  assert.equal(s.split('const base=new URL').length,2);
  assert.ok(!s.includes('salon-result-edge.js'));
  s=s.replace('const base=new URL','files.push("salon-result-edge.js?v='+v.js+'");\nconst base=new URL');
 }
 write(n,s);
}
write('salon-result-edge.js',stamp(edge));
write('salon.css',css);
console.log(JSON.stringify(v));
