# QR dans l'image

Outil web qui incruste un QR code dans une photo, un logo ou une affiche entière. Un curseur règle le degré d'incrustation, de très visible à presque invisible, et une note sur 8 indique si le code reste lisible.

Tout se passe dans le navigateur : l'image et le lien ne sont envoyés nulle part.

## Utiliser

**En ligne :** https://hexapost-studio.github.io/qr-dans-image/

Ou télécharge `index.html` et ouvre-le dans un navigateur. Seules les polices viennent d'internet ; sans connexion, l'outil marche avec les polices du système.

1. Choisis une image.
2. Colle ton lien (court de préférence : le motif est plus simple).
3. Place le code si tu utilises l'image entière.
4. Règle le degré, ou clique sur « Trouver le plus discret lisible ».
5. Teste avec ton téléphone, puis télécharge en PNG ou JPG.

## Deux méthodes

- **Incrustation** : l'image est éclaircie ou assombrie point par point, seulement là où sa luminosité ne convient pas déjà au code.
- **Transparence** : un QR noir et blanc est posé en calque et son opacité baisse.

Le pinceau « Protéger une zone » efface presque les points sur un visage ou un logo. Le code supporte peu de manques : reste sur de petites zones.

## Limites

- La note sur 8 est une simulation (4 tailles, droit puis penché avec du grain). Elle ne remplace pas un essai sur iPhone et Android, à la taille réelle.
- Un code presque invisible ne se lit pas. Sur les trois images d'exemple, aucune lecture à 95 %.
- Prévois au moins 3 cm de côté à l'impression.

## Développer

```
npm install
npm test
```

`npm run build` assemble `src/page.html`, `src/moteur.js`, les images d'exemple et les bibliothèques dans `index.html`. Modifie `src/`, jamais `index.html`.

## Licence

Projet libre, sous [licence MIT](LICENSE) : tu peux l'utiliser, le modifier et le partager, y compris pour un usage commercial, en gardant la mention de licence.

Les bibliothèques et images d'exemple gardent leur propre licence : voir [TIERS.md](TIERS.md).
