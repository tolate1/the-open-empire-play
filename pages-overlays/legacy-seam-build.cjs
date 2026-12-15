const fs = require('node:fs');
const hash = data => require('node:crypto').createHash('sha256').update(data).digest('hex');
const cssPath = 'public/legacy-network.css';
const original = fs.readFileSync(cssPath);
if (hash(original).slice(0, 12) !== '7b346183abba') throw Error('Unexpected base Legacy stylesheet');
const css = Buffer.concat([original, Buffer.from('\n'), fs.readFileSync('pages-overlays/legacy-seam.css')]);
const version = hash(css).slice(0, 12);
const release = hash(Buffer.concat([Buffer.from('4c061fc3cb236eff\0'), css])).slice(0, 16);
const substitute = (data, old, updated) => {
  if (data.split(old).length !== 2) throw Error('Unexpected marker: ' + old);
  return data.replace(old, updated);
};
for (const file of ['public/index.html', 'public/empire-sw.js']) {
  let data = substitute(fs.readFileSync(file, 'utf8'), 'legacy-network.css?v=7b346183abba', 'legacy-network.css?v=' + version);
  if (file.endsWith('empire-sw.js')) data = substitute(data, "const release='4c061fc3cb236eff';", "const release='" + release + "';");
  fs.writeFileSync(file, data);
}
fs.writeFileSync(cssPath, css);
