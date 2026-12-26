// Verificacao rapida sem dependencias: sintaxe, dados iniciais e versoes.
const fs = require('fs');
const vm = require('vm');

for (const file of ['app.js', 'updater.js', 'sw.js', 'data/acervo-61.js']) {
  new vm.Script(fs.readFileSync(file, 'utf8'), { filename: file });
}
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync('data/acervo-61.js', 'utf8'), sandbox);
const items = sandbox.window.ACERVO_INICIAL;
if (!Array.isArray(items) || items.length !== 61) throw new Error('acervo inicial deveria ter 61 itens');
if (new Set(items.map((x) => x.id)).size !== items.length) throw new Error('IDs duplicados no acervo inicial');
for (const item of items) {
  for (const field of ['titulo', 'referencia', 'tema']) {
    if (!item[field]) throw new Error(`item ${item.id} sem ${field}`);
  }
}
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const updater = fs.readFileSync('updater.js', 'utf8');
if (!updater.includes(`APP_VERSION = '${pkg.version}'`)) throw new Error('versao do updater difere do package.json');
const manifest = JSON.parse(fs.readFileSync('manifest.json', 'utf8'));
for (const icon of manifest.icons) {
  if (!fs.existsSync(icon.src)) throw new Error(`icone do manifesto nao existe: ${icon.src}`);
}
console.log(`OK: sintaxe, 61 itens, manifesto e versao ${pkg.version}`);
