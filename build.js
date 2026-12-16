// Assemble src/ et les bibliothèques en un seul fichier : index.html
const fs = require('fs'), lire = f => fs.readFileSync(f, 'utf8');
const libs = ['qrcode/build/qrcode.min.js', 'jsqr/dist/jsQR.js', '@zxing/library/umd/index.min.js']
  .map(f => lire('node_modules/' + f).replaceAll('</script', '<\\/script').split('//# sourceMappingURL')[0]).join('\n');
const ex = JSON.stringify(['chat', 'etoiles', 'lion'].map(n => ({ n, u: 'data:image/jpeg;base64,' + fs.readFileSync(`src/images/${n}.jpg`, 'base64') })));
const html = lire('src/page.html').replace('/*LIBS*/', () => libs).replace('/*CORE*/', () => lire('src/moteur.js')).replace('/*EX*/[]', () => ex);
fs.writeFileSync('index.html', html);
console.log('index.html :', Math.round(html.length / 1024), 'Ko');
