// Chaque image d'exemple doit rester lisible à 30 % dans les deux méthodes, et un mauvais lien ne doit pas passer.
const sharp = require('sharp'), QR = require('qrcode/lib/core/qrcode'), Z = require('@zxing/library'), M = require('../src/moteur.js');
const lien = 'https://exemple.fr/a', q = 2, P = 16;
const lire = (d, W) => {
  const g = new Uint8ClampedArray(W * W); for (let i = 0; i < g.length; i++) g[i] = M.lum(d, i * 4);
  try { return new Z.QRCodeReader().decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.RGBLuminanceSource(g, W, W))), new Map([[Z.DecodeHintType.TRY_HARDER, true]])).getText() } catch { return '' }
};
(async () => {
  let ko = 0;
  for (const n of ['chat', 'etoiles', 'lion']) {
    const m = M.matrice(QR, lien, 6, 0), W = (m.size + 2 * q) * P;
    const data = await sharp(`src/images/${n}.jpg`).resize(W, W).ensureAlpha().raw().toBuffer();
    for (const [nom, f] of [['incrustation', () => M.incruster({ data, width: W, height: W }, m, q, P, .3, 'rond', false, 'rond')], ['transparence', () => M.calque({ data, width: W, height: W }, m, q, P, .3, false, 'rond')]]) {
      const ok = lire(f().data, W) === lien; ko += !ok; console.log(ok ? 'ok   ' : 'ECHEC', n, nom);
    }
    if (lire(data, W)) { ko++; console.log('ECHEC', n, 'lu sans code') }
  }
  process.exit(ko ? 1 : 0);
})();
