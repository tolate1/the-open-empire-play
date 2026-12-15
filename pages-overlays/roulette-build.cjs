const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const dir='public/',overlay='pages-overlays/';
const get=(name)=>fs.readFileSync(dir+name,'utf8');
const put=(name,data)=>fs.writeFileSync(dir+name,data);
const hash=(n,data)=>crypto.createHash('sha256').update(data).digest('hex').slice(0,n);
const oldJS='4f0dfbc9b341',oldCSS='d0dde66e93af',baseRelease='37c93bf6a194f58c';
const index=get('index.html'),sw=get('empire-sw.js'),app=get('app.js');
if(!index.includes('legacy-network.css?v=46a4a8924aaf')||!sw.includes("release='"+baseRelease+"'")||
   !index.includes('app.js?v='+oldJS)||!index.includes('salon.css?v='+oldCSS))throw Error('Missing reviewed baseline or Legacy fix');
const from=`            read: () => s.salon,
            commit: next => {
                if (!canChangeSave())
                    return false;
                const before = beforeSaveChange();
                s.salon = next;
                return persistChange(before);`;
const to=`            read: () => s.salon,
            cash: () => s.cash,
            commit: (next, delta = 0) => {
                if (!canChangeSave() || !Number.isSafeInteger(delta) || s.cash + delta < 0 || s.cash + delta > 1e15)
                    return false;
                const before = beforeSaveChange();
                s.salon = next;
                s.cash += delta;
                return persistChange(before);`;
if(app.split(from).length!==2)throw Error('Unexpected game save adapter');
const files={'app.js':app.replace(from,to)};
for(const name of ['salon.js','salon-state.js','salon.css'])files[name]=fs.readFileSync(overlay+'roulette-'+name,'utf8');
const contents=Object.values(files).join('\0'),js=hash(12,contents),css=hash(12,files['salon.css']),release=hash(16,baseRelease+'\0'+contents);
for(const name of fs.readdirSync(dir).filter(x=>x.endsWith('.js')&&x!=='empire-sw.js')){
 let s=(files[name]??get(name)).replaceAll('?v='+oldJS,'?v='+js);
 if(name==='salon.js')s=s.replace(/(from '\.\/(?:atelier-assets|salon-state|settings)\.js)'/g,'$1?v='+js+"'");
 put(name,s);
}
put('salon.css',files['salon.css']);
for(const name of ['index.html','empire-sw.js']){
 let s=get(name).replaceAll('?v='+oldJS,'?v='+js).replaceAll('salon.css?v='+oldCSS,'salon.css?v='+css);
 if(name==='empire-sw.js')s=s.replace("const release='"+baseRelease+"';","const release='"+release+"';");
 put(name,s);
}
console.log(JSON.stringify({release,js,css}));

