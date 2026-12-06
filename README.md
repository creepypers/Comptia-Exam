# CompTIA Security+ (SY0-701) — Pearson VUE Exam Simulator

Simulateur d'examen responsive reproduisant l'interface **CompTIA Pearson VUE** pour la certification **Security+ (SY0-701)** à partir des 3 examens (270 questions : 15 PBQs interactives + 255 QCM).

---

## Démarrage local

```bash
npm install
npm run dev
```

Tests et build de production :

```bash
npm test
npm run build
```

---

## Déploiement privé gratuit (Cloudflare Pages + Cloudflare Access)

Pour accéder au simulateur **en tout temps** depuis ton PC et ton téléphone tout en le gardant **strictement privé** (protection par email OTP, non indexé par Google grâce à `public/_headers` et `public/robots.txt`) :

1. Crée un **dépôt GitHub privé** et pousse ce projet (le PDF source reste exclu par `.gitignore`).
2. Sur **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**, sélectionne ton dépôt privé :
   - **Framework preset** : `Vite`
   - **Build command** : `npm run build`
   - **Build output directory** : `dist`
3. Dans **Cloudflare Zero Trust → Access → Applications → Add an application (Self-hosted)** :
   - Renseigne le domaine `*.pages.dev` du projet.
   - Crée une règle **Allow** avec ton adresse email personnelle (`Emails: ton@email.com`).
4. Dès lors, toi seul peux ouvrir l'URL après validation par code reçu par email.

---

## Installer en application mobile hors-ligne (PWA)

Une fois le site ouvert sur ton téléphone :
- **iOS (Safari)** : bouton *Partager* → *Sur l'écran d'accueil*
- **Android (Chrome)** : menu `⋮` → *Installer l'application*

Le Service Worker (`public/sw.js`) met en cache l'application et les 270 questions pour te permettre de réviser même sans connexion Internet.
