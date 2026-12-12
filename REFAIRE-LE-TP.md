# Refaire le TP React de A à Z, à la main

Ce guide permet de refaire **tout le TP « Emploi du temps »** (front n° 52) en partant uniquement de ce que fournit le sujet :

- l'archive **`source.tar.gz`** (le backend Java et les 56 fronts bouchonnés) ;
- le sujet **`NOTATION.md`**.

Tu n'as besoin d'aucun autre dépôt : **tout le code à écrire est dans ce document**, étape par étape, dans l'ordre où il faut l'écrire. Chaque étape correspond à **un commit**. Elle donne :

- **l'objectif**, et pourquoi elle arrive à ce moment-là (le sujet note la démarche, donc l'ordre compte) ;
- **les commandes** à lancer ;
- **les fichiers** à créer ou modifier, avec leur contenu complet (ou un diff quand le fichier change peu) ;
- **les vérifications** qui doivent passer avant de commiter ;
- **le message de commit** à utiliser.

> Les composants de `ui/` et `layout/`, ainsi que `api/`, `auth/`, `hooks/`, `users/`, la configuration Storybook et le test E2E, se reprennent **tels quels** sur n'importe lequel des 56 fronts : ils partagent le même gabarit. Seuls les composants `timetable/` et les pages sont propres à l'emploi du temps.

---

## Sommaire

- [Partie A — Préparer le terrain](#partie-a--préparer-le-terrain)
  - [A.1 Ce que dit le sujet](#a1-ce-que-dit-le-sujet)
  - [A.2 Installer les outils](#a2-installer-les-outils)
  - [A.3 Créer le dépôt GitHub et régler Git](#a3-créer-le-dépôt-github-et-régler-git)
  - [A.4 Lancer le backend](#a4-lancer-le-backend)
  - [A.5 Les outils de comparaison visuelle (hors dépôt)](#a5-les-outils-de-comparaison-visuelle-hors-dépôt)
- [Partie B — Les 13 étapes](#partie-b--les-13-étapes)
  - [Étape 1 — Importer le front fourni](#étape-1--importer-le-front-fourni)
  - [Étape 2 — Mettre en place Storybook](#étape-2--mettre-en-place-storybook)
  - [Étape 3 — Extraire les design tokens, supprimer le CSS mort](#étape-3--extraire-les-design-tokens-supprimer-le-css-mort)
  - [Étape 4 — Composants de base](#étape-4--composants-de-base)
  - [Étape 5 — Composants de formulaire](#étape-5--composants-de-formulaire)
  - [Étape 6 — Primitives et gabarits de mise en page](#étape-6--primitives-et-gabarits-de-mise-en-page)
  - [Étape 7 — Composants d'affichage](#étape-7--composants-daffichage)
  - [Étape 8 — Composants métier de l'emploi du temps](#étape-8--composants-métier-de-lemploi-du-temps)
  - [Étape 9 — Brancher le backend](#étape-9--brancher-le-backend)
  - [Étape 10 — Expiration du jeton et refresh token](#étape-10--expiration-du-jeton-et-refresh-token)
  - [Étape 11 — Page de gestion des utilisateurs (CRUD)](#étape-11--page-de-gestion-des-utilisateurs-crud)
  - [Étape 12 — Test E2E Playwright](#étape-12--test-e2e-playwright)
  - [Étape 13 — README de la démarche](#étape-13--readme-de-la-démarche)
- [Partie C — Pour finir](#partie-c--pour-finir)

---

# Partie A — Préparer le terrain

## A.1 Ce que dit le sujet

`NOTATION.md` demande, sur le front attribué :

| Exigence | Étape(s) du guide |
|---|---|
| Brancher les appels au backend (aujourd'hui bouchonnés) | 9 |
| Bonnes pratiques UX/UI | 9, 10, 11 |
| Ne pas changer le visuel des composants actuels | 3 à 8 (vérifié par captures) |
| Faire une librairie de composants UI | 4 à 8, 11 |
| Storybook avec les composants et leurs différents cas | 2, puis à chaque composant |
| Au moins un test E2E avec Playwright | 12 |
| Auth, expiration de jeton, refresh token | 9, 10 |
| Page de gestion des utilisateurs (CRUD) | 11 |
| README qui explique la démarche, `.nvmrc`, historique git | 1, 13, et un commit par étape |

Ce qui est évalué : la démarche de refactoring (ordre, tests, sécurité), la qualité et la réutilisation des composants, **aucune responsabilité CSS dans les pages**, et des composants **autoporteurs** (chaque composant a son CSS et ses stories).

Interdits : modifier le backend, changer la stack (React, React Router, Vite, Sass). Ajouter des bibliothèques est autorisé.

## A.2 Installer les outils

### Node avec nvm

Le front impose **Node 26.13.1** (fichier `.nvmrc` du front).

```bash
# installer nvm s'il n'est pas déjà là
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
# ouvrir un nouveau terminal, puis :
nvm install 26.13.1
node -v      # attendu : v26.13.1
npm -v       # attendu : 11.20.x
```

### Le reste

- **Docker** avec Docker Compose (pour le backend), ou à défaut **Java 21 + Maven + PostgreSQL 16** ([A.4](#a4-lancer-le-backend)).
- **Git** et un compte **GitHub**.
- **Python 3** avec Pillow, pour comparer les captures ([A.5](#a5-les-outils-de-comparaison-visuelle-hors-dépôt)) : `pip install pillow` (ou le paquet `python3-pil`).
- **Chrome ou Chromium**, avec ses outils de développement (`F12`).

### Extraire l'archive

```bash
mkdir -p ~/tp-react && cd ~/tp-react
tar -xzf /chemin/vers/source.tar.gz      # crée ~/tp-react/source/
ls source                                 # backend  frontends  README.md
```

Lis `source/README.md` : il explique le backend, les ports, la simulation de pannes et les comptes de démonstration.

## A.3 Créer le dépôt GitHub et régler Git

1. Sur https://github.com/new, crée un dépôt **vide** : pas de README, pas de `.gitignore`, pas de licence. Sinon le premier push entre en conflit.
2. En local :

```bash
mkdir ~/tp-react/mon-front && cd ~/tp-react/mon-front
git init -b main
git config user.name  "Ton Nom"
git config user.email "ton.email@exemple.fr"
git remote add origin https://github.com/<ton-compte>/<ton-depot>.git
```

**Règles de commit** à suivre tout au long du TP :

- **une étape = un commit**, avec le message donné à la fin de chaque étape ;
- avant chaque commit, `npx tsc -b`, `npm run build` et (dès l'étape 2) `npm run build-storybook` doivent passer ;
- `git push` après chaque commit : l'historique fait partie du rendu ;
- pas de ligne `Co-Authored-By`, ni de mention d'outil de génération dans les messages ;
- ne jamais commiter `node_modules`, `dist`, `storybook-static`, ni les captures de comparaison.

## A.4 Lancer le backend

Le backend sert à partir de l'étape 9. Le lancer dès maintenant permet d'explorer son API dans Swagger.

### Avec Docker (méthode normale)

```bash
cd ~/tp-react/source/backend
cp .env.example .env
docker compose up --build -d      # premier lancement : plusieurs minutes
```

Vérifier, une trentaine de secondes après le démarrage :

```bash
curl -s localhost:8080/api/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"admin@example.com","password":"change-me"}'
```

**Attendu** : un JSON qui commence par `{"accessToken":"eyJ…`.

- Swagger : http://localhost:8080/swagger-ui.html. Bouton *Authorize* : colle le `accessToken`, sans `Bearer`.
- Compte admin : **admin@example.com / change-me** (valeurs de `.env.example`).
- Logs : `docker compose logs -f backend`.
- Un PostgreSQL déjà lancé sur ta machine occupe le port 5432 : arrête-le d'abord.

### Sans Docker (Java 21 + PostgreSQL 16)

```bash
sudo -u postgres psql -c "create user platform with password 'change-me';"
sudo -u postgres psql -c "create database platform owner platform;"

cd ~/tp-react/source/backend
mvn -B -DskipTests package          # produit target/platform-1.0.0.jar

POSTGRES_DB=platform POSTGRES_USER=platform POSTGRES_PASSWORD=change-me \
JWT_SECRET=change-me-with-at-least-32-characters \
JWT_ACCESS_TTL=PT15M JWT_REFRESH_TTL=P7D \
ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=change-me \
java -jar target/platform-1.0.0.jar
```

Même vérification avec `curl`.

### Ce qu'il faut savoir du backend avant d'écrire le front

En lisant Swagger et le code (`source/backend/src/main/java/fr/epita/platform/`), on découvre cinq points qui dictent des choix du front :

1. **CORS** : `application.yml` n'autorise que les origines `localhost:5101` à `5111`. Le front de l'emploi du temps tourne sur **5152** et on n'a pas le droit de modifier le backend. Le front appellera donc des URL relatives `/api/...`, relayées vers le backend par Vite (en dev) et par nginx (en Docker), en retirant l'en-tête `Origin` ([étape 9](#étape-9--brancher-le-backend)).
2. **Jetons** : `POST /api/auth/login` renvoie `accessToken` (15 min), `refreshToken` (7 j) et `expiresIn` (en secondes) **dans le corps JSON**. `POST /api/auth/refresh` échange un refresh token contre un nouveau couple, et répond 401 s'il est invalide ou expiré. Il n'y a ni cookie ni endpoint de déconnexion.
3. **Erreurs** : toutes les erreurs suivent le même format `ErrorResponse` (`status`, `code`, `message`, `fields` pour les erreurs 400 de validation).
4. **Enseignants** : `GET /api/timetable/people` renvoie seulement `{ id, displayName }`, sans dire qui enseigne (le bouchon, lui, le disait). Seul un ADMIN peut lire les rôles, avec `GET /api/timetable/admin/roles`.
5. **Base vide** : au démarrage, il n'existe que l'admin. Pour placer un cours, il faut au moins un utilisateur avec le rôle `TEACHER` (`PUT /api/timetable/admin/roles/{userId}`). La page Utilisateurs de l'étape 11 permettra de l'attribuer.

### Créer des données de test

À faire une fois le backend lancé, avant l'étape 9 :

```bash
B=localhost:8080
TOKEN=$(curl -s $B/api/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"admin@example.com","password":"change-me"}' | sed 's/.*"accessToken":"\([^"]*\)".*/\1/')
H="Authorization: Bearer $TOKEN"

# un enseignant
MARTIN=$(curl -s $B/api/users -H "$H" -H 'Content-Type: application/json' \
  -d '{"email":"martin@example.com","password":"martin123","displayName":"Prof. Martin","role":"USER"}' \
  | sed 's/.*"id":"\([^"]*\)".*/\1/')
curl -s -X PUT $B/api/timetable/admin/roles/$MARTIN -H "$H" -H 'Content-Type: application/json' -d '{"role":"TEACHER"}'

# une étudiante
curl -s $B/api/users -H "$H" -H 'Content-Type: application/json' \
  -d '{"email":"lea@example.com","password":"lea12345","displayName":"Léa Étudiante","role":"USER"}'

# 9 comptes de plus, pour tester la pagination de la page Utilisateurs (étape 11)
for i in $(seq 1 9); do
  curl -s -o /dev/null $B/api/users -H "$H" -H 'Content-Type: application/json' \
    -d "{\"email\":\"etudiant$i@example.com\",\"password\":\"password$i\",\"displayName\":\"Étudiant $i\",\"role\":\"USER\"}"
done
```

Le jeton dure 15 minutes : si une commande renvoie 401, relance la ligne `TOKEN=…`.

## A.5 Les outils de comparaison visuelle (hors dépôt)

Le sujet impose de **ne pas changer le visuel**. Pour le prouver pendant le refactoring (étapes 3 à 8), on capture les écrans de l'application avant d'y toucher, puis après chaque étape, et on compare les images pixel par pixel. Tant que les données sont bouchonnées et l'heure figée, deux captures du même écran sont identiques : tout écart vient du refactoring.

Ces scripts sont des **outils personnels** : ne les mets **pas** dans le dépôt (le sujet ne demande pas ces tests).

```bash
mkdir -p ~/tp-react/outils && cd ~/tp-react/outils
npm init -y
npm i playwright
npx playwright install chromium
```

### `~/tp-react/outils/shoot.cjs`

Capture 10 écrans du front bouchonné. Il utilise les comptes de démonstration du bouchon (`admin123`, `martin123`), donc il ne fonctionne que jusqu'à l'étape 8.

````js
// Captures de non-régression visuelle (outil local, non versionné).
// usage : node shoot.cjs <dossier-sortie> [baseURL]
const { chromium } = require('playwright')
const out = process.argv[2]
const base = process.argv[3] || 'http://localhost:5152'
const fs = require('fs')
fs.mkdirSync(out, { recursive: true })
;(async () => {
  const browser = await chromium.launch()
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: 'Europe/Paris', locale: 'fr-FR' })
  const page = await ctx.newPage()
  // heure figée : les cours bouchonnés sont calculés par rapport à « maintenant »
  await page.clock.setFixedTime(new Date('2026-12-09T10:00:00+01:00'))
  const shot = async (name) => { await page.waitForTimeout(1600); await page.screenshot({ path: `${out}/${name}.png`, fullPage: true }) }
  const login = async (email, pwd) => {
    await page.goto(base + '/login')
    await page.getByLabel('Email').fill(email)
    await page.getByLabel('Mot de passe').fill(pwd)
    await page.getByRole('button', { name: 'Se connecter' }).click()
    await page.waitForURL(base + '/')
  }
  await page.goto(base + '/login'); await shot('01-login')
  await page.getByLabel('Email').fill('x@example.com'); await page.getByLabel('Mot de passe').fill('bad')
  await page.getByRole('button', { name: 'Se connecter' }).click(); await shot('02-login-error')
  await login('admin@example.com', 'admin123'); await shot('03-week-admin')
  await page.getByRole('link', { name: 'Consulter' }).click(); await shot('04-view')
  await page.getByRole('link', { name: 'Volumes horaires' }).click(); await shot('05-hours')
  await page.getByRole('link', { name: 'Construction' }).click(); await shot('06-build')
  await page.getByRole('row').first().click(); await shot('07-build-edit')
  await page.getByRole('link', { name: 'Référentiel' }).click(); await shot('08-reference')
  await page.getByRole('button', { name: 'Ajouter' }).first().click(); await shot('09-reference-error')
  await page.getByRole('button', { name: 'Déconnexion' }).click()
  await login('martin@example.com', 'martin123'); await shot('10-week-teacher')
  await browser.close()
})().catch((e) => { console.error(e); process.exit(1) })
````

### `~/tp-react/outils/diff.py`

Compare deux dossiers de captures et indique, pour chaque écran, combien de pixels diffèrent et de combien.

````python
# Compare deux dossiers de captures pixel par pixel (outil local, non versionné).
# usage : python3 diff.py <dossier-avant> <dossier-après>
import sys, os
from PIL import Image, ImageChops
a, b = sys.argv[1], sys.argv[2]
ok = True
for name in sorted(os.listdir(a)):
    pa, pb = os.path.join(a, name), os.path.join(b, name)
    if not os.path.exists(pb):
        print(f"MISSING {name}"); ok = False; continue
    ia, ib = Image.open(pa).convert('RGB'), Image.open(pb).convert('RGB')
    if ia.size != ib.size:
        print(f"SIZE    {name} {ia.size} -> {ib.size}"); ok = False; continue
    d = ImageChops.difference(ia, ib)
    bbox = d.getbbox()
    if bbox:
        px = sum(1 for p in d.getdata() if max(p) > 0)
        mx = max(max(p) for p in d.getdata())
        print(f"DIFF    {name} zone={bbox} pixels={px} ecart_max={mx}"); ok = False
    else:
        print(f"same    {name}")
print("IDENTIQUE" if ok else "DIFFERENCES")
````

### Comment les utiliser

- À l'**étape 1**, front lancé (`npm run dev`) : `node shoot.cjs avant`, puis une deuxième fois `node shoot.cjs avant2` et `python3 diff.py avant avant2`. Cela mesure le **bruit** normal entre deux captures du même état : quelques dizaines de pixels avec un écart de 1 ou 2 niveaux de couleur (anticrénelage des polices). S'il y a plus, augmente le `waitForTimeout`.
- Après **chaque étape de 3 à 8**, front relancé : `rm -rf apres && node shoot.cjs apres && python3 diff.py avant apres`.
  **Attendu** : `same` partout, ou seulement des écarts du même ordre que le bruit (`ecart_max` ≤ 2). Un écart plus fort ou un `SIZE` signale un vrai changement de rendu : ouvre les deux images, trouve la règle CSS qui a bougé et corrige avant de commiter.

---

# Partie B — Les 13 étapes

Toutes les commandes se lancent dans `~/tp-react/mon-front`, avec `nvm use` fait.

**Comment lire les blocs de code :**

- **nouveau** : crée le fichier avec exactement ce contenu ;
- **remplace entièrement** : le fichier existe déjà, remplace tout son contenu ;
- **modification (diff)** : retire les lignes qui commencent par `-` et ajoute celles qui commencent par `+`. Les autres lignes servent de repère et ne changent pas ;
- **à supprimer** : supprime le fichier.

---

## Étape 1 — Importer le front fourni

**Objectif** : versionner le front attribué **tel qu'il est fourni**, pour avoir un point de départ et pouvoir toujours comparer avant et après.

```bash
cd ~/tp-react/mon-front
cp -a ~/tp-react/source/frontends/timetable/. .
nvm use
npm ci
npm run dev        # http://localhost:5152
```

Fais le tour de l'application avec les comptes de démonstration affichés sur la page de connexion (bouton « Utiliser »), puis lis le code pour repérer ce qu'il faut changer :

- `src/pages/*.tsx` : tout est dans les pages, y compris les composants `WeekGrid` et `WeekNav`, déclarés **dans** `MyWeekPage.tsx` et importés par les autres pages ;
- `src/styles/main.scss` : une feuille unique de 1 166 lignes, qui contient le gabarit commun aux 56 fronts (beaucoup de classes inutilisées ici) et 76 classes de positionnement écrites à la main ;
- `src/mocks/api.ts` : l'API bouchonnée, qui reproduit les routes et le format d'erreur du backend ;
- `src/App.tsx` : contexte d'authentification, en-tête, routes. Les pages importent `useAuth` depuis `App.tsx`, ce qui crée un import circulaire.

**Vérifier** : `npm run build` se termine par `✓ built in …`.

**Capturer la référence visuelle** (outils de [A.5](#a5-les-outils-de-comparaison-visuelle-hors-dépôt)), front lancé :

```bash
cd ~/tp-react/outils && node shoot.cjs avant && node shoot.cjs avant2 && python3 diff.py avant avant2
```

**Commiter et pousser :**

```bash
git add -A
git commit -F- <<'EOF'
chore: import du front Emploi du temps fourni (état initial)

Copie à l'identique de frontends/timetable : pages, appels bouchonnés
(src/mocks) et feuille de style unique. Sert de point de départ au refactoring.
EOF
git push -u origin main
```

---

## Étape 2 — Mettre en place Storybook

**Objectif** : installer Storybook **avant** d'écrire le premier composant, pour que chacun soit développé, documenté et montré dans tous ses cas dès sa création.

**Pourquoi Storybook 10 et pas 11 ?** Storybook 11 exige TypeScript ≥ 5.9, alors que le projet est en 5.6. Passer à la 11 obligerait à changer la stack. N'utilise donc **pas** `npm create storybook@latest` : il installerait la 11 et ajouterait des fichiers d'exemple.

```bash
npm i -D storybook@^10.6.10 @storybook/react-vite@^10.6.10 @storybook/addon-docs@^10.6.10
```

Cette commande met à jour `package.json` et `package-lock.json`. Crée ensuite les fichiers ci-dessous. Pour `package.json`, ajoute les deux scripts `storybook` et `build-storybook` (le contenu complet attendu est donné).

#### `.dockerignore` — remplace entièrement

````text
node_modules
dist
storybook-static
docker-compose.yml
````

#### `.gitignore` — remplace entièrement

````text
node_modules
dist
storybook-static
````

#### `.storybook/main.ts` — nouveau

````ts
import type { StorybookConfig } from '@storybook/react-vite'

const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  // Chaque composant est autoporteur : ses stories sont rangées à côté de lui.
  stories: ['../src/**/*.stories.tsx'],
  addons: ['@storybook/addon-docs'],
  core: { disableTelemetry: true },
}

export default config
````

#### `.storybook/preview.ts` — nouveau

````ts
import type { Preview } from '@storybook/react-vite'
// Styles globaux (reset, typographie) : les styles propres à chaque composant sont importés par le composant lui-même.
import '../src/styles/main.scss'

const preview: Preview = {
  // Page de documentation générée pour chaque composant (props = contrat d'utilisation).
  tags: ['autodocs'],
  parameters: {
    controls: { expanded: true },
  },
}

export default preview
````

#### `package.json` — remplace entièrement

````json
{
  "name": "timetable",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "lint:styles": "sass --no-source-map src/styles/main.scss > /dev/null",
    "storybook": "storybook dev -p 6006",
    "build-storybook": "storybook build"
  },
  "dependencies": {
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "react-router": "^8.5.3"
  },
  "devDependencies": {
    "@storybook/addon-docs": "^10.6.10",
    "@storybook/react-vite": "^10.6.10",
    "@types/react": "^19.3.1",
    "@types/react-dom": "^19.3.0",
    "@vitejs/plugin-react": "^6.3.0",
    "sass": "^1.81.0",
    "storybook": "^10.6.10",
    "typescript": "~5.6.3",
    "vite": "^8.3.8"
  }
}
````


**Vérifier :**

```bash
npm run build-storybook     # attendu : « Storybook build completed successfully » (aucune story pour l'instant)
npm run build
```

**Commit :**

````text
chore: mise en place de Storybook

Storybook 10 (builder Vite) : la version 11 exige TypeScript >= 5.9,
la 10 garde la stack actuelle (TypeScript 5.6) intacte.
- stories rangées à côté de leur composant (src/**/*.stories.tsx)
- addon-docs : page de doc générée (contrat des props) pour chaque composant
- styles globaux chargés dans preview.ts
- scripts npm run storybook / build-storybook
````

---

## Étape 3 — Extraire les design tokens, supprimer le CSS mort

**Objectif** : préparer le découpage du CSS par composant.

1. Sortir les variables Sass de `main.scss` dans `styles/_tokens.scss`, un fichier qui ne produit aucune règle et que chaque composant pourra importer avec `@use`.
2. Supprimer le CSS **mort** : les classes du gabarit commun aux 56 fronts que ce front n'utilise pas, et trois règles sans effet visible :
   - `.field--inline` n'a pas de `display: flex`, donc ses `flex-direction` et `gap` ne font rien ;
   - `.small-input` est écrasée par `.field--inline input` (plus spécifique) ;
   - `.row--wrap` est inutile, car `.row` passe déjà à la ligne.

**Pourquoi maintenant ?** Pour savoir quel CSS déplacer dans chaque composant, il faut d'abord une feuille débarrassée de ce qui ne sert pas.

Pour vérifier qu'une classe est inutilisée avant de la supprimer : `grep -rn "nom-de-classe" src/pages src/App.tsx`.

`main.tsx` change aussi : la feuille globale doit être importée **avant** `App`, pour que les styles des composants (importés par `App`) passent après et gagnent à spécificité égale. Le script `lint:styles` compile désormais **tous** les `.scss`, puisqu'il y en aura un par composant.

#### `package.json` — remplace entièrement

````json
{
  "name": "timetable",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "lint:styles": "sass --no-source-map src:node_modules/.cache/lint-styles",
    "storybook": "storybook dev -p 6006",
    "build-storybook": "storybook build"
  },
  "dependencies": {
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "react-router": "^8.5.3"
  },
  "devDependencies": {
    "@storybook/addon-docs": "^10.6.10",
    "@storybook/react-vite": "^10.6.10",
    "@types/react": "^19.3.1",
    "@types/react-dom": "^19.3.0",
    "@vitejs/plugin-react": "^6.3.0",
    "sass": "^1.81.0",
    "storybook": "^10.6.10",
    "typescript": "~5.6.3",
    "vite": "^8.3.8"
  }
}
````

#### `src/styles/_tokens.scss` — nouveau

````scss
// ==========================================================================
// Design tokens : couleurs, typographie, espacements, rayons, ombres, points de rupture.
// Partagés par tous les composants : `@use '<chemin>/styles/tokens' as *;`
// Ce fichier ne produit aucune règle CSS (variables et mixins uniquement).
// ==========================================================================

@use 'sass:color';

// ---------- Couleurs ----------

$accent: #0369a1;
$accent-dark: color.adjust($accent, $lightness: -8%);
$accent-soft: color.mix($accent, #ffffff, 12%);

$text: #172033;
$text-muted: #5d667a;
$bg: #f6f7fb;
$surface: #ffffff;
$border: #e3e6ee;

$success: #15803d;
$success-soft: #e7f6ec;
$warning: #a16207;
$warning-soft: #fdf6e3;
$danger: #b91c1c;
$danger-soft: #fdecec;
$info: #1d4ed8;
$info-soft: #e8efff;

// ---------- Typographie ----------

$font: system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
$mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;

// ---------- Espacements ----------

$space-1: 0.25rem;
$space-2: 0.5rem;
$space-3: 0.75rem;
$space-4: 1rem;
$space-5: 1.5rem;
$space-6: 2rem;

// ---------- Formes ----------

$radius: 10px;
$radius-small: 6px;
$shadow: 0 1px 2px rgba(23, 32, 51, 0.06), 0 4px 16px rgba(23, 32, 51, 0.06);

// ---------- Points de rupture ----------

$breakpoint: 720px;

@mixin narrow {
  @media (max-width: $breakpoint) {
    @content;
  }
}

// ---------- Mises en page réutilisables ----------

/// Empile les enfants verticalement avec un espacement régulier.
@mixin stack($gap: $space-4) {
  display: flex;
  flex-direction: column;
  gap: $gap;
}
````

#### `src/styles/main.scss` — modification (diff)

Blocs de premier niveau à supprimer : `.toolbar`, `.section`, `.form-grid`, `.empty`, `progress.progress`, `.strong`, `.nowrap`, `.danger-text`, `.success-text`, `dl.details`, `.back-link`, `.num`, `.kpis`, `.kpi`, `.row--wrap`, `.small-input`. Le détail exact (lignes `-` à supprimer, lignes `+` à ajouter) est dans le diff ci-dessous.

<details><summary>Diff complet de <code>main.scss</code> pour cette étape</summary>

````diff
diff --git a/src/styles/main.scss b/src/styles/main.scss
index ade55c8..944e788 100644
--- a/src/styles/main.scss
+++ b/src/styles/main.scss
@@ -1,52 +1,11 @@
 // ==========================================================================
-// Emploi du temps — feuille de style unique, écrite à la main
-// Ordre : variables, reset, mise en page, éléments communs, puis une section par page.
+// Emploi du temps — styles globaux : reset et éléments HTML de base.
+// Les variables (couleurs, espacements…) sont dans _tokens.scss ; les styles
+// propres à un composant sont dans le fichier .scss de ce composant.
 // ==========================================================================
 
 @use 'sass:color';
-
-// ---------- Variables ----------
-
-$accent: #0369a1;
-$accent-dark: color.adjust($accent, $lightness: -8%);
-$accent-soft: color.mix($accent, #ffffff, 12%);
-
-$text: #172033;
-$text-muted: #5d667a;
-$bg: #f6f7fb;
-$surface: #ffffff;
-$border: #e3e6ee;
-
-$success: #15803d;
-$success-soft: #e7f6ec;
-$warning: #a16207;
-$warning-soft: #fdf6e3;
-$danger: #b91c1c;
-$danger-soft: #fdecec;
-$info: #1d4ed8;
-$info-soft: #e8efff;
-
-$font: system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
-$mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
-
-$space-1: 0.25rem;
-$space-2: 0.5rem;
-$space-3: 0.75rem;
-$space-4: 1rem;
-$space-5: 1.5rem;
-$space-6: 2rem;
-
-$radius: 10px;
-$radius-small: 6px;
-$shadow: 0 1px 2px rgba(23, 32, 51, 0.06), 0 4px 16px rgba(23, 32, 51, 0.06);
-
-$breakpoint: 720px;
-
-@mixin narrow {
-  @media (max-width: $breakpoint) {
-    @content;
-  }
-}
+@use 'tokens' as *;
 
 // ---------- Reset ----------
 
@@ -214,44 +173,12 @@ ul {
   &--between {
     justify-content: space-between;
   }
-
-  &--end {
-    justify-content: flex-end;
-  }
 }
 
 .grid {
   display: grid;
   gap: $space-4;
   grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
-
-  &--2 {
-    grid-template-columns: repeat(2, minmax(0, 1fr));
-
-    @include narrow {
-      grid-template-columns: 1fr;
-    }
-  }
-}
-
-.toolbar {
-  display: flex;
-  gap: $space-3;
-  align-items: flex-end;
-  flex-wrap: wrap;
-  margin-bottom: $space-5;
-
-  .field {
-    min-width: 160px;
-  }
-}
-
-.section {
-  margin-top: $space-6;
-
-  > h2 {
-    margin-bottom: $space-3;
-  }
 }
 
 // ---------- Éléments communs ----------
@@ -262,28 +189,6 @@ ul {
   border-radius: $radius;
   box-shadow: $shadow;
   padding: $space-5;
-
-  &--link {
-    text-decoration: none;
-    color: inherit;
-    display: block;
-    transition: border-color 0.15s, transform 0.15s;
-
-    &:hover {
-      border-color: $accent;
-      transform: translateY(-1px);
-    }
-  }
-
-  &__title {
-    font-weight: 600;
-    margin-bottom: $space-2;
-  }
-
-  &__meta {
-    color: $text-muted;
-    font-size: 0.875rem;
-  }
 }
 
 .btn {
@@ -380,30 +285,6 @@ ul {
     color: $text-muted;
     font-size: 0.8rem;
   }
-
-  &--inline {
-    flex-direction: row;
-    align-items: center;
-    gap: $space-2;
-
-    input {
-      width: auto;
-    }
-  }
-}
-
-.form-grid {
-  display: grid;
-  grid-template-columns: repeat(2, minmax(0, 1fr));
-  gap: $space-4;
-
-  .full {
-    grid-column: 1 / -1;
-  }
-
-  @include narrow {
-    grid-template-columns: 1fr;
-  }
 }
 
 .table-wrap {
@@ -542,73 +423,7 @@ ul {
   }
 }
 
-.empty {
-  text-align: center;
-  padding: $space-6 $space-4;
-  color: $text-muted;
-  background: $surface;
-  border: 1px dashed $border;
-  border-radius: $radius;
-}
-
 // barre de progression native : la largeur vient des attributs value / max (pas de style inline)
-progress.progress {
-  appearance: none;
-  -webkit-appearance: none;
-  display: block;
-  width: 100%;
-  height: 8px;
-  border: none;
-  border-radius: 999px;
-  background: $bg;
-  color: $accent;
-  overflow: hidden;
-
-  &::-webkit-progress-bar {
-    background: $bg;
-    border-radius: 999px;
-  }
-
-  &::-webkit-progress-value {
-    background: $accent;
-    border-radius: 999px;
-    transition: width 0.3s;
-  }
-
-  &::-moz-progress-bar {
-    background: $accent;
-    border-radius: 999px;
-  }
-
-  &--success {
-    color: $success;
-
-    &::-webkit-progress-value {
-      background: $success;
-    }
-
-    &::-moz-progress-bar {
-      background: $success;
-    }
-  }
-
-  &--danger {
-    color: $danger;
-
-    &::-webkit-progress-value {
-      background: $danger;
-    }
-
-    &::-moz-progress-bar {
-      background: $danger;
-    }
-  }
-
-  &--thick {
-    height: 14px;
-  }
-}
-
 .pagination {
   display: flex;
   align-items: center;
@@ -627,37 +442,6 @@ progress.progress {
   font-size: 0.85rem;
 }
 
-.strong {
-  font-weight: 600;
-}
-
-.nowrap {
-  white-space: nowrap;
-}
-
-.danger-text {
-  color: $danger;
-}
-
-.success-text {
-  color: $success;
-}
-
-dl.details {
-  display: grid;
-  grid-template-columns: max-content 1fr;
-  gap: $space-2 $space-5;
-  margin: 0;
-
-  dt {
-    color: $text-muted;
-  }
-
-  dd {
-    margin: 0;
-  }
-}
-
 // ---------- Page : Connexion ----------
 
 .login {
@@ -702,56 +486,8 @@ dl.details {
   margin: 0 auto;
 }
 
-.back-link {
-  display: inline-block;
-  margin-bottom: $space-4;
-  text-decoration: none;
-  color: $text-muted;
-
-  &:hover {
-    color: $accent;
-  }
-}
-
-
-.num {
-  text-align: right;
-  font-variant-numeric: tabular-nums;
-  white-space: nowrap;
-}
-
-.kpis {
-  display: grid;
-  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
-  gap: $space-4;
-  margin-bottom: $space-5;
-}
-
-.kpi {
-  background: $surface;
-  border: 1px solid $border;
-  border-radius: $radius;
-  box-shadow: $shadow;
-  padding: $space-4;
-
-  &__value {
-    font-size: 1.6rem;
-    font-weight: 700;
-    color: $accent-dark;
-  }
-
-  &__label {
-    color: $text-muted;
-    font-size: 0.85rem;
-  }
-}
-
 // ---------- Commun ----------
 
-.row--wrap {
-  flex-wrap: wrap;
-}
-
 .grid--3 {
   grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
 }
@@ -762,10 +498,6 @@ dl.details {
   margin: 0;
 }
 
-.small-input {
-  width: 80px;
-}
-
 // ---------- Grille de la semaine (12 px par quart d'heure, 8 h → 20 h) ----------
 
 $slot: 12px;
````

</details>

#### `src/main.tsx` — remplace entièrement

````tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Styles globaux en premier : les styles des composants (importés par App) passent après.
import './styles/main.scss'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
````


**Vérifier :**

```bash
npm run lint:styles && npm run build
cd ~/tp-react/outils && rm -rf apres && node shoot.cjs apres && python3 diff.py avant apres   # front relancé
```

**Commit :**

````text
refactor(styles): extraction des design tokens et suppression du CSS mort

- variables et mixins dans styles/_tokens.scss (aucune règle émise),
  réutilisables par chaque composant via @use
- suppression des classes du gabarit commun aux 56 applications qui ne
  servent pas ici (toolbar, kpi, details, back-link, form-grid…)
- suppression des règles sans effet visible : .field--inline (pas de
  display:flex), .small-input (écrasée par .field--inline input),
  .row--wrap (.row passe déjà à la ligne)
- main.scss chargé avant App pour que les styles des composants passent après
- lint:styles compile désormais tous les fichiers .scss

Rendu vérifié identique (captures avant/après de chaque page).
````

---

## Étapes 4 à 8 — La bibliothèque de composants

Ces cinq étapes créent les composants **par familles**. À chaque étape :

1. créer les composants de la famille, chacun dans **son dossier** : `Composant.tsx`, `Composant.scss` (seulement s'il a des styles, importé par le composant lui-même) et `Composant.stories.tsx` ;
2. y **déplacer tel quel** le CSS correspondant de `main.scss` ;
3. **migrer les pages** pour qu'elles utilisent ces composants ;
4. **supprimer** de `main.scss` les blocs déplacés ;
5. vérifier que le rendu est identique (captures), et que le build et Storybook passent.

**Contrat des composants** (c'est ce qui est noté sur la qualité des composants) :

- les props décrivent l'**intention** (`variant="danger"`, `tone="muted"`, `size="small"`), jamais la présentation ;
- **`className` et `style` ne sont jamais acceptés.** Quand un composant reprend les attributs natifs d'un élément HTML, on les retire avec `Omit<…, 'className' | 'style'>`. Une page ne peut donc pas porter de CSS : le typage l'en empêche ;
- les props sont commentées en JSDoc : Storybook (`addon-docs`) en fait une page de documentation, qui sert de contrat d'utilisation ;
- chaque story couvre un cas : variantes, désactivé, vide, erreur, valeurs limites.

Pendant ces étapes, **les bouchons restent en place** : c'est ce qui permet la comparaison pixel par pixel.

---

## Étape 4 — Composants de base

**Composants** : `Button`, `Badge`, `Alert`, `Loader`, `Text`, plus l'utilitaire `cx` (concaténation de classes) et un fichier `index.ts` qui exporte toute la bibliothèque.

À noter :

- `Button` a `type="button"` par défaut : un bouton dans un formulaire ne le soumet plus par accident ;
- `Alert` met `role="alert"` sur les erreurs (annoncées tout de suite aux lecteurs d'écran) et `role="status"` sur les autres messages ;
- `Text` remplace les classes `.muted` et `.small` qu'utilisaient les pages.

#### `src/utils/cx.ts` — nouveau

````ts
/** Concatène des noms de classes CSS en ignorant les valeurs fausses : cx('btn', small && 'btn--small'). */
export function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ')
}
````

#### `src/components/ui/index.ts` — nouveau

````ts
// Bibliothèque de composants génériques : aucun ne connaît le métier (emploi du temps, utilisateurs…).
export { Alert, type AlertProps } from './Alert/Alert'
export { Badge, type BadgeProps } from './Badge/Badge'
export { Button, type ButtonProps } from './Button/Button'
export { Loader, type LoaderProps } from './Loader/Loader'
export { Text, type TextProps } from './Text/Text'
````

#### `src/components/ui/Alert/Alert.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import './Alert.scss'

export interface AlertProps {
  /** `error` est annoncée immédiatement aux lecteurs d'écran (role="alert"), les autres poliment (role="status"). */
  tone: 'error' | 'success' | 'info' | 'warning'
  children: ReactNode
}

/** Message de retour à l'utilisateur : erreur, confirmation, information ou avertissement. */
export function Alert({ tone, children }: AlertProps) {
  return (
    <div className={`alert alert--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  )
}
````

#### `src/components/ui/Alert/Alert.scss` — nouveau

````scss
@use 'sass:color';
@use '../../../styles/tokens' as *;

.alert {
  padding: $space-3 $space-4;
  border-radius: $radius-small;
  margin-bottom: $space-4;
  border: 1px solid transparent;

  &--error {
    background: $danger-soft;
    border-color: color.adjust($danger, $lightness: 40%);
    color: $danger;
  }

  &--success {
    background: $success-soft;
    border-color: color.adjust($success, $lightness: 50%);
    color: $success;
  }

  &--info {
    background: $info-soft;
    border-color: color.adjust($info, $lightness: 40%);
    color: $info;
  }

  &--warning {
    background: $warning-soft;
    border-color: color.adjust($warning, $lightness: 45%);
    color: $warning;
  }
}
````

#### `src/components/ui/Alert/Alert.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Alert } from './Alert'

const meta = {
  title: 'UI/Alert',
  component: Alert,
  args: { tone: 'error', children: 'Email ou mot de passe incorrect' },
} satisfies Meta<typeof Alert>

export default meta
type Story = StoryObj<typeof meta>

export const ErrorTone: Story = {}

export const Success: Story = { args: { tone: 'success', children: 'Cours placé.' } }

export const Info: Story = { args: { tone: 'info', children: 'Les données sont enregistrées sur le serveur.' } }

export const Warning: Story = { args: { tone: 'warning', children: 'Reste 6 h à placer.' } }
````

#### `src/components/ui/Badge/Badge.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import { cx } from '../../../utils/cx'
import './Badge.scss'

export interface BadgeProps {
  /** Couleur sémantique de l'étiquette. */
  tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info'
  children: ReactNode
}

/** Petite étiquette arrondie placée à côté d'un texte (rôle, statut…). */
export function Badge({ tone = 'neutral', children }: BadgeProps) {
  return <span className={cx('badge', tone !== 'neutral' && `badge--${tone}`)}>{children}</span>
}
````

#### `src/components/ui/Badge/Badge.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.badge {
  display: inline-block;
  padding: 0.1rem 0.5rem;
  margin-left: $space-2;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  background: $bg;
  color: $text-muted;
  vertical-align: middle;
  white-space: nowrap;

  &:first-child {
    margin-left: 0;
  }

  &--accent {
    background: $accent-soft;
    color: $accent-dark;
  }

  &--success {
    background: $success-soft;
    color: $success;
  }

  &--warning {
    background: $warning-soft;
    color: $warning;
  }

  &--danger {
    background: $danger-soft;
    color: $danger;
  }

  &--info {
    background: $info-soft;
    color: $info;
  }
}
````

#### `src/components/ui/Badge/Badge.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from './Badge'

const meta = {
  title: 'UI/Badge',
  component: Badge,
  args: { children: 'admin' },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

export const Neutral: Story = {}

export const Accent: Story = { args: { tone: 'accent' } }

export const Success: Story = { args: { tone: 'success', children: 'actif' } }

export const Warning: Story = { args: { tone: 'warning', children: 'à placer' } }

export const Danger: Story = { args: { tone: 'danger', children: 'désactivé' } }

export const Info: Story = { args: { tone: 'info', children: 'enseignant' } }

/** Le badge prend une marge à gauche quand il suit un texte. */
export const AfterText: Story = {
  render: (args) => (
    <span>
      Admin Démo <Badge {...args} />
    </span>
  ),
  args: { tone: 'accent' },
}
````

#### `src/components/ui/Button/Button.tsx` — nouveau

````tsx
import type { ButtonHTMLAttributes } from 'react'
import { cx } from '../../../utils/cx'
import './Button.scss'

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'style'> {
  /** `primary` : action principale de l'écran · `danger` : action destructrice · `ghost` : action secondaire discrète. */
  variant?: 'default' | 'primary' | 'danger' | 'ghost'
  /** `small` : barres d'outils, tableaux, en-têtes. */
  size?: 'medium' | 'small'
}

/**
 * Bouton d'action. Accepte tous les attributs natifs d'un `<button>` (onClick, disabled, aria-label…),
 * sauf `className` et `style` : l'apparence passe uniquement par `variant` et `size`.
 * `type="button"` par défaut : préciser `type="submit"` pour valider un formulaire.
 */
export function Button({ variant = 'default', size = 'medium', type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cx('btn', variant !== 'default' && `btn--${variant}`, size === 'small' && 'btn--small')}
      {...props}
    />
  )
}
````

#### `src/components/ui/Button/Button.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: $space-2;
  padding: $space-2 $space-4;
  border: 1px solid $border;
  border-radius: $radius-small;
  background: $surface;
  cursor: pointer;
  font-weight: 500;
  text-decoration: none;
  color: $text;
  white-space: nowrap;

  &:hover:not(:disabled) {
    border-color: $accent;
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  &--primary {
    background: $accent;
    border-color: $accent;
    color: #ffffff;

    &:hover:not(:disabled) {
      background: $accent-dark;
      border-color: $accent-dark;
    }
  }

  &--danger {
    color: $danger;

    &:hover:not(:disabled) {
      border-color: $danger;
      background: $danger-soft;
    }
  }

  &--ghost {
    background: transparent;
  }

  &--small {
    padding: $space-1 $space-3;
    font-size: 0.85rem;
  }
}
````

#### `src/components/ui/Button/Button.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button } from './Button'

const meta = {
  title: 'UI/Button',
  component: Button,
  args: { children: 'Ajouter', onClick: fn() },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Primary: Story = { args: { variant: 'primary', children: 'Se connecter' } }

export const Danger: Story = { args: { variant: 'danger', children: 'Supprimer' } }

export const Ghost: Story = { args: { variant: 'ghost', children: 'Annuler' } }

export const Small: Story = { args: { size: 'small', children: 'Utiliser' } }

export const Disabled: Story = { args: { variant: 'primary', disabled: true, children: 'Placer' } }

/** Bouton à icône seule : `aria-label` obligatoire pour les lecteurs d'écran. */
export const IconOnly: Story = { args: { size: 'small', children: '→', 'aria-label': 'Semaine suivante' } }
````

#### `src/components/ui/Loader/Loader.tsx` — nouveau

````tsx
import './Loader.scss'

export interface LoaderProps {
  /** Texte affiché à côté de l'indicateur et lu par les lecteurs d'écran. */
  label?: string
}

/** Indicateur de chargement (spinner + texte), annoncé aux lecteurs d'écran (role="status"). */
export function Loader({ label = 'Chargement…' }: LoaderProps) {
  return (
    <div className="loading" role="status">
      {label}
    </div>
  )
}
````

#### `src/components/ui/Loader/Loader.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.loading {
  display: flex;
  align-items: center;
  gap: $space-3;
  color: $text-muted;
  padding: $space-5 0;

  &::before {
    content: '';
    width: 18px;
    height: 18px;
    border: 2px solid $border;
    border-top-color: $accent;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
````

#### `src/components/ui/Loader/Loader.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Loader } from './Loader'

const meta = {
  title: 'UI/Loader',
  component: Loader,
} satisfies Meta<typeof Loader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const CustomLabel: Story = { args: { label: 'Vérification des conflits…' } }
````

#### `src/components/ui/Text/Text.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import { cx } from '../../../utils/cx'
import './Text.scss'

export interface TextProps {
  /** Élément HTML rendu : `p` pour un paragraphe, `span` dans une ligne, `div` pour un bloc. */
  as?: 'p' | 'span' | 'div'
  /** `muted` : texte secondaire (aide, détail, compteur). */
  tone?: 'default' | 'muted'
  /** `small` : texte de détail. */
  size?: 'medium' | 'small'
  children: ReactNode
}

/** Texte courant avec ses variantes de couleur et de taille, sans classe CSS dans les pages. */
export function Text({ as: Tag = 'span', tone = 'default', size = 'medium', children }: TextProps) {
  const className = cx(tone === 'muted' && 'text--muted', size === 'small' && 'text--small')
  return <Tag className={className || undefined}>{children}</Tag>
}
````

#### `src/components/ui/Text/Text.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.text--muted {
  color: $text-muted;
}

.text--small {
  font-size: 0.85rem;
}
````

#### `src/components/ui/Text/Text.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Text } from './Text'

const meta = {
  title: 'UI/Text',
  component: Text,
  args: { children: "Le planning d'une promotion" },
} satisfies Meta<typeof Text>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Muted: Story = { args: { as: 'p', tone: 'muted' } }

export const Small: Story = { args: { size: 'small', children: 'Prof. Martin · Salle 201' } }

export const MutedSmall: Story = { args: { tone: 'muted', size: 'small', children: '— 120 places' } }
````

#### `src/styles/main.scss` — modification (diff)

Blocs de premier niveau à supprimer : `.btn`, `.badge`, `.alert`, `.loading`, `.muted`. Le détail exact (lignes `-` à supprimer, lignes `+` à ajouter) est dans le diff ci-dessous.

<details><summary>Diff complet de <code>main.scss</code> pour cette étape</summary>

````diff
diff --git a/src/styles/main.scss b/src/styles/main.scss
index 944e788..fccbd6c 100644
--- a/src/styles/main.scss
+++ b/src/styles/main.scss
@@ -191,60 +191,6 @@ ul {
   padding: $space-5;
 }
 
-.btn {
-  display: inline-flex;
-  align-items: center;
-  justify-content: center;
-  gap: $space-2;
-  padding: $space-2 $space-4;
-  border: 1px solid $border;
-  border-radius: $radius-small;
-  background: $surface;
-  cursor: pointer;
-  font-weight: 500;
-  text-decoration: none;
-  color: $text;
-  white-space: nowrap;
-
-  &:hover:not(:disabled) {
-    border-color: $accent;
-  }
-
-  &:disabled {
-    opacity: 0.55;
-    cursor: not-allowed;
-  }
-
-  &--primary {
-    background: $accent;
-    border-color: $accent;
-    color: #ffffff;
-
-    &:hover:not(:disabled) {
-      background: $accent-dark;
-      border-color: $accent-dark;
-    }
-  }
-
-  &--danger {
-    color: $danger;
-
-    &:hover:not(:disabled) {
-      border-color: $danger;
-      background: $danger-soft;
-    }
-  }
-
-  &--ghost {
-    background: transparent;
-  }
-
-  &--small {
-    padding: $space-1 $space-3;
-    font-size: 0.85rem;
-  }
-}
-
 .field {
   display: flex;
   flex-direction: column;
@@ -326,103 +272,6 @@ ul {
   }
 }
 
-.badge {
-  display: inline-block;
-  padding: 0.1rem 0.5rem;
-  margin-left: $space-2;
-  border-radius: 999px;
-  font-size: 0.75rem;
-  font-weight: 600;
-  background: $bg;
-  color: $text-muted;
-  vertical-align: middle;
-  white-space: nowrap;
-
-  &:first-child {
-    margin-left: 0;
-  }
-
-  &--accent {
-    background: $accent-soft;
-    color: $accent-dark;
-  }
-
-  &--success {
-    background: $success-soft;
-    color: $success;
-  }
-
-  &--warning {
-    background: $warning-soft;
-    color: $warning;
-  }
-
-  &--danger {
-    background: $danger-soft;
-    color: $danger;
-  }
-
-  &--info {
-    background: $info-soft;
-    color: $info;
-  }
-}
-
-.alert {
-  padding: $space-3 $space-4;
-  border-radius: $radius-small;
-  margin-bottom: $space-4;
-  border: 1px solid transparent;
-
-  &--error {
-    background: $danger-soft;
-    border-color: color.adjust($danger, $lightness: 40%);
-    color: $danger;
-  }
-
-  &--success {
-    background: $success-soft;
-    border-color: color.adjust($success, $lightness: 50%);
-    color: $success;
-  }
-
-  &--info {
-    background: $info-soft;
-    border-color: color.adjust($info, $lightness: 40%);
-    color: $info;
-  }
-
-  &--warning {
-    background: $warning-soft;
-    border-color: color.adjust($warning, $lightness: 45%);
-    color: $warning;
-  }
-}
-
-.loading {
-  display: flex;
-  align-items: center;
-  gap: $space-3;
-  color: $text-muted;
-  padding: $space-5 0;
-
-  &::before {
-    content: '';
-    width: 18px;
-    height: 18px;
-    border: 2px solid $border;
-    border-top-color: $accent;
-    border-radius: 50%;
-    animation: spin 0.8s linear infinite;
-  }
-}
-
-@keyframes spin {
-  to {
-    transform: rotate(360deg);
-  }
-}
-
 // barre de progression native : la largeur vient des attributs value / max (pas de style inline)
 .pagination {
   display: flex;
@@ -434,10 +283,6 @@ ul {
   font-size: 0.9rem;
 }
 
-.muted {
-  color: $text-muted;
-}
-
 .small {
   font-size: 0.85rem;
 }
````

</details>

#### `src/pages/BuildPage.tsx` — modification (diff)

Lignes commençant par `-` : à retirer. Lignes commençant par `+` : à ajouter.

````diff
diff --git a/src/pages/BuildPage.tsx b/src/pages/BuildPage.tsx
index f82c380..bca7033 100644
--- a/src/pages/BuildPage.tsx
+++ b/src/pages/BuildPage.tsx
@@ -1,4 +1,5 @@
 import { useEffect, useRef, useState } from 'react'
+import { Alert, Button } from '../components/ui'
 import { isoWeekOf, mockApi, mondayOf, type ApiError, type CheckDto, type CourseDto, type GroupDto, type RoomDto, type SubjectDto, type UserSummary } from '../mocks/api'
 import { WeekGrid, WeekNav } from './MyWeekPage'
 
@@ -95,7 +96,7 @@ export default function BuildPage() {
           <WeekNav week={week} setWeek={setWeek} />
         </div>
       </div>
-      {message && <div className="alert alert--success">{message}</div>}
+      {message && <Alert tone="success">{message}</Alert>}
       <div className="build-layout">
         <WeekGrid week={week} courses={list} onSelect={select} label={(c) => `${c.teacherName} · ${c.roomName}`} />
         <aside className="card stack">
@@ -106,16 +107,16 @@ export default function BuildPage() {
           <label className="field"><span>Début</span><input type="datetime-local" step={900} value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} /></label>
           <label className="field"><span>Fin</span><input type="datetime-local" step={900} value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} /></label>
           <div aria-live="polite">
-            {formError && <div className="alert alert--error">{formError}</div>}
-            {check && (check.ok ? <div className="alert alert--success">✓ Aucun conflit</div> : (
+            {formError && <Alert tone="error">{formError}</Alert>}
+            {check && (check.ok ? <Alert tone="success">✓ Aucun conflit</Alert> : (
               <ul className="conflicts">{check.conflicts.map((c) => <li key={c.code}><strong>{c.code}</strong> — {c.message}</li>)}</ul>
             ))}
           </div>
-          <button className="btn btn--primary" disabled={!check?.ok} onClick={save}>{editing ? 'Déplacer' : 'Placer'}</button>
+          <Button variant="primary" disabled={!check?.ok} onClick={save}>{editing ? 'Déplacer' : 'Placer'}</Button>
           {editing && (
             <div className="row">
-              <button className="btn btn--danger btn--small" onClick={remove}>Supprimer</button>
-              <button className="btn btn--ghost btn--small" onClick={() => setEditing(null)}>Annuler</button>
+              <Button variant="danger" size="small" onClick={remove}>Supprimer</Button>
+              <Button variant="ghost" size="small" onClick={() => setEditing(null)}>Annuler</Button>
             </div>
           )}
         </aside>
````

#### `src/pages/HoursPage.tsx` — modification (diff)

Lignes commençant par `-` : à retirer. Lignes commençant par `+` : à ajouter.

````diff
diff --git a/src/pages/HoursPage.tsx b/src/pages/HoursPage.tsx
index 925e507..30c891b 100644
--- a/src/pages/HoursPage.tsx
+++ b/src/pages/HoursPage.tsx
@@ -1,4 +1,5 @@
 import { useEffect, useState } from 'react'
+import { Alert, Loader, Text } from '../components/ui'
 import { mockApi, type ApiError, type GroupDto, type HoursDto } from '../mocks/api'
 
 export default function HoursPage() {
@@ -21,13 +22,13 @@ export default function HoursPage() {
         <h1>Volumes horaires</h1>
         <select value={groupId} onChange={(e) => setGroupId(e.target.value)} aria-label="Groupe">{groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
       </div>
-      {error && <div className="alert alert--error">{error}</div>}
-      {!list ? <div className="loading">Chargement…</div> : list.map((h) => (
+      {error && <Alert tone="error">{error}</Alert>}
+      {!list ? <Loader /> : list.map((h) => (
         <div key={h.subjectId} className="card stack stack--small">
           <div className="row row--between"><strong>{h.subjectName}</strong><span>{h.scheduledHours} h planifiées / {h.plannedHours} h prévues</span></div>
           <label className="small">Réalisé : {h.doneHours} h <progress className="hours-bar" value={h.doneHours} max={h.plannedHours} /></label>
           <label className="small">Planifié : <progress className="hours-bar hours-bar--planned" value={h.scheduledHours} max={h.plannedHours} /></label>
-          {h.scheduledHours < h.plannedHours && <span className="small muted">Reste {h.plannedHours - h.scheduledHours} h à placer.</span>}
+          {h.scheduledHours < h.plannedHours && <Text tone="muted" size="small">Reste {h.plannedHours - h.scheduledHours} h à placer.</Text>}
         </div>
       ))}
     </div>
````

#### `src/pages/LoginPage.tsx` — modification (diff)

Lignes commençant par `-` : à retirer. Lignes commençant par `+` : à ajouter.

````diff
diff --git a/src/pages/LoginPage.tsx b/src/pages/LoginPage.tsx
index be0d079..528668e 100644
--- a/src/pages/LoginPage.tsx
+++ b/src/pages/LoginPage.tsx
@@ -1,6 +1,7 @@
 import { useState, type FormEvent } from 'react'
 import { useNavigate } from 'react-router'
 import { useAuth } from '../App'
+import { Alert, Badge, Button, Text } from '../components/ui'
 import { mockApi, type ApiError } from '../mocks/api'
 
 export default function LoginPage() {
@@ -31,9 +32,9 @@ export default function LoginPage() {
     <div className="login">
       <div className="login__card card">
         <h1 className="login__title">Emploi du temps</h1>
-        <p className="muted">Le planning d'une promotion</p>
+        <Text as="p" tone="muted">Le planning d'une promotion</Text>
 
-        {error && <div className="alert alert--error">{error}</div>}
+        {error && <Alert tone="error">{error}</Alert>}
 
         <form className="stack" onSubmit={onSubmit}>
           <label className="field">
@@ -44,9 +45,9 @@ export default function LoginPage() {
             <span>Mot de passe</span>
             <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
           </label>
-          <button className="btn btn--primary" type="submit" disabled={loading}>
+          <Button variant="primary" type="submit" disabled={loading}>
             {loading ? 'Connexion…' : 'Se connecter'}
-          </button>
+          </Button>
         </form>
 
         <div className="login__demo">
@@ -65,30 +66,30 @@ export default function LoginPage() {
                 <tr key={a.email}>
                   <td>
                     {a.displayName}
-                    {a.role === 'ADMIN' && <span className="badge badge--accent">admin</span>}
-                    {a.note && <div className="muted small">{a.note}</div>}
+                    {a.role === 'ADMIN' && <Badge tone="accent">admin</Badge>}
+                    {a.note && <Text as="div" tone="muted" size="small">{a.note}</Text>}
                   </td>
                   <td>{a.email}</td>
                   <td>
                     <code>{a.password}</code>
                   </td>
                   <td>
-                    <button
-                      type="button"
-                      className="btn btn--ghost btn--small"
+                    <Button
+                      variant="ghost"
+                      size="small"
                       onClick={() => {
                         setEmail(a.email)
                         setPassword(a.password)
                       }}
                     >
                       Utiliser
-                    </button>
+                    </Button>
                   </td>
                 </tr>
               ))}
             </tbody>
           </table>
-          <p className="muted small">Données en mémoire : elles sont réinitialisées à chaque rechargement de la page.</p>
+          <Text as="p" tone="muted" size="small">Données en mémoire : elles sont réinitialisées à chaque rechargement de la page.</Text>
         </div>
       </div>
     </div>
````

#### `src/pages/MyWeekPage.tsx` — modification (diff)

Lignes commençant par `-` : à retirer. Lignes commençant par `+` : à ajouter.

````diff
diff --git a/src/pages/MyWeekPage.tsx b/src/pages/MyWeekPage.tsx
index 31d490b..186342f 100644
--- a/src/pages/MyWeekPage.tsx
+++ b/src/pages/MyWeekPage.tsx
@@ -1,4 +1,5 @@
 import { useEffect, useState } from 'react'
+import { Alert, Button, Loader, Text } from '../components/ui'
 import { isoWeekOf, mockApi, mondayOf, shiftWeek, type ApiError, type CourseDto } from '../mocks/api'
 
 const FIRST_HOUR = 8
@@ -32,7 +33,7 @@ export function WeekGrid({ week, courses, onSelect, label }: { week: string; cou
                 return (
                   <button key={c.id} role="row" type="button" className={`course course--top-${top} course--span-${span}${c.past ? ' course--past' : ''}`} onClick={() => onSelect?.(c)} aria-label={text} title={text}>
                     <strong>{c.subjectName}</strong>
-                    <span className="small">{label(c)}</span>
+                    <Text size="small">{label(c)}</Text>
                   </button>
                 )
               })}
@@ -47,10 +48,10 @@ export function WeekGrid({ week, courses, onSelect, label }: { week: string; cou
 export function WeekNav({ week, setWeek }: { week: string; setWeek: (w: string) => void }) {
   return (
     <div className="row">
-      <button className="btn btn--small" onClick={() => setWeek(shiftWeek(week, -1))} aria-label="Semaine précédente">←</button>
+      <Button size="small" onClick={() => setWeek(shiftWeek(week, -1))} aria-label="Semaine précédente">←</Button>
       <strong>{week} · {mondayOf(week).toLocaleDateString('fr-FR')}</strong>
-      <button className="btn btn--small" onClick={() => setWeek(shiftWeek(week, 1))} aria-label="Semaine suivante">→</button>
-      <button className="btn btn--ghost btn--small" onClick={() => setWeek(isoWeekOf(new Date()))}>Aujourd'hui</button>
+      <Button size="small" onClick={() => setWeek(shiftWeek(week, 1))} aria-label="Semaine suivante">→</Button>
+      <Button variant="ghost" size="small" onClick={() => setWeek(isoWeekOf(new Date()))}>Aujourd'hui</Button>
     </div>
   )
 }
@@ -77,10 +78,10 @@ export default function MyWeekPage() {
         <h1>Ma semaine</h1>
         <WeekNav week={week} setWeek={setWeek} />
       </div>
-      {error && <div className="alert alert--error">{error}</div>}
-      {!list ? <div className="loading">Chargement…</div> : (
+      {error && <Alert tone="error">{error}</Alert>}
+      {!list ? <Loader /> : (
         <>
-          {list.length === 0 && <p className="muted">Aucun cours cette semaine.</p>}
+          {list.length === 0 && <Text as="p" tone="muted">Aucun cours cette semaine.</Text>}
           <WeekGrid week={week} courses={list} label={(c) => (teacher ? `${c.groupName} · ${c.roomName}` : `${c.teacherName} · ${c.roomName}`)} />
         </>
       )}
````

#### `src/pages/ReferencePage.tsx` — modification (diff)

Lignes commençant par `-` : à retirer. Lignes commençant par `+` : à ajouter.

````diff
diff --git a/src/pages/ReferencePage.tsx b/src/pages/ReferencePage.tsx
index e114886..d54a309 100644
--- a/src/pages/ReferencePage.tsx
+++ b/src/pages/ReferencePage.tsx
@@ -1,4 +1,5 @@
 import { useEffect, useState } from 'react'
+import { Alert, Button, Text } from '../components/ui'
 import { mockApi, type ApiError, type GroupDto, type RoomDto, type SubjectDto, type UserSummary } from '../mocks/api'
 
 type Person = UserSummary & { teacher: boolean }
@@ -38,33 +39,33 @@ export default function ReferencePage() {
   return (
     <div className="stack">
       <h1>Référentiel</h1>
-      {message && <div className="alert alert--success">{message}</div>}
-      {error && <div className="alert alert--error">{error}</div>}
+      {message && <Alert tone="success">{message}</Alert>}
+      {error && <Alert tone="error">{error}</Alert>}
       <div className="grid grid--3">
         <section className="card stack">
           <h2>Salles</h2>
-          <ul className="plain-list">{rooms.map((r) => <li key={r.id}>{r.name} <span className="small muted">— {r.capacity} places</span></li>)}</ul>
+          <ul className="plain-list">{rooms.map((r) => <li key={r.id}>{r.name} <Text tone="muted" size="small">— {r.capacity} places</Text></li>)}</ul>
           <input placeholder="Nom" value={room.name} onChange={(e) => setRoom({ ...room, name: e.target.value })} aria-label="Nom de la salle" />
           <label className="field--inline">Capacité <input className="small-input" type="number" min={1} value={room.capacity} onChange={(e) => setRoom({ ...room, capacity: Number(e.target.value) })} /></label>
-          <button className="btn" onClick={() => run(() => mockApi.createRoom(room.name, room.capacity), 'Salle ajoutée.')}>Ajouter</button>
+          <Button onClick={() => run(() => mockApi.createRoom(room.name, room.capacity), 'Salle ajoutée.')}>Ajouter</Button>
         </section>
         <section className="card stack">
           <h2>Groupes</h2>
-          <ul className="plain-list">{groups.map((g) => <li key={g.id}>{g.name} <span className="small muted">— effectif {g.size}, {g.enrolled} inscrits</span></li>)}</ul>
+          <ul className="plain-list">{groups.map((g) => <li key={g.id}>{g.name} <Text tone="muted" size="small">— effectif {g.size}, {g.enrolled} inscrits</Text></li>)}</ul>
           <input placeholder="Nom" value={group.name} onChange={(e) => setGroup({ ...group, name: e.target.value })} aria-label="Nom du groupe" />
           <label className="field--inline">Effectif <input className="small-input" type="number" min={1} value={group.size} onChange={(e) => setGroup({ ...group, size: Number(e.target.value) })} /></label>
           <div className="row row--wrap">
             {people.filter((p) => !p.teacher).map((p) => <label key={p.id} className="field--inline"><input type="checkbox" checked={group.studentIds.includes(p.id)} onChange={(e) => setGroup({ ...group, studentIds: e.target.checked ? [...group.studentIds, p.id] : group.studentIds.filter((x) => x !== p.id) })} /> {p.displayName}</label>)}
           </div>
-          <button className="btn" onClick={() => run(() => mockApi.createGroup(group.name, group.size, group.studentIds), 'Groupe ajouté.')}>Ajouter</button>
+          <Button onClick={() => run(() => mockApi.createGroup(group.name, group.size, group.studentIds), 'Groupe ajouté.')}>Ajouter</Button>
         </section>
         <section className="card stack">
           <h2>Matières</h2>
-          <ul className="plain-list">{subjects.map((s) => <li key={s.id}>{s.name} <span className="small muted">— {s.groupName}, {s.plannedHours} h</span></li>)}</ul>
+          <ul className="plain-list">{subjects.map((s) => <li key={s.id}>{s.name} <Text tone="muted" size="small">— {s.groupName}, {s.plannedHours} h</Text></li>)}</ul>
           <input placeholder="Nom" value={subject.name} onChange={(e) => setSubject({ ...subject, name: e.target.value })} aria-label="Nom de la matière" />
           <label className="field--inline">Heures prévues <input className="small-input" type="number" min={1} value={subject.plannedHours} onChange={(e) => setSubject({ ...subject, plannedHours: Number(e.target.value) })} /></label>
           <select value={subject.groupId} onChange={(e) => setSubject({ ...subject, groupId: e.target.value })} aria-label="Groupe"><option value="">— groupe —</option>{groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
-          <button className="btn" onClick={() => run(() => mockApi.createSubject(subject.name, subject.plannedHours, subject.groupId), 'Matière ajoutée.')}>Ajouter</button>
+          <Button onClick={() => run(() => mockApi.createSubject(subject.name, subject.plannedHours, subject.groupId), 'Matière ajoutée.')}>Ajouter</Button>
         </section>
       </div>
     </div>
````

#### `src/pages/ViewPage.tsx` — modification (diff)

Lignes commençant par `-` : à retirer. Lignes commençant par `+` : à ajouter.

````diff
diff --git a/src/pages/ViewPage.tsx b/src/pages/ViewPage.tsx
index b63fd0f..3a3d9ff 100644
--- a/src/pages/ViewPage.tsx
+++ b/src/pages/ViewPage.tsx
@@ -1,4 +1,5 @@
 import { useEffect, useState } from 'react'
+import { Alert } from '../components/ui'
 import { isoWeekOf, mockApi, type ApiError, type CourseDto, type GroupDto, type RoomDto, type UserSummary } from '../mocks/api'
 import { WeekGrid, WeekNav } from './MyWeekPage'
 
@@ -46,7 +47,7 @@ export default function ViewPage() {
         </select>
         <select value={target} onChange={(e) => setTarget(e.target.value)} aria-label="Sélection">{options.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select>
       </div>
-      {error && <div className="alert alert--error">{error}</div>}
+      {error && <Alert tone="error">{error}</Alert>}
       <WeekGrid week={week} courses={list} label={(c) => kind === 'groupId' ? `${c.teacherName} · ${c.roomName}` : kind === 'roomId' ? `${c.groupName} · ${c.teacherName}` : `${c.groupName} · ${c.roomName}`} />
     </div>
   )
````

#### `src/App.tsx` — modification (diff)

Lignes commençant par `-` : à retirer. Lignes commençant par `+` : à ajouter.

````diff
diff --git a/src/App.tsx b/src/App.tsx
index 9b0b194..cf1ef07 100644
--- a/src/App.tsx
+++ b/src/App.tsx
@@ -1,5 +1,6 @@
 import { createContext, useContext, useState, type ReactNode } from 'react'
 import { BrowserRouter, Navigate, NavLink, Route, Routes } from 'react-router'
+import { Badge, Button } from './components/ui'
 import { mockApi, type UserDto } from './mocks/api'
 import BuildPage from './pages/BuildPage'
 import HoursPage from './pages/HoursPage'
@@ -55,8 +56,8 @@ function Layout({ children }: { children: ReactNode }) {
         </nav>
         <div className="app-header__user">
           <span className="app-header__name">{user.displayName}</span>
-          {user.role === 'ADMIN' && <span className="badge badge--accent">admin</span>}
-          <button className="btn btn--ghost btn--small" onClick={logout}>Déconnexion</button>
+          {user.role === 'ADMIN' && <Badge tone="accent">admin</Badge>}
+          <Button variant="ghost" size="small" onClick={logout}>Déconnexion</Button>
         </div>
       </header>
       <main className="app-main">{children}</main>
````


**Vérifier :**

```bash
npx tsc -b && npm run build && npm run build-storybook
cd ~/tp-react/outils && rm -rf apres && node shoot.cjs apres && python3 diff.py avant apres
```

Dans Storybook (`npm run storybook`, http://localhost:6006), ouvre *UI › Button* : chaque story s'affiche, l'onglet **Docs** liste les props avec leurs commentaires, et le panneau **Actions** enregistre les clics.

**Commit :**

````text
feat(ui): composants de base Button, Badge, Alert, Loader, Text

Chaque composant est autoporteur (Composant.tsx + Composant.scss +
Composant.stories.tsx) et reprend à l'identique les styles d'origine,
retirés de main.scss.

Contrat : les props décrivent l'intention (variant, tone, size), jamais
la présentation ; className et style ne sont pas acceptés, ce qui
empêche les pages de porter du CSS.
Accessibilité : Alert d'erreur en role=alert, Loader en role=status,
Button en type=button par défaut.

Pages migrées vers ces composants, rendu vérifié identique.
````

---

## Étape 5 — Composants de formulaire

**Composants** : `Field` (libellé + contrôle + aide / erreur), `Select` (piloté par un tableau d'options), `Checkbox`.

À noter :

- `Field inline` reproduit **le rendu réel** de l'ancienne classe `.field--inline` (libellé et champ sur la même ligne, champ non habillé), et non ce qu'elle était censée faire : on ne change pas le visuel ;
- `Select` et `Checkbox` n'ont pas de `.scss` : ils n'ont pas de style propre. Dans un `Field`, le `<select>` prend le style des champs ;
- `onChange` reçoit directement la valeur (`string` pour `Select`, `boolean` pour `Checkbox`) : les pages n'écrivent plus `e.target.value`.

#### `src/components/ui/index.ts` — remplace entièrement

````ts
// Bibliothèque de composants génériques : aucun ne connaît le métier (emploi du temps, utilisateurs…).
export { Alert, type AlertProps } from './Alert/Alert'
export { Badge, type BadgeProps } from './Badge/Badge'
export { Button, type ButtonProps } from './Button/Button'
export { Checkbox, type CheckboxProps } from './Checkbox/Checkbox'
export { Field, type FieldProps } from './Field/Field'
export { Loader, type LoaderProps } from './Loader/Loader'
export { Select, type SelectOption, type SelectProps } from './Select/Select'
export { Text, type TextProps } from './Text/Text'
````

#### `src/components/ui/Checkbox/Checkbox.tsx` — nouveau

````tsx
export interface CheckboxProps {
  /** Texte affiché après la case. */
  label: string
  checked: boolean
  /** Reçoit directement le nouvel état coché. */
  onChange: (checked: boolean) => void
  disabled?: boolean
}

/** Case à cocher avec son libellé cliquable. */
export function Checkbox({ label, checked, onChange, disabled }: CheckboxProps) {
  return (
    <label>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} /> {label}
    </label>
  )
}
````

#### `src/components/ui/Checkbox/Checkbox.stories.tsx` — nouveau

````tsx
import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Checkbox, type CheckboxProps } from './Checkbox'

function Controlled(args: CheckboxProps) {
  const [checked, setChecked] = useState(args.checked)
  return <Checkbox {...args} checked={checked} onChange={(c) => { setChecked(c); args.onChange(c) }} />
}

const meta = {
  title: 'UI/Checkbox',
  component: Checkbox,
  render: Controlled,
  args: { label: 'Léa Étudiante', checked: false, onChange: fn() },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

export const Unchecked: Story = {}

export const Checked: Story = { args: { checked: true } }

export const Disabled: Story = { args: { disabled: true } }
````

#### `src/components/ui/Field/Field.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import './Field.scss'

export interface FieldProps {
  /** Libellé du champ : il est relié au contrôle (le tout est un `<label>`). */
  label: string
  /** Le contrôle saisi : `<input>`, `<Select>`, `<textarea>`… */
  children: ReactNode
  /** Message d'aide affiché sous le contrôle. */
  hint?: string
  /** Message d'erreur affiché sous le contrôle (remplace visuellement l'aide). */
  error?: string
  /** Libellé et contrôle sur la même ligne, sans habillage (petits nombres, cases à cocher). */
  inline?: boolean
}

/**
 * Champ de formulaire : libellé + contrôle (+ aide / erreur).
 * En mode empilé (par défaut), le contrôle reçoit l'habillage commun (bordure, focus, pleine largeur).
 */
export function Field({ label, children, hint, error, inline = false }: FieldProps) {
  if (inline) {
    return (
      <label>
        {label} {children}
      </label>
    )
  }
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {error ? <small className="field__error">{error}</small> : hint && <small className="field__hint">{hint}</small>}
    </label>
  )
}
````

#### `src/components/ui/Field/Field.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.field {
  display: flex;
  flex-direction: column;
  gap: $space-1;

  > span {
    font-size: 0.85rem;
    font-weight: 500;
    color: $text-muted;
  }

  input,
  select,
  textarea {
    padding: $space-2 $space-3;
    border: 1px solid $border;
    border-radius: $radius-small;
    background: $surface;
    width: 100%;

    &:focus {
      outline: 2px solid $accent-soft;
      border-color: $accent;
    }
  }

  textarea {
    min-height: 90px;
    resize: vertical;
  }

  &__error {
    color: $danger;
    font-size: 0.8rem;
  }

  &__hint {
    color: $text-muted;
    font-size: 0.8rem;
  }
}
````

#### `src/components/ui/Field/Field.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Select } from '../Select/Select'
import { Field } from './Field'

const meta = {
  title: 'UI/Field',
  component: Field,
  args: { label: 'Email', children: <input type="email" defaultValue="admin@example.com" /> },
  decorators: [(Story) => <div style={{ maxWidth: 320 }}><Story /></div>],
} satisfies Meta<typeof Field>

export default meta
type Story = StoryObj<typeof meta>

export const TextInput: Story = {}

export const WithHint: Story = {
  args: { label: 'Mot de passe', hint: '8 à 100 caractères', children: <input type="password" /> },
}

export const WithError: Story = {
  args: { label: 'Nom affiché', error: 'ne doit pas être vide', children: <input /> },
}

export const WithSelect: Story = {
  args: {
    label: 'Salle',
    children: <Select value="" onChange={() => undefined} placeholder="—" options={[{ value: 'r1', label: 'Amphi 4 (120 pl.)' }]} />,
  },
}

export const DateTime: Story = {
  args: { label: 'Début', children: <input type="datetime-local" step={900} defaultValue="2026-12-14T09:00" /> },
}

/** Libellé et contrôle sur la même ligne, contrôle non habillé. */
export const Inline: Story = {
  args: { label: 'Capacité', inline: true, children: <input type="number" min={1} defaultValue={30} /> },
}
````

#### `src/components/ui/Select/Select.tsx` — nouveau

````tsx
import type { SelectHTMLAttributes } from 'react'

export interface SelectOption {
  value: string
  label: string
}

export interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className' | 'style' | 'value' | 'onChange' | 'children'> {
  /** Valeur sélectionnée (`''` = aucune). */
  value: string
  options: SelectOption[]
  /** Reçoit directement la valeur choisie. */
  onChange: (value: string) => void
  /** Si fourni, ajoute en tête une option vide portant ce texte (« — », « — groupe — »). */
  placeholder?: string
}

/**
 * Liste déroulante native pilotée par un tableau d'options.
 * Sans habillage propre : dans un `<Field>`, elle prend le style des champs ; seule (barre d'outils), le style natif.
 * Hors d'un `<Field>`, donner un `aria-label`.
 */
export function Select({ value, options, onChange, placeholder, ...props }: SelectProps) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} {...props}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  )
}
````

#### `src/components/ui/Select/Select.stories.tsx` — nouveau

````tsx
import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Select, type SelectProps } from './Select'

const groups = [
  { value: 'g1', label: 'TD1 (28)' },
  { value: 'g2', label: 'TD2 (30)' },
]

/** Garde la valeur choisie dans l'état local pour que la story soit manipulable. */
function Controlled(args: SelectProps) {
  const [value, setValue] = useState(args.value)
  return <Select {...args} value={value} onChange={(v) => { setValue(v); args.onChange(v) }} />
}

const meta = {
  title: 'UI/Select',
  component: Select,
  render: Controlled,
  args: { value: 'g1', options: groups, onChange: fn(), 'aria-label': 'Groupe' },
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithPlaceholder: Story = { args: { value: '', placeholder: '— groupe —' } }

export const Empty: Story = { args: { value: '', options: [], placeholder: '—' } }

export const Disabled: Story = { args: { disabled: true } }
````

#### `src/styles/main.scss` — modification (diff)

Blocs de premier niveau à supprimer : `.field`. Le détail exact (lignes `-` à supprimer, lignes `+` à ajouter) est dans le diff ci-dessous.

<details><summary>Diff complet de <code>main.scss</code> pour cette étape</summary>

````diff
diff --git a/src/styles/main.scss b/src/styles/main.scss
index fccbd6c..5b892e3 100644
--- a/src/styles/main.scss
+++ b/src/styles/main.scss
@@ -191,48 +191,6 @@ ul {
   padding: $space-5;
 }
 
-.field {
-  display: flex;
-  flex-direction: column;
-  gap: $space-1;
-
-  > span {
-    font-size: 0.85rem;
-    font-weight: 500;
-    color: $text-muted;
-  }
-
-  input,
-  select,
-  textarea {
-    padding: $space-2 $space-3;
-    border: 1px solid $border;
-    border-radius: $radius-small;
-    background: $surface;
-    width: 100%;
-
-    &:focus {
-      outline: 2px solid $accent-soft;
-      border-color: $accent;
-    }
-  }
-
-  textarea {
-    min-height: 90px;
-    resize: vertical;
-  }
-
-  &__error {
-    color: $danger;
-    font-size: 0.8rem;
-  }
-
-  &__hint {
-    color: $text-muted;
-    font-size: 0.8rem;
-  }
-}
-
 .table-wrap {
   overflow-x: auto;
 }
````

</details>

#### `src/pages/BuildPage.tsx` — modification (diff)

Lignes commençant par `-` : à retirer. Lignes commençant par `+` : à ajouter.

````diff
diff --git a/src/pages/BuildPage.tsx b/src/pages/BuildPage.tsx
index bca7033..a48b056 100644
--- a/src/pages/BuildPage.tsx
+++ b/src/pages/BuildPage.tsx
@@ -1,5 +1,5 @@
 import { useEffect, useRef, useState } from 'react'
-import { Alert, Button } from '../components/ui'
+import { Alert, Button, Field, Select } from '../components/ui'
 import { isoWeekOf, mockApi, mondayOf, type ApiError, type CheckDto, type CourseDto, type GroupDto, type RoomDto, type SubjectDto, type UserSummary } from '../mocks/api'
 import { WeekGrid, WeekNav } from './MyWeekPage'
 
@@ -92,7 +92,7 @@ export default function BuildPage() {
       <div className="page-header">
         <h1>Construction</h1>
         <div className="row">
-          <select value={groupId} onChange={(e) => setGroupId(e.target.value)} aria-label="Groupe">{groups.map((g) => <option key={g.id} value={g.id}>{g.name} ({g.size})</option>)}</select>
+          <Select value={groupId} onChange={setGroupId} options={groups.map((g) => ({ value: g.id, label: `${g.name} (${g.size})` }))} aria-label="Groupe" />
           <WeekNav week={week} setWeek={setWeek} />
         </div>
       </div>
@@ -101,11 +101,11 @@ export default function BuildPage() {
         <WeekGrid week={week} courses={list} onSelect={select} label={(c) => `${c.teacherName} · ${c.roomName}`} />
         <aside className="card stack">
           <h2>{editing ? 'Modifier le cours' : 'Placer un cours'}</h2>
-          <label className="field"><span>Matière</span><select value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value })}><option value="">—</option>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.plannedHours} h)</option>)}</select></label>
-          <label className="field"><span>Enseignant</span><select value={form.teacherId} onChange={(e) => setForm({ ...form, teacherId: e.target.value })}><option value="">—</option>{teachers.map((t) => <option key={t.id} value={t.id}>{t.displayName}</option>)}</select></label>
-          <label className="field"><span>Salle</span><select value={form.roomId} onChange={(e) => setForm({ ...form, roomId: e.target.value })}><option value="">—</option>{rooms.map((r) => <option key={r.id} value={r.id}>{r.name} ({r.capacity} pl.)</option>)}</select></label>
-          <label className="field"><span>Début</span><input type="datetime-local" step={900} value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} /></label>
-          <label className="field"><span>Fin</span><input type="datetime-local" step={900} value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} /></label>
+          <Field label="Matière"><Select value={form.subjectId} onChange={(subjectId) => setForm({ ...form, subjectId })} placeholder="—" options={subjects.map((s) => ({ value: s.id, label: `${s.name} (${s.plannedHours} h)` }))} /></Field>
+          <Field label="Enseignant"><Select value={form.teacherId} onChange={(teacherId) => setForm({ ...form, teacherId })} placeholder="—" options={teachers.map((t) => ({ value: t.id, label: t.displayName }))} /></Field>
+          <Field label="Salle"><Select value={form.roomId} onChange={(roomId) => setForm({ ...form, roomId })} placeholder="—" options={rooms.map((r) => ({ value: r.id, label: `${r.name} (${r.capacity} pl.)` }))} /></Field>
+          <Field label="Début"><input type="datetime-local" step={900} value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} /></Field>
+          <Field label="Fin"><input type="datetime-local" step={900} value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} /></Field>
           <div aria-live="polite">
             {formError && <Alert tone="error">{formError}</Alert>}
             {check && (check.ok ? <Alert tone="success">✓ Aucun conflit</Alert> : (
````

#### `src/pages/HoursPage.tsx` — modification (diff)

Lignes commençant par `-` : à retirer. Lignes commençant par `+` : à ajouter.

````diff
diff --git a/src/pages/HoursPage.tsx b/src/pages/HoursPage.tsx
index 30c891b..a6cee00 100644
--- a/src/pages/HoursPage.tsx
+++ b/src/pages/HoursPage.tsx
@@ -1,5 +1,5 @@
 import { useEffect, useState } from 'react'
-import { Alert, Loader, Text } from '../components/ui'
+import { Alert, Loader, Select, Text } from '../components/ui'
 import { mockApi, type ApiError, type GroupDto, type HoursDto } from '../mocks/api'
 
 export default function HoursPage() {
@@ -20,7 +20,7 @@ export default function HoursPage() {
     <div className="narrow-page stack">
       <div className="page-header">
         <h1>Volumes horaires</h1>
-        <select value={groupId} onChange={(e) => setGroupId(e.target.value)} aria-label="Groupe">{groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
+        <Select value={groupId} onChange={setGroupId} options={groups.map((g) => ({ value: g.id, label: g.name }))} aria-label="Groupe" />
       </div>
       {error && <Alert tone="error">{error}</Alert>}
       {!list ? <Loader /> : list.map((h) => (
````

#### `src/pages/LoginPage.tsx` — modification (diff)

Lignes commençant par `-` : à retirer. Lignes commençant par `+` : à ajouter.

````diff
diff --git a/src/pages/LoginPage.tsx b/src/pages/LoginPage.tsx
index 528668e..0abe5e1 100644
--- a/src/pages/LoginPage.tsx
+++ b/src/pages/LoginPage.tsx
@@ -1,7 +1,7 @@
 import { useState, type FormEvent } from 'react'
 import { useNavigate } from 'react-router'
 import { useAuth } from '../App'
-import { Alert, Badge, Button, Text } from '../components/ui'
+import { Alert, Badge, Button, Field, Text } from '../components/ui'
 import { mockApi, type ApiError } from '../mocks/api'
 
 export default function LoginPage() {
@@ -37,14 +37,12 @@ export default function LoginPage() {
         {error && <Alert tone="error">{error}</Alert>}
 
         <form className="stack" onSubmit={onSubmit}>
-          <label className="field">
-            <span>Email</span>
+          <Field label="Email">
             <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
-          </label>
-          <label className="field">
-            <span>Mot de passe</span>
+          </Field>
+          <Field label="Mot de passe">
             <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
-          </label>
+          </Field>
           <Button variant="primary" type="submit" disabled={loading}>
             {loading ? 'Connexion…' : 'Se connecter'}
           </Button>
````

#### `src/pages/ReferencePage.tsx` — modification (diff)

Lignes commençant par `-` : à retirer. Lignes commençant par `+` : à ajouter.

````diff
diff --git a/src/pages/ReferencePage.tsx b/src/pages/ReferencePage.tsx
index d54a309..72548cf 100644
--- a/src/pages/ReferencePage.tsx
+++ b/src/pages/ReferencePage.tsx
@@ -1,5 +1,5 @@
 import { useEffect, useState } from 'react'
-import { Alert, Button, Text } from '../components/ui'
+import { Alert, Button, Checkbox, Field, Select, Text } from '../components/ui'
 import { mockApi, type ApiError, type GroupDto, type RoomDto, type SubjectDto, type UserSummary } from '../mocks/api'
 
 type Person = UserSummary & { teacher: boolean }
@@ -46,16 +46,16 @@ export default function ReferencePage() {
           <h2>Salles</h2>
           <ul className="plain-list">{rooms.map((r) => <li key={r.id}>{r.name} <Text tone="muted" size="small">— {r.capacity} places</Text></li>)}</ul>
           <input placeholder="Nom" value={room.name} onChange={(e) => setRoom({ ...room, name: e.target.value })} aria-label="Nom de la salle" />
-          <label className="field--inline">Capacité <input className="small-input" type="number" min={1} value={room.capacity} onChange={(e) => setRoom({ ...room, capacity: Number(e.target.value) })} /></label>
+          <Field inline label="Capacité"><input type="number" min={1} value={room.capacity} onChange={(e) => setRoom({ ...room, capacity: Number(e.target.value) })} /></Field>
           <Button onClick={() => run(() => mockApi.createRoom(room.name, room.capacity), 'Salle ajoutée.')}>Ajouter</Button>
         </section>
         <section className="card stack">
           <h2>Groupes</h2>
           <ul className="plain-list">{groups.map((g) => <li key={g.id}>{g.name} <Text tone="muted" size="small">— effectif {g.size}, {g.enrolled} inscrits</Text></li>)}</ul>
           <input placeholder="Nom" value={group.name} onChange={(e) => setGroup({ ...group, name: e.target.value })} aria-label="Nom du groupe" />
-          <label className="field--inline">Effectif <input className="small-input" type="number" min={1} value={group.size} onChange={(e) => setGroup({ ...group, size: Number(e.target.value) })} /></label>
+          <Field inline label="Effectif"><input type="number" min={1} value={group.size} onChange={(e) => setGroup({ ...group, size: Number(e.target.value) })} /></Field>
           <div className="row row--wrap">
-            {people.filter((p) => !p.teacher).map((p) => <label key={p.id} className="field--inline"><input type="checkbox" checked={group.studentIds.includes(p.id)} onChange={(e) => setGroup({ ...group, studentIds: e.target.checked ? [...group.studentIds, p.id] : group.studentIds.filter((x) => x !== p.id) })} /> {p.displayName}</label>)}
+            {people.filter((p) => !p.teacher).map((p) => <Checkbox key={p.id} label={p.displayName} checked={group.studentIds.includes(p.id)} onChange={(checked) => setGroup({ ...group, studentIds: checked ? [...group.studentIds, p.id] : group.studentIds.filter((x) => x !== p.id) })} />)}
           </div>
           <Button onClick={() => run(() => mockApi.createGroup(group.name, group.size, group.studentIds), 'Groupe ajouté.')}>Ajouter</Button>
         </section>
@@ -63,8 +63,8 @@ export default function ReferencePage() {
           <h2>Matières</h2>
           <ul className="plain-list">{subjects.map((s) => <li key={s.id}>{s.name} <Text tone="muted" size="small">— {s.groupName}, {s.plannedHours} h</Text></li>)}</ul>
           <input placeholder="Nom" value={subject.name} onChange={(e) => setSubject({ ...subject, name: e.target.value })} aria-label="Nom de la matière" />
-          <label className="field--inline">Heures prévues <input className="small-input" type="number" min={1} value={subject.plannedHours} onChange={(e) => setSubject({ ...subject, plannedHours: Number(e.target.value) })} /></label>
-          <select value={subject.groupId} onChange={(e) => setSubject({ ...subject, groupId: e.target.value })} aria-label="Groupe"><option value="">— groupe —</option>{groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
+          <Field inline label="Heures prévues"><input type="number" min={1} value={subject.plannedHours} onChange={(e) => setSubject({ ...subject, plannedHours: Number(e.target.value) })} /></Field>
+          <Select value={subject.groupId} onChange={(groupId) => setSubject({ ...subject, groupId })} placeholder="— groupe —" options={groups.map((g) => ({ value: g.id, label: g.name }))} aria-label="Groupe" />
           <Button onClick={() => run(() => mockApi.createSubject(subject.name, subject.plannedHours, subject.groupId), 'Matière ajoutée.')}>Ajouter</Button>
         </section>
       </div>
````

#### `src/pages/ViewPage.tsx` — modification (diff)

Lignes commençant par `-` : à retirer. Lignes commençant par `+` : à ajouter.

````diff
diff --git a/src/pages/ViewPage.tsx b/src/pages/ViewPage.tsx
index 3a3d9ff..a416500 100644
--- a/src/pages/ViewPage.tsx
+++ b/src/pages/ViewPage.tsx
@@ -1,10 +1,16 @@
 import { useEffect, useState } from 'react'
-import { Alert } from '../components/ui'
+import { Alert, Select } from '../components/ui'
 import { isoWeekOf, mockApi, type ApiError, type CourseDto, type GroupDto, type RoomDto, type UserSummary } from '../mocks/api'
 import { WeekGrid, WeekNav } from './MyWeekPage'
 
 type Kind = 'groupId' | 'teacherId' | 'roomId'
 
+const KINDS = [
+  { value: 'groupId', label: 'Par groupe' },
+  { value: 'teacherId', label: 'Par enseignant' },
+  { value: 'roomId', label: 'Par salle' },
+]
+
 export default function ViewPage() {
   const [week, setWeek] = useState(isoWeekOf(new Date()))
   const [kind, setKind] = useState<Kind>('groupId')
@@ -25,7 +31,7 @@ export default function ViewPage() {
     if (target) mockApi.week(week, { [kind]: target }).then(setList).catch((e: ApiError) => setError(e.message))
   }, [week, kind, target])
 
-  const options = kind === 'groupId' ? groups.map((g) => [g.id, g.name]) : kind === 'roomId' ? rooms.map((r) => [r.id, r.name]) : teachers.map((t) => [t.id, t.displayName])
+  const options = kind === 'groupId' ? groups.map((g) => ({ value: g.id, label: g.name })) : kind === 'roomId' ? rooms.map((r) => ({ value: r.id, label: r.name })) : teachers.map((t) => ({ value: t.id, label: t.displayName }))
 
   function changeKind(k: Kind) {
     setKind(k)
@@ -40,12 +46,8 @@ export default function ViewPage() {
         <WeekNav week={week} setWeek={setWeek} />
       </div>
       <div className="row">
-        <select value={kind} onChange={(e) => changeKind(e.target.value as Kind)} aria-label="Vue">
-          <option value="groupId">Par groupe</option>
-          <option value="teacherId">Par enseignant</option>
-          <option value="roomId">Par salle</option>
-        </select>
-        <select value={target} onChange={(e) => setTarget(e.target.value)} aria-label="Sélection">{options.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select>
+        <Select value={kind} onChange={(v) => changeKind(v as Kind)} options={KINDS} aria-label="Vue" />
+        <Select value={target} onChange={setTarget} options={options} aria-label="Sélection" />
       </div>
       {error && <Alert tone="error">{error}</Alert>}
       <WeekGrid week={week} courses={list} label={(c) => kind === 'groupId' ? `${c.teacherName} · ${c.roomName}` : kind === 'roomId' ? `${c.groupName} · ${c.teacherName}` : `${c.groupName} · ${c.roomName}`} />
````


**Vérifier** : comme à l'étape 4 (tsc, build, build-storybook, captures).

**Commit :**

````text
feat(ui): composants de formulaire Field, Select, Checkbox

- Field : libellé + contrôle (+ aide / erreur), mode empilé habillé ou
  mode en ligne sans habillage (rendu d'origine des petits nombres)
- Select : liste pilotée par un tableau d'options, onChange reçoit la
  valeur, option vide facultative (placeholder)
- Checkbox : case + libellé cliquable, onChange reçoit le booléen

Les pages n'écrivent plus de <label className=…> ni de boucles <option>.
Rendu vérifié identique.
````

---

## Étape 6 — Primitives et gabarits de mise en page

**Composants** :

- primitives génériques (`components/ui`) : `Stack` (empilement vertical), `Row` (alignement en ligne), `Grid` (grille de cartes), `Card` (surface bordée) ;
- gabarits d'écran (`components/layout`) : `AppLayout` (en-tête et navigation), `AuthLayout` (page de connexion), `Page` et `PageHeader` (racine et en-tête d'une page), `SplitLayout` (contenu + panneau latéral de la page Construction).

À noter :

- la navigation devient une **donnée** (`NavItem[]`), construite dans `App.tsx` selon le rôle ;
- le mixin Sass `stack()`, déjà présent dans `_tokens.scss` depuis l'étape 3, est utilisé par `Stack` et `Page` ;
- dans `main.scss`, le bloc `.login` est remplacé par `.login__demo`, qui ne garde que la partie « comptes de démonstration » (elle disparaîtra avec les bouchons à l'étape 9). Le reste de `.login` est passé dans `AuthLayout.scss`.

#### `src/components/ui/index.ts` — remplace entièrement

````ts
// Bibliothèque de composants génériques : aucun ne connaît le métier (emploi du temps, utilisateurs…).
export { Alert, type AlertProps } from './Alert/Alert'
export { Badge, type BadgeProps } from './Badge/Badge'
export { Button, type ButtonProps } from './Button/Button'
export { Card, type CardProps } from './Card/Card'
export { Checkbox, type CheckboxProps } from './Checkbox/Checkbox'
export { Field, type FieldProps } from './Field/Field'
export { Grid, type GridProps } from './Grid/Grid'
export { Loader, type LoaderProps } from './Loader/Loader'
export { Row, type RowProps } from './Row/Row'
export { Select, type SelectOption, type SelectProps } from './Select/Select'
export { Stack, type StackProps } from './Stack/Stack'
export { Text, type TextProps } from './Text/Text'
````

#### `src/components/ui/Card/Card.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import './Card.scss'

export interface CardProps {
  /** Élément HTML rendu, selon le sens : `section` (bloc titré), `aside` (panneau latéral)… */
  as?: 'div' | 'section' | 'aside'
  children: ReactNode
}

/** Surface blanche bordée et ombrée qui regroupe un contenu. */
export function Card({ as: Tag = 'div', children }: CardProps) {
  return <Tag className="card">{children}</Tag>
}
````

#### `src/components/ui/Card/Card.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.card {
  background: $surface;
  border: 1px solid $border;
  border-radius: $radius;
  box-shadow: $shadow;
  padding: $space-5;
}
````

#### `src/components/ui/Card/Card.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Stack } from '../Stack/Stack'
import { Text } from '../Text/Text'
import { Card } from './Card'

const meta = {
  title: 'UI/Layout/Card',
  component: Card,
  args: { children: <Text>Contenu de la carte</Text> },
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Composition habituelle : une carte titrée dont le contenu est empilé. */
export const TitledSection: Story = {
  args: {
    as: 'section',
    children: (
      <Stack>
        <h2>Salles</h2>
        <Text tone="muted" size="small">Aucune salle pour l'instant.</Text>
      </Stack>
    ),
  },
}
````

#### `src/components/ui/Grid/Grid.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import './Grid.scss'

export interface GridProps {
  children: ReactNode
}

/** Grille de cartes : autant de colonnes (260 px minimum) que la largeur le permet. */
export function Grid({ children }: GridProps) {
  return <div className="grid">{children}</div>
}
````

#### `src/components/ui/Grid/Grid.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.grid {
  display: grid;
  gap: $space-4;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
}
````

#### `src/components/ui/Grid/Grid.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '../Card/Card'
import { Grid } from './Grid'

const meta = {
  title: 'UI/Layout/Grid',
  component: Grid,
  args: {
    children: ['Salles', 'Groupes', 'Matières'].map((t) => (
      <Card key={t} as="section">
        <h2>{t}</h2>
      </Card>
    )),
  },
} satisfies Meta<typeof Grid>

export default meta
type Story = StoryObj<typeof meta>

export const ThreeCards: Story = {}

/** Sur un écran étroit, les cartes passent les unes sous les autres. */
export const Narrow: Story = { decorators: [(Story) => <div style={{ maxWidth: 360 }}><Story /></div>] }
````

#### `src/components/ui/Row/Row.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import { cx } from '../../../utils/cx'
import './Row.scss'

export interface RowProps {
  /** `between` : premier et dernier enfant aux extrémités. */
  justify?: 'start' | 'between'
  children: ReactNode
}

/** Aligne ses enfants sur une ligne, centrés verticalement ; passe à la ligne si la place manque. */
export function Row({ justify = 'start', children }: RowProps) {
  return <div className={cx('row', justify === 'between' && 'row--between')}>{children}</div>
}
````

#### `src/components/ui/Row/Row.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.row {
  display: flex;
  align-items: center;
  gap: $space-3;
  flex-wrap: wrap;

  &--between {
    justify-content: space-between;
  }
}
````

#### `src/components/ui/Row/Row.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button/Button'
import { Row } from './Row'

const meta = {
  title: 'UI/Layout/Row',
  component: Row,
  args: {
    children: [<strong key="1">React</strong>, <span key="2">6 h planifiées / 24 h prévues</span>],
  },
} satisfies Meta<typeof Row>

export default meta
type Story = StoryObj<typeof meta>

export const Start: Story = {}

export const Between: Story = { args: { justify: 'between' } }

export const Toolbar: Story = {
  args: {
    children: [
      <Button key="1" size="small" aria-label="Semaine précédente">←</Button>,
      <strong key="2">2026-W50</strong>,
      <Button key="3" size="small" aria-label="Semaine suivante">→</Button>,
    ],
  },
}
````

#### `src/components/ui/Stack/Stack.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import { cx } from '../../../utils/cx'
import './Stack.scss'

export interface StackProps {
  /** Espacement vertical entre les enfants. */
  gap?: 'medium' | 'small'
  children: ReactNode
}

/** Empile ses enfants verticalement avec un espacement régulier. */
export function Stack({ gap = 'medium', children }: StackProps) {
  return <div className={cx('stack', gap === 'small' && 'stack--small')}>{children}</div>
}
````

#### `src/components/ui/Stack/Stack.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.stack {
  @include stack;

  &--small {
    gap: $space-2;
  }
}
````

#### `src/components/ui/Stack/Stack.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button/Button'
import { Stack } from './Stack'

const meta = {
  title: 'UI/Layout/Stack',
  component: Stack,
  args: {
    children: [<Button key="1">Premier</Button>, <Button key="2">Deuxième</Button>, <Button key="3">Troisième</Button>],
  },
} satisfies Meta<typeof Stack>

export default meta
type Story = StoryObj<typeof meta>

export const Medium: Story = {}

export const Small: Story = { args: { gap: 'small' } }
````

#### `src/components/layout/index.ts` — nouveau

````ts
// Gabarits : structure des écrans (application, connexion, page, colonnes).
export { AppLayout, type AppLayoutProps, type NavItem } from './AppLayout/AppLayout'
export { AuthLayout, type AuthLayoutProps } from './AuthLayout/AuthLayout'
export { Page, type PageProps } from './Page/Page'
export { PageHeader, type PageHeaderProps } from './PageHeader/PageHeader'
export { SplitLayout, type SplitLayoutProps } from './SplitLayout/SplitLayout'
````

#### `src/components/layout/AppLayout/AppLayout.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import { Badge } from '../../ui/Badge/Badge'
import { Button } from '../../ui/Button/Button'
import './AppLayout.scss'

export interface NavItem {
  to: string
  label: string
  /** Lien actif seulement sur la route exacte (utile pour `/`). */
  end?: boolean
}

export interface AppLayoutProps {
  /** Nom de l'application, en haut à gauche. */
  brand: string
  /** Liens de navigation : la page courante est mise en évidence. */
  nav: NavItem[]
  /** Utilisateur connecté, affiché à droite. */
  userName: string
  /** Affiche le badge « admin » à côté du nom. */
  isAdmin?: boolean
  onLogout: () => void
  children: ReactNode
}

/** Gabarit des pages connectées : en-tête collant (marque, navigation, utilisateur) + contenu centré. */
export function AppLayout({ brand, nav, userName, isAdmin = false, onLogout, children }: AppLayoutProps) {
  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__brand">{brand}</div>
        <nav className="app-header__nav">
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="app-header__user">
          <span className="app-header__name">{userName}</span>
          {isAdmin && <Badge tone="accent">admin</Badge>}
          <Button variant="ghost" size="small" onClick={onLogout}>
            Déconnexion
          </Button>
        </div>
      </header>
      <main className="app-main">{children}</main>
    </div>
  )
}
````

#### `src/components/layout/AppLayout/AppLayout.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.app-header {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: $space-5;
  padding: $space-3 $space-5;
  background: $surface;
  border-bottom: 1px solid $border;
  flex-wrap: wrap;

  &__brand {
    font-weight: 700;
    font-size: 1.1rem;
    color: $accent;
    white-space: nowrap;
  }

  &__nav {
    display: flex;
    gap: $space-1;
    flex: 1;
    flex-wrap: wrap;

    a {
      padding: $space-2 $space-3;
      border-radius: $radius-small;
      color: $text-muted;
      text-decoration: none;
      font-weight: 500;

      &:hover {
        background: $bg;
        color: $text;
      }

      // classe posée par NavLink sur le lien de la page courante
      &.active {
        background: $accent-soft;
        color: $accent-dark;
      }
    }
  }

  &__user {
    display: flex;
    align-items: center;
    gap: $space-3;
    font-size: 0.9rem;
  }
}

.app-main {
  max-width: 1100px;
  margin: 0 auto;
  padding: $space-6 $space-5;

  @include narrow {
    padding: $space-5 $space-4;
  }
}
````

#### `src/components/layout/AppLayout/AppLayout.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { MemoryRouter } from 'react-router'
import { fn } from 'storybook/test'
import { AppLayout } from './AppLayout'

const nav = [
  { to: '/', label: 'Ma semaine', end: true },
  { to: '/view', label: 'Consulter' },
  { to: '/hours', label: 'Volumes horaires' },
]

const meta = {
  title: 'Layout/AppLayout',
  component: AppLayout,
  parameters: { layout: 'fullscreen' },
  // NavLink a besoin d'un routeur : la route initiale décide du lien actif.
  decorators: [(Story) => <MemoryRouter initialEntries={['/']}><Story /></MemoryRouter>],
  args: { brand: 'Emploi du temps', nav, userName: 'Léa Étudiante', onLogout: fn(), children: <h1>Ma semaine</h1> },
} satisfies Meta<typeof AppLayout>

export default meta
type Story = StoryObj<typeof meta>

export const User: Story = {}

export const Admin: Story = {
  args: {
    userName: 'Admin Démo',
    isAdmin: true,
    nav: [...nav, { to: '/build', label: 'Construction' }, { to: '/admin', label: 'Référentiel' }, { to: '/users', label: 'Utilisateurs' }],
  },
}
````

#### `src/components/layout/AuthLayout/AuthLayout.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import { Card } from '../../ui/Card/Card'
import { Stack } from '../../ui/Stack/Stack'
import { Text } from '../../ui/Text/Text'
import './AuthLayout.scss'

export interface AuthLayoutProps {
  /** Nom de l'application. */
  title: string
  /** Phrase d'accroche sous le titre. */
  subtitle?: string
  /** Formulaire et messages. */
  children: ReactNode
}

/** Gabarit des pages publiques (connexion) : carte centrée sur un fond dégradé. */
export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <main className="auth-layout">
      <div className="auth-layout__card">
        <Card>
          <Stack>
            <h1 className="auth-layout__title">{title}</h1>
            {subtitle && <Text as="p" tone="muted">{subtitle}</Text>}
            {children}
          </Stack>
        </Card>
      </div>
    </main>
  )
}
````

#### `src/components/layout/AuthLayout/AuthLayout.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.auth-layout {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: $space-5;
  background: linear-gradient(160deg, $accent-soft, $bg 60%);

  &__card {
    width: 100%;
    max-width: 560px;
  }

  &__title {
    color: $accent;
  }
}
````

#### `src/components/layout/AuthLayout/AuthLayout.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Alert } from '../../ui/Alert/Alert'
import { Button } from '../../ui/Button/Button'
import { Field } from '../../ui/Field/Field'
import { Stack } from '../../ui/Stack/Stack'
import { AuthLayout } from './AuthLayout'

const form = (
  <form onSubmit={(e) => e.preventDefault()}>
    <Stack>
      <Field label="Email"><input type="email" /></Field>
      <Field label="Mot de passe"><input type="password" /></Field>
      <Button variant="primary" type="submit">Se connecter</Button>
    </Stack>
  </form>
)

const meta = {
  title: 'Layout/AuthLayout',
  component: AuthLayout,
  parameters: { layout: 'fullscreen' },
  args: { title: 'Emploi du temps', subtitle: "Le planning d'une promotion", children: form },
} satisfies Meta<typeof AuthLayout>

export default meta
type Story = StoryObj<typeof meta>

export const Login: Story = {}

export const WithError: Story = {
  args: { children: [<Alert key="a" tone="error">Email ou mot de passe incorrect</Alert>, form] },
}
````

#### `src/components/layout/Page/Page.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import { cx } from '../../../utils/cx'
import './Page.scss'

export interface PageProps {
  /** Contenu centré sur 720 px de large (pages de lecture). */
  narrow?: boolean
  children: ReactNode
}

/** Racine d'une page : empile ses sections avec l'espacement standard. */
export function Page({ narrow = false, children }: PageProps) {
  return <div className={cx('page', narrow && 'page--narrow')}>{children}</div>
}
````

#### `src/components/layout/Page/Page.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.page {
  @include stack;

  &--narrow {
    max-width: 720px;
    margin: 0 auto;
  }
}
````

#### `src/components/layout/Page/Page.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '../../ui/Card/Card'
import { PageHeader } from '../PageHeader/PageHeader'
import { Page } from './Page'

const meta = {
  title: 'Layout/Page',
  component: Page,
  args: {
    children: [<PageHeader key="h" title="Volumes horaires" />, <Card key="1">React</Card>, <Card key="2">Java</Card>],
  },
} satisfies Meta<typeof Page>

export default meta
type Story = StoryObj<typeof meta>

export const FullWidth: Story = {}

export const Narrow: Story = { args: { narrow: true } }
````

#### `src/components/layout/PageHeader/PageHeader.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import './PageHeader.scss'

export interface PageHeaderProps {
  /** Titre de la page (unique `<h1>` de l'écran). */
  title: string
  /** Actions ou filtres affichés à droite du titre. */
  children?: ReactNode
}

/** En-tête de page : titre à gauche, actions à droite, passe à la ligne sur petit écran. */
export function PageHeader({ title, children }: PageHeaderProps) {
  return (
    <div className="page-header">
      <h1>{title}</h1>
      {children}
    </div>
  )
}
````

#### `src/components/layout/PageHeader/PageHeader.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: $space-4;
  margin-bottom: $space-5;
  flex-wrap: wrap;
}
````

#### `src/components/layout/PageHeader/PageHeader.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../../ui/Button/Button'
import { Select } from '../../ui/Select/Select'
import { PageHeader } from './PageHeader'

const meta = {
  title: 'Layout/PageHeader',
  component: PageHeader,
  args: { title: 'Ma semaine' },
} satisfies Meta<typeof PageHeader>

export default meta
type Story = StoryObj<typeof meta>

export const TitleOnly: Story = {}

export const WithFilter: Story = {
  args: {
    title: 'Volumes horaires',
    children: <Select value="g1" onChange={() => undefined} options={[{ value: 'g1', label: 'TD1' }]} aria-label="Groupe" />,
  },
}

export const WithAction: Story = {
  args: { title: 'Utilisateurs', children: <Button variant="primary">Nouvel utilisateur</Button> },
}
````

#### `src/components/layout/SplitLayout/SplitLayout.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import './SplitLayout.scss'

export interface SplitLayoutProps {
  /** Contenu principal (colonne large). */
  children: ReactNode
  /** Panneau latéral de 300 px (formulaire, détail) ; passe sous le contenu en dessous de 900 px. */
  side: ReactNode
}

/** Deux colonnes : contenu principal + panneau latéral. */
export function SplitLayout({ children, side }: SplitLayoutProps) {
  return (
    <div className="split-layout">
      {children}
      {side}
    </div>
  )
}
````

#### `src/components/layout/SplitLayout/SplitLayout.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.split-layout {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: $space-3;
  align-items: start;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
}
````

#### `src/components/layout/SplitLayout/SplitLayout.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '../../ui/Card/Card'
import { SplitLayout } from './SplitLayout'

const meta = {
  title: 'Layout/SplitLayout',
  component: SplitLayout,
  args: {
    children: <Card>Grille de la semaine</Card>,
    side: (
      <Card as="aside">
        <h2>Placer un cours</h2>
      </Card>
    ),
  },
} satisfies Meta<typeof SplitLayout>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
````

#### `src/styles/main.scss` — modification (diff)

Blocs de premier niveau à supprimer : `.app-header`, `.app-main`, `.page-header`, `.stack`, `.row`, `.grid`, `.card`, `.login`, `.narrow-page`, `.grid--3`, `.build-layout`. Le détail exact (lignes `-` à supprimer, lignes `+` à ajouter) est dans le diff ci-dessous.

<details><summary>Diff complet de <code>main.scss</code> pour cette étape</summary>

````diff
diff --git a/src/styles/main.scss b/src/styles/main.scss
index 5b892e3..80ab6ec 100644
--- a/src/styles/main.scss
+++ b/src/styles/main.scss
@@ -76,121 +76,8 @@ ul {
   padding-left: 1.2rem;
 }
 
-// ---------- Mise en page ----------
-
-.app-header {
-  position: sticky;
-  top: 0;
-  z-index: 10;
-  display: flex;
-  align-items: center;
-  gap: $space-5;
-  padding: $space-3 $space-5;
-  background: $surface;
-  border-bottom: 1px solid $border;
-  flex-wrap: wrap;
-
-  &__brand {
-    font-weight: 700;
-    font-size: 1.1rem;
-    color: $accent;
-    white-space: nowrap;
-  }
-
-  &__nav {
-    display: flex;
-    gap: $space-1;
-    flex: 1;
-    flex-wrap: wrap;
-
-    a {
-      padding: $space-2 $space-3;
-      border-radius: $radius-small;
-      color: $text-muted;
-      text-decoration: none;
-      font-weight: 500;
-
-      &:hover {
-        background: $bg;
-        color: $text;
-      }
-
-      &.active {
-        background: $accent-soft;
-        color: $accent-dark;
-      }
-    }
-  }
-
-  &__user {
-    display: flex;
-    align-items: center;
-    gap: $space-3;
-    font-size: 0.9rem;
-  }
-}
-
-.app-main {
-  max-width: 1100px;
-  margin: 0 auto;
-  padding: $space-6 $space-5;
-
-  @include narrow {
-    padding: $space-5 $space-4;
-  }
-}
-
-.page-header {
-  display: flex;
-  align-items: flex-start;
-  justify-content: space-between;
-  gap: $space-4;
-  margin-bottom: $space-5;
-  flex-wrap: wrap;
-
-  p {
-    color: $text-muted;
-    margin-top: $space-1;
-  }
-}
-
-.stack {
-  display: flex;
-  flex-direction: column;
-  gap: $space-4;
-
-  &--small {
-    gap: $space-2;
-  }
-}
-
-.row {
-  display: flex;
-  align-items: center;
-  gap: $space-3;
-  flex-wrap: wrap;
-
-  &--between {
-    justify-content: space-between;
-  }
-}
-
-.grid {
-  display: grid;
-  gap: $space-4;
-  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
-}
-
 // ---------- Éléments communs ----------
 
-.card {
-  background: $surface;
-  border: 1px solid $border;
-  border-radius: $radius;
-  box-shadow: $shadow;
-  padding: $space-5;
-}
-
 .table-wrap {
   overflow-x: auto;
 }
@@ -245,56 +132,24 @@ ul {
   font-size: 0.85rem;
 }
 
-// ---------- Page : Connexion ----------
+// ---------- Page : Connexion — comptes de démonstration du bouchon ----------
 
-.login {
-  min-height: 100vh;
-  display: flex;
-  align-items: center;
-  justify-content: center;
-  padding: $space-5;
-  background: linear-gradient(160deg, $accent-soft, $bg 60%);
-
-  &__card {
-    width: 100%;
-    max-width: 560px;
-    display: flex;
-    flex-direction: column;
-    gap: $space-4;
-  }
+.login__demo {
+  border-top: 1px solid $border;
+  padding-top: $space-4;
 
-  &__title {
-    color: $accent;
+  h2 {
+    font-size: 0.95rem;
+    margin-bottom: $space-2;
   }
 
-  &__demo {
-    border-top: 1px solid $border;
-    padding-top: $space-4;
-
-    h2 {
-      font-size: 0.95rem;
-      margin-bottom: $space-2;
-    }
-
-    .table {
-      margin-bottom: $space-2;
-    }
+  .table {
+    margin-bottom: $space-2;
   }
 }
 
-// ---------- Éléments partagés par les pages ----------
-
-.narrow-page {
-  max-width: 720px;
-  margin: 0 auto;
-}
-
 // ---------- Commun ----------
 
-.grid--3 {
-  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
-}
-
 .plain-list {
   list-style: none;
   padding: 0;
@@ -671,17 +526,6 @@ $quarters: 48;
 
 // ---------- Page : Construction ----------
 
-.build-layout {
-  display: grid;
-  grid-template-columns: 1fr 300px;
-  gap: $space-3;
-  align-items: start;
-
-  @media (max-width: 900px) {
-    grid-template-columns: 1fr;
-  }
-}
-
 .conflicts {
   margin: 0;
   padding-left: $space-3;
````

</details>

#### `src/pages/BuildPage.tsx` — modification (diff)

Lignes commençant par `-` : à retirer. Lignes commençant par `+` : à ajouter.

````diff
diff --git a/src/pages/BuildPage.tsx b/src/pages/BuildPage.tsx
index a48b056..de6cf0a 100644
--- a/src/pages/BuildPage.tsx
+++ b/src/pages/BuildPage.tsx
@@ -1,5 +1,6 @@
 import { useEffect, useRef, useState } from 'react'
-import { Alert, Button, Field, Select } from '../components/ui'
+import { Page, PageHeader, SplitLayout } from '../components/layout'
+import { Alert, Button, Card, Field, Row, Select, Stack } from '../components/ui'
 import { isoWeekOf, mockApi, mondayOf, type ApiError, type CheckDto, type CourseDto, type GroupDto, type RoomDto, type SubjectDto, type UserSummary } from '../mocks/api'
 import { WeekGrid, WeekNav } from './MyWeekPage'
 
@@ -88,39 +89,43 @@ export default function BuildPage() {
   }
 
   return (
-    <div className="stack">
-      <div className="page-header">
-        <h1>Construction</h1>
-        <div className="row">
+    <Page>
+      <PageHeader title="Construction">
+        <Row>
           <Select value={groupId} onChange={setGroupId} options={groups.map((g) => ({ value: g.id, label: `${g.name} (${g.size})` }))} aria-label="Groupe" />
           <WeekNav week={week} setWeek={setWeek} />
-        </div>
-      </div>
+        </Row>
+      </PageHeader>
       {message && <Alert tone="success">{message}</Alert>}
-      <div className="build-layout">
+      <SplitLayout
+        side={
+          <Card as="aside">
+            <Stack>
+              <h2>{editing ? 'Modifier le cours' : 'Placer un cours'}</h2>
+              <Field label="Matière"><Select value={form.subjectId} onChange={(subjectId) => setForm({ ...form, subjectId })} placeholder="—" options={subjects.map((s) => ({ value: s.id, label: `${s.name} (${s.plannedHours} h)` }))} /></Field>
+              <Field label="Enseignant"><Select value={form.teacherId} onChange={(teacherId) => setForm({ ...form, teacherId })} placeholder="—" options={teachers.map((t) => ({ value: t.id, label: t.displayName }))} /></Field>
+              <Field label="Salle"><Select value={form.roomId} onChange={(roomId) => setForm({ ...form, roomId })} placeholder="—" options={rooms.map((r) => ({ value: r.id, label: `${r.name} (${r.capacity} pl.)` }))} /></Field>
+              <Field label="Début"><input type="datetime-local" step={900} value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} /></Field>
+              <Field label="Fin"><input type="datetime-local" step={900} value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} /></Field>
+              <div aria-live="polite">
+                {formError && <Alert tone="error">{formError}</Alert>}
+                {check && (check.ok ? <Alert tone="success">✓ Aucun conflit</Alert> : (
+                  <ul className="conflicts">{check.conflicts.map((c) => <li key={c.code}><strong>{c.code}</strong> — {c.message}</li>)}</ul>
+                ))}
+              </div>
+              <Button variant="primary" disabled={!check?.ok} onClick={save}>{editing ? 'Déplacer' : 'Placer'}</Button>
+              {editing && (
+                <Row>
+                  <Button variant="danger" size="small" onClick={remove}>Supprimer</Button>
+                  <Button variant="ghost" size="small" onClick={() => setEditing(null)}>Annuler</Button>
+                </Row>
+              )}
+            </Stack>
+          </Card>
+        }
+      >
         <WeekGrid week={week} courses={list} onSelect={select} label={(c) => `${c.teacherName} · ${c.roomName}`} />
-        <aside className="card stack">
-          <h2>{editing ? 'Modifier le cours' : 'Placer un cours'}</h2>
-          <Field label="Matière"><Select value={form.subjectId} onChange={(subjectId) => setForm({ ...form, subjectId })} placeholder="—" options={subjects.map((s) => ({ value: s.id, label: `${s.name} (${s.plannedHours} h)` }))} /></Field>
-          <Field label="Enseignant"><Select value={form.teacherId} onChange={(teacherId) => setForm({ ...form, teacherId })} placeholder="—" options={teachers.map((t) => ({ value: t.id, label: t.displayName }))} /></Field>
-          <Field label="Salle"><Select value={form.roomId} onChange={(roomId) => setForm({ ...form, roomId })} placeholder="—" options={rooms.map((r) => ({ value: r.id, label: `${r.name} (${r.capacity} pl.)` }))} /></Field>
-          <Field label="Début"><input type="datetime-local" step={900} value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} /></Field>
-          <Field label="Fin"><input type="datetime-local" step={900} value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} /></Field>
-          <div aria-live="polite">
-            {formError && <Alert tone="error">{formError}</Alert>}
-            {check && (check.ok ? <Alert tone="success">✓ Aucun conflit</Alert> : (
-              <ul className="conflicts">{check.conflicts.map((c) => <li key={c.code}><strong>{c.code}</strong> — {c.message}</li>)}</ul>
-            ))}
-          </div>
-          <Button variant="primary" disabled={!check?.ok} onClick={save}>{editing ? 'Déplacer' : 'Placer'}</Button>
-          {editing && (
-            <div className="row">
-              <Button variant="danger" size="small" onClick={remove}>Supprimer</Button>
-              <Button variant="ghost" size="small" onClick={() => setEditing(null)}>Annuler</Button>
-            </div>
-          )}
-        </aside>
-      </div>
-    </div>
+      </SplitLayout>
+    </Page>
   )
 }
````

#### `src/pages/HoursPage.tsx` — modification (diff)

Lignes commençant par `-` : à retirer. Lignes commençant par `+` : à ajouter.

````diff
diff --git a/src/pages/HoursPage.tsx b/src/pages/HoursPage.tsx
index a6cee00..ba859a4 100644
--- a/src/pages/HoursPage.tsx
+++ b/src/pages/HoursPage.tsx
@@ -1,5 +1,6 @@
 import { useEffect, useState } from 'react'
-import { Alert, Loader, Select, Text } from '../components/ui'
+import { Page, PageHeader } from '../components/layout'
+import { Alert, Card, Loader, Row, Select, Stack, Text } from '../components/ui'
 import { mockApi, type ApiError, type GroupDto, type HoursDto } from '../mocks/api'
 
 export default function HoursPage() {
@@ -17,20 +18,21 @@ export default function HoursPage() {
   }, [groupId])
 
   return (
-    <div className="narrow-page stack">
-      <div className="page-header">
-        <h1>Volumes horaires</h1>
+    <Page narrow>
+      <PageHeader title="Volumes horaires">
         <Select value={groupId} onChange={setGroupId} options={groups.map((g) => ({ value: g.id, label: g.name }))} aria-label="Groupe" />
-      </div>
+      </PageHeader>
       {error && <Alert tone="error">{error}</Alert>}
       {!list ? <Loader /> : list.map((h) => (
-        <div key={h.subjectId} className="card stack stack--small">
-          <div className="row row--between"><strong>{h.subjectName}</strong><span>{h.scheduledHours} h planifiées / {h.plannedHours} h prévues</span></div>
-          <label className="small">Réalisé : {h.doneHours} h <progress className="hours-bar" value={h.doneHours} max={h.plannedHours} /></label>
-          <label className="small">Planifié : <progress className="hours-bar hours-bar--planned" value={h.scheduledHours} max={h.plannedHours} /></label>
-          {h.scheduledHours < h.plannedHours && <Text tone="muted" size="small">Reste {h.plannedHours - h.scheduledHours} h à placer.</Text>}
-        </div>
+        <Card key={h.subjectId}>
+          <Stack gap="small">
+            <Row justify="between"><strong>{h.subjectName}</strong><span>{h.scheduledHours} h planifiées / {h.plannedHours} h prévues</span></Row>
+            <label className="small">Réalisé : {h.doneHours} h <progress className="hours-bar" value={h.doneHours} max={h.plannedHours} /></label>
+            <label className="small">Planifié : <progress className="hours-bar hours-bar--planned" value={h.scheduledHours} max={h.plannedHours} /></label>
+            {h.scheduledHours < h.plannedHours && <Text tone="muted" size="small">Reste {h.plannedHours - h.scheduledHours} h à placer.</Text>}
+          </Stack>
+        </Card>
       ))}
-    </div>
+    </Page>
   )
 }
````

#### `src/pages/LoginPage.tsx` — modification (diff)

Lignes commençant par `-` : à retirer. Lignes commençant par `+` : à ajouter.

````diff
diff --git a/src/pages/LoginPage.tsx b/src/pages/LoginPage.tsx
index 0abe5e1..c71a650 100644
--- a/src/pages/LoginPage.tsx
+++ b/src/pages/LoginPage.tsx
@@ -1,7 +1,8 @@
 import { useState, type FormEvent } from 'react'
 import { useNavigate } from 'react-router'
 import { useAuth } from '../App'
-import { Alert, Badge, Button, Field, Text } from '../components/ui'
+import { AuthLayout } from '../components/layout'
+import { Alert, Badge, Button, Field, Stack, Text } from '../components/ui'
 import { mockApi, type ApiError } from '../mocks/api'
 
 export default function LoginPage() {
@@ -29,14 +30,11 @@ export default function LoginPage() {
   }
 
   return (
-    <div className="login">
-      <div className="login__card card">
-        <h1 className="login__title">Emploi du temps</h1>
-        <Text as="p" tone="muted">Le planning d'une promotion</Text>
+    <AuthLayout title="Emploi du temps" subtitle="Le planning d'une promotion">
+      {error && <Alert tone="error">{error}</Alert>}
 
-        {error && <Alert tone="error">{error}</Alert>}
-
-        <form className="stack" onSubmit={onSubmit}>
+      <form onSubmit={onSubmit}>
+        <Stack>
           <Field label="Email">
             <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
           </Field>
@@ -46,50 +44,50 @@ export default function LoginPage() {
           <Button variant="primary" type="submit" disabled={loading}>
             {loading ? 'Connexion…' : 'Se connecter'}
           </Button>
-        </form>
+        </Stack>
+      </form>
 
-        <div className="login__demo">
-          <h2>Comptes de démonstration</h2>
-          <table className="table table--compact">
-            <thead>
-              <tr>
-                <th>Nom</th>
-                <th>Email</th>
-                <th>Mot de passe</th>
-                <th />
+      <div className="login__demo">
+        <h2>Comptes de démonstration</h2>
+        <table className="table table--compact">
+          <thead>
+            <tr>
+              <th>Nom</th>
+              <th>Email</th>
+              <th>Mot de passe</th>
+              <th />
+            </tr>
+          </thead>
+          <tbody>
+            {accounts.map((a) => (
+              <tr key={a.email}>
+                <td>
+                  {a.displayName}
+                  {a.role === 'ADMIN' && <Badge tone="accent">admin</Badge>}
+                  {a.note && <Text as="div" tone="muted" size="small">{a.note}</Text>}
+                </td>
+                <td>{a.email}</td>
+                <td>
+                  <code>{a.password}</code>
+                </td>
+                <td>
+                  <Button
+                    variant="ghost"
+                    size="small"
+                    onClick={() => {
+                      setEmail(a.email)
+                      setPassword(a.password)
+                    }}
+                  >
+                    Utiliser
+                  </Button>
+                </td>
               </tr>
-            </thead>
-            <tbody>
-              {accounts.map((a) => (
-                <tr key={a.email}>
-                  <td>
-                    {a.displayName}
-                    {a.role === 'ADMIN' && <Badge tone="accent">admin</Badge>}
-                    {a.note && <Text as="div" tone="muted" size="small">{a.note}</Text>}
-                  </td>
-                  <td>{a.email}</td>
-                  <td>
-                    <code>{a.password}</code>
-                  </td>
-                  <td>
-                    <Button
-                      variant="ghost"
-                      size="small"
-                      onClick={() => {
-                        setEmail(a.email)
-                        setPassword(a.password)
-                      }}
-                    >
-                      Utiliser
-                    </Button>
-                  </td>
-                </tr>
-              ))}
-            </tbody>
-          </table>
-          <Text as="p" tone="muted" size="small">Données en mémoire : elles sont réinitialisées à chaque rechargement de la page.</Text>
-        </div>
+            ))}
+          </tbody>
+        </table>
+        <Text as="p" tone="muted" size="small">Données en mémoire : elles sont réinitialisées à chaque rechargement de la page.</Text>
       </div>
-    </div>
+    </AuthLayout>
   )
 }
````

#### `src/pages/MyWeekPage.tsx` — modification (diff)

Lignes commençant par `-` : à retirer. Lignes commençant par `+` : à ajouter.

````diff
diff --git a/src/pages/MyWeekPage.tsx b/src/pages/MyWeekPage.tsx
index 186342f..8f85d7a 100644
--- a/src/pages/MyWeekPage.tsx
+++ b/src/pages/MyWeekPage.tsx
@@ -1,5 +1,6 @@
 import { useEffect, useState } from 'react'
-import { Alert, Button, Loader, Text } from '../components/ui'
+import { Page, PageHeader } from '../components/layout'
+import { Alert, Button, Loader, Row, Text } from '../components/ui'
 import { isoWeekOf, mockApi, mondayOf, shiftWeek, type ApiError, type CourseDto } from '../mocks/api'
 
 const FIRST_HOUR = 8
@@ -47,12 +48,12 @@ export function WeekGrid({ week, courses, onSelect, label }: { week: string; cou
 
 export function WeekNav({ week, setWeek }: { week: string; setWeek: (w: string) => void }) {
   return (
-    <div className="row">
+    <Row>
       <Button size="small" onClick={() => setWeek(shiftWeek(week, -1))} aria-label="Semaine précédente">←</Button>
       <strong>{week} · {mondayOf(week).toLocaleDateString('fr-FR')}</strong>
       <Button size="small" onClick={() => setWeek(shiftWeek(week, 1))} aria-label="Semaine suivante">→</Button>
       <Button variant="ghost" size="small" onClick={() => setWeek(isoWeekOf(new Date()))}>Aujourd'hui</Button>
-    </div>
+    </Row>
   )
 }
 
@@ -73,11 +74,10 @@ export default function MyWeekPage() {
   }, [week])
 
   return (
-    <div className="stack">
-      <div className="page-header">
-        <h1>Ma semaine</h1>
+    <Page>
+      <PageHeader title="Ma semaine">
         <WeekNav week={week} setWeek={setWeek} />
-      </div>
+      </PageHeader>
       {error && <Alert tone="error">{error}</Alert>}
       {!list ? <Loader /> : (
         <>
@@ -85,6 +85,6 @@ export default function MyWeekPage() {
           <WeekGrid week={week} courses={list} label={(c) => (teacher ? `${c.groupName} · ${c.roomName}` : `${c.teacherName} · ${c.roomName}`)} />
         </>
       )}
-    </div>
+    </Page>
   )
 }
````

#### `src/pages/ReferencePage.tsx` — modification (diff)

Lignes commençant par `-` : à retirer. Lignes commençant par `+` : à ajouter.

````diff
diff --git a/src/pages/ReferencePage.tsx b/src/pages/ReferencePage.tsx
index 72548cf..673e052 100644
--- a/src/pages/ReferencePage.tsx
+++ b/src/pages/ReferencePage.tsx
@@ -1,5 +1,6 @@
 import { useEffect, useState } from 'react'
-import { Alert, Button, Checkbox, Field, Select, Text } from '../components/ui'
+import { Page } from '../components/layout'
+import { Alert, Button, Card, Checkbox, Field, Grid, Row, Select, Stack, Text } from '../components/ui'
 import { mockApi, type ApiError, type GroupDto, type RoomDto, type SubjectDto, type UserSummary } from '../mocks/api'
 
 type Person = UserSummary & { teacher: boolean }
@@ -37,37 +38,43 @@ export default function ReferencePage() {
   }
 
   return (
-    <div className="stack">
+    <Page>
       <h1>Référentiel</h1>
       {message && <Alert tone="success">{message}</Alert>}
       {error && <Alert tone="error">{error}</Alert>}
-      <div className="grid grid--3">
-        <section className="card stack">
-          <h2>Salles</h2>
-          <ul className="plain-list">{rooms.map((r) => <li key={r.id}>{r.name} <Text tone="muted" size="small">— {r.capacity} places</Text></li>)}</ul>
-          <input placeholder="Nom" value={room.name} onChange={(e) => setRoom({ ...room, name: e.target.value })} aria-label="Nom de la salle" />
-          <Field inline label="Capacité"><input type="number" min={1} value={room.capacity} onChange={(e) => setRoom({ ...room, capacity: Number(e.target.value) })} /></Field>
-          <Button onClick={() => run(() => mockApi.createRoom(room.name, room.capacity), 'Salle ajoutée.')}>Ajouter</Button>
-        </section>
-        <section className="card stack">
-          <h2>Groupes</h2>
-          <ul className="plain-list">{groups.map((g) => <li key={g.id}>{g.name} <Text tone="muted" size="small">— effectif {g.size}, {g.enrolled} inscrits</Text></li>)}</ul>
-          <input placeholder="Nom" value={group.name} onChange={(e) => setGroup({ ...group, name: e.target.value })} aria-label="Nom du groupe" />
-          <Field inline label="Effectif"><input type="number" min={1} value={group.size} onChange={(e) => setGroup({ ...group, size: Number(e.target.value) })} /></Field>
-          <div className="row row--wrap">
-            {people.filter((p) => !p.teacher).map((p) => <Checkbox key={p.id} label={p.displayName} checked={group.studentIds.includes(p.id)} onChange={(checked) => setGroup({ ...group, studentIds: checked ? [...group.studentIds, p.id] : group.studentIds.filter((x) => x !== p.id) })} />)}
-          </div>
-          <Button onClick={() => run(() => mockApi.createGroup(group.name, group.size, group.studentIds), 'Groupe ajouté.')}>Ajouter</Button>
-        </section>
-        <section className="card stack">
-          <h2>Matières</h2>
-          <ul className="plain-list">{subjects.map((s) => <li key={s.id}>{s.name} <Text tone="muted" size="small">— {s.groupName}, {s.plannedHours} h</Text></li>)}</ul>
-          <input placeholder="Nom" value={subject.name} onChange={(e) => setSubject({ ...subject, name: e.target.value })} aria-label="Nom de la matière" />
-          <Field inline label="Heures prévues"><input type="number" min={1} value={subject.plannedHours} onChange={(e) => setSubject({ ...subject, plannedHours: Number(e.target.value) })} /></Field>
-          <Select value={subject.groupId} onChange={(groupId) => setSubject({ ...subject, groupId })} placeholder="— groupe —" options={groups.map((g) => ({ value: g.id, label: g.name }))} aria-label="Groupe" />
-          <Button onClick={() => run(() => mockApi.createSubject(subject.name, subject.plannedHours, subject.groupId), 'Matière ajoutée.')}>Ajouter</Button>
-        </section>
-      </div>
-    </div>
+      <Grid>
+        <Card as="section">
+          <Stack>
+            <h2>Salles</h2>
+            <ul className="plain-list">{rooms.map((r) => <li key={r.id}>{r.name} <Text tone="muted" size="small">— {r.capacity} places</Text></li>)}</ul>
+            <input placeholder="Nom" value={room.name} onChange={(e) => setRoom({ ...room, name: e.target.value })} aria-label="Nom de la salle" />
+            <Field inline label="Capacité"><input type="number" min={1} value={room.capacity} onChange={(e) => setRoom({ ...room, capacity: Number(e.target.value) })} /></Field>
+            <Button onClick={() => run(() => mockApi.createRoom(room.name, room.capacity), 'Salle ajoutée.')}>Ajouter</Button>
+          </Stack>
+        </Card>
+        <Card as="section">
+          <Stack>
+            <h2>Groupes</h2>
+            <ul className="plain-list">{groups.map((g) => <li key={g.id}>{g.name} <Text tone="muted" size="small">— effectif {g.size}, {g.enrolled} inscrits</Text></li>)}</ul>
+            <input placeholder="Nom" value={group.name} onChange={(e) => setGroup({ ...group, name: e.target.value })} aria-label="Nom du groupe" />
+            <Field inline label="Effectif"><input type="number" min={1} value={group.size} onChange={(e) => setGroup({ ...group, size: Number(e.target.value) })} /></Field>
+            <Row>
+              {people.filter((p) => !p.teacher).map((p) => <Checkbox key={p.id} label={p.displayName} checked={group.studentIds.includes(p.id)} onChange={(checked) => setGroup({ ...group, studentIds: checked ? [...group.studentIds, p.id] : group.studentIds.filter((x) => x !== p.id) })} />)}
+            </Row>
+            <Button onClick={() => run(() => mockApi.createGroup(group.name, group.size, group.studentIds), 'Groupe ajouté.')}>Ajouter</Button>
+          </Stack>
+        </Card>
+        <Card as="section">
+          <Stack>
+            <h2>Matières</h2>
+            <ul className="plain-list">{subjects.map((s) => <li key={s.id}>{s.name} <Text tone="muted" size="small">— {s.groupName}, {s.plannedHours} h</Text></li>)}</ul>
+            <input placeholder="Nom" value={subject.name} onChange={(e) => setSubject({ ...subject, name: e.target.value })} aria-label="Nom de la matière" />
+            <Field inline label="Heures prévues"><input type="number" min={1} value={subject.plannedHours} onChange={(e) => setSubject({ ...subject, plannedHours: Number(e.target.value) })} /></Field>
+            <Select value={subject.groupId} onChange={(groupId) => setSubject({ ...subject, groupId })} placeholder="— groupe —" options={groups.map((g) => ({ value: g.id, label: g.name }))} aria-label="Groupe" />
+            <Button onClick={() => run(() => mockApi.createSubject(subject.name, subject.plannedHours, subject.groupId), 'Matière ajoutée.')}>Ajouter</Button>
+          </Stack>
+        </Card>
+      </Grid>
+    </Page>
   )
 }
````

#### `src/pages/ViewPage.tsx` — modification (diff)

Lignes commençant par `-` : à retirer. Lignes commençant par `+` : à ajouter.

````diff
diff --git a/src/pages/ViewPage.tsx b/src/pages/ViewPage.tsx
index a416500..90c8875 100644
--- a/src/pages/ViewPage.tsx
+++ b/src/pages/ViewPage.tsx
@@ -1,5 +1,6 @@
 import { useEffect, useState } from 'react'
-import { Alert, Select } from '../components/ui'
+import { Page, PageHeader } from '../components/layout'
+import { Alert, Row, Select } from '../components/ui'
 import { isoWeekOf, mockApi, type ApiError, type CourseDto, type GroupDto, type RoomDto, type UserSummary } from '../mocks/api'
 import { WeekGrid, WeekNav } from './MyWeekPage'
 
@@ -40,17 +41,16 @@ export default function ViewPage() {
   }
 
   return (
-    <div className="stack">
-      <div className="page-header">
-        <h1>Consulter</h1>
+    <Page>
+      <PageHeader title="Consulter">
         <WeekNav week={week} setWeek={setWeek} />
-      </div>
-      <div className="row">
+      </PageHeader>
+      <Row>
         <Select value={kind} onChange={(v) => changeKind(v as Kind)} options={KINDS} aria-label="Vue" />
         <Select value={target} onChange={setTarget} options={options} aria-label="Sélection" />
-      </div>
+      </Row>
       {error && <Alert tone="error">{error}</Alert>}
       <WeekGrid week={week} courses={list} label={(c) => kind === 'groupId' ? `${c.teacherName} · ${c.roomName}` : kind === 'roomId' ? `${c.groupName} · ${c.teacherName}` : `${c.groupName} · ${c.roomName}`} />
-    </div>
+    </Page>
   )
 }
````

#### `src/App.tsx` — modification (diff)

Lignes commençant par `-` : à retirer. Lignes commençant par `+` : à ajouter.

````diff
diff --git a/src/App.tsx b/src/App.tsx
index cf1ef07..7055e31 100644
--- a/src/App.tsx
+++ b/src/App.tsx
@@ -1,6 +1,6 @@
 import { createContext, useContext, useState, type ReactNode } from 'react'
-import { BrowserRouter, Navigate, NavLink, Route, Routes } from 'react-router'
-import { Badge, Button } from './components/ui'
+import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
+import { AppLayout, type NavItem } from './components/layout'
 import { mockApi, type UserDto } from './mocks/api'
 import BuildPage from './pages/BuildPage'
 import HoursPage from './pages/HoursPage'
@@ -40,28 +40,25 @@ function RequireAuth({ children, admin = false }: { children: ReactNode; admin?:
   return <>{children}</>
 }
 
+const NAV: NavItem[] = [
+  { to: '/', label: 'Ma semaine', end: true },
+  { to: '/view', label: 'Consulter' },
+  { to: '/hours', label: 'Volumes horaires' },
+]
+
+const ADMIN_NAV: NavItem[] = [
+  { to: '/build', label: 'Construction' },
+  { to: '/admin', label: 'Référentiel' },
+]
+
 function Layout({ children }: { children: ReactNode }) {
   const { user, logout } = useAuth()
   if (!user) return <>{children}</>
+  const isAdmin = user.role === 'ADMIN'
   return (
-    <div className="app">
-      <header className="app-header">
-        <div className="app-header__brand">Emploi du temps</div>
-        <nav className="app-header__nav">
-          <NavLink to="/" end>Ma semaine</NavLink>
-          <NavLink to="/view">Consulter</NavLink>
-          <NavLink to="/hours">Volumes horaires</NavLink>
-          {user.role === 'ADMIN' && <NavLink to="/build">Construction</NavLink>}
-          {user.role === 'ADMIN' && <NavLink to="/admin">Référentiel</NavLink>}
-        </nav>
-        <div className="app-header__user">
-          <span className="app-header__name">{user.displayName}</span>
-          {user.role === 'ADMIN' && <Badge tone="accent">admin</Badge>}
-          <Button variant="ghost" size="small" onClick={logout}>Déconnexion</Button>
-        </div>
-      </header>
-      <main className="app-main">{children}</main>
-    </div>
+    <AppLayout brand="Emploi du temps" nav={isAdmin ? [...NAV, ...ADMIN_NAV] : NAV} userName={user.displayName} isAdmin={isAdmin} onLogout={logout}>
+      {children}
+    </AppLayout>
   )
 }
 
````


**Vérifier** : comme à l'étape 4. Attention à l'indentation JSX après l'ajout des conteneurs, elle ne change pas le rendu mais doit rester lisible.

**Commit :**

````text
feat(layout): primitives et gabarits de mise en page

Primitives génériques (components/ui) :
- Stack (empilement vertical), Row (alignement en ligne),
  Grid (grille de cartes), Card (surface bordée)

Gabarits d'écran (components/layout) :
- AppLayout : en-tête (marque, navigation, utilisateur) + contenu ;
  la navigation est une donnée (NavItem[]) construite par App
- AuthLayout : carte centrée de la page de connexion
- Page / PageHeader : racine d'une page et son en-tête titre + actions
- SplitLayout : contenu + panneau latéral (page Construction)

Le mixin Sass stack() est partagé par Stack et Page. La règle
.page-header p, sans usage, n'est pas reprise. Rendu vérifié identique.
````

---

## Étape 7 — Composants d'affichage

**Composants** : `Table<T>` (tableau décrit par ses colonnes, générique et typé sur la ligne affichée), `List<T>` (liste sans puces), `ProgressBar` (`<progress>` natif + libellé).

`ProgressBar` remplace la classe `.hours-bar`, propre à la page Volumes horaires, par un composant générique avec un `tone`.

#### `src/components/ui/index.ts` — remplace entièrement

````ts
// Bibliothèque de composants génériques : aucun ne connaît le métier (emploi du temps, utilisateurs…).
export { Alert, type AlertProps } from './Alert/Alert'
export { Badge, type BadgeProps } from './Badge/Badge'
export { Button, type ButtonProps } from './Button/Button'
export { Card, type CardProps } from './Card/Card'
export { Checkbox, type CheckboxProps } from './Checkbox/Checkbox'
export { Field, type FieldProps } from './Field/Field'
export { Grid, type GridProps } from './Grid/Grid'
export { List, type ListProps } from './List/List'
export { Loader, type LoaderProps } from './Loader/Loader'
export { ProgressBar, type ProgressBarProps } from './ProgressBar/ProgressBar'
export { Row, type RowProps } from './Row/Row'
export { Select, type SelectOption, type SelectProps } from './Select/Select'
export { Stack, type StackProps } from './Stack/Stack'
export { Table, type TableColumn, type TableProps } from './Table/Table'
export { Text, type TextProps } from './Text/Text'
````

#### `src/components/ui/List/List.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import './List.scss'

export interface ListProps<T> {
  items: T[]
  /** Clé unique d'un élément. */
  getKey: (item: T) => string
  /** Contenu d'un élément de la liste. */
  renderItem: (item: T) => ReactNode
}

/** Liste simple, sans puces ni retrait. */
export function List<T>({ items, getKey, renderItem }: ListProps<T>) {
  return (
    <ul className="list">
      {items.map((item) => (
        <li key={getKey(item)}>{renderItem(item)}</li>
      ))}
    </ul>
  )
}
````

#### `src/components/ui/List/List.scss` — nouveau

````scss
.list {
  list-style: none;
  padding: 0;
  margin: 0;
}
````

#### `src/components/ui/List/List.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Text } from '../Text/Text'
import { List, type ListProps } from './List'

interface Room {
  id: string
  name: string
  capacity: number
}

const meta: Meta<ListProps<Room>> = {
  title: 'UI/List',
  component: List,
  args: {
    items: [
      { id: '1', name: 'Amphi 4', capacity: 120 },
      { id: '2', name: 'Box 3', capacity: 8 },
      { id: '3', name: 'Salle 201', capacity: 32 },
    ],
    getKey: (r) => r.id,
    renderItem: (r) => <>{r.name} <Text tone="muted" size="small">— {r.capacity} places</Text></>,
  },
}

export default meta
type Story = StoryObj<ListProps<Room>>

export const Default: Story = {}

export const Empty: Story = { args: { items: [] } }
````

#### `src/components/ui/ProgressBar/ProgressBar.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import { cx } from '../../../utils/cx'
import './ProgressBar.scss'

export interface ProgressBarProps {
  /** Libellé affiché avant la barre (et lu par les lecteurs d'écran). */
  label: ReactNode
  value: number
  max: number
  /** `success` (vert) : réalisé · `accent` (bleu) : planifié. */
  tone?: 'success' | 'accent'
}

/** Barre de progression native (`<progress>`) précédée de son libellé. */
export function ProgressBar({ label, value, max, tone = 'success' }: ProgressBarProps) {
  return (
    <label className="progress-bar">
      {label} <progress className={cx('progress-bar__meter', tone === 'accent' && 'progress-bar__meter--accent')} value={value} max={max} />
    </label>
  )
}
````

#### `src/components/ui/ProgressBar/ProgressBar.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.progress-bar {
  font-size: 0.85rem;
}

.progress-bar__meter {
  width: 100%;
  accent-color: $success;

  &--accent {
    accent-color: $accent;
  }
}
````

#### `src/components/ui/ProgressBar/ProgressBar.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { ProgressBar } from './ProgressBar'

const meta = {
  title: 'UI/ProgressBar',
  component: ProgressBar,
  args: { label: 'Réalisé : 6 h', value: 6, max: 24 },
  decorators: [(Story) => <div style={{ maxWidth: 480 }}><Story /></div>],
} satisfies Meta<typeof ProgressBar>

export default meta
type Story = StoryObj<typeof meta>

export const Success: Story = {}

export const Accent: Story = { args: { label: 'Planifié :', value: 18, max: 24, tone: 'accent' } }

export const Empty: Story = { args: { label: 'Réalisé : 0 h', value: 0 } }

export const Full: Story = { args: { label: 'Réalisé : 24 h', value: 24 } }
````

#### `src/components/ui/Table/Table.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import { cx } from '../../../utils/cx'
import './Table.scss'

export interface TableColumn<T> {
  /** Identifiant unique de la colonne. */
  key: string
  /** En-tête de colonne ; à omettre pour une colonne d'actions. */
  header?: ReactNode
  /** Contenu de la cellule pour une ligne. */
  render: (row: T) => ReactNode
}

export interface TableProps<T> {
  columns: TableColumn<T>[]
  rows: T[]
  /** Clé unique d'une ligne (identifiant de l'élément). */
  rowKey: (row: T) => string
  /** Cellules resserrées et texte plus petit. */
  compact?: boolean
}

/** Tableau de données décrit par ses colonnes ; défile horizontalement s'il est trop large. */
export function Table<T>({ columns, rows, rowKey, compact = false }: TableProps<T>) {
  return (
    <div className="table-wrap">
      <table className={cx('table', compact && 'table--compact')}>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key}>{c.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((c) => (
                <td key={c.key}>{c.render(row)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
````

#### `src/components/ui/Table/Table.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.table-wrap {
  overflow-x: auto;
}

.table {
  width: 100%;
  border-collapse: collapse;
  background: $surface;

  th,
  td {
    text-align: left;
    padding: $space-3;
    border-bottom: 1px solid $border;
    vertical-align: middle;
  }

  th {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    color: $text-muted;
    font-weight: 600;
  }

  tr:last-child td {
    border-bottom: none;
  }

  &--compact {
    font-size: 0.85rem;

    th,
    td {
      padding: $space-2;
    }
  }
}
````

#### `src/components/ui/Table/Table.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Badge } from '../Badge/Badge'
import { Button } from '../Button/Button'
import { Table, type TableColumn, type TableProps } from './Table'

interface Account {
  id: string
  name: string
  email: string
  admin: boolean
}

const rows: Account[] = [
  { id: '1', name: 'Admin Démo', email: 'admin@example.com', admin: true },
  { id: '2', name: 'Prof. Martin', email: 'martin@example.com', admin: false },
  { id: '3', name: 'Léa Étudiante', email: 'lea@example.com', admin: false },
]

const onEdit = fn()

const columns: TableColumn<Account>[] = [
  { key: 'name', header: 'Nom', render: (a) => <>{a.name}{a.admin && <Badge tone="accent">admin</Badge>}</> },
  { key: 'email', header: 'Email', render: (a) => a.email },
  { key: 'actions', render: (a) => <Button size="small" variant="ghost" onClick={() => onEdit(a.id)}>Modifier</Button> },
]

const meta: Meta<TableProps<Account>> = {
  title: 'UI/Table',
  component: Table,
  args: { columns, rows, rowKey: (a) => a.id },
}

export default meta
type Story = StoryObj<TableProps<Account>>

export const Default: Story = {}

export const Compact: Story = { args: { compact: true } }

export const NoRows: Story = { args: { rows: [] } }
````

#### `src/styles/main.scss` — modification (diff)

Blocs de premier niveau à supprimer : `.table-wrap`, `.table`, `.small`, `.plain-list`, `.hours-bar`. Le détail exact (lignes `-` à supprimer, lignes `+` à ajouter) est dans le diff ci-dessous.

<details><summary>Diff complet de <code>main.scss</code> pour cette étape</summary>

````diff
diff --git a/src/styles/main.scss b/src/styles/main.scss
index 80ab6ec..dd9473f 100644
--- a/src/styles/main.scss
+++ b/src/styles/main.scss
@@ -78,45 +78,6 @@ ul {
 
 // ---------- Éléments communs ----------
 
-.table-wrap {
-  overflow-x: auto;
-}
-
-.table {
-  width: 100%;
-  border-collapse: collapse;
-  background: $surface;
-
-  th,
-  td {
-    text-align: left;
-    padding: $space-3;
-    border-bottom: 1px solid $border;
-    vertical-align: middle;
-  }
-
-  th {
-    font-size: 0.8rem;
-    text-transform: uppercase;
-    letter-spacing: 0.03em;
-    color: $text-muted;
-    font-weight: 600;
-  }
-
-  tr:last-child td {
-    border-bottom: none;
-  }
-
-  &--compact {
-    font-size: 0.85rem;
-
-    th,
-    td {
-      padding: $space-2;
-    }
-  }
-}
-
 // barre de progression native : la largeur vient des attributs value / max (pas de style inline)
 .pagination {
   display: flex;
@@ -128,10 +89,6 @@ ul {
   font-size: 0.9rem;
 }
 
-.small {
-  font-size: 0.85rem;
-}
-
 // ---------- Page : Connexion — comptes de démonstration du bouchon ----------
 
 .login__demo {
@@ -148,14 +105,6 @@ ul {
   }
 }
 
-// ---------- Commun ----------
-
-.plain-list {
-  list-style: none;
-  padding: 0;
-  margin: 0;
-}
-
 // ---------- Grille de la semaine (12 px par quart d'heure, 8 h → 20 h) ----------
 
 $slot: 12px;
@@ -532,14 +481,3 @@ $quarters: 48;
   color: $danger;
   font-size: 0.85rem;
 }
-
-// ---------- Page : Volumes horaires ----------
-
-.hours-bar {
-  width: 100%;
-  accent-color: $success;
-
-  &--planned {
-    accent-color: $accent;
-  }
-}
````

</details>

#### `src/pages/HoursPage.tsx` — modification (diff)

Lignes commençant par `-` : à retirer. Lignes commençant par `+` : à ajouter.

````diff
diff --git a/src/pages/HoursPage.tsx b/src/pages/HoursPage.tsx
index ba859a4..93614dc 100644
--- a/src/pages/HoursPage.tsx
+++ b/src/pages/HoursPage.tsx
@@ -1,6 +1,6 @@
 import { useEffect, useState } from 'react'
 import { Page, PageHeader } from '../components/layout'
-import { Alert, Card, Loader, Row, Select, Stack, Text } from '../components/ui'
+import { Alert, Card, Loader, ProgressBar, Row, Select, Stack, Text } from '../components/ui'
 import { mockApi, type ApiError, type GroupDto, type HoursDto } from '../mocks/api'
 
 export default function HoursPage() {
@@ -27,8 +27,8 @@ export default function HoursPage() {
         <Card key={h.subjectId}>
           <Stack gap="small">
             <Row justify="between"><strong>{h.subjectName}</strong><span>{h.scheduledHours} h planifiées / {h.plannedHours} h prévues</span></Row>
-            <label className="small">Réalisé : {h.doneHours} h <progress className="hours-bar" value={h.doneHours} max={h.plannedHours} /></label>
-            <label className="small">Planifié : <progress className="hours-bar hours-bar--planned" value={h.scheduledHours} max={h.plannedHours} /></label>
+            <ProgressBar label={`Réalisé : ${h.doneHours} h`} value={h.doneHours} max={h.plannedHours} />
+            <ProgressBar label="Planifié :" tone="accent" value={h.scheduledHours} max={h.plannedHours} />
             {h.scheduledHours < h.plannedHours && <Text tone="muted" size="small">Reste {h.plannedHours - h.scheduledHours} h à placer.</Text>}
           </Stack>
         </Card>
````

#### `src/pages/LoginPage.tsx` — modification (diff)

Lignes commençant par `-` : à retirer. Lignes commençant par `+` : à ajouter.

````diff
diff --git a/src/pages/LoginPage.tsx b/src/pages/LoginPage.tsx
index c71a650..5f16d81 100644
--- a/src/pages/LoginPage.tsx
+++ b/src/pages/LoginPage.tsx
@@ -2,7 +2,7 @@ import { useState, type FormEvent } from 'react'
 import { useNavigate } from 'react-router'
 import { useAuth } from '../App'
 import { AuthLayout } from '../components/layout'
-import { Alert, Badge, Button, Field, Stack, Text } from '../components/ui'
+import { Alert, Badge, Button, Field, Stack, Table, Text } from '../components/ui'
 import { mockApi, type ApiError } from '../mocks/api'
 
 export default function LoginPage() {
@@ -49,43 +49,41 @@ export default function LoginPage() {
 
       <div className="login__demo">
         <h2>Comptes de démonstration</h2>
-        <table className="table table--compact">
-          <thead>
-            <tr>
-              <th>Nom</th>
-              <th>Email</th>
-              <th>Mot de passe</th>
-              <th />
-            </tr>
-          </thead>
-          <tbody>
-            {accounts.map((a) => (
-              <tr key={a.email}>
-                <td>
+        <Table
+          compact
+          rows={accounts}
+          rowKey={(a) => a.email}
+          columns={[
+            {
+              key: 'name',
+              header: 'Nom',
+              render: (a) => (
+                <>
                   {a.displayName}
                   {a.role === 'ADMIN' && <Badge tone="accent">admin</Badge>}
                   {a.note && <Text as="div" tone="muted" size="small">{a.note}</Text>}
-                </td>
-                <td>{a.email}</td>
-                <td>
-                  <code>{a.password}</code>
-                </td>
-                <td>
-                  <Button
-                    variant="ghost"
-                    size="small"
-                    onClick={() => {
-                      setEmail(a.email)
-                      setPassword(a.password)
-                    }}
-                  >
-                    Utiliser
-                  </Button>
-                </td>
-              </tr>
-            ))}
-          </tbody>
-        </table>
+                </>
+              ),
+            },
+            { key: 'email', header: 'Email', render: (a) => a.email },
+            { key: 'password', header: 'Mot de passe', render: (a) => <code>{a.password}</code> },
+            {
+              key: 'use',
+              render: (a) => (
+                <Button
+                  variant="ghost"
+                  size="small"
+                  onClick={() => {
+                    setEmail(a.email)
+                    setPassword(a.password)
+                  }}
+                >
+                  Utiliser
+                </Button>
+              ),
+            },
+          ]}
+        />
         <Text as="p" tone="muted" size="small">Données en mémoire : elles sont réinitialisées à chaque rechargement de la page.</Text>
       </div>
     </AuthLayout>
````

#### `src/pages/ReferencePage.tsx` — modification (diff)

Lignes commençant par `-` : à retirer. Lignes commençant par `+` : à ajouter.

````diff
diff --git a/src/pages/ReferencePage.tsx b/src/pages/ReferencePage.tsx
index 673e052..d5a67e8 100644
--- a/src/pages/ReferencePage.tsx
+++ b/src/pages/ReferencePage.tsx
@@ -1,6 +1,6 @@
 import { useEffect, useState } from 'react'
 import { Page } from '../components/layout'
-import { Alert, Button, Card, Checkbox, Field, Grid, Row, Select, Stack, Text } from '../components/ui'
+import { Alert, Button, Card, Checkbox, Field, Grid, List, Row, Select, Stack, Text } from '../components/ui'
 import { mockApi, type ApiError, type GroupDto, type RoomDto, type SubjectDto, type UserSummary } from '../mocks/api'
 
 type Person = UserSummary & { teacher: boolean }
@@ -46,7 +46,7 @@ export default function ReferencePage() {
         <Card as="section">
           <Stack>
             <h2>Salles</h2>
-            <ul className="plain-list">{rooms.map((r) => <li key={r.id}>{r.name} <Text tone="muted" size="small">— {r.capacity} places</Text></li>)}</ul>
+            <List items={rooms} getKey={(r) => r.id} renderItem={(r) => <>{r.name} <Text tone="muted" size="small">— {r.capacity} places</Text></>} />
             <input placeholder="Nom" value={room.name} onChange={(e) => setRoom({ ...room, name: e.target.value })} aria-label="Nom de la salle" />
             <Field inline label="Capacité"><input type="number" min={1} value={room.capacity} onChange={(e) => setRoom({ ...room, capacity: Number(e.target.value) })} /></Field>
             <Button onClick={() => run(() => mockApi.createRoom(room.name, room.capacity), 'Salle ajoutée.')}>Ajouter</Button>
@@ -55,7 +55,7 @@ export default function ReferencePage() {
         <Card as="section">
           <Stack>
             <h2>Groupes</h2>
-            <ul className="plain-list">{groups.map((g) => <li key={g.id}>{g.name} <Text tone="muted" size="small">— effectif {g.size}, {g.enrolled} inscrits</Text></li>)}</ul>
+            <List items={groups} getKey={(g) => g.id} renderItem={(g) => <>{g.name} <Text tone="muted" size="small">— effectif {g.size}, {g.enrolled} inscrits</Text></>} />
             <input placeholder="Nom" value={group.name} onChange={(e) => setGroup({ ...group, name: e.target.value })} aria-label="Nom du groupe" />
             <Field inline label="Effectif"><input type="number" min={1} value={group.size} onChange={(e) => setGroup({ ...group, size: Number(e.target.value) })} /></Field>
             <Row>
@@ -67,7 +67,7 @@ export default function ReferencePage() {
         <Card as="section">
           <Stack>
             <h2>Matières</h2>
-            <ul className="plain-list">{subjects.map((s) => <li key={s.id}>{s.name} <Text tone="muted" size="small">— {s.groupName}, {s.plannedHours} h</Text></li>)}</ul>
+            <List items={subjects} getKey={(s) => s.id} renderItem={(s) => <>{s.name} <Text tone="muted" size="small">— {s.groupName}, {s.plannedHours} h</Text></>} />
             <input placeholder="Nom" value={subject.name} onChange={(e) => setSubject({ ...subject, name: e.target.value })} aria-label="Nom de la matière" />
             <Field inline label="Heures prévues"><input type="number" min={1} value={subject.plannedHours} onChange={(e) => setSubject({ ...subject, plannedHours: Number(e.target.value) })} /></Field>
             <Select value={subject.groupId} onChange={(groupId) => setSubject({ ...subject, groupId })} placeholder="— groupe —" options={groups.map((g) => ({ value: g.id, label: g.name }))} aria-label="Groupe" />
````


**Vérifier** : comme à l'étape 4.

**Commit :**

````text
feat(ui): composants d'affichage Table, List, ProgressBar

- Table<T> : tableau décrit par ses colonnes (key, header, render),
  générique et typé sur la ligne affichée ; défile horizontalement
- List<T> : liste sans puces (items, getKey, renderItem)
- ProgressBar : <progress> natif + libellé, tons success / accent
  (ex-.hours-bar spécifique à la page Volumes horaires, désormais générique)

Rendu vérifié identique.
````

---

## Étape 8 — Composants métier de l'emploi du temps

**Composants** (`components/timetable`) : `WeekGrid`, `CourseSlot`, `WeekNav`, `ConflictList`, `HoursCard`. Ils sont construits sur la bibliothèque générique : c'est la **spécialisation** demandée par le sujet (par exemple `HoursCard` = `Card` + `Stack` + `Row` + `ProgressBar` + `Text`).

À noter :

- `WeekGrid` et `WeekNav` sortent enfin de `MyWeekPage.tsx`. Les autres pages ne dépendent plus d'une page ;
- le calcul des semaines ISO et des dates locales sort de `mocks/api.ts` et de `BuildPage.tsx` vers `utils/dates.ts` : il servira encore quand les bouchons auront disparu ;
- les 48 classes `.course--top-N`, 16 `.course--span-N` et 12 `.week-grid__hour--N` écrites à la main sont **générées** par des boucles Sass `@for`. La géométrie (12 px par quart d'heure, de 8 h à 20 h) est partagée entre `grid.ts` et `_grid.scss` ;
- `fixtures.ts` fournit des données d'exemple à dates fixes pour les stories ;
- après cette étape, **plus aucune page ne contient de `className`**, sauf le bloc de démonstration du bouchon dans `LoginPage`, qui disparaît à l'étape suivante.

`main.scss` est donné en entier : à ce stade, il ne contient plus que le reset, les éléments HTML de base, `.pagination` (qui servira à l'étape 11) et `.login__demo`.

#### `src/utils/dates.ts` — nouveau

````ts
// Semaines ISO 8601 (AAAA-Www) et dates locales, calculées comme côté serveur (IsoWeeks).

const DAY = 86_400_000

/** Semaine ISO contenant la date, ex. 2026-W50. */
export function isoWeekOf(date: Date): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const day = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - day)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / DAY + 1) / 7)
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`
}

/** Lundi 0 h (heure locale) d'une semaine ISO. */
export function mondayOf(week: string): Date {
  const m = /^(\d{4})-W(\d{2})$/.exec(week)
  if (!m) throw new Error(`Semaine invalide : ${week} (format attendu AAAA-Www)`)
  const jan4 = new Date(Number(m[1]), 0, 4)
  const monday = new Date(jan4)
  monday.setDate(jan4.getDate() - ((jan4.getDay() + 6) % 7) + (Number(m[2]) - 1) * 7)
  monday.setHours(0, 0, 0, 0)
  return monday
}

/** Semaine décalée de n semaines (n négatif : vers le passé). */
export function shiftWeek(week: string, n: number): string {
  return isoWeekOf(new Date(mondayOf(week).getTime() + n * 7 * DAY + 12 * 3_600_000))
}

/** Date ISO → valeur d'un <input type="datetime-local"> (heure locale, à la minute). */
export function toLocalInput(iso: string): string {
  const d = new Date(iso)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

/** Heure locale « 09:00 ». */
export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
}
````

#### `src/components/timetable/fixtures.ts` — nouveau

````ts
// Données d'exemple pour les stories des composants métier (dates fixes : semaine 2026-W50).
import type { CourseDto, HoursDto } from '../../mocks/api'

const course = (id: string, subjectName: string, day: number, start: string, end: string, past = false): CourseDto => ({
  id,
  subjectId: `s-${subjectName}`,
  subjectName,
  groupId: 'g-td1',
  groupName: 'TD1',
  teacherId: 'u-martin',
  teacherName: 'Prof. Martin',
  roomId: 'r-201',
  roomName: 'Salle 201',
  start: `2026-12-${String(7 + day).padStart(2, '0')}T${start}:00`,
  end: `2026-12-${String(7 + day).padStart(2, '0')}T${end}:00`,
  past,
})

export const WEEK = '2026-W50'

export const COURSES: CourseDto[] = [
  course('c1', 'React', 0, '09:00', '12:00', true),
  course('c2', 'Java', 1, '14:00', '17:00'),
  course('c3', 'React', 2, '09:00', '11:30'),
  course('c4', 'Anglais', 3, '08:00', '08:30'),
  course('c5', 'Projet', 4, '16:00', '20:00'),
]

export const HOURS: HoursDto = { subjectId: 's-react', subjectName: 'React', plannedHours: 24, scheduledHours: 18, doneHours: 6 }
````

#### `src/components/timetable/index.ts` — nouveau

````ts
// Composants métier de l'emploi du temps : ils s'appuient sur la bibliothèque générique (components/ui).
export { ConflictList, type ConflictListProps } from './ConflictList/ConflictList'
export { HoursCard, type HoursCardProps } from './HoursCard/HoursCard'
export { CourseSlot, type CourseSlotProps } from './WeekGrid/CourseSlot'
export { WeekGrid, type WeekGridProps } from './WeekGrid/WeekGrid'
export { WeekNav, type WeekNavProps } from './WeekNav/WeekNav'
````

#### `src/components/timetable/ConflictList/ConflictList.tsx` — nouveau

````tsx
import type { ConflictDto } from '../../../mocks/api'
import './ConflictList.scss'

export interface ConflictListProps {
  /** Conflits renvoyés par la vérification d'un cours (salle, enseignant, groupe, capacité, volume…). */
  conflicts: ConflictDto[]
}

/** Liste des conflits qui empêchent de placer un cours : code métier + explication. */
export function ConflictList({ conflicts }: ConflictListProps) {
  return (
    <ul className="conflict-list">
      {conflicts.map((c) => (
        <li key={c.code}>
          <strong>{c.code}</strong> — {c.message}
        </li>
      ))}
    </ul>
  )
}
````

#### `src/components/timetable/ConflictList/ConflictList.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.conflict-list {
  margin: 0;
  padding-left: $space-3;
  color: $danger;
  font-size: 0.85rem;
}
````

#### `src/components/timetable/ConflictList/ConflictList.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { ConflictList } from './ConflictList'

const meta = {
  title: 'Timetable/ConflictList',
  component: ConflictList,
  args: { conflicts: [{ code: 'ROOM_CONFLICT', message: 'La salle Salle 201 est occupée par React (09:00–12:00)' }] },
  decorators: [(Story) => <div style={{ maxWidth: 300 }}><Story /></div>],
} satisfies Meta<typeof ConflictList>

export default meta
type Story = StoryObj<typeof meta>

export const OneConflict: Story = {}

export const SeveralConflicts: Story = {
  args: {
    conflicts: [
      { code: 'COURSE_IN_PAST', message: 'Le créneau est déjà passé' },
      { code: 'TEACHER_CONFLICT', message: 'Prof. Martin enseigne déjà : React (09:00–12:00)' },
      { code: 'ROOM_TOO_SMALL', message: 'La salle Box 3 (8 places) est trop petite pour 28 étudiants' },
      { code: 'HOURS_EXCEEDED', message: 'Volume dépassé pour React : 24 h déjà planifiées sur 24 h' },
    ],
  },
}
````

#### `src/components/timetable/HoursCard/HoursCard.tsx` — nouveau

````tsx
import type { HoursDto } from '../../../mocks/api'
import { Card } from '../../ui/Card/Card'
import { ProgressBar } from '../../ui/ProgressBar/ProgressBar'
import { Row } from '../../ui/Row/Row'
import { Stack } from '../../ui/Stack/Stack'
import { Text } from '../../ui/Text/Text'

export interface HoursCardProps {
  /** Volumes d'une matière : prévu, planifié, réalisé (en heures). */
  hours: HoursDto
}

/** Avancement d'une matière : heures réalisées et planifiées par rapport au volume prévu. */
export function HoursCard({ hours: h }: HoursCardProps) {
  return (
    <Card>
      <Stack gap="small">
        <Row justify="between">
          <strong>{h.subjectName}</strong>
          <span>
            {h.scheduledHours} h planifiées / {h.plannedHours} h prévues
          </span>
        </Row>
        <ProgressBar label={`Réalisé : ${h.doneHours} h`} value={h.doneHours} max={h.plannedHours} />
        <ProgressBar label="Planifié :" tone="accent" value={h.scheduledHours} max={h.plannedHours} />
        {h.scheduledHours < h.plannedHours && (
          <Text tone="muted" size="small">
            Reste {h.plannedHours - h.scheduledHours} h à placer.
          </Text>
        )}
      </Stack>
    </Card>
  )
}
````

#### `src/components/timetable/HoursCard/HoursCard.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { HOURS } from '../fixtures'
import { HoursCard } from './HoursCard'

const meta = {
  title: 'Timetable/HoursCard',
  component: HoursCard,
  args: { hours: HOURS },
  decorators: [(Story) => <div style={{ maxWidth: 720 }}><Story /></div>],
} satisfies Meta<typeof HoursCard>

export default meta
type Story = StoryObj<typeof meta>

/** Des heures restent à placer : le reste est indiqué. */
export const InProgress: Story = {}

export const FullyScheduled: Story = { args: { hours: { ...HOURS, scheduledHours: 24, doneHours: 12 } } }

export const NotStarted: Story = { args: { hours: { ...HOURS, scheduledHours: 0, doneHours: 0 } } }
````

#### `src/components/timetable/WeekGrid/CourseSlot.tsx` — nouveau

````tsx
import type { CourseDto } from '../../../mocks/api'
import { formatTime } from '../../../utils/dates'
import { cx } from '../../../utils/cx'
import { Text } from '../../ui/Text/Text'
import { quarterOf } from './grid'
import './CourseSlot.scss'

export interface CourseSlotProps {
  course: CourseDto
  /** Texte secondaire (enseignant · salle, groupe · salle…). */
  label: string
  onSelect?: (course: CourseDto) => void
}

/**
 * Un cours dans une colonne de WeekGrid : position et hauteur selon son début et sa durée,
 * grisé s'il est passé. À placer dans un conteneur positionné (la colonne du jour).
 */
export function CourseSlot({ course, label, onSelect }: CourseSlotProps) {
  const top = quarterOf(course.start)
  const span = quarterOf(course.end) - top
  const text = `${label} — ${formatTime(course.start)} à ${formatTime(course.end)}`
  return (
    <button
      role="row"
      type="button"
      className={cx('course', `course--top-${top}`, `course--span-${span}`, course.past && 'course--past')}
      onClick={() => onSelect?.(course)}
      aria-label={text}
      title={text}
    >
      <strong>{course.subjectName}</strong>
      <Text size="small">{label}</Text>
    </button>
  )
}
````

#### `src/components/timetable/WeekGrid/WeekGrid.tsx` — nouveau

````tsx
import type { CourseDto } from '../../../mocks/api'
import { mondayOf } from '../../../utils/dates'
import { CourseSlot } from './CourseSlot'
import { FIRST_HOUR, LAST_HOUR } from './grid'
import './WeekGrid.scss'

export interface WeekGridProps {
  /** Semaine ISO affichée (AAAA-Www). */
  week: string
  /** Cours de la semaine : chacun est placé dans la colonne de son jour, selon son début et sa durée. */
  courses: CourseDto[]
  /** Texte secondaire d'un cours, selon le point de vue (enseignant · salle, groupe · salle…). */
  label: (course: CourseDto) => string
  /** Clic sur un cours (sélection pour modification). */
  onSelect?: (course: CourseDto) => void
}

/** Grille de la semaine, du lundi au samedi, de 8 h à 20 h. */
export function WeekGrid({ week, courses, label, onSelect }: WeekGridProps) {
  const monday = mondayOf(week)
  const days = Array.from({ length: 6 }, (_, i) => new Date(monday.getTime() + i * 86_400_000))
  return (
    <div className="week-grid" role="table" aria-label={`Semaine ${week}`}>
      <div className="week-grid__hours" aria-hidden="true">
        {Array.from({ length: LAST_HOUR - FIRST_HOUR }, (_, i) => (
          <span key={i} className={`week-grid__hour week-grid__hour--${i}`}>
            {FIRST_HOUR + i} h
          </span>
        ))}
      </div>
      {days.map((d) => (
        <div key={d.toISOString()} className="week-grid__day" role="rowgroup">
          <div className="week-grid__title" role="columnheader">
            {d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' })}
          </div>
          <div className="week-grid__body">
            {courses
              .filter((c) => new Date(c.start).toDateString() === d.toDateString())
              .map((c) => (
                <CourseSlot key={c.id} course={c} label={label(c)} onSelect={onSelect} />
              ))}
          </div>
        </div>
      ))}
    </div>
  )
}
````

#### `src/components/timetable/WeekGrid/grid.ts` — nouveau

````ts
// Géométrie de la grille de la semaine, partagée par WeekGrid et CourseSlot (miroir de _grid.scss).

/** Première heure affichée. */
export const FIRST_HOUR = 8
/** Heure de fin de la grille. */
export const LAST_HOUR = 20

/** Position verticale d'un instant dans la grille, en quarts d'heure depuis FIRST_HOUR. */
export function quarterOf(iso: string): number {
  const d = new Date(iso)
  return (d.getHours() - FIRST_HOUR) * 4 + Math.round(d.getMinutes() / 15)
}
````

#### `src/components/timetable/WeekGrid/CourseSlot.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;
@use 'grid' as *;

.course {
  position: absolute;
  left: 2px;
  right: 2px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  overflow: hidden;
  padding: 2px $space-1;
  border: none;
  border-left: 4px solid $accent;
  border-radius: $radius-small;
  background: rgba($accent, 0.14);
  color: $text;
  text-align: left;
  font-size: 0.8rem;
  cursor: pointer;

  &--past {
    opacity: 0.55;
  }
}

// début : un cran par quart d'heure depuis 8 h
@for $i from 0 to $quarters {
  .course--top-#{$i} {
    top: $slot * $i;
  }
}

// durée : de 1 à 16 quarts d'heure (4 h)
@for $i from 1 through $max-span {
  .course--span-#{$i} {
    height: $slot * $i - 2px;
  }
}
````

#### `src/components/timetable/WeekGrid/WeekGrid.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;
@use 'grid' as *;

.week-grid {
  display: grid;
  grid-template-columns: 48px repeat(6, minmax(110px, 1fr));
  gap: 4px;
  overflow-x: auto;

  &__hours {
    position: relative;
    margin-top: 28px;
    height: $slot * $quarters;
  }

  &__hour {
    position: absolute;
    font-size: 0.75rem;
    color: $text-muted;
  }

  &__title {
    height: 24px;
    font-size: 0.8rem;
    font-weight: 700;
    text-transform: capitalize;
    text-align: center;
  }

  &__body {
    position: relative;
    height: $slot * $quarters;
    background: repeating-linear-gradient(to bottom, $bg 0, $bg ($slot * 4 - 1), $border ($slot * 4 - 1), $border ($slot * 4));
    border-radius: $radius-small;
  }
}

// une étiquette par heure, positionnée sans style inline
@for $i from 0 to $hours {
  .week-grid__hour--#{$i} {
    top: $slot * 4 * $i;
  }
}
````

#### `src/components/timetable/WeekGrid/_grid.scss` — nouveau

````scss
// Géométrie de la grille de la semaine (miroir de grid.ts) : 12 px par quart d'heure, de 8 h à 20 h.
$slot: 12px;
$hours: 12;
$quarters: $hours * 4;
// un cours dure au plus 4 h
$max-span: 16;
````

#### `src/components/timetable/WeekGrid/CourseSlot.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { COURSES } from '../fixtures'
import { CourseSlot } from './CourseSlot'

const meta = {
  title: 'Timetable/CourseSlot',
  component: CourseSlot,
  // Un CourseSlot se positionne dans la colonne d'un jour : on reproduit ce conteneur.
  decorators: [(Story) => <div style={{ position: 'relative', width: 140, height: 576, background: '#f6f7fb' }}><Story /></div>],
  args: { course: COURSES[1], label: 'Prof. Leroy · Salle 201', onSelect: fn() },
} satisfies Meta<typeof CourseSlot>

export default meta
type Story = StoryObj<typeof meta>

export const Upcoming: Story = {}

export const Past: Story = { args: { course: COURSES[0] } }

/** 30 minutes : la hauteur minimale, le texte est tronqué. */
export const Short: Story = { args: { course: COURSES[3] } }

/** 4 heures : la durée maximale. */
export const Long: Story = { args: { course: COURSES[4] } }
````

#### `src/components/timetable/WeekGrid/WeekGrid.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { COURSES, WEEK } from '../fixtures'
import { WeekGrid } from './WeekGrid'

const meta = {
  title: 'Timetable/WeekGrid',
  component: WeekGrid,
  args: { week: WEEK, courses: COURSES, label: (c) => `${c.teacherName} · ${c.roomName}`, onSelect: fn() },
} satisfies Meta<typeof WeekGrid>

export default meta
type Story = StoryObj<typeof meta>

/** Cours passés grisés, durées de 30 min à 4 h, de 8 h à 20 h. */
export const WithCourses: Story = {}

export const EmptyWeek: Story = { args: { courses: [] } }

/** Point de vue enseignant : le texte secondaire montre le groupe et la salle. */
export const TeacherView: Story = { args: { label: (c) => `${c.groupName} · ${c.roomName}` } }
````

#### `src/components/timetable/WeekNav/WeekNav.tsx` — nouveau

````tsx
import { isoWeekOf, mondayOf, shiftWeek } from '../../../utils/dates'
import { Button } from '../../ui/Button/Button'
import { Row } from '../../ui/Row/Row'

export interface WeekNavProps {
  /** Semaine ISO affichée (AAAA-Www). */
  week: string
  /** Reçoit la nouvelle semaine (précédente, suivante ou courante). */
  onChange: (week: string) => void
}

/** Navigation de semaine en semaine : précédente, suivante, retour à la semaine courante. */
export function WeekNav({ week, onChange }: WeekNavProps) {
  return (
    <Row>
      <Button size="small" onClick={() => onChange(shiftWeek(week, -1))} aria-label="Semaine précédente">
        ←
      </Button>
      <strong>
        {week} · {mondayOf(week).toLocaleDateString('fr-FR')}
      </strong>
      <Button size="small" onClick={() => onChange(shiftWeek(week, 1))} aria-label="Semaine suivante">
        →
      </Button>
      <Button variant="ghost" size="small" onClick={() => onChange(isoWeekOf(new Date()))}>
        Aujourd'hui
      </Button>
    </Row>
  )
}
````

#### `src/components/timetable/WeekNav/WeekNav.stories.tsx` — nouveau

````tsx
import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { WEEK } from '../fixtures'
import { WeekNav, type WeekNavProps } from './WeekNav'

function Controlled(args: WeekNavProps) {
  const [week, setWeek] = useState(args.week)
  return <WeekNav week={week} onChange={(w) => { setWeek(w); args.onChange(w) }} />
}

const meta = {
  title: 'Timetable/WeekNav',
  component: WeekNav,
  render: Controlled,
  args: { week: WEEK, onChange: fn() },
} satisfies Meta<typeof WeekNav>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Passage d'une année à l'autre (semaine 53 → semaine 1). */
export const YearBoundary: Story = { args: { week: '2026-W53' } }
````

#### `src/styles/main.scss` — remplace entièrement

````scss
// ==========================================================================
// Emploi du temps — styles globaux : reset et éléments HTML de base.
// Les variables (couleurs, espacements…) sont dans _tokens.scss ; les styles
// propres à un composant sont dans le fichier .scss de ce composant.
// ==========================================================================

@use 'tokens' as *;

// ---------- Reset ----------

*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  padding: 0;
}

body {
  font-family: $font;
  font-size: 15px;
  line-height: 1.5;
  color: $text;
  background: $bg;
  -webkit-font-smoothing: antialiased;
}

h1,
h2,
h3,
h4,
p {
  margin: 0;
}

h1 {
  font-size: 1.6rem;
  line-height: 1.25;
}

h2 {
  font-size: 1.2rem;
}

h3 {
  font-size: 1.05rem;
}

a {
  color: $accent;
}

button,
input,
select,
textarea {
  font: inherit;
  color: inherit;
}

code {
  font-family: $mono;
  font-size: 0.9em;
  background: $bg;
  padding: 0 $space-1;
  border-radius: 4px;
}

ul {
  margin: 0;
  padding-left: 1.2rem;
}

// ---------- Éléments communs ----------

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: $space-3;
  margin-top: $space-5;
  color: $text-muted;
  font-size: 0.9rem;
}

// ---------- Page : Connexion — comptes de démonstration du bouchon ----------

.login__demo {
  border-top: 1px solid $border;
  padding-top: $space-4;

  h2 {
    font-size: 0.95rem;
    margin-bottom: $space-2;
  }

  .table {
    margin-bottom: $space-2;
  }
}
````

#### `src/pages/BuildPage.tsx` — remplace entièrement

````tsx
import { useEffect, useRef, useState } from 'react'
import { Page, PageHeader, SplitLayout } from '../components/layout'
import { ConflictList, WeekGrid, WeekNav } from '../components/timetable'
import { Alert, Button, Card, Field, Row, Select, Stack } from '../components/ui'
import { mockApi, type ApiError, type CheckDto, type CourseDto, type GroupDto, type RoomDto, type SubjectDto, type UserSummary } from '../mocks/api'
import { isoWeekOf, mondayOf, toLocalInput } from '../utils/dates'

export default function BuildPage() {
  const [week, setWeek] = useState(isoWeekOf(new Date(Date.now() + 7 * 86_400_000)))
  const [groups, setGroups] = useState<GroupDto[]>([])
  const [groupId, setGroupId] = useState('')
  const [subjects, setSubjects] = useState<SubjectDto[]>([])
  const [rooms, setRooms] = useState<RoomDto[]>([])
  const [teachers, setTeachers] = useState<UserSummary[]>([])
  const [list, setList] = useState<CourseDto[]>([])
  const [editing, setEditing] = useState<string | null>(null)
  const [form, setForm] = useState({ subjectId: '', teacherId: '', roomId: '', start: '', end: '' })
  const [check, setCheck] = useState<CheckDto | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [reload, setReload] = useState(0)
  const ticket = useRef(0)

  useEffect(() => {
    mockApi.listGroups().then((g) => { setGroups(g); setGroupId((id) => id || g[0]?.id || '') }).catch(() => setGroups([]))
    mockApi.listRooms().then(setRooms).catch(() => setRooms([]))
    mockApi.people().then((p) => setTeachers(p.filter((x) => x.teacher))).catch(() => setTeachers([]))
  }, [])

  useEffect(() => {
    if (!groupId) return
    mockApi.listSubjects(groupId).then(setSubjects).catch(() => setSubjects([]))
    mockApi.week(week, { groupId }).then(setList).catch(() => setList([]))
  }, [groupId, week, reload])

  useEffect(() => {
    const d = new Date(mondayOf(week).getTime() + 9 * 3_600_000)
    setForm((f) => (f.start ? f : { ...f, start: toLocalInput(d.toISOString()), end: toLocalInput(new Date(d.getTime() + 2 * 3_600_000).toISOString()) }))
  }, [week])

  // vérification en direct (debounce 300 ms, réponses obsolètes ignorées)
  useEffect(() => {
    const { subjectId, teacherId, roomId, start, end } = form
    if (!subjectId || !teacherId || !roomId || !start || !end) {
      setCheck(null)
      return
    }
    const mine = ++ticket.current
    const timer = setTimeout(() => {
      mockApi.check({ subjectId, teacherId, roomId, start: new Date(start).toISOString(), end: new Date(end).toISOString() }, editing ?? undefined)
        .then((r) => { if (mine === ticket.current) { setCheck(r); setFormError(null) } })
        .catch((e: ApiError) => { if (mine === ticket.current) { setCheck(null); setFormError(e.fields ? Object.values(e.fields).join(' · ') : e.message) } })
    }, 300)
    return () => clearTimeout(timer)
  }, [form, editing])

  async function save() {
    setMessage(null)
    const req = { ...form, start: new Date(form.start).toISOString(), end: new Date(form.end).toISOString() }
    try {
      await (editing ? mockApi.updateCourse(editing, req) : mockApi.createCourse(req))
      setMessage(editing ? 'Cours déplacé.' : 'Cours placé.')
      setEditing(null)
      setReload((n) => n + 1)
    } catch (e) {
      setFormError((e as ApiError).message)
    }
  }

  async function remove() {
    if (!editing) return
    try {
      await mockApi.deleteCourse(editing)
      setMessage('Cours supprimé.')
      setEditing(null)
      setReload((n) => n + 1)
    } catch (e) {
      setFormError((e as ApiError).message)
    }
  }

  function select(c: CourseDto) {
    setEditing(c.id)
    setForm({ subjectId: c.subjectId, teacherId: c.teacherId, roomId: c.roomId, start: toLocalInput(c.start), end: toLocalInput(c.end) })
  }

  return (
    <Page>
      <PageHeader title="Construction">
        <Row>
          <Select value={groupId} onChange={setGroupId} options={groups.map((g) => ({ value: g.id, label: `${g.name} (${g.size})` }))} aria-label="Groupe" />
          <WeekNav week={week} onChange={setWeek} />
        </Row>
      </PageHeader>
      {message && <Alert tone="success">{message}</Alert>}
      <SplitLayout
        side={
          <Card as="aside">
            <Stack>
              <h2>{editing ? 'Modifier le cours' : 'Placer un cours'}</h2>
              <Field label="Matière"><Select value={form.subjectId} onChange={(subjectId) => setForm({ ...form, subjectId })} placeholder="—" options={subjects.map((s) => ({ value: s.id, label: `${s.name} (${s.plannedHours} h)` }))} /></Field>
              <Field label="Enseignant"><Select value={form.teacherId} onChange={(teacherId) => setForm({ ...form, teacherId })} placeholder="—" options={teachers.map((t) => ({ value: t.id, label: t.displayName }))} /></Field>
              <Field label="Salle"><Select value={form.roomId} onChange={(roomId) => setForm({ ...form, roomId })} placeholder="—" options={rooms.map((r) => ({ value: r.id, label: `${r.name} (${r.capacity} pl.)` }))} /></Field>
              <Field label="Début"><input type="datetime-local" step={900} value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} /></Field>
              <Field label="Fin"><input type="datetime-local" step={900} value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} /></Field>
              <div aria-live="polite">
                {formError && <Alert tone="error">{formError}</Alert>}
                {check && (check.ok ? <Alert tone="success">✓ Aucun conflit</Alert> : (
                  <ConflictList conflicts={check.conflicts} />
                ))}
              </div>
              <Button variant="primary" disabled={!check?.ok} onClick={save}>{editing ? 'Déplacer' : 'Placer'}</Button>
              {editing && (
                <Row>
                  <Button variant="danger" size="small" onClick={remove}>Supprimer</Button>
                  <Button variant="ghost" size="small" onClick={() => setEditing(null)}>Annuler</Button>
                </Row>
              )}
            </Stack>
          </Card>
        }
      >
        <WeekGrid week={week} courses={list} onSelect={select} label={(c) => `${c.teacherName} · ${c.roomName}`} />
      </SplitLayout>
    </Page>
  )
}
````

#### `src/pages/HoursPage.tsx` — remplace entièrement

````tsx
import { useEffect, useState } from 'react'
import { Page, PageHeader } from '../components/layout'
import { HoursCard } from '../components/timetable'
import { Alert, Loader, Select } from '../components/ui'
import { mockApi, type ApiError, type GroupDto, type HoursDto } from '../mocks/api'

export default function HoursPage() {
  const [groups, setGroups] = useState<GroupDto[]>([])
  const [groupId, setGroupId] = useState('')
  const [list, setList] = useState<HoursDto[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    mockApi.listGroups().then((g) => { setGroups(g); setGroupId((id) => id || g[0]?.id || '') }).catch(() => setGroups([]))
  }, [])

  useEffect(() => {
    if (groupId) mockApi.hours(groupId).then(setList).catch((e: ApiError) => setError(e.message))
  }, [groupId])

  return (
    <Page narrow>
      <PageHeader title="Volumes horaires">
        <Select value={groupId} onChange={setGroupId} options={groups.map((g) => ({ value: g.id, label: g.name }))} aria-label="Groupe" />
      </PageHeader>
      {error && <Alert tone="error">{error}</Alert>}
      {!list ? <Loader /> : list.map((h) => <HoursCard key={h.subjectId} hours={h} />)}
    </Page>
  )
}
````

#### `src/pages/MyWeekPage.tsx` — remplace entièrement

````tsx
import { useEffect, useState } from 'react'
import { Page, PageHeader } from '../components/layout'
import { WeekGrid, WeekNav } from '../components/timetable'
import { Alert, Loader, Text } from '../components/ui'
import { mockApi, type ApiError, type CourseDto } from '../mocks/api'
import { isoWeekOf } from '../utils/dates'

export default function MyWeekPage() {
  const [week, setWeek] = useState(isoWeekOf(new Date()))
  const [list, setList] = useState<CourseDto[] | null>(null)
  const [teacher, setTeacher] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    mockApi.myRoles().then((r) => setTeacher(r.includes('TEACHER'))).catch(() => setTeacher(false))
  }, [])

  useEffect(() => {
    mockApi.myWeek(week).then(setList).catch((e: ApiError) => setError(e.message))
  }, [week])

  return (
    <Page>
      <PageHeader title="Ma semaine">
        <WeekNav week={week} onChange={setWeek} />
      </PageHeader>
      {error && <Alert tone="error">{error}</Alert>}
      {!list ? <Loader /> : (
        <>
          {list.length === 0 && <Text as="p" tone="muted">Aucun cours cette semaine.</Text>}
          <WeekGrid week={week} courses={list} label={(c) => (teacher ? `${c.groupName} · ${c.roomName}` : `${c.teacherName} · ${c.roomName}`)} />
        </>
      )}
    </Page>
  )
}
````

#### `src/pages/ViewPage.tsx` — remplace entièrement

````tsx
import { useEffect, useState } from 'react'
import { Page, PageHeader } from '../components/layout'
import { WeekGrid, WeekNav } from '../components/timetable'
import { Alert, Row, Select } from '../components/ui'
import { mockApi, type ApiError, type CourseDto, type GroupDto, type RoomDto, type UserSummary } from '../mocks/api'
import { isoWeekOf } from '../utils/dates'

type Kind = 'groupId' | 'teacherId' | 'roomId'

const KINDS = [
  { value: 'groupId', label: 'Par groupe' },
  { value: 'teacherId', label: 'Par enseignant' },
  { value: 'roomId', label: 'Par salle' },
]

export default function ViewPage() {
  const [week, setWeek] = useState(isoWeekOf(new Date()))
  const [kind, setKind] = useState<Kind>('groupId')
  const [target, setTarget] = useState('')
  const [groups, setGroups] = useState<GroupDto[]>([])
  const [rooms, setRooms] = useState<RoomDto[]>([])
  const [teachers, setTeachers] = useState<UserSummary[]>([])
  const [list, setList] = useState<CourseDto[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    mockApi.listGroups().then((g) => { setGroups(g); setTarget((t) => t || g[0]?.id || '') }).catch(() => setGroups([]))
    mockApi.listRooms().then(setRooms).catch(() => setRooms([]))
    mockApi.people().then((p) => setTeachers(p.filter((x) => x.teacher))).catch(() => setTeachers([]))
  }, [])

  useEffect(() => {
    if (target) mockApi.week(week, { [kind]: target }).then(setList).catch((e: ApiError) => setError(e.message))
  }, [week, kind, target])

  const options = kind === 'groupId' ? groups.map((g) => ({ value: g.id, label: g.name })) : kind === 'roomId' ? rooms.map((r) => ({ value: r.id, label: r.name })) : teachers.map((t) => ({ value: t.id, label: t.displayName }))

  function changeKind(k: Kind) {
    setKind(k)
    const first = k === 'groupId' ? groups[0]?.id : k === 'roomId' ? rooms[0]?.id : teachers[0]?.id
    setTarget(first ?? '')
  }

  return (
    <Page>
      <PageHeader title="Consulter">
        <WeekNav week={week} onChange={setWeek} />
      </PageHeader>
      <Row>
        <Select value={kind} onChange={(v) => changeKind(v as Kind)} options={KINDS} aria-label="Vue" />
        <Select value={target} onChange={setTarget} options={options} aria-label="Sélection" />
      </Row>
      {error && <Alert tone="error">{error}</Alert>}
      <WeekGrid week={week} courses={list} label={(c) => kind === 'groupId' ? `${c.teacherName} · ${c.roomName}` : kind === 'roomId' ? `${c.groupName} · ${c.teacherName}` : `${c.groupName} · ${c.roomName}`} />
    </Page>
  )
}
````


**Vérifier** : comme à l'étape 4, et en plus :

```bash
grep -rn 'className' src/pages src/App.tsx    # attendu : seulement login__demo dans LoginPage
```

**Commit :**

````text
feat(timetable): composants métier WeekGrid, CourseSlot, WeekNav, ConflictList, HoursCard

Composants spécialisés construits sur la bibliothèque générique :
- WeekGrid : grille lundi → samedi, 8 h → 20 h ; le texte secondaire
  d'un cours (label) dépend du point de vue et est fourni par la page
- CourseSlot : un cours positionné selon son début et sa durée
- WeekNav : semaine précédente / suivante / courante (onChange)
- ConflictList : conflits renvoyés par la vérification d'un cours
- HoursCard : avancement d'une matière (réalisé / planifié / prévu)

Calculs de semaines ISO et de dates locales extraits dans utils/dates.ts.
Les 48 + 16 + 12 classes de positionnement de la grille sont générées
par des boucles Sass (@for) au lieu d'être écrites à la main ; la
géométrie est partagée entre grid.ts et _grid.scss.

Les pages ne portent plus aucune classe CSS (hors bloc de démo du
bouchon, retiré au branchement de l'API). Rendu vérifié identique.
````

C'est la dernière comparaison visuelle possible : à partir de l'étape 9, les données viennent du vrai backend.

---

## Étape 9 — Brancher le backend

**Objectif** : remplacer les bouchons par de vrais appels HTTP, et ajouter les états de chargement, d'erreur et de réessai.

**Pourquoi maintenant ?** L'interface est stabilisée et vérifiée. Brancher l'API change les données affichées, donc la preuve « même rendu » n'est plus possible après cette étape.

**Ce qui est créé :**

- `api/client.ts` : `fetch` JSON, jeton `Bearer`, et toutes les erreurs ramenées au format `ErrorResponse` du backend, y compris réseau coupé (`status: 0`, `NETWORK_ERROR`) et réponses non JSON ;
- `api/auth.ts`, `api/timetable.ts` : un module par domaine, avec les DTO typés recopiés de Swagger. `timetableApi.listPeople(withRoles)` croise `/people` et `/admin/roles` pour savoir qui enseigne ([A.4](#a4-lancer-le-backend), point 4) ;
- `hooks/useAsync.ts` : chargement au montage et à chaque changement de dépendances, avec `{ data, error, loading, reload }`. Les réponses périmées sont ignorées (si l'on change vite de semaine, on n'affiche pas l'ancienne) ;
- `hooks/useAction.ts` : action utilisateur avec `{ run, pending, error, success }`. `pending` désactive le bouton, ce qui empêche le double envoi ;
- `auth/AuthContext.tsx`, `auth/RequireAuth.tsx` : l'authentification sort de `App.tsx`, ce qui supprime l'import circulaire ;
- `ErrorAlert` : spécialisation d'`Alert` pour les erreurs de l'API (détail par champ, bouton « Réessayer ») ; `Alert` reçoit une prop `action` ;
- le **proxy `/api`** : `vite.config.ts` (dev et preview) et `nginx.conf` (Docker) relaient `/api` vers le backend en retirant l'en-tête `Origin`. Spring ne fait alors aucun contrôle CORS (voir [A.4](#a4-lancer-le-backend), point 1). `docker-compose.yml` ajoute `host.docker.internal`, pour que le conteneur nginx joigne le backend lancé sur la machine.

**Ce qui disparaît** : `src/mocks/`, et les comptes de démonstration de la page de connexion. Ils n'existent pas côté backend, et afficher des mots de passe est une mauvaise pratique.

`vite.config.ts` lit `process.env` : il faut les types Node.

```bash
npm i -D @types/node@^26
```

#### `docker-compose.yml` — remplace entièrement

````yaml
services:
  front-timetable:
    build: .
    ports:
      - "5152:80"
    # permet à nginx de joindre le backend lancé sur la machine hôte (cd backend && docker compose up)
    extra_hosts:
      - "host.docker.internal:host-gateway"
````

#### `nginx.conf` — remplace entièrement

````nginx
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    # API : relayée vers le backend, le navigateur reste sur la même origine (pas de CORS).
    # host.docker.internal = la machine hôte, où le backend publie le port 8080 (voir docker-compose.yml).
    location /api/ {
        proxy_pass http://host.docker.internal:8080;
        # une valeur vide retire l'en-tête : Spring ne fait alors pas de contrôle CORS
        proxy_set_header Origin "";
        proxy_read_timeout 90s;
    }

    # fallback SPA : toutes les routes React renvoient index.html
    location / {
        try_files $uri $uri/ /index.html;
    }

    location /assets/ {
        expires 7d;
        add_header Cache-Control "public, immutable";
    }
}
````

#### `package.json` — remplace entièrement

````json
{
  "name": "timetable",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "lint:styles": "sass --no-source-map src:node_modules/.cache/lint-styles",
    "storybook": "storybook dev -p 6006",
    "build-storybook": "storybook build"
  },
  "dependencies": {
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "react-router": "^8.5.3"
  },
  "devDependencies": {
    "@storybook/addon-docs": "^10.6.10",
    "@storybook/react-vite": "^10.6.10",
    "@types/node": "^26.6.12",
    "@types/react": "^19.3.1",
    "@types/react-dom": "^19.3.0",
    "@vitejs/plugin-react": "^6.3.0",
    "sass": "^1.81.0",
    "storybook": "^10.6.10",
    "typescript": "~5.6.3",
    "vite": "^8.3.8"
  }
}
````

#### `src/mocks/api.ts` — à supprimer

#### `src/mocks/data.ts` — à supprimer

#### `vite.config.ts` — remplace entièrement

````ts
import { defineConfig, type ProxyOptions } from 'vite'
import react from '@vitejs/plugin-react'

// Le backend n'autorise en CORS que les ports 5101 à 5111 (et il ne faut pas le modifier) :
// le front appelle donc /api sur sa propre origine et Vite relaie vers l'API.
const api: ProxyOptions = {
  target: process.env.API_URL ?? 'http://localhost:8080',
  // Sans en-tête Origin, Spring traite l'appel comme une requête du même site (pas de contrôle CORS).
  configure: (proxy) => proxy.on('proxyReq', (req) => req.removeHeader('origin')),
}

export default defineConfig({
  plugins: [react()],
  server: { port: 5152, proxy: { '/api': api } },
  preview: { port: 5152, proxy: { '/api': api } },
})
````

#### `src/api/auth.ts` — nouveau

````ts
import { http } from './client'
import type { TokenResponse, UserDto } from './types'

export const authApi = {
  /** POST /api/auth/login — 401 BAD_CREDENTIALS, 403 ACCOUNT_DISABLED. */
  login: (email: string, password: string) => http.post<TokenResponse>('/api/auth/login', { email, password }),
  /** GET /api/auth/me */
  me: () => http.get<UserDto>('/api/auth/me'),
}
````

#### `src/api/client.ts` — nouveau

````ts
// Client HTTP de l'application : JSON, jeton Bearer, erreurs au format ErrorResponse.
// Les URL sont relatives (/api/...) : en développement, Vite relaie /api vers le backend (vite.config.ts),
// en production nginx fait de même (nginx.conf). Le navigateur ne fait donc jamais de requête cross-origin.
import { errorFromResponse, networkError } from './errors'
import { getAccessToken } from './tokens'

type Query = Record<string, string | number | undefined>

function withQuery(path: string, query?: Query): string {
  const params = new URLSearchParams()
  Object.entries(query ?? {}).forEach(([k, v]) => v !== undefined && v !== '' && params.set(k, String(v)))
  const qs = params.toString()
  return qs ? `${path}?${qs}` : path
}

async function request<T>(method: string, path: string, body?: unknown, query?: Query): Promise<T> {
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = getAccessToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let res: Response
  try {
    res = await fetch(withQuery(path, query), { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
  } catch {
    throw networkError(path)
  }
  if (!res.ok) throw await errorFromResponse(res, path)
  return (res.status === 204 ? undefined : await res.json()) as T
}

export const http = {
  get: <T>(path: string, query?: Query) => request<T>('GET', path, undefined, query),
  post: <T>(path: string, body?: unknown, query?: Query) => request<T>('POST', path, body, query),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
  delete: (path: string, query?: Query) => request<void>('DELETE', path, undefined, query),
}
````

#### `src/api/errors.ts` — nouveau

````ts
import type { ApiError } from './types'

function apiError(status: number, code: string, message: string, path: string): ApiError {
  return { timestamp: new Date().toISOString(), status, code, message, path }
}

/** Le serveur n'a pas pu être joint (réseau coupé, backend arrêté). */
export function networkError(path: string): ApiError {
  return apiError(0, 'NETWORK_ERROR', 'Serveur injoignable : vérifiez votre connexion puis réessayez.', path)
}

/** Convertit une réponse HTTP en échec au format ErrorResponse, même si le corps n'est pas du JSON (proxy, 502…). */
export async function errorFromResponse(res: Response, path: string): Promise<ApiError> {
  try {
    const body = await res.json()
    if (body && typeof body.code === 'string' && typeof body.message === 'string') return body as ApiError
  } catch {
    // corps vide ou non JSON : message générique ci-dessous
  }
  const message = res.status >= 500 ? 'Le serveur a rencontré un problème, réessayez dans un instant.' : `Erreur ${res.status}`
  return apiError(res.status, 'HTTP_ERROR', message, path)
}

/** Ramène n'importe quelle erreur levée (ApiError, Error, autre) au format ApiError. */
export function asApiError(e: unknown): ApiError {
  if (e && typeof e === 'object' && 'code' in e && 'message' in e) return e as ApiError
  return apiError(0, 'CLIENT_ERROR', e instanceof Error ? e.message : String(e), '')
}
````

#### `src/api/timetable.ts` — nouveau

````ts
// Endpoints /api/timetable/** (tag « Emploi du temps » dans Swagger).
import { http } from './client'
import type { UserSummary } from './types'

export interface RoomDto { id: string; name: string; capacity: number }
export interface GroupDto { id: string; name: string; size: number; enrolled: number }
export interface SubjectDto { id: string; name: string; plannedHours: number; groupId: string; groupName: string }
export interface CourseDto { id: string; subjectId: string; subjectName: string; groupId: string; groupName: string; teacherId: string; teacherName: string; roomId: string; roomName: string; start: string; end: string; past: boolean }
export interface ConflictDto { code: string; message: string }
export interface CheckDto { ok: boolean; conflicts: ConflictDto[] }
export interface HoursDto { subjectId: string; subjectName: string; plannedHours: number; scheduledHours: number; doneHours: number }
export interface RoleDto { userId: string; displayName: string; role: string }

export interface RoomRequest { name: string; capacity: number }
export interface GroupRequest { name: string; size: number; studentIds: string[] }
export interface SubjectRequest { name: string; plannedHours: number; groupId: string }
/** Début et fin en ISO 8601 ; de 8 h à 20 h (heure de Paris), en quarts d'heure, 30 min à 4 h. */
export interface CourseRequest { subjectId: string; teacherId: string; roomId: string; start: string; end: string }

/** Exactement un filtre. */
export type WeekFilter = { groupId: string } | { teacherId: string } | { roomId: string }

/** Utilisateur actif ; `teacher` vaut undefined quand on ne peut pas le savoir (voir listPeople). */
export interface Person extends UserSummary {
  teacher?: boolean
}

export const TEACHER = 'TEACHER'
const BASE = '/api/timetable'
const id = (value: string) => encodeURIComponent(value)

export const timetableApi = {
  myRoles: () => http.get<string[]>(`${BASE}/me/roles`),
  week: (week: string, filter: WeekFilter) => http.get<CourseDto[]>(`${BASE}/week`, { week, ...filter }),
  myWeek: (week: string) => http.get<CourseDto[]>(`${BASE}/me`, { week }),

  /** Vérifie un cours candidat sans l'enregistrer ; `excludeId` : cours en cours de déplacement. ADMIN. */
  check: (req: CourseRequest, excludeId?: string) => http.post<CheckDto>(`${BASE}/courses/check`, req, { excludeId }),
  createCourse: (req: CourseRequest) => http.post<CourseDto>(`${BASE}/courses`, req),
  updateCourse: (courseId: string, req: CourseRequest) => http.put<CourseDto>(`${BASE}/courses/${id(courseId)}`, req),
  deleteCourse: (courseId: string) => http.delete(`${BASE}/courses/${id(courseId)}`),

  hours: (groupId: string) => http.get<HoursDto[]>(`${BASE}/hours`, { groupId }),
  rooms: () => http.get<RoomDto[]>(`${BASE}/rooms`),
  createRoom: (req: RoomRequest) => http.post<RoomDto>(`${BASE}/rooms`, req),
  groups: () => http.get<GroupDto[]>(`${BASE}/groups`),
  createGroup: (req: GroupRequest) => http.post<GroupDto>(`${BASE}/groups`, req),
  subjects: (groupId?: string) => http.get<SubjectDto[]>(`${BASE}/subjects`, { groupId }),
  createSubject: (req: SubjectRequest) => http.post<SubjectDto>(`${BASE}/subjects`, req),

  /** Rôles propres à l'application (TEACHER). ADMIN. */
  roles: () => http.get<RoleDto[]>(`${BASE}/admin/roles`),

  /**
   * Utilisateurs actifs. /people ne dit pas qui enseigne : seul un ADMIN peut lire les rôles
   * (/admin/roles). Pour les autres, `teacher` reste undefined (inconnu).
   */
  listPeople: async (withRoles: boolean): Promise<Person[]> => {
    const [people, roles] = await Promise.all([
      http.get<UserSummary[]>(`${BASE}/people`),
      withRoles ? timetableApi.roles() : Promise.resolve(null),
    ])
    if (!roles) return people
    const teachers = new Set(roles.filter((r) => r.role === TEACHER).map((r) => r.userId))
    return people.map((p) => ({ ...p, teacher: teachers.has(p.id) }))
  },
}
````

#### `src/api/tokens.ts` — nouveau

````ts
// Jeton d'accès de la session courante, gardé en mémoire uniquement (jamais dans localStorage).

let accessToken: string | null = null

export function getAccessToken(): string | null {
  return accessToken
}

export function setAccessToken(token: string | null): void {
  accessToken = token
}
````

#### `src/api/types.ts` — nouveau

````ts
// Types communs de l'API Spring Boot (voir Swagger : http://localhost:8080/swagger-ui.html).

export type Role = 'ADMIN' | 'USER'

export interface UserDto {
  id: string
  email: string
  displayName: string
  role: Role
  enabled: boolean
  createdAt: string
  updatedAt: string
}

/** Vue publique minimale d'un utilisateur (listes de choix). */
export interface UserSummary {
  id: string
  displayName: string
}

export interface TokenResponse {
  accessToken: string
  refreshToken: string
  /** Durée de validité du jeton d'accès, en secondes. */
  expiresIn: number
  user: UserDto
}

/** Format d'erreur unique de l'API (schéma ErrorResponse). */
export interface ApiError {
  timestamp: string
  /** Code HTTP ; 0 si le serveur n'a pas pu être joint. */
  status: number
  /** Code stable à utiliser dans le code (le message peut changer). */
  code: string
  /** Message lisible, en français. */
  message: string
  path: string
  /** Erreurs de validation (400 VALIDATION_ERROR) : champ → message. */
  fields?: Record<string, string>
}

export interface Page<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}
````

#### `src/auth/AuthContext.tsx` — nouveau

````tsx
import { createContext, useContext, useState, type ReactNode } from 'react'
import { authApi } from '../api/auth'
import { setAccessToken } from '../api/tokens'
import type { UserDto } from '../api/types'

interface AuthContextValue {
  /** Utilisateur connecté, null sinon. */
  user: UserDto | null
  /** Connexion ; lève une ApiError (401 BAD_CREDENTIALS, 403 ACCOUNT_DISABLED…). */
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserDto | null>(null)

  async function login(email: string, password: string) {
    const res = await authApi.login(email, password)
    setAccessToken(res.accessToken)
    setUser(res.user)
  }

  function logout() {
    setAccessToken(null)
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth doit être utilisé sous <AuthProvider>')
  return value
}

/** Utilisateur connecté, garanti non nul dans les pages protégées. */
export function useUser(): UserDto {
  const { user } = useAuth()
  if (!user) throw new Error('Page protégée rendue sans utilisateur connecté')
  return user
}
````

#### `src/auth/RequireAuth.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { useAuth } from './AuthContext'

/** Protège une route : connexion obligatoire, et rôle ADMIN si `admin`. */
export function RequireAuth({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (admin && user.role !== 'ADMIN') return <Navigate to="/" replace />
  return <>{children}</>
}
````

#### `src/hooks/useAction.ts` — nouveau

````ts
import { useState } from 'react'
import { asApiError } from '../api/errors'
import type { ApiError } from '../api/types'

/**
 * Exécute une action utilisateur (enregistrement, suppression…) et expose son état :
 * `pending` pour désactiver le bouton (pas de double envoi), `error` et `success` pour le retour à l'utilisateur.
 */
export function useAction() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  /** Renvoie true si l'action a réussi. */
  async function run(action: () => Promise<unknown>, successMessage?: string): Promise<boolean> {
    setPending(true)
    setError(null)
    setSuccess(null)
    try {
      await action()
      setSuccess(successMessage ?? null)
      return true
    } catch (e) {
      setError(asApiError(e))
      return false
    } finally {
      setPending(false)
    }
  }

  return { run, pending, error, success }
}
````

#### `src/hooks/useAsync.ts` — nouveau

````ts
import { useCallback, useEffect, useState, type DependencyList } from 'react'
import { asApiError } from '../api/errors'
import type { ApiError } from '../api/types'

export interface AsyncState<T> {
  /** Dernière donnée reçue ; conservée pendant un rechargement. */
  data: T | undefined
  error: ApiError | null
  loading: boolean
  /** Relance le chargement (bouton « Réessayer », après une création…). */
  reload: () => void
}

/**
 * Charge une donnée à l'affichage et à chaque changement de `deps`.
 * `load` peut renvoyer null pour ne rien charger (sélection pas encore faite).
 * Une réponse arrivée après un changement de `deps` est ignorée (pas d'affichage d'une donnée périmée).
 */
export function useAsync<T>(load: () => Promise<T> | null, deps: DependencyList): AsyncState<T> {
  const [state, setState] = useState<Omit<AsyncState<T>, 'reload'>>({ data: undefined, error: null, loading: true })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const promise = load()
    if (!promise) {
      setState({ data: undefined, error: null, loading: false })
      return
    }
    let current = true
    setState((s) => ({ ...s, error: null, loading: true }))
    promise.then(
      (data) => current && setState({ data, error: null, loading: false }),
      (e: unknown) => current && setState((s) => ({ ...s, error: asApiError(e), loading: false })),
    )
    return () => {
      current = false
    }
    // `load` change à chaque rendu : on suit les dépendances fournies par l'appelant (+ version pour reload).
  }, [...deps, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  return { ...state, reload }
}
````

#### `src/components/ui/index.ts` — remplace entièrement

````ts
// Bibliothèque de composants génériques : aucun ne connaît le métier (emploi du temps, utilisateurs…).
export { Alert, type AlertProps } from './Alert/Alert'
export { Badge, type BadgeProps } from './Badge/Badge'
export { Button, type ButtonProps } from './Button/Button'
export { Card, type CardProps } from './Card/Card'
export { Checkbox, type CheckboxProps } from './Checkbox/Checkbox'
export { ErrorAlert, type ErrorAlertProps } from './ErrorAlert/ErrorAlert'
export { Field, type FieldProps } from './Field/Field'
export { Grid, type GridProps } from './Grid/Grid'
export { List, type ListProps } from './List/List'
export { Loader, type LoaderProps } from './Loader/Loader'
export { ProgressBar, type ProgressBarProps } from './ProgressBar/ProgressBar'
export { Row, type RowProps } from './Row/Row'
export { Select, type SelectOption, type SelectProps } from './Select/Select'
export { Stack, type StackProps } from './Stack/Stack'
export { Table, type TableColumn, type TableProps } from './Table/Table'
export { Text, type TextProps } from './Text/Text'
````

#### `src/components/ui/Alert/Alert.tsx` — remplace entièrement

````tsx
import type { ReactNode } from 'react'
import { cx } from '../../../utils/cx'
import './Alert.scss'

export interface AlertProps {
  /** `error` est annoncée immédiatement aux lecteurs d'écran (role="alert"), les autres poliment (role="status"). */
  tone: 'error' | 'success' | 'info' | 'warning'
  children: ReactNode
  /** Action proposée à droite du message (ex. bouton « Réessayer »). */
  action?: ReactNode
}

/** Message de retour à l'utilisateur : erreur, confirmation, information ou avertissement. */
export function Alert({ tone, children, action }: AlertProps) {
  return (
    <div className={cx('alert', `alert--${tone}`, action !== undefined && 'alert--with-action')} role={tone === 'error' ? 'alert' : 'status'}>
      {action === undefined ? children : <span>{children}</span>}
      {action}
    </div>
  )
}
````

#### `src/components/ui/Alert/Alert.scss` — remplace entièrement

````scss
@use 'sass:color';
@use '../../../styles/tokens' as *;

.alert {
  padding: $space-3 $space-4;
  border-radius: $radius-small;
  margin-bottom: $space-4;
  border: 1px solid transparent;

  &--error {
    background: $danger-soft;
    border-color: color.adjust($danger, $lightness: 40%);
    color: $danger;
  }

  &--success {
    background: $success-soft;
    border-color: color.adjust($success, $lightness: 50%);
    color: $success;
  }

  &--info {
    background: $info-soft;
    border-color: color.adjust($info, $lightness: 40%);
    color: $info;
  }

  &--warning {
    background: $warning-soft;
    border-color: color.adjust($warning, $lightness: 45%);
    color: $warning;
  }
}

.alert--with-action {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-3;
}
````

#### `src/components/ui/Alert/Alert.stories.tsx` — remplace entièrement

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button/Button'
import { Alert } from './Alert'

const meta = {
  title: 'UI/Alert',
  component: Alert,
  args: { tone: 'error', children: 'Email ou mot de passe incorrect' },
} satisfies Meta<typeof Alert>

export default meta
type Story = StoryObj<typeof meta>

export const ErrorTone: Story = {}

export const Success: Story = { args: { tone: 'success', children: 'Cours placé.' } }

export const Info: Story = { args: { tone: 'info', children: 'Les données sont enregistrées sur le serveur.' } }

export const Warning: Story = { args: { tone: 'warning', children: 'Reste 6 h à placer.' } }

export const WithAction: Story = {
  args: {
    children: 'Serveur injoignable : vérifiez votre connexion puis réessayez.',
    action: <Button size="small">Réessayer</Button>,
  },
}
````

#### `src/components/ui/ErrorAlert/ErrorAlert.tsx` — nouveau

````tsx
import { Alert } from '../Alert/Alert'
import { Button } from '../Button/Button'

export interface ErrorAlertProps {
  /** Erreur au format de l'API ; rien n'est affiché si elle est absente. */
  error: { message: string; fields?: Record<string, string> } | null | undefined
  /** Si fourni, affiche un bouton « Réessayer ». */
  onRetry?: () => void
}

/**
 * Spécialisation d'Alert pour les erreurs de l'API : affiche le détail par champ (400 de validation)
 * plutôt que le message générique, et propose de réessayer quand c'est utile (chargement).
 */
export function ErrorAlert({ error, onRetry }: ErrorAlertProps) {
  if (!error) return null
  const text = error.fields ? Object.values(error.fields).join(' · ') : error.message
  return (
    <Alert tone="error" action={onRetry && <Button size="small" onClick={onRetry}>Réessayer</Button>}>
      {text}
    </Alert>
  )
}
````

#### `src/components/ui/ErrorAlert/ErrorAlert.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ErrorAlert } from './ErrorAlert'

const meta = {
  title: 'UI/ErrorAlert',
  component: ErrorAlert,
  args: { error: { message: 'Email ou mot de passe incorrect' } },
} satisfies Meta<typeof ErrorAlert>

export default meta
type Story = StoryObj<typeof meta>

export const Message: Story = {}

/** Erreur 400 de validation : le détail par champ remplace le message générique. */
export const ValidationFields: Story = {
  args: { error: { message: 'Données invalides', fields: { name: 'ne doit pas être vide', capacity: 'doit être compris entre 1 et 1000' } } },
}

/** Échec d'un chargement : l'utilisateur peut relancer la requête. */
export const WithRetry: Story = {
  args: { error: { message: 'Serveur injoignable : vérifiez votre connexion puis réessayez.' }, onRetry: fn() },
}

/** Sans erreur, le composant n'affiche rien. */
export const NoError: Story = { args: { error: null } }
````

#### `src/components/timetable/fixtures.ts` — remplace entièrement

````ts
// Données d'exemple pour les stories des composants métier (dates fixes : semaine 2026-W50).
import type { CourseDto, HoursDto } from '../../api/timetable'

const course = (id: string, subjectName: string, day: number, start: string, end: string, past = false): CourseDto => ({
  id,
  subjectId: `s-${subjectName}`,
  subjectName,
  groupId: 'g-td1',
  groupName: 'TD1',
  teacherId: 'u-martin',
  teacherName: 'Prof. Martin',
  roomId: 'r-201',
  roomName: 'Salle 201',
  start: `2026-12-${String(7 + day).padStart(2, '0')}T${start}:00`,
  end: `2026-12-${String(7 + day).padStart(2, '0')}T${end}:00`,
  past,
})

export const WEEK = '2026-W50'

export const COURSES: CourseDto[] = [
  course('c1', 'React', 0, '09:00', '12:00', true),
  course('c2', 'Java', 1, '14:00', '17:00'),
  course('c3', 'React', 2, '09:00', '11:30'),
  course('c4', 'Anglais', 3, '08:00', '08:30'),
  course('c5', 'Projet', 4, '16:00', '20:00'),
]

export const HOURS: HoursDto = { subjectId: 's-react', subjectName: 'React', plannedHours: 24, scheduledHours: 18, doneHours: 6 }
````

#### `src/components/timetable/ConflictList/ConflictList.tsx` — remplace entièrement

````tsx
import type { ConflictDto } from '../../../api/timetable'
import './ConflictList.scss'

export interface ConflictListProps {
  /** Conflits renvoyés par la vérification d'un cours (salle, enseignant, groupe, capacité, volume…). */
  conflicts: ConflictDto[]
}

/** Liste des conflits qui empêchent de placer un cours : code métier + explication. */
export function ConflictList({ conflicts }: ConflictListProps) {
  return (
    <ul className="conflict-list">
      {conflicts.map((c) => (
        <li key={c.code}>
          <strong>{c.code}</strong> — {c.message}
        </li>
      ))}
    </ul>
  )
}
````

#### `src/components/timetable/HoursCard/HoursCard.tsx` — remplace entièrement

````tsx
import type { HoursDto } from '../../../api/timetable'
import { Card } from '../../ui/Card/Card'
import { ProgressBar } from '../../ui/ProgressBar/ProgressBar'
import { Row } from '../../ui/Row/Row'
import { Stack } from '../../ui/Stack/Stack'
import { Text } from '../../ui/Text/Text'

export interface HoursCardProps {
  /** Volumes d'une matière : prévu, planifié, réalisé (en heures). */
  hours: HoursDto
}

/** Avancement d'une matière : heures réalisées et planifiées par rapport au volume prévu. */
export function HoursCard({ hours: h }: HoursCardProps) {
  return (
    <Card>
      <Stack gap="small">
        <Row justify="between">
          <strong>{h.subjectName}</strong>
          <span>
            {h.scheduledHours} h planifiées / {h.plannedHours} h prévues
          </span>
        </Row>
        <ProgressBar label={`Réalisé : ${h.doneHours} h`} value={h.doneHours} max={h.plannedHours} />
        <ProgressBar label="Planifié :" tone="accent" value={h.scheduledHours} max={h.plannedHours} />
        {h.scheduledHours < h.plannedHours && (
          <Text tone="muted" size="small">
            Reste {h.plannedHours - h.scheduledHours} h à placer.
          </Text>
        )}
      </Stack>
    </Card>
  )
}
````

#### `src/components/timetable/WeekGrid/CourseSlot.tsx` — remplace entièrement

````tsx
import type { CourseDto } from '../../../api/timetable'
import { formatTime } from '../../../utils/dates'
import { cx } from '../../../utils/cx'
import { Text } from '../../ui/Text/Text'
import { quarterOf } from './grid'
import './CourseSlot.scss'

export interface CourseSlotProps {
  course: CourseDto
  /** Texte secondaire (enseignant · salle, groupe · salle…). */
  label: string
  onSelect?: (course: CourseDto) => void
}

/**
 * Un cours dans une colonne de WeekGrid : position et hauteur selon son début et sa durée,
 * grisé s'il est passé. À placer dans un conteneur positionné (la colonne du jour).
 */
export function CourseSlot({ course, label, onSelect }: CourseSlotProps) {
  const top = quarterOf(course.start)
  const span = quarterOf(course.end) - top
  const text = `${label} — ${formatTime(course.start)} à ${formatTime(course.end)}`
  return (
    <button
      role="row"
      type="button"
      className={cx('course', `course--top-${top}`, `course--span-${span}`, course.past && 'course--past')}
      onClick={() => onSelect?.(course)}
      aria-label={text}
      title={text}
    >
      <strong>{course.subjectName}</strong>
      <Text size="small">{label}</Text>
    </button>
  )
}
````

#### `src/components/timetable/WeekGrid/WeekGrid.tsx` — remplace entièrement

````tsx
import type { CourseDto } from '../../../api/timetable'
import { mondayOf } from '../../../utils/dates'
import { CourseSlot } from './CourseSlot'
import { FIRST_HOUR, LAST_HOUR } from './grid'
import './WeekGrid.scss'

export interface WeekGridProps {
  /** Semaine ISO affichée (AAAA-Www). */
  week: string
  /** Cours de la semaine : chacun est placé dans la colonne de son jour, selon son début et sa durée. */
  courses: CourseDto[]
  /** Texte secondaire d'un cours, selon le point de vue (enseignant · salle, groupe · salle…). */
  label: (course: CourseDto) => string
  /** Clic sur un cours (sélection pour modification). */
  onSelect?: (course: CourseDto) => void
}

/** Grille de la semaine, du lundi au samedi, de 8 h à 20 h. */
export function WeekGrid({ week, courses, label, onSelect }: WeekGridProps) {
  const monday = mondayOf(week)
  const days = Array.from({ length: 6 }, (_, i) => new Date(monday.getTime() + i * 86_400_000))
  return (
    <div className="week-grid" role="table" aria-label={`Semaine ${week}`}>
      <div className="week-grid__hours" aria-hidden="true">
        {Array.from({ length: LAST_HOUR - FIRST_HOUR }, (_, i) => (
          <span key={i} className={`week-grid__hour week-grid__hour--${i}`}>
            {FIRST_HOUR + i} h
          </span>
        ))}
      </div>
      {days.map((d) => (
        <div key={d.toISOString()} className="week-grid__day" role="rowgroup">
          <div className="week-grid__title" role="columnheader">
            {d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' })}
          </div>
          <div className="week-grid__body">
            {courses
              .filter((c) => new Date(c.start).toDateString() === d.toDateString())
              .map((c) => (
                <CourseSlot key={c.id} course={c} label={label(c)} onSelect={onSelect} />
              ))}
          </div>
        </div>
      ))}
    </div>
  )
}
````

#### `src/styles/main.scss` — remplace entièrement

````scss
// ==========================================================================
// Emploi du temps — styles globaux : reset et éléments HTML de base.
// Les variables (couleurs, espacements…) sont dans _tokens.scss ; les styles
// propres à un composant sont dans le fichier .scss de ce composant.
// ==========================================================================

@use 'tokens' as *;

// ---------- Reset ----------

*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  padding: 0;
}

body {
  font-family: $font;
  font-size: 15px;
  line-height: 1.5;
  color: $text;
  background: $bg;
  -webkit-font-smoothing: antialiased;
}

h1,
h2,
h3,
h4,
p {
  margin: 0;
}

h1 {
  font-size: 1.6rem;
  line-height: 1.25;
}

h2 {
  font-size: 1.2rem;
}

h3 {
  font-size: 1.05rem;
}

a {
  color: $accent;
}

button,
input,
select,
textarea {
  font: inherit;
  color: inherit;
}

code {
  font-family: $mono;
  font-size: 0.9em;
  background: $bg;
  padding: 0 $space-1;
  border-radius: 4px;
}

ul {
  margin: 0;
  padding-left: 1.2rem;
}

// ---------- Éléments communs ----------

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: $space-3;
  margin-top: $space-5;
  color: $text-muted;
  font-size: 0.9rem;
}
````

#### `src/pages/BuildPage.tsx` — remplace entièrement

````tsx
import { useEffect, useRef, useState } from 'react'
import { asApiError } from '../api/errors'
import { timetableApi, type CheckDto, type CourseDto } from '../api/timetable'
import type { ApiError } from '../api/types'
import { Page, PageHeader, SplitLayout } from '../components/layout'
import { ConflictList, WeekGrid, WeekNav } from '../components/timetable'
import { Alert, Button, Card, ErrorAlert, Field, Row, Select, Stack } from '../components/ui'
import { useAction } from '../hooks/useAction'
import { useAsync } from '../hooks/useAsync'
import { isoWeekOf, mondayOf, toLocalInput } from '../utils/dates'

export default function BuildPage() {
  const [week, setWeek] = useState(isoWeekOf(new Date(Date.now() + 7 * 86_400_000)))
  const [groupId, setGroupId] = useState('')
  const [editing, setEditing] = useState<string | null>(null)
  const [form, setForm] = useState({ subjectId: '', teacherId: '', roomId: '', start: '', end: '' })
  const [check, setCheck] = useState<CheckDto | null>(null)
  const [checkError, setCheckError] = useState<ApiError | null>(null)
  const action = useAction()
  const ticket = useRef(0)

  const refs = useAsync(() => Promise.all([timetableApi.groups(), timetableApi.rooms(), timetableApi.listPeople(true)]), [])
  const [groups = [], rooms = [], people = []] = refs.data ?? []
  const teachers = people.filter((p) => p.teacher)
  const selected = groupId || groups[0]?.id || ''
  const plan = useAsync(() => (selected ? Promise.all([timetableApi.subjects(selected), timetableApi.week(week, { groupId: selected })]) : null), [selected, week])
  const [subjects = [], list = []] = plan.data ?? []

  useEffect(() => {
    const d = new Date(mondayOf(week).getTime() + 9 * 3_600_000)
    setForm((f) => (f.start ? f : { ...f, start: toLocalInput(d.toISOString()), end: toLocalInput(new Date(d.getTime() + 2 * 3_600_000).toISOString()) }))
  }, [week])

  // vérification en direct (debounce 300 ms, réponses obsolètes ignorées)
  useEffect(() => {
    const { subjectId, teacherId, roomId, start, end } = form
    if (!subjectId || !teacherId || !roomId || !start || !end) {
      setCheck(null)
      return
    }
    const mine = ++ticket.current
    const timer = setTimeout(() => {
      timetableApi.check({ subjectId, teacherId, roomId, start: new Date(start).toISOString(), end: new Date(end).toISOString() }, editing ?? undefined)
        .then((r) => { if (mine === ticket.current) { setCheck(r); setCheckError(null) } })
        .catch((e: unknown) => { if (mine === ticket.current) { setCheck(null); setCheckError(asApiError(e)) } })
    }, 300)
    return () => clearTimeout(timer)
  }, [form, editing])

  async function save() {
    const req = { ...form, start: new Date(form.start).toISOString(), end: new Date(form.end).toISOString() }
    const ok = await action.run(() => (editing ? timetableApi.updateCourse(editing, req) : timetableApi.createCourse(req)), editing ? 'Cours déplacé.' : 'Cours placé.')
    if (ok) {
      setEditing(null)
      plan.reload()
    }
  }

  async function remove() {
    if (!editing || !window.confirm('Supprimer ce cours ?')) return
    if (await action.run(() => timetableApi.deleteCourse(editing), 'Cours supprimé.')) {
      setEditing(null)
      plan.reload()
    }
  }

  function select(c: CourseDto) {
    setEditing(c.id)
    setForm({ subjectId: c.subjectId, teacherId: c.teacherId, roomId: c.roomId, start: toLocalInput(c.start), end: toLocalInput(c.end) })
  }

  return (
    <Page>
      <PageHeader title="Construction">
        <Row>
          <Select value={selected} onChange={setGroupId} options={groups.map((g) => ({ value: g.id, label: `${g.name} (${g.size})` }))} aria-label="Groupe" />
          <WeekNav week={week} onChange={setWeek} />
        </Row>
      </PageHeader>
      {action.success && <Alert tone="success">{action.success}</Alert>}
      <ErrorAlert error={refs.error ?? plan.error} onRetry={refs.error ? refs.reload : plan.reload} />
      <SplitLayout
        side={
          <Card as="aside">
            <Stack>
              <h2>{editing ? 'Modifier le cours' : 'Placer un cours'}</h2>
              <Field label="Matière"><Select value={form.subjectId} onChange={(subjectId) => setForm({ ...form, subjectId })} placeholder="—" options={subjects.map((s) => ({ value: s.id, label: `${s.name} (${s.plannedHours} h)` }))} /></Field>
              <Field label="Enseignant"><Select value={form.teacherId} onChange={(teacherId) => setForm({ ...form, teacherId })} placeholder="—" options={teachers.map((t) => ({ value: t.id, label: t.displayName }))} /></Field>
              <Field label="Salle"><Select value={form.roomId} onChange={(roomId) => setForm({ ...form, roomId })} placeholder="—" options={rooms.map((r) => ({ value: r.id, label: `${r.name} (${r.capacity} pl.)` }))} /></Field>
              <Field label="Début"><input type="datetime-local" step={900} value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} /></Field>
              <Field label="Fin"><input type="datetime-local" step={900} value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} /></Field>
              <div aria-live="polite">
                <ErrorAlert error={checkError ?? action.error} />
                {check && (check.ok ? <Alert tone="success">✓ Aucun conflit</Alert> : <ConflictList conflicts={check.conflicts} />)}
              </div>
              <Button variant="primary" disabled={!check?.ok || action.pending} onClick={save}>{editing ? 'Déplacer' : 'Placer'}</Button>
              {editing && (
                <Row>
                  <Button variant="danger" size="small" disabled={action.pending} onClick={remove}>Supprimer</Button>
                  <Button variant="ghost" size="small" onClick={() => setEditing(null)}>Annuler</Button>
                </Row>
              )}
            </Stack>
          </Card>
        }
      >
        <WeekGrid week={week} courses={list} onSelect={select} label={(c) => `${c.teacherName} · ${c.roomName}`} />
      </SplitLayout>
    </Page>
  )
}
````

#### `src/pages/HoursPage.tsx` — remplace entièrement

````tsx
import { useState } from 'react'
import { timetableApi } from '../api/timetable'
import { Page, PageHeader } from '../components/layout'
import { HoursCard } from '../components/timetable'
import { ErrorAlert, Loader, Select, Text } from '../components/ui'
import { useAsync } from '../hooks/useAsync'

export default function HoursPage() {
  const groups = useAsync(() => timetableApi.groups(), [])
  const [groupId, setGroupId] = useState('')
  const selected = groupId || groups.data?.[0]?.id || ''
  const hours = useAsync(() => (selected ? timetableApi.hours(selected) : null), [selected])

  return (
    <Page narrow>
      <PageHeader title="Volumes horaires">
        <Select value={selected} onChange={setGroupId} options={(groups.data ?? []).map((g) => ({ value: g.id, label: g.name }))} aria-label="Groupe" />
      </PageHeader>
      <ErrorAlert error={groups.error ?? hours.error} onRetry={groups.error ? groups.reload : hours.reload} />
      {(groups.loading || hours.loading) && !hours.data && <Loader />}
      {groups.data?.length === 0 && <Text as="p" tone="muted">Aucun groupe pour l'instant : un administrateur peut en créer dans le Référentiel.</Text>}
      {hours.data?.length === 0 && <Text as="p" tone="muted">Aucune matière pour ce groupe.</Text>}
      {hours.data?.map((h) => <HoursCard key={h.subjectId} hours={h} />)}
    </Page>
  )
}
````

#### `src/pages/LoginPage.tsx` — remplace entièrement

````tsx
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import { AuthLayout } from '../components/layout'
import { Button, ErrorAlert, Field, Stack } from '../components/ui'
import { useAction } from '../hooks/useAction'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const action = useAction()

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (await action.run(() => login(email, password))) navigate('/', { replace: true })
  }

  return (
    <AuthLayout title="Emploi du temps" subtitle="Le planning d'une promotion">
      <ErrorAlert error={action.error} />

      <form onSubmit={onSubmit}>
        <Stack>
          <Field label="Email">
            <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </Field>
          <Field label="Mot de passe">
            <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Field>
          <Button variant="primary" type="submit" disabled={action.pending}>
            {action.pending ? 'Connexion…' : 'Se connecter'}
          </Button>
        </Stack>
      </form>
    </AuthLayout>
  )
}
````

#### `src/pages/MyWeekPage.tsx` — remplace entièrement

````tsx
import { useState } from 'react'
import { timetableApi, TEACHER } from '../api/timetable'
import { Page, PageHeader } from '../components/layout'
import { WeekGrid, WeekNav } from '../components/timetable'
import { ErrorAlert, Loader, Text } from '../components/ui'
import { useAsync } from '../hooks/useAsync'
import { isoWeekOf } from '../utils/dates'

export default function MyWeekPage() {
  const [week, setWeek] = useState(isoWeekOf(new Date()))
  const roles = useAsync(() => timetableApi.myRoles(), [])
  const courses = useAsync(() => timetableApi.myWeek(week), [week])
  const teacher = roles.data?.includes(TEACHER) ?? false

  return (
    <Page>
      <PageHeader title="Ma semaine">
        <WeekNav week={week} onChange={setWeek} />
      </PageHeader>
      <ErrorAlert error={courses.error} onRetry={courses.reload} />
      {courses.loading && !courses.data && <Loader />}
      {courses.data && (
        <>
          {courses.data.length === 0 && <Text as="p" tone="muted">Aucun cours cette semaine.</Text>}
          <WeekGrid week={week} courses={courses.data} label={(c) => (teacher ? `${c.groupName} · ${c.roomName}` : `${c.teacherName} · ${c.roomName}`)} />
        </>
      )}
    </Page>
  )
}
````

#### `src/pages/ReferencePage.tsx` — remplace entièrement

````tsx
import { useState } from 'react'
import { timetableApi } from '../api/timetable'
import { Page } from '../components/layout'
import { Alert, Button, Card, Checkbox, ErrorAlert, Field, Grid, List, Row, Select, Stack, Text } from '../components/ui'
import { useAction } from '../hooks/useAction'
import { useAsync } from '../hooks/useAsync'

export default function ReferencePage() {
  const refs = useAsync(() => Promise.all([timetableApi.rooms(), timetableApi.groups(), timetableApi.subjects(), timetableApi.listPeople(true)]), [])
  const [rooms = [], groups = [], subjects = [], people = []] = refs.data ?? []
  const [room, setRoom] = useState({ name: '', capacity: 30 })
  const [group, setGroup] = useState({ name: '', size: 30, studentIds: [] as string[] })
  const [subject, setSubject] = useState({ name: '', plannedHours: 20, groupId: '' })
  const action = useAction()

  async function create(request: () => Promise<unknown>, done: string) {
    if (await action.run(request, done)) refs.reload()
  }

  return (
    <Page>
      <h1>Référentiel</h1>
      {action.success && <Alert tone="success">{action.success}</Alert>}
      <ErrorAlert error={action.error} />
      <ErrorAlert error={refs.error} onRetry={refs.reload} />
      <Grid>
        <Card as="section">
          <Stack>
            <h2>Salles</h2>
            <List items={rooms} getKey={(r) => r.id} renderItem={(r) => <>{r.name} <Text tone="muted" size="small">— {r.capacity} places</Text></>} />
            <input placeholder="Nom" value={room.name} onChange={(e) => setRoom({ ...room, name: e.target.value })} aria-label="Nom de la salle" />
            <Field inline label="Capacité"><input type="number" min={1} value={room.capacity} onChange={(e) => setRoom({ ...room, capacity: Number(e.target.value) })} /></Field>
            <Button disabled={action.pending} onClick={() => create(() => timetableApi.createRoom(room), 'Salle ajoutée.')}>Ajouter</Button>
          </Stack>
        </Card>
        <Card as="section">
          <Stack>
            <h2>Groupes</h2>
            <List items={groups} getKey={(g) => g.id} renderItem={(g) => <>{g.name} <Text tone="muted" size="small">— effectif {g.size}, {g.enrolled} inscrits</Text></>} />
            <input placeholder="Nom" value={group.name} onChange={(e) => setGroup({ ...group, name: e.target.value })} aria-label="Nom du groupe" />
            <Field inline label="Effectif"><input type="number" min={1} value={group.size} onChange={(e) => setGroup({ ...group, size: Number(e.target.value) })} /></Field>
            <Row>
              {people.filter((p) => !p.teacher).map((p) => <Checkbox key={p.id} label={p.displayName} checked={group.studentIds.includes(p.id)} onChange={(checked) => setGroup({ ...group, studentIds: checked ? [...group.studentIds, p.id] : group.studentIds.filter((x) => x !== p.id) })} />)}
            </Row>
            <Button disabled={action.pending} onClick={() => create(() => timetableApi.createGroup(group), 'Groupe ajouté.')}>Ajouter</Button>
          </Stack>
        </Card>
        <Card as="section">
          <Stack>
            <h2>Matières</h2>
            <List items={subjects} getKey={(s) => s.id} renderItem={(s) => <>{s.name} <Text tone="muted" size="small">— {s.groupName}, {s.plannedHours} h</Text></>} />
            <input placeholder="Nom" value={subject.name} onChange={(e) => setSubject({ ...subject, name: e.target.value })} aria-label="Nom de la matière" />
            <Field inline label="Heures prévues"><input type="number" min={1} value={subject.plannedHours} onChange={(e) => setSubject({ ...subject, plannedHours: Number(e.target.value) })} /></Field>
            <Select value={subject.groupId} onChange={(groupId) => setSubject({ ...subject, groupId })} placeholder="— groupe —" options={groups.map((g) => ({ value: g.id, label: g.name }))} aria-label="Groupe" />
            <Button disabled={action.pending || !subject.groupId} onClick={() => create(() => timetableApi.createSubject(subject), 'Matière ajoutée.')}>Ajouter</Button>
          </Stack>
        </Card>
      </Grid>
    </Page>
  )
}
````

#### `src/pages/ViewPage.tsx` — remplace entièrement

````tsx
import { useState } from 'react'
import { timetableApi, type WeekFilter } from '../api/timetable'
import { useUser } from '../auth/AuthContext'
import { Page, PageHeader } from '../components/layout'
import { WeekGrid, WeekNav } from '../components/timetable'
import { ErrorAlert, Row, Select } from '../components/ui'
import { useAsync } from '../hooks/useAsync'
import { isoWeekOf } from '../utils/dates'

type Kind = 'groupId' | 'teacherId' | 'roomId'

const KINDS = [
  { value: 'groupId', label: 'Par groupe' },
  { value: 'teacherId', label: 'Par enseignant' },
  { value: 'roomId', label: 'Par salle' },
]

export default function ViewPage() {
  const isAdmin = useUser().role === 'ADMIN'
  const [week, setWeek] = useState(isoWeekOf(new Date()))
  const [kind, setKind] = useState<Kind>('groupId')
  const [target, setTarget] = useState('')
  const refs = useAsync(() => Promise.all([timetableApi.groups(), timetableApi.rooms(), timetableApi.listPeople(isAdmin)]), [isAdmin])
  const [groups = [], rooms = [], people = []] = refs.data ?? []
  // Sans les rôles (non-ADMIN), on ne sait pas qui enseigne : tout le monde est proposé.
  const teachers = people.filter((p) => p.teacher !== false)

  const options = kind === 'groupId' ? groups.map((g) => ({ value: g.id, label: g.name })) : kind === 'roomId' ? rooms.map((r) => ({ value: r.id, label: r.name })) : teachers.map((t) => ({ value: t.id, label: t.displayName }))
  // Par défaut, le premier élément de la liste est sélectionné.
  const selected = target || options[0]?.value || ''
  const courses = useAsync(() => (selected ? timetableApi.week(week, { [kind]: selected } as WeekFilter) : null), [week, kind, selected])

  function changeKind(k: Kind) {
    setKind(k)
    setTarget('')
  }

  return (
    <Page>
      <PageHeader title="Consulter">
        <WeekNav week={week} onChange={setWeek} />
      </PageHeader>
      <Row>
        <Select value={kind} onChange={(v) => changeKind(v as Kind)} options={KINDS} aria-label="Vue" />
        <Select value={selected} onChange={setTarget} options={options} aria-label="Sélection" />
      </Row>
      <ErrorAlert error={refs.error ?? courses.error} onRetry={refs.error ? refs.reload : courses.reload} />
      <WeekGrid week={week} courses={courses.data ?? []} label={(c) => kind === 'groupId' ? `${c.teacherName} · ${c.roomName}` : kind === 'roomId' ? `${c.groupName} · ${c.teacherName}` : `${c.groupName} · ${c.roomName}`} />
    </Page>
  )
}
````

#### `src/App.tsx` — remplace entièrement

````tsx
import type { ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthProvider, useAuth } from './auth/AuthContext'
import { RequireAuth } from './auth/RequireAuth'
import { AppLayout, type NavItem } from './components/layout'
import BuildPage from './pages/BuildPage'
import HoursPage from './pages/HoursPage'
import LoginPage from './pages/LoginPage'
import MyWeekPage from './pages/MyWeekPage'
import ReferencePage from './pages/ReferencePage'
import ViewPage from './pages/ViewPage'

const NAV: NavItem[] = [
  { to: '/', label: 'Ma semaine', end: true },
  { to: '/view', label: 'Consulter' },
  { to: '/hours', label: 'Volumes horaires' },
]

const ADMIN_NAV: NavItem[] = [
  { to: '/build', label: 'Construction' },
  { to: '/admin', label: 'Référentiel' },
]

function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  if (!user) return <>{children}</>
  const isAdmin = user.role === 'ADMIN'
  return (
    <AppLayout brand="Emploi du temps" nav={isAdmin ? [...NAV, ...ADMIN_NAV] : NAV} userName={user.displayName} isAdmin={isAdmin} onLogout={logout}>
      {children}
    </AppLayout>
  )
}

function AppRoutes() {
  const { user } = useAuth()
  return (
    <Layout>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
        <Route path="/" element={<RequireAuth><MyWeekPage /></RequireAuth>} />
        <Route path="/view" element={<RequireAuth><ViewPage /></RequireAuth>} />
        <Route path="/hours" element={<RequireAuth><HoursPage /></RequireAuth>} />
        <Route path="/build" element={<RequireAuth admin><BuildPage /></RequireAuth>} />
        <Route path="/admin" element={<RequireAuth admin><ReferencePage /></RequireAuth>} />
        <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
      </Routes>
    </Layout>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}
````


**Vérifier**, backend lancé et données de test créées ([A.4](#a4-lancer-le-backend)) :

```bash
npx tsc -b && npm run build && npm run build-storybook
npm run dev
```

Puis, sur http://localhost:5152 :

| # | Action | Résultat attendu |
|---|---|---|
| 1 | Se connecter avec `admin@example.com` / `mauvais` | alerte rouge « Email ou mot de passe incorrect » |
| 2 | Se connecter avec `admin@example.com` / `change-me` | **Ma semaine**, badge « admin », 5 liens de navigation |
| 3 | *Référentiel*, premier *Ajouter* sans nom | alerte « ne doit pas être vide » |
| 4 | Salle `Salle 201`, capacité `32`, *Ajouter* | « Salle ajoutée. » et la salle apparaît dans la liste |
| 5 | Groupe `TD1`, effectif `28`, cocher **Léa Étudiante**, *Ajouter* | « Groupe ajouté. » ; Prof. Martin n'est pas proposé (c'est un enseignant) |
| 6 | Matière : le bouton *Ajouter* est grisé tant qu'aucun groupe n'est choisi ; puis `React`, `24`, `TD1`, *Ajouter* | « Matière ajoutée. » |
| 7 | *Construction* (semaine prochaine) : Matière `React (24 h)`, Enseignant `Prof. Martin`, Salle `Salle 201 (32 pl.)` | « ✓ Aucun conflit » après environ 0,3 s |
| 8 | *Placer* | « Cours placé. » ; le cours apparaît le lundi de 9 h à 11 h |
| 9 | Re-sélectionner la même matière (même créneau) | `ROOM_CONFLICT`, `TEACHER_CONFLICT`, `GROUP_CONFLICT` en rouge ; *Placer* grisé |
| 10 | Début 18:00, fin 21:00 | « pas après 20 h » |
| 11 | Clic sur le cours, puis *Supprimer* | fenêtre de confirmation |
| 12 | *Volumes horaires* | « 2 h planifiées / 24 h prévues », « Reste 22 h à placer. » |
| 13 | Se reconnecter avec `martin@example.com` / `martin123`, semaine suivante | le cours affiche « TD1 · Salle 201 » ; 3 liens de navigation ; l'URL `/build` renvoie vers `/` |

**Pannes simulées** (API de simulation du backend, avec le `$TOKEN` admin de [A.4](#a4-lancer-le-backend)) :

```bash
curl -s -X PUT $B/api/simulation/failure -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' -d '{"mode":"FIXED","status":503}'
```

Ouvre *Volumes horaires*. **Attendu** : alerte « Erreur simulée (HTTP 503)… » avec un bouton **Réessayer**, sans chargement infini. Coupe la panne (`-d '{"mode":"NONE"}'`), puis clique sur *Réessayer* : les données s'affichent.

Avec `curl -s -X PUT $B/api/simulation/latency … -d '{"level":"LOW"}'` (1 s par requête), le spinner « Chargement… » doit apparaître. Pour tout remettre à zéro : `curl -s -X DELETE $B/api/simulation -H "Authorization: Bearer $TOKEN"`.

**Image Docker (facultatif)** : backend lancé et port 5152 libre, `docker compose up --build -d` dans `mon-front`. Puis `curl -s -o /dev/null -w '%{http_code}\n' localhost:5152/users` (attendu : 200) et un login via `localhost:5152/api/auth/login` (attendu : `accessToken`). Si `/api` renvoie 502, nginx ne joint pas le backend : vérifie que `curl localhost:8080/api/auth/me` répond sur la machine.

**Commit :**

````text
feat(api): branchement des appels au backend Spring

Suppression des bouchons (src/mocks) au profit de vrais appels HTTP :
- api/client.ts : fetch JSON + jeton Bearer, erreurs ramenées au format
  ErrorResponse du backend (y compris réseau coupé et réponses non JSON)
- api/auth.ts, api/timetable.ts : un module par domaine, DTO typés
- /people ne dit pas qui enseigne : listPeople croise avec
  /admin/roles quand l'utilisateur est ADMIN

Le backend n'autorise en CORS que les ports 5101 à 5111 : les URL sont
relatives (/api) et relayées par Vite (dev, preview) ou nginx (Docker),
en-tête Origin retiré. Le backend n'est pas modifié.

UX :
- hooks useAsync (chargement, erreur, réessai, réponses périmées
  ignorées) et useAction (envoi unique, message de succès / d'erreur)
- ErrorAlert : spécialisation d'Alert (détail par champ, « Réessayer »)
- états vides (aucun groupe, aucune matière), confirmation avant de
  supprimer un cours, boutons désactivés pendant l'envoi
- auth sortie d'App.tsx (auth/AuthContext, auth/RequireAuth) : supprime
  l'import circulaire pages ↔ App

La page de connexion ne liste plus de comptes de démonstration : ils
n'existent pas côté backend et afficher des mots de passe est une
mauvaise pratique.
````

---

## Étape 10 — Expiration du jeton et refresh token

**Objectif** : garder l'utilisateur connecté quand son jeton d'accès expire, et le renvoyer proprement à la connexion quand la session est vraiment terminée.

**Stockage :**

| Jeton | Durée | Où | Pourquoi |
|---|---|---|---|
| Accès | 15 min | **mémoire** uniquement | jamais écrit dans le navigateur, donc pas lisible par un script injecté qui fouillerait le stockage |
| Rafraîchissement | 7 j | **sessionStorage** | la session survit au rechargement de la page, et disparaît à la fermeture de l'onglet |

Un cookie `HttpOnly` serait mieux, mais le backend renvoie le refresh token dans le corps JSON, et on n'a pas le droit de le modifier. C'est un compromis à expliquer dans le README.

**Renouvellement**, dans `api/client.ts` :

1. **préventif** : si le jeton d'accès expire dans moins de 30 s (calculé à partir de `expiresIn`), on appelle `POST /api/auth/refresh` **avant** l'appel ;
2. **curatif** : si un appel reçoit quand même un 401, on renouvelle une fois et on réessaie **une seule** fois. Si un appel parallèle a déjà renouvelé le jeton entre-temps, on réessaie directement avec le nouveau ;
3. **mutualisé** : plusieurs appels simultanés partagent le même `POST /refresh` (une seule promesse en cours) ;
4. **fin de session** : refresh refusé (400 ou 401) → jetons effacés, retour à `/login` avec le message « Votre session a expiré ». Si le serveur est simplement injoignable, la session est conservée.

**Navigation** : `RequireAuth` mémorise la page demandée et `LoginPage` y renvoie après connexion. Au chargement, `AuthProvider` restaure la session à partir du refresh token et affiche « Restauration de la session… » pendant l'attente.

#### `src/api/client.ts` — remplace entièrement

````ts
// Client HTTP de l'application : JSON, jeton Bearer, renouvellement des jetons, erreurs au format ErrorResponse.
// Les URL sont relatives (/api/...) : en développement, Vite relaie /api vers le backend (vite.config.ts),
// en production nginx fait de même (nginx.conf). Le navigateur ne fait donc jamais de requête cross-origin.
import { errorFromResponse, networkError } from './errors'
import { clearTokens, getAccessToken, getRefreshToken, isAccessTokenExpiring, saveTokens } from './tokens'
import type { TokenResponse } from './types'

type Query = Record<string, string | number | undefined>

const REFRESH_PATH = '/api/auth/refresh'
/** Routes publiques : jamais de jeton ni de renouvellement. */
const PUBLIC_PATHS = ['/api/auth/login', REFRESH_PATH]

let refreshing: Promise<TokenResponse | null> | null = null
let onSessionExpired: () => void = () => undefined

/** Appelé quand la session ne peut plus être renouvelée (jeton de rafraîchissement expiré ou refusé). */
export function setSessionExpiredHandler(handler: () => void): void {
  onSessionExpired = handler
}

/**
 * Échange le jeton de rafraîchissement contre un nouveau couple de jetons.
 * Les appels simultanés partagent le même renouvellement (un seul POST /refresh).
 * Renvoie null si la session est terminée ; lève une erreur réseau si le serveur est injoignable.
 */
export function refreshSession(): Promise<TokenResponse | null> {
  refreshing ??= (async () => {
    const refreshToken = getRefreshToken()
    if (!refreshToken) return null
    let res: Response
    try {
      res = await fetch(REFRESH_PATH, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken }) })
    } catch {
      throw networkError(REFRESH_PATH)
    }
    // 400 / 401 : jeton de rafraîchissement invalide ou expiré → la session est terminée.
    if (res.status === 400 || res.status === 401) {
      clearTokens()
      return null
    }
    if (!res.ok) throw await errorFromResponse(res, REFRESH_PATH)
    const tokens = (await res.json()) as TokenResponse
    saveTokens(tokens)
    return tokens
  })().finally(() => {
    refreshing = null
  })
  return refreshing
}

function withQuery(path: string, query?: Query): string {
  const params = new URLSearchParams()
  Object.entries(query ?? {}).forEach(([k, v]) => v !== undefined && v !== '' && params.set(k, String(v)))
  const qs = params.toString()
  return qs ? `${path}?${qs}` : path
}

async function send(method: string, url: string, body: unknown, authenticated: boolean): Promise<Response> {
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = getAccessToken()
  if (authenticated && token) headers.Authorization = `Bearer ${token}`
  try {
    return await fetch(url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
  } catch {
    throw networkError(url)
  }
}

async function request<T>(method: string, path: string, body?: unknown, query?: Query): Promise<T> {
  const url = withQuery(path, query)
  const authenticated = !PUBLIC_PATHS.includes(path)

  // 1. Préventif : jeton d'accès expiré ou sur le point de l'être → renouvellement avant l'appel.
  if (authenticated && getRefreshToken() && isAccessTokenExpiring()) await refreshSession()

  const sentToken = getAccessToken()
  let res = await send(method, url, body, authenticated)

  // 2. Curatif : 401 malgré tout (jeton révoqué, horloge décalée…) → un renouvellement, un seul nouvel essai.
  //    Si un appel parallèle a déjà renouvelé le jeton pendant ce temps, on réessaie directement avec le nouveau.
  if (res.status === 401 && authenticated) {
    const renewed = getAccessToken() !== sentToken || (await refreshSession()) !== null
    if (renewed) res = await send(method, url, body, authenticated)
    else onSessionExpired()
  }

  if (!res.ok) throw await errorFromResponse(res, path)
  return (res.status === 204 ? undefined : await res.json()) as T
}

export const http = {
  get: <T>(path: string, query?: Query) => request<T>('GET', path, undefined, query),
  post: <T>(path: string, body?: unknown, query?: Query) => request<T>('POST', path, body, query),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
  delete: (path: string, query?: Query) => request<void>('DELETE', path, undefined, query),
}
````

#### `src/api/tokens.ts` — remplace entièrement

````ts
// Jetons de la session.
// - Jeton d'accès (15 min) : en mémoire uniquement, jamais écrit dans le navigateur.
// - Jeton de rafraîchissement (7 j) : en sessionStorage, pour survivre à un rechargement de la page.
//   Le backend le renvoie dans le corps JSON (pas de cookie HttpOnly possible sans modifier l'API) ;
//   sessionStorage limite son exposition à l'onglet et disparaît à sa fermeture.
import type { TokenResponse } from './types'

const REFRESH_KEY = 'timetable.refreshToken'
/** Marge avant expiration à partir de laquelle on renouvelle le jeton d'accès. */
const EXPIRY_MARGIN_MS = 30_000

let accessToken: string | null = null
let expiresAt = 0

export function getAccessToken(): string | null {
  return accessToken
}

export function getRefreshToken(): string | null {
  return sessionStorage.getItem(REFRESH_KEY)
}

export function saveTokens(tokens: TokenResponse): void {
  accessToken = tokens.accessToken
  expiresAt = Date.now() + tokens.expiresIn * 1000
  sessionStorage.setItem(REFRESH_KEY, tokens.refreshToken)
}

export function clearTokens(): void {
  accessToken = null
  expiresAt = 0
  sessionStorage.removeItem(REFRESH_KEY)
}

/** Vrai si le jeton d'accès est absent ou expire dans moins de 30 s. */
export function isAccessTokenExpiring(): boolean {
  return !accessToken || Date.now() > expiresAt - EXPIRY_MARGIN_MS
}
````

#### `src/auth/AuthContext.tsx` — remplace entièrement

````tsx
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { authApi } from '../api/auth'
import { refreshSession, setSessionExpiredHandler } from '../api/client'
import { clearTokens, getRefreshToken, saveTokens } from '../api/tokens'
import type { UserDto } from '../api/types'
import { Loader } from '../components/ui'

interface AuthContextValue {
  /** Utilisateur connecté, null sinon. */
  user: UserDto | null
  /** Vrai si l'utilisateur a été déconnecté parce que sa session n'a pas pu être renouvelée. */
  sessionExpired: boolean
  /** Connexion ; lève une ApiError (401 BAD_CREDENTIALS, 403 ACCOUNT_DISABLED…). */
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserDto | null>(null)
  const [sessionExpired, setSessionExpired] = useState(false)
  // Au chargement, une session peut être restaurée à partir du jeton de rafraîchissement.
  const [restoring, setRestoring] = useState(() => getRefreshToken() !== null)

  useEffect(() => {
    setSessionExpiredHandler(() => {
      setUser(null)
      setSessionExpired(true)
    })
    if (!getRefreshToken()) return
    refreshSession()
      .then((tokens) => setUser(tokens?.user ?? null))
      .catch(() => setUser(null)) // serveur injoignable : retour à la connexion, le jeton est conservé
      .finally(() => setRestoring(false))
  }, [])

  async function login(email: string, password: string) {
    const tokens = await authApi.login(email, password)
    saveTokens(tokens)
    setSessionExpired(false)
    setUser(tokens.user)
  }

  function logout() {
    clearTokens()
    setSessionExpired(false)
    setUser(null)
  }

  if (restoring) return <Loader label="Restauration de la session…" />
  return <AuthContext.Provider value={{ user, sessionExpired, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth doit être utilisé sous <AuthProvider>')
  return value
}

/** Utilisateur connecté, garanti non nul dans les pages protégées. */
export function useUser(): UserDto {
  const { user } = useAuth()
  if (!user) throw new Error('Page protégée rendue sans utilisateur connecté')
  return user
}
````

#### `src/auth/RequireAuth.tsx` — remplace entièrement

````tsx
import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useAuth } from './AuthContext'

/**
 * Protège une route : connexion obligatoire (la page demandée est mémorisée pour y revenir après
 * la connexion), et rôle ADMIN si `admin`. Le contrôle réel des droits reste fait par l'API.
 */
export function RequireAuth({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  if (admin && user.role !== 'ADMIN') return <Navigate to="/" replace />
  return <>{children}</>
}
````

#### `src/pages/LoginPage.tsx` — remplace entièrement

````tsx
import { useState, type FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import { AuthLayout } from '../components/layout'
import { Alert, Button, ErrorAlert, Field, Stack } from '../components/ui'
import { useAction } from '../hooks/useAction'

export default function LoginPage() {
  const { user, sessionExpired, login } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const action = useAction()

  // Une fois connecté, retour à la page demandée avant la redirection vers la connexion.
  if (user) return <Navigate to={(location.state as { from?: string } | null)?.from ?? '/'} replace />

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    await action.run(() => login(email, password))
  }

  return (
    <AuthLayout title="Emploi du temps" subtitle="Le planning d'une promotion">
      {sessionExpired && !action.error && <Alert tone="info">Votre session a expiré : reconnectez-vous pour continuer.</Alert>}
      <ErrorAlert error={action.error} />

      <form onSubmit={onSubmit}>
        <Stack>
          <Field label="Email">
            <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </Field>
          <Field label="Mot de passe">
            <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Field>
          <Button variant="primary" type="submit" disabled={action.pending}>
            {action.pending ? 'Connexion…' : 'Se connecter'}
          </Button>
        </Stack>
      </form>
    </AuthLayout>
  )
}
````

#### `src/App.tsx` — remplace entièrement

````tsx
import type { ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthProvider, useAuth } from './auth/AuthContext'
import { RequireAuth } from './auth/RequireAuth'
import { AppLayout, type NavItem } from './components/layout'
import BuildPage from './pages/BuildPage'
import HoursPage from './pages/HoursPage'
import LoginPage from './pages/LoginPage'
import MyWeekPage from './pages/MyWeekPage'
import ReferencePage from './pages/ReferencePage'
import ViewPage from './pages/ViewPage'

const NAV: NavItem[] = [
  { to: '/', label: 'Ma semaine', end: true },
  { to: '/view', label: 'Consulter' },
  { to: '/hours', label: 'Volumes horaires' },
]

const ADMIN_NAV: NavItem[] = [
  { to: '/build', label: 'Construction' },
  { to: '/admin', label: 'Référentiel' },
]

function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  if (!user) return <>{children}</>
  const isAdmin = user.role === 'ADMIN'
  return (
    <AppLayout brand="Emploi du temps" nav={isAdmin ? [...NAV, ...ADMIN_NAV] : NAV} userName={user.displayName} isAdmin={isAdmin} onLogout={logout}>
      {children}
    </AppLayout>
  )
}

function AppRoutes() {
  const { user } = useAuth()
  return (
    <Layout>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<RequireAuth><MyWeekPage /></RequireAuth>} />
        <Route path="/view" element={<RequireAuth><ViewPage /></RequireAuth>} />
        <Route path="/hours" element={<RequireAuth><HoursPage /></RequireAuth>} />
        <Route path="/build" element={<RequireAuth admin><BuildPage /></RequireAuth>} />
        <Route path="/admin" element={<RequireAuth admin><ReferencePage /></RequireAuth>} />
        <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
      </Routes>
    </Layout>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}
````


**Vérifier**, avec les outils de développement (`F12`), onglets **Network** (filtré sur `api`) et **Application → Session Storage** :

1. **Connexion** : Session Storage contient seulement `timetable.refreshToken`, et Local Storage est vide.
2. **Rechargement** (`F5`) : tu restes connecté sur la même page, et le premier appel est `POST /api/auth/refresh`.
3. **Retour à la page demandée** : déconnecte-toi, tape `/hours` dans la barre d'adresse, connecte-toi. Tu reviens sur `/hours`.
4. **Renouvellement préventif** : dans `source/backend/.env`, mets `JWT_ACCESS_TTL=PT1M`, puis `docker compose up -d` (le conteneur est recréé). Reconnecte-toi, attends **plus de 30 s**, puis ouvre *Construction*. **Attendu** : **un seul** `POST /api/auth/refresh`, suivi des 4 appels de la page, tous en 200.
5. **Session expirée** : ajoute `JWT_REFRESH_TTL=PT2M`, `docker compose up -d`, reconnecte-toi, attends plus de 2 minutes sans rien faire, puis change de page. **Attendu** : retour à `/login` avec « Votre session a expiré », la clé a disparu de Session Storage, et après reconnexion tu reviens sur la page demandée.
6. **Déconnexion** puis rechargement : Session Storage est vide et tu restes sur `/login`.
7. **Remets ensuite** `JWT_ACCESS_TTL=PT15M` et `JWT_REFRESH_TTL=P7D`, puis `docker compose up -d`.

Le renouvellement **curatif** (un 401 alors que le jeton semblait valide) ne se provoque pas simplement à la main. On peut le tester avec un script Playwright qui intercepte les requêtes (`page.route`) pour renvoyer un 401 au premier passage. Attendu : la page se charge sans erreur visible, avec un seul refresh.

**Commit :**

````text
feat(auth): expiration du jeton et renouvellement par refresh token

Stockage :
- jeton d'accès (15 min) en mémoire uniquement
- jeton de rafraîchissement (7 j) en sessionStorage : la session survit
  au rechargement, disparaît à la fermeture de l'onglet (le backend le
  renvoie dans le corps JSON, un cookie HttpOnly n'est pas possible)

Renouvellement (api/client.ts) :
- préventif : jeton expiré ou à moins de 30 s de l'expiration
  (d'après expiresIn) → POST /api/auth/refresh avant l'appel
- curatif : 401 sur une route protégée → un renouvellement puis un seul
  nouvel essai ; si un appel parallèle a déjà renouvelé le jeton, on
  réessaie directement avec le nouveau
- les renouvellements simultanés sont mutualisés (un seul POST /refresh)
- refresh refusé (400/401) → jetons effacés, l'utilisateur revient à la
  connexion avec le message « session expirée » ; serveur injoignable
  → erreur réseau, la session est conservée

Navigation : au chargement, la session est restaurée (indicateur
pendant l'attente) ; après connexion, retour à la page demandée.
````

---

## Étape 11 — Page de gestion des utilisateurs (CRUD)

**Objectif** : la page `/users`, réservée aux ADMIN, qui s'appuie sur les endpoints `/api/users`.

**Fonctionnement :**

- liste **paginée** (10 par page) et **recherche** sur le nom ou l'email, lancée à la validation et pas à chaque frappe ;
- **création** (mot de passe de 8 à 100 caractères), **modification** (dont l'activation du compte), **suppression** avec confirmation ;
- case **Enseignant**, qui attribue ou retire le rôle `TEACHER` de l'emploi du temps. Sans elle, sur une base vide, aucun cours ne peut être placé sans passer par Swagger ;
- erreurs 400 de validation affichées **sous chaque champ**, erreurs métier en alerte (409 `EMAIL_ALREADY_USED`, `LAST_ADMIN_REQUIRED`). Un compte encore utilisé par des cours ne peut pas être supprimé (contrainte de la base) : un message conseille de le **désactiver** à la place ;
- on ne peut pas supprimer son propre compte.

**Nouveaux composants :**

- génériques : `Pagination`, `SearchForm`. Le mixin Sass `control` (habillage des champs) est ajouté à `_tokens.scss` et partagé avec `Field` ;
- métier (`components/users`) : `UserForm` (création / modification), `UserTable` (spécialisation de `Table`).

Le bloc `.pagination` de `main.scss` part dans `Pagination.scss`.

#### `src/styles/_tokens.scss` — remplace entièrement

````scss
// ==========================================================================
// Design tokens : couleurs, typographie, espacements, rayons, ombres, points de rupture.
// Partagés par tous les composants : `@use '<chemin>/styles/tokens' as *;`
// Ce fichier ne produit aucune règle CSS (variables et mixins uniquement).
// ==========================================================================

@use 'sass:color';

// ---------- Couleurs ----------

$accent: #0369a1;
$accent-dark: color.adjust($accent, $lightness: -8%);
$accent-soft: color.mix($accent, #ffffff, 12%);

$text: #172033;
$text-muted: #5d667a;
$bg: #f6f7fb;
$surface: #ffffff;
$border: #e3e6ee;

$success: #15803d;
$success-soft: #e7f6ec;
$warning: #a16207;
$warning-soft: #fdf6e3;
$danger: #b91c1c;
$danger-soft: #fdecec;
$info: #1d4ed8;
$info-soft: #e8efff;

// ---------- Typographie ----------

$font: system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
$mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;

// ---------- Espacements ----------

$space-1: 0.25rem;
$space-2: 0.5rem;
$space-3: 0.75rem;
$space-4: 1rem;
$space-5: 1.5rem;
$space-6: 2rem;

// ---------- Formes ----------

$radius: 10px;
$radius-small: 6px;
$shadow: 0 1px 2px rgba(23, 32, 51, 0.06), 0 4px 16px rgba(23, 32, 51, 0.06);

// ---------- Points de rupture ----------

$breakpoint: 720px;

@mixin narrow {
  @media (max-width: $breakpoint) {
    @content;
  }
}

// ---------- Mises en page réutilisables ----------

/// Empile les enfants verticalement avec un espacement régulier.
@mixin stack($gap: $space-4) {
  display: flex;
  flex-direction: column;
  gap: $gap;
}

/// Habillage commun des contrôles de saisie (input, select, textarea).
@mixin control {
  padding: $space-2 $space-3;
  border: 1px solid $border;
  border-radius: $radius-small;
  background: $surface;

  &:focus {
    outline: 2px solid $accent-soft;
    border-color: $accent;
  }
}
````

#### `src/api/timetable.ts` — remplace entièrement

````ts
// Endpoints /api/timetable/** (tag « Emploi du temps » dans Swagger).
import { http } from './client'
import type { UserSummary } from './types'

export interface RoomDto { id: string; name: string; capacity: number }
export interface GroupDto { id: string; name: string; size: number; enrolled: number }
export interface SubjectDto { id: string; name: string; plannedHours: number; groupId: string; groupName: string }
export interface CourseDto { id: string; subjectId: string; subjectName: string; groupId: string; groupName: string; teacherId: string; teacherName: string; roomId: string; roomName: string; start: string; end: string; past: boolean }
export interface ConflictDto { code: string; message: string }
export interface CheckDto { ok: boolean; conflicts: ConflictDto[] }
export interface HoursDto { subjectId: string; subjectName: string; plannedHours: number; scheduledHours: number; doneHours: number }
export interface RoleDto { userId: string; displayName: string; role: string }

export interface RoomRequest { name: string; capacity: number }
export interface GroupRequest { name: string; size: number; studentIds: string[] }
export interface SubjectRequest { name: string; plannedHours: number; groupId: string }
/** Début et fin en ISO 8601 ; de 8 h à 20 h (heure de Paris), en quarts d'heure, 30 min à 4 h. */
export interface CourseRequest { subjectId: string; teacherId: string; roomId: string; start: string; end: string }

/** Exactement un filtre. */
export type WeekFilter = { groupId: string } | { teacherId: string } | { roomId: string }

/** Utilisateur actif ; `teacher` vaut undefined quand on ne peut pas le savoir (voir listPeople). */
export interface Person extends UserSummary {
  teacher?: boolean
}

export const TEACHER = 'TEACHER'
const BASE = '/api/timetable'
const id = (value: string) => encodeURIComponent(value)

export const timetableApi = {
  myRoles: () => http.get<string[]>(`${BASE}/me/roles`),
  week: (week: string, filter: WeekFilter) => http.get<CourseDto[]>(`${BASE}/week`, { week, ...filter }),
  myWeek: (week: string) => http.get<CourseDto[]>(`${BASE}/me`, { week }),

  /** Vérifie un cours candidat sans l'enregistrer ; `excludeId` : cours en cours de déplacement. ADMIN. */
  check: (req: CourseRequest, excludeId?: string) => http.post<CheckDto>(`${BASE}/courses/check`, req, { excludeId }),
  createCourse: (req: CourseRequest) => http.post<CourseDto>(`${BASE}/courses`, req),
  updateCourse: (courseId: string, req: CourseRequest) => http.put<CourseDto>(`${BASE}/courses/${id(courseId)}`, req),
  deleteCourse: (courseId: string) => http.delete(`${BASE}/courses/${id(courseId)}`),

  hours: (groupId: string) => http.get<HoursDto[]>(`${BASE}/hours`, { groupId }),
  rooms: () => http.get<RoomDto[]>(`${BASE}/rooms`),
  createRoom: (req: RoomRequest) => http.post<RoomDto>(`${BASE}/rooms`, req),
  groups: () => http.get<GroupDto[]>(`${BASE}/groups`),
  createGroup: (req: GroupRequest) => http.post<GroupDto>(`${BASE}/groups`, req),
  subjects: (groupId?: string) => http.get<SubjectDto[]>(`${BASE}/subjects`, { groupId }),
  createSubject: (req: SubjectRequest) => http.post<SubjectDto>(`${BASE}/subjects`, req),

  /** Rôles propres à l'application (TEACHER). ADMIN. */
  roles: () => http.get<RoleDto[]>(`${BASE}/admin/roles`),
  /** Donne le rôle TEACHER (idempotent). ADMIN. */
  grantTeacher: (userId: string) => http.put<RoleDto>(`${BASE}/admin/roles/${id(userId)}`, { role: TEACHER }),
  /** Retire le rôle TEACHER. ADMIN. */
  revokeTeacher: (userId: string) => http.delete(`${BASE}/admin/roles/${id(userId)}`, { role: TEACHER }),

  /**
   * Utilisateurs actifs. /people ne dit pas qui enseigne : seul un ADMIN peut lire les rôles
   * (/admin/roles). Pour les autres, `teacher` reste undefined (inconnu).
   */
  listPeople: async (withRoles: boolean): Promise<Person[]> => {
    const [people, roles] = await Promise.all([
      http.get<UserSummary[]>(`${BASE}/people`),
      withRoles ? timetableApi.roles() : Promise.resolve(null),
    ])
    if (!roles) return people
    const teachers = new Set(roles.filter((r) => r.role === TEACHER).map((r) => r.userId))
    return people.map((p) => ({ ...p, teacher: teachers.has(p.id) }))
  },
}
````

#### `src/api/users.ts` — nouveau

````ts
// Endpoints /api/users/** (tag « Users » dans Swagger) — ADMIN uniquement.
import { http } from './client'
import type { ApiError, Page, Role, UserDto } from './types'

export interface CreateUserRequest {
  email: string
  /** 8 à 100 caractères. */
  password: string
  displayName: string
  role: Role
}

export interface UpdateUserRequest {
  email: string
  displayName: string
  role: Role
  enabled: boolean
}

const id = (value: string) => encodeURIComponent(value)

export const usersApi = {
  /** Page d'utilisateurs triés par nom ; `search` filtre sur l'email ou le nom. */
  list: (params: { page: number; size: number; search?: string }) => http.get<Page<UserDto>>('/api/users', params),
  /** 409 EMAIL_ALREADY_USED. */
  create: (req: CreateUserRequest) => http.post<UserDto>('/api/users', req),
  /** 409 LAST_ADMIN_REQUIRED (dernier admin actif), EMAIL_ALREADY_USED. */
  update: (userId: string, req: UpdateUserRequest) => http.put<UserDto>(`/api/users/${id(userId)}`, req),
  /** 409 LAST_ADMIN_REQUIRED, ou CONFLICT si l'utilisateur est encore référencé (cours…). */
  delete: (userId: string) =>
    http.delete(`/api/users/${id(userId)}`).catch((e: ApiError) => {
      // CONFLICT = contrainte d'intégrité : le message générique du backend est remplacé par une consigne utile.
      throw e.code === 'CONFLICT' ? { ...e, message: "Ce compte est encore utilisé (cours de l'emploi du temps…) : désactivez-le plutôt que de le supprimer." } : e
    }),
}
````

#### `src/components/ui/index.ts` — remplace entièrement

````ts
// Bibliothèque de composants génériques : aucun ne connaît le métier (emploi du temps, utilisateurs…).
export { Alert, type AlertProps } from './Alert/Alert'
export { Badge, type BadgeProps } from './Badge/Badge'
export { Button, type ButtonProps } from './Button/Button'
export { Card, type CardProps } from './Card/Card'
export { Checkbox, type CheckboxProps } from './Checkbox/Checkbox'
export { ErrorAlert, type ErrorAlertProps } from './ErrorAlert/ErrorAlert'
export { Field, type FieldProps } from './Field/Field'
export { Grid, type GridProps } from './Grid/Grid'
export { List, type ListProps } from './List/List'
export { Loader, type LoaderProps } from './Loader/Loader'
export { Pagination, type PaginationProps } from './Pagination/Pagination'
export { ProgressBar, type ProgressBarProps } from './ProgressBar/ProgressBar'
export { Row, type RowProps } from './Row/Row'
export { SearchForm, type SearchFormProps } from './SearchForm/SearchForm'
export { Select, type SelectOption, type SelectProps } from './Select/Select'
export { Stack, type StackProps } from './Stack/Stack'
export { Table, type TableColumn, type TableProps } from './Table/Table'
export { Text, type TextProps } from './Text/Text'
````

#### `src/components/ui/Field/Field.scss` — remplace entièrement

````scss
@use '../../../styles/tokens' as *;

.field {
  display: flex;
  flex-direction: column;
  gap: $space-1;

  > span {
    font-size: 0.85rem;
    font-weight: 500;
    color: $text-muted;
  }

  input,
  select,
  textarea {
    @include control;
    width: 100%;
  }

  textarea {
    min-height: 90px;
    resize: vertical;
  }

  &__error {
    color: $danger;
    font-size: 0.8rem;
  }

  &__hint {
    color: $text-muted;
    font-size: 0.8rem;
  }
}
````

#### `src/components/ui/Pagination/Pagination.tsx` — nouveau

````tsx
import { Button } from '../Button/Button'
import './Pagination.scss'

export interface PaginationProps {
  /** Page courante, à partir de 0 (comme l'API). */
  page: number
  totalPages: number
  onChange: (page: number) => void
}

/** Navigation entre les pages d'une liste ; n'affiche rien s'il n'y a qu'une page. */
export function Pagination({ page, totalPages, onChange }: PaginationProps) {
  if (totalPages <= 1) return null
  return (
    <nav className="pagination" aria-label="Pagination">
      <Button size="small" disabled={page <= 0} onClick={() => onChange(page - 1)}>
        ← Précédente
      </Button>
      <span>
        Page {page + 1} sur {totalPages}
      </span>
      <Button size="small" disabled={page >= totalPages - 1} onClick={() => onChange(page + 1)}>
        Suivante →
      </Button>
    </nav>
  )
}
````

#### `src/components/ui/Pagination/Pagination.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: $space-3;
  margin-top: $space-5;
  color: $text-muted;
  font-size: 0.9rem;
}
````

#### `src/components/ui/Pagination/Pagination.stories.tsx` — nouveau

````tsx
import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Pagination, type PaginationProps } from './Pagination'

function Controlled(args: PaginationProps) {
  const [page, setPage] = useState(args.page)
  return <Pagination {...args} page={page} onChange={(p) => { setPage(p); args.onChange(p) }} />
}

const meta = {
  title: 'UI/Pagination',
  component: Pagination,
  render: Controlled,
  args: { page: 0, totalPages: 5, onChange: fn() },
} satisfies Meta<typeof Pagination>

export default meta
type Story = StoryObj<typeof meta>

export const FirstPage: Story = {}

export const MiddlePage: Story = { args: { page: 2 } }

export const LastPage: Story = { args: { page: 4 } }

/** Une seule page : rien n'est affiché. */
export const SinglePage: Story = { args: { totalPages: 1 } }
````

#### `src/components/ui/SearchForm/SearchForm.tsx` — nouveau

````tsx
import { useState, type FormEvent } from 'react'
import { Button } from '../Button/Button'
import './SearchForm.scss'

export interface SearchFormProps {
  /** Nom accessible du champ (lu par les lecteurs d'écran). */
  label: string
  placeholder?: string
  /** Terme initial. */
  defaultValue?: string
  /** Reçoit le terme saisi (sans espaces superflus) à la validation (Entrée ou bouton). */
  onSearch: (term: string) => void
}

/** Champ de recherche + bouton : la recherche part à la validation, pas à chaque frappe. */
export function SearchForm({ label, placeholder, defaultValue = '', onSearch }: SearchFormProps) {
  const [term, setTerm] = useState(defaultValue)

  function submit(event: FormEvent) {
    event.preventDefault()
    onSearch(term.trim())
  }

  return (
    <form className="search-form" role="search" onSubmit={submit}>
      <input type="search" aria-label={label} placeholder={placeholder} value={term} onChange={(e) => setTerm(e.target.value)} />
      <Button type="submit">Rechercher</Button>
    </form>
  )
}
````

#### `src/components/ui/SearchForm/SearchForm.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.search-form {
  display: flex;
  gap: $space-2;

  input {
    @include control;
    min-width: 240px;
  }
}
````

#### `src/components/ui/SearchForm/SearchForm.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { SearchForm } from './SearchForm'

const meta = {
  title: 'UI/SearchForm',
  component: SearchForm,
  args: { label: 'Rechercher un utilisateur', placeholder: 'Nom ou email', onSearch: fn() },
} satisfies Meta<typeof SearchForm>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {}

export const WithTerm: Story = { args: { defaultValue: 'martin' } }
````

#### `src/components/users/index.ts` — nouveau

````ts
// Composants métier de la gestion des utilisateurs.
export { EMPTY_USER, UserForm, type UserFormProps, type UserFormValues } from './UserForm/UserForm'
export { UserTable, type UserTableProps } from './UserTable/UserTable'
````

#### `src/components/users/UserForm/UserForm.tsx` — nouveau

````tsx
import { useState, type FormEvent } from 'react'
import type { Role } from '../../../api/types'
import { Button } from '../../ui/Button/Button'
import { Checkbox } from '../../ui/Checkbox/Checkbox'
import { Field } from '../../ui/Field/Field'
import { Row } from '../../ui/Row/Row'
import { Select } from '../../ui/Select/Select'
import { Stack } from '../../ui/Stack/Stack'

export interface UserFormValues {
  displayName: string
  email: string
  /** Utilisé à la création uniquement. */
  password: string
  role: Role
  /** Compte actif (modification uniquement). */
  enabled: boolean
  /** Rôle TEACHER de l'emploi du temps : peut se voir attribuer des cours. */
  teacher: boolean
}

export const EMPTY_USER: UserFormValues = { displayName: '', email: '', password: '', role: 'USER', enabled: true, teacher: false }

const ROLES = [
  { value: 'USER', label: 'Utilisateur' },
  { value: 'ADMIN', label: 'Administrateur' },
]

export interface UserFormProps {
  /** `create` : avec mot de passe · `edit` : avec activation du compte. */
  mode: 'create' | 'edit'
  /** Valeurs de départ ; changer la `key` du composant pour le réinitialiser. */
  initial: UserFormValues
  onSubmit: (values: UserFormValues) => void
  /** Si fourni, affiche un bouton « Annuler ». */
  onCancel?: () => void
  /** Envoi en cours : le bouton de validation est désactivé. */
  pending?: boolean
  /** Erreurs par champ renvoyées par l'API (400 VALIDATION_ERROR). */
  fieldErrors?: Record<string, string>
}

/** Formulaire de création / modification d'un compte utilisateur ; contrôles natifs (required, longueurs) + erreurs de l'API. */
export function UserForm({ mode, initial, onSubmit, onCancel, pending = false, fieldErrors = {} }: UserFormProps) {
  const [values, setValues] = useState(initial)
  const set = <K extends keyof UserFormValues>(key: K, value: UserFormValues[K]) => setValues((v) => ({ ...v, [key]: value }))

  function submit(event: FormEvent) {
    event.preventDefault()
    onSubmit(values)
  }

  return (
    <form onSubmit={submit}>
      <Stack>
        <h2>{mode === 'create' ? 'Nouvel utilisateur' : "Modifier l'utilisateur"}</h2>
        <Field label="Nom affiché" error={fieldErrors.displayName}>
          <input value={values.displayName} onChange={(e) => set('displayName', e.target.value)} required maxLength={100} />
        </Field>
        <Field label="Email" error={fieldErrors.email}>
          <input type="email" autoComplete="off" value={values.email} onChange={(e) => set('email', e.target.value)} required maxLength={255} />
        </Field>
        {mode === 'create' && (
          <Field label="Mot de passe" hint="8 à 100 caractères" error={fieldErrors.password}>
            <input type="password" autoComplete="new-password" value={values.password} onChange={(e) => set('password', e.target.value)} required minLength={8} maxLength={100} />
          </Field>
        )}
        <Field label="Rôle" error={fieldErrors.role}>
          <Select value={values.role} onChange={(role) => set('role', role as Role)} options={ROLES} />
        </Field>
        <Checkbox label="Enseignant (peut se voir attribuer des cours)" checked={values.teacher} onChange={(teacher) => set('teacher', teacher)} />
        {mode === 'edit' && <Checkbox label="Compte actif" checked={values.enabled} onChange={(enabled) => set('enabled', enabled)} />}
        <Button variant="primary" type="submit" disabled={pending}>
          {mode === 'create' ? 'Créer' : 'Enregistrer'}
        </Button>
        {onCancel && (
          <Row>
            <Button variant="ghost" size="small" onClick={onCancel}>
              Annuler
            </Button>
          </Row>
        )}
      </Stack>
    </form>
  )
}
````

#### `src/components/users/UserForm/UserForm.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Card } from '../../ui/Card/Card'
import { EMPTY_USER, UserForm } from './UserForm'

const meta = {
  title: 'Users/UserForm',
  component: UserForm,
  decorators: [(Story) => <div style={{ maxWidth: 300 }}><Card as="aside"><Story /></Card></div>],
  args: { mode: 'create', initial: EMPTY_USER, onSubmit: fn() },
} satisfies Meta<typeof UserForm>

export default meta
type Story = StoryObj<typeof meta>

export const Create: Story = {}

export const Edit: Story = {
  args: {
    mode: 'edit',
    initial: { ...EMPTY_USER, displayName: 'Prof. Martin', email: 'martin@example.com', teacher: true },
    onCancel: fn(),
  },
}

/** Erreurs de validation renvoyées par l'API, affichées sous chaque champ. */
export const WithFieldErrors: Story = {
  args: {
    initial: { ...EMPTY_USER, displayName: 'Léa', email: 'lea@', password: 'court' },
    fieldErrors: { email: 'doit être une adresse e-mail valide', password: 'la taille doit être comprise entre 8 et 100' },
  },
}

export const Pending: Story = { args: { pending: true } }
````

#### `src/components/users/UserTable/UserTable.tsx` — nouveau

````tsx
import type { UserDto } from '../../../api/types'
import { Badge } from '../../ui/Badge/Badge'
import { Button } from '../../ui/Button/Button'
import { Row } from '../../ui/Row/Row'
import { Table } from '../../ui/Table/Table'

export interface UserTableProps {
  users: UserDto[]
  /** Identifiants des utilisateurs qui ont le rôle TEACHER. */
  teacherIds: Set<string>
  /** Utilisateur connecté : il ne peut pas supprimer son propre compte. */
  currentUserId?: string
  onEdit: (user: UserDto) => void
  onDelete: (user: UserDto) => void
  /** Désactive les actions (requête en cours). */
  disabled?: boolean
}

/** Tableau des comptes : nom et statuts (admin, enseignant, désactivé), email, actions. */
export function UserTable({ users, teacherIds, currentUserId, onEdit, onDelete, disabled = false }: UserTableProps) {
  return (
    <Table
      rows={users}
      rowKey={(u) => u.id}
      columns={[
        {
          key: 'name',
          header: 'Nom',
          render: (u) => (
            <>
              {u.displayName}
              {u.role === 'ADMIN' && <Badge tone="accent">admin</Badge>}
              {teacherIds.has(u.id) && <Badge tone="info">enseignant</Badge>}
              {!u.enabled && <Badge tone="danger">désactivé</Badge>}
            </>
          ),
        },
        { key: 'email', header: 'Email', render: (u) => u.email },
        {
          key: 'actions',
          render: (u) => (
            <Row>
              <Button variant="ghost" size="small" disabled={disabled} onClick={() => onEdit(u)} aria-label={`Modifier ${u.displayName}`}>
                Modifier
              </Button>
              <Button variant="danger" size="small" disabled={disabled || u.id === currentUserId} onClick={() => onDelete(u)} aria-label={`Supprimer ${u.displayName}`}>
                Supprimer
              </Button>
            </Row>
          ),
        },
      ]}
    />
  )
}
````

#### `src/components/users/UserTable/UserTable.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import type { UserDto } from '../../../api/types'
import { UserTable } from './UserTable'

const user = (id: string, displayName: string, email: string, extra: Partial<UserDto> = {}): UserDto => ({
  id, displayName, email, role: 'USER', enabled: true, createdAt: '2026-12-01T10:00:00Z', updatedAt: '2026-12-01T10:00:00Z', ...extra,
})

const users = [
  user('u1', 'Administrateur', 'admin@example.com', { role: 'ADMIN' }),
  user('u2', 'Prof. Martin', 'martin@example.com'),
  user('u3', 'Léa Étudiante', 'lea@example.com'),
  user('u4', 'Ancien compte', 'ancien@example.com', { enabled: false }),
]

const meta = {
  title: 'Users/UserTable',
  component: UserTable,
  args: { users, teacherIds: new Set(['u2']), currentUserId: 'u1', onEdit: fn(), onDelete: fn() },
} satisfies Meta<typeof UserTable>

export default meta
type Story = StoryObj<typeof meta>

/** Badges admin / enseignant / désactivé ; l'utilisateur connecté ne peut pas se supprimer. */
export const Default: Story = {}

export const Disabled: Story = { args: { disabled: true } }
````

#### `src/styles/main.scss` — remplace entièrement

````scss
// ==========================================================================
// Emploi du temps — styles globaux : reset et éléments HTML de base.
// Les variables (couleurs, espacements…) sont dans _tokens.scss ; les styles
// propres à un composant sont dans le fichier .scss de ce composant.
// ==========================================================================

@use 'tokens' as *;

// ---------- Reset ----------

*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  padding: 0;
}

body {
  font-family: $font;
  font-size: 15px;
  line-height: 1.5;
  color: $text;
  background: $bg;
  -webkit-font-smoothing: antialiased;
}

h1,
h2,
h3,
h4,
p {
  margin: 0;
}

h1 {
  font-size: 1.6rem;
  line-height: 1.25;
}

h2 {
  font-size: 1.2rem;
}

h3 {
  font-size: 1.05rem;
}

a {
  color: $accent;
}

button,
input,
select,
textarea {
  font: inherit;
  color: inherit;
}

code {
  font-family: $mono;
  font-size: 0.9em;
  background: $bg;
  padding: 0 $space-1;
  border-radius: 4px;
}

ul {
  margin: 0;
  padding-left: 1.2rem;
}
````

#### `src/pages/UsersPage.tsx` — nouveau

````tsx
import { useState } from 'react'
import { TEACHER, timetableApi } from '../api/timetable'
import type { UserDto } from '../api/types'
import { usersApi } from '../api/users'
import { useUser } from '../auth/AuthContext'
import { Page, PageHeader, SplitLayout } from '../components/layout'
import { Alert, Card, ErrorAlert, Loader, Pagination, SearchForm, Stack, Text } from '../components/ui'
import { EMPTY_USER, UserForm, UserTable, type UserFormValues } from '../components/users'
import { useAction } from '../hooks/useAction'
import { useAsync } from '../hooks/useAsync'

const PAGE_SIZE = 10

export default function UsersPage() {
  const me = useUser()
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<UserDto | null>(null)
  // incrémenté après un enregistrement pour remettre le formulaire à zéro
  const [formVersion, setFormVersion] = useState(0)
  const users = useAsync(() => usersApi.list({ page, size: PAGE_SIZE, search }), [page, search])
  const roles = useAsync(() => timetableApi.roles(), [])
  const teacherIds = new Set((roles.data ?? []).filter((r) => r.role === TEACHER).map((r) => r.userId))
  const action = useAction()

  function edit(user: UserDto | null) {
    setEditing(user)
    setFormVersion((v) => v + 1)
  }

  async function save(values: UserFormValues) {
    const wasTeacher = editing !== null && teacherIds.has(editing.id)
    const ok = await action.run(async () => {
      const { email, displayName, role, enabled, password } = values
      const user = editing ? await usersApi.update(editing.id, { email, displayName, role, enabled }) : await usersApi.create({ email, password, displayName, role })
      if (values.teacher !== wasTeacher) await (values.teacher ? timetableApi.grantTeacher(user.id) : timetableApi.revokeTeacher(user.id))
    }, editing ? 'Utilisateur modifié.' : 'Utilisateur créé.')
    if (ok) {
      edit(null)
      users.reload()
      roles.reload()
    }
  }

  async function remove(user: UserDto) {
    if (!window.confirm(`Supprimer définitivement le compte de ${user.displayName} ?`)) return
    if (!(await action.run(() => usersApi.delete(user.id), 'Utilisateur supprimé.'))) return
    if (editing?.id === user.id) edit(null)
    // dernier élément de la page supprimé : on revient à la page précédente
    if (users.data?.content.length === 1 && page > 0) setPage(page - 1)
    else users.reload()
  }

  function onSearch(term: string) {
    setSearch(term)
    setPage(0)
  }

  const list = users.data?.content
  return (
    <Page>
      <PageHeader title="Utilisateurs">
        <SearchForm label="Rechercher un utilisateur" placeholder="Nom ou email" onSearch={onSearch} />
      </PageHeader>
      {action.success && <Alert tone="success">{action.success}</Alert>}
      {/* les erreurs par champ sont affichées dans le formulaire */}
      <ErrorAlert error={action.error?.fields ? null : action.error} />
      <ErrorAlert error={users.error ?? roles.error} onRetry={users.error ? users.reload : roles.reload} />
      <SplitLayout
        side={
          <Card as="aside">
            <UserForm
              key={`${editing?.id ?? 'new'}-${formVersion}`}
              mode={editing ? 'edit' : 'create'}
              initial={editing ? { ...EMPTY_USER, displayName: editing.displayName, email: editing.email, role: editing.role, enabled: editing.enabled, teacher: teacherIds.has(editing.id) } : EMPTY_USER}
              onSubmit={save}
              onCancel={editing ? () => edit(null) : undefined}
              pending={action.pending}
              fieldErrors={action.error?.fields}
            />
          </Card>
        }
      >
        <Stack>
          {users.loading && !list && <Loader />}
          {list?.length === 0 && <Text as="p" tone="muted">{search ? `Aucun utilisateur ne correspond à « ${search} ».` : 'Aucun utilisateur.'}</Text>}
          {list && list.length > 0 && (
            <Card>
              <UserTable users={list} teacherIds={teacherIds} currentUserId={me.id} onEdit={edit} onDelete={remove} disabled={action.pending} />
            </Card>
          )}
          <Pagination page={page} totalPages={users.data?.totalPages ?? 0} onChange={setPage} />
        </Stack>
      </SplitLayout>
    </Page>
  )
}
````

#### `src/App.tsx` — remplace entièrement

````tsx
import type { ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthProvider, useAuth } from './auth/AuthContext'
import { RequireAuth } from './auth/RequireAuth'
import { AppLayout, type NavItem } from './components/layout'
import BuildPage from './pages/BuildPage'
import HoursPage from './pages/HoursPage'
import LoginPage from './pages/LoginPage'
import MyWeekPage from './pages/MyWeekPage'
import ReferencePage from './pages/ReferencePage'
import UsersPage from './pages/UsersPage'
import ViewPage from './pages/ViewPage'

const NAV: NavItem[] = [
  { to: '/', label: 'Ma semaine', end: true },
  { to: '/view', label: 'Consulter' },
  { to: '/hours', label: 'Volumes horaires' },
]

const ADMIN_NAV: NavItem[] = [
  { to: '/build', label: 'Construction' },
  { to: '/admin', label: 'Référentiel' },
  { to: '/users', label: 'Utilisateurs' },
]

function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  if (!user) return <>{children}</>
  const isAdmin = user.role === 'ADMIN'
  return (
    <AppLayout brand="Emploi du temps" nav={isAdmin ? [...NAV, ...ADMIN_NAV] : NAV} userName={user.displayName} isAdmin={isAdmin} onLogout={logout}>
      {children}
    </AppLayout>
  )
}

function AppRoutes() {
  const { user } = useAuth()
  return (
    <Layout>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<RequireAuth><MyWeekPage /></RequireAuth>} />
        <Route path="/view" element={<RequireAuth><ViewPage /></RequireAuth>} />
        <Route path="/hours" element={<RequireAuth><HoursPage /></RequireAuth>} />
        <Route path="/build" element={<RequireAuth admin><BuildPage /></RequireAuth>} />
        <Route path="/admin" element={<RequireAuth admin><ReferencePage /></RequireAuth>} />
        <Route path="/users" element={<RequireAuth admin><UsersPage /></RequireAuth>} />
        <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
      </Routes>
    </Layout>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}
````


**Vérifier**, connecté en admin avec plus de 10 comptes ([A.4](#a4-lancer-le-backend)) :

| # | Action | Résultat attendu |
|---|---|---|
| 1 | Ouvrir *Utilisateurs* | 10 lignes, « Page 1 sur 2 » |
| 2 | Créer `Prof. Leroy`, `leroy@example.com`, `leroy1234`, cocher *Enseignant* | « Utilisateur créé. », formulaire vidé |
| 3 | Recréer avec `LEROY@example.com` | « Cet email est déjà utilisé » |
| 4 | Rechercher `leroy` | une ligne, avec le badge « enseignant » |
| 5 | *Modifier*, décocher *Compte actif*, *Enregistrer* | « Utilisateur modifié. », badge « désactivé » |
| 6 | Rechercher `admin` | le bouton *Supprimer* de ta propre ligne est grisé |
| 7 | *Modifier* l'admin, rôle `Utilisateur`, *Enregistrer* | « L'application doit conserver au moins un administrateur actif » |
| 8 | *Supprimer* Leroy | confirmation, puis « Utilisateur supprimé. » |
| 9 | *Supprimer* Prof. Martin (il a un cours) | « Ce compte est encore utilisé (cours de l'emploi du temps…) : désactivez-le plutôt que de le supprimer. » |
| 10 | Se connecter avec un compte non admin, puis aller sur `/users` | redirection vers `/` |

**Commit :**

````text
feat(users): page de gestion des utilisateurs (CRUD)

Route /users réservée aux ADMIN (lien « Utilisateurs » dans la navigation).
- liste paginée (10 par page) et recherche sur le nom ou l'email
- création (mot de passe 8 à 100 caractères), modification (rôle,
  activation du compte), suppression avec confirmation
- rôle Enseignant (TEACHER de l'emploi du temps) attribué ou retiré
  depuis le même formulaire : sans lui, aucun cours ne peut être placé
- erreurs par champ (400) sous les champs, erreurs métier (409
  EMAIL_ALREADY_USED, LAST_ADMIN_REQUIRED…) en alerte ; un compte encore
  référencé par des cours reçoit une consigne (le désactiver)
- on ne peut pas supprimer son propre compte

Nouveaux composants :
- UI génériques : Pagination, SearchForm (le mixin Sass control est
  partagé avec Field)
- métier : UserForm, UserTable (spécialisation de Table)
````

---

## Étape 12 — Test E2E Playwright

**Objectif** : au moins un test de bout en bout (exigé par le sujet), contre le **vrai backend**. Il déroule le parcours d'un admin : redirection vers la connexion puis retour sur la page demandée, création d'un compte enseignant, recherche, modification, suppression.

À noter :

- uniquement des **sélecteurs accessibles** (rôles, libellés) : le test vérifie aussi que l'interface est utilisable au clavier et au lecteur d'écran ;
- un **email unique** à chaque exécution : on peut rejouer le test sur la même base ;
- Playwright démarre lui-même le serveur Vite (`webServer`), ou réutilise celui qui tourne déjà sur le port 5152 ;
- le fuseau est forcé à `Europe/Paris`, celui dans lequel le backend valide les créneaux.

```bash
npm i -D @playwright/test@^1.66.0
npx playwright install chromium
```

`npx playwright install` télécharge un Chromium qui correspond **exactement** à la version de `@playwright/test`. Si tu vois `Executable doesn't exist … chrome-headless-shell`, c'est que cette commande n'a pas été lancée après l'installation ou la mise à jour du paquet.

#### `.dockerignore` — remplace entièrement

````text
node_modules
dist
storybook-static
test-results
playwright-report
docker-compose.yml
````

#### `.gitignore` — remplace entièrement

````text
node_modules
dist
storybook-static
test-results
playwright-report
````

#### `package.json` — remplace entièrement

````json
{
  "name": "timetable",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "lint:styles": "sass --no-source-map src:node_modules/.cache/lint-styles",
    "storybook": "storybook dev -p 6006",
    "build-storybook": "storybook build",
    "test:e2e": "playwright test"
  },
  "dependencies": {
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "react-router": "^8.5.3"
  },
  "devDependencies": {
    "@playwright/test": "^1.66.0",
    "@storybook/addon-docs": "^10.6.10",
    "@storybook/react-vite": "^10.6.10",
    "@types/node": "^26.6.12",
    "@types/react": "^19.3.1",
    "@types/react-dom": "^19.3.0",
    "@vitejs/plugin-react": "^6.3.0",
    "sass": "^1.81.0",
    "storybook": "^10.6.10",
    "typescript": "~5.6.3",
    "vite": "^8.3.8"
  }
}
````

#### `tsconfig.json` — remplace entièrement

````json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": [
      "ES2022",
      "DOM",
      "DOM.Iterable"
    ],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedSideEffectImports": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "allowImportingTsExtensions": false,
    "noEmit": true,
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.tsbuildinfo"
  },
  "include": [
    "src",
    "e2e",
    "vite.config.ts",
    "playwright.config.ts"
  ]
}
````

#### `e2e/users.spec.ts` — nouveau

````ts
import { expect, test } from '@playwright/test'

// Compte administrateur créé par le backend au démarrage (ADMIN_EMAIL / ADMIN_PASSWORD de backend/.env).
const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? 'admin@example.com'
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? 'change-me'

test('un administrateur crée, modifie puis supprime un compte utilisateur', async ({ page }) => {
  // email unique : le test peut être rejoué sur la même base
  const email = `e2e-${Date.now()}@example.com`
  page.on('dialog', (dialog) => dialog.accept()) // confirmation de suppression

  // Une page protégée renvoie vers la connexion, puis y ramène une fois connecté.
  await page.goto('/users')
  await expect(page).toHaveURL(/\/login$/)
  await page.getByLabel('Email').fill(ADMIN_EMAIL)
  await page.getByLabel('Mot de passe').fill(ADMIN_PASSWORD)
  await page.getByRole('button', { name: 'Se connecter' }).click()
  await expect(page).toHaveURL(/\/users$/)
  await expect(page.getByRole('heading', { name: 'Utilisateurs', level: 1 })).toBeVisible()

  // Création
  const form = page.getByRole('complementary')
  await form.getByLabel('Nom affiché').fill('Testeur E2E')
  await form.getByLabel('Email').fill(email)
  await form.getByLabel('Mot de passe').fill('motdepasse-e2e')
  await form.getByLabel(/Enseignant/).check()
  await form.getByRole('button', { name: 'Créer' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Utilisateur créé.' })).toBeVisible()

  // Recherche
  await page.getByRole('searchbox', { name: 'Rechercher un utilisateur' }).fill(email)
  await page.getByRole('button', { name: 'Rechercher' }).click()
  const row = page.getByRole('row').filter({ hasText: email })
  await expect(row).toContainText('Testeur E2E')
  await expect(row).toContainText('enseignant')

  // Modification
  await row.getByRole('button', { name: 'Modifier Testeur E2E' }).click()
  await expect(form.getByRole('heading', { name: "Modifier l'utilisateur" })).toBeVisible()
  await form.getByLabel('Nom affiché').fill('Testeur E2E modifié')
  await form.getByLabel('Compte actif').uncheck()
  await form.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Utilisateur modifié.' })).toBeVisible()
  await expect(row).toContainText('Testeur E2E modifié')
  await expect(row).toContainText('désactivé')

  // Suppression
  await row.getByRole('button', { name: 'Supprimer Testeur E2E modifié' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Utilisateur supprimé.' })).toBeVisible()
  await expect(page.getByText(`Aucun utilisateur ne correspond à « ${email} ».`)).toBeVisible()
})
````

#### `playwright.config.ts` — nouveau

````ts
import { defineConfig, devices } from '@playwright/test'

// Tests de bout en bout : le front (lancé ici par Playwright) parle au vrai backend,
// qui doit tourner sur http://localhost:8080 (cd backend && docker compose up -d).
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://localhost:5152',
    locale: 'fr-FR',
    // le backend valide les créneaux en heure de Paris
    timezoneId: 'Europe/Paris',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5152',
    reuseExistingServer: !process.env.CI,
  },
})
````


**Vérifier**, backend lancé :

```bash
npx tsc -b            # le tsconfig inclut maintenant e2e/ et playwright.config.ts
npm run test:e2e      # attendu : « 1 passed »
npm run test:e2e      # une deuxième fois : doit repasser
```

Pour le regarder se dérouler : `npx playwright test --headed`. En cas d'échec : `npx playwright show-report`. Si ton admin n'est pas celui de `.env.example` : `E2E_ADMIN_EMAIL=… E2E_ADMIN_PASSWORD=… npm run test:e2e`.

**Commit :**

````text
test(e2e): parcours administrateur avec Playwright

Un test de bout en bout contre le vrai backend (localhost:8080) :
redirection vers la connexion puis retour à la page demandée, création
d'un compte avec le rôle enseignant, recherche, modification
(renommage, désactivation), suppression.

- sélecteurs accessibles (rôles, libellés) : le test vérifie aussi que
  les écrans sont utilisables au clavier et au lecteur d'écran
- email unique à chaque exécution : le test se rejoue sur la même base
- Playwright démarre le serveur Vite (webServer), fuseau Europe/Paris
- identifiants admin surchargeables : E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD
- npm run test:e2e
````

---

## Étape 13 — README de la démarche

**Objectif** : le README exigé par le sujet. Il explique comment lancer le projet, la démarche commit par commit, l'architecture, les composants, le branchement de l'API, la stratégie des jetons, la page Utilisateurs, l'UX, les tests et les limites connues.

Le README ci-dessous remplace celui du front fourni. Adapte-le à ce que tu as réellement fait et vérifié : il doit décrire ton travail.

#### `README.md` — remplace entièrement

````markdown
# 52 — Emploi du temps (front React)

L'administration place les cours des groupes (de 8 h à 20 h, en quarts d'heure, 30 min à 4 h) sans jamais mettre une salle, un enseignant ou un groupe dans deux cours simultanés, dans une salle assez grande et sans dépasser le volume prévu de la matière. La vérification des conflits se fait en direct pendant la saisie ; enseignants et étudiants consultent leur semaine.

Ce dépôt contient **le front attribué** (React 19, React Router, Vite, Sass, TypeScript strict). Au départ, il était bouchonné : les appels passaient par `src/mocks`, il n'y avait aucun composant et tout le CSS tenait dans une seule feuille. Il est maintenant branché sur l'**API Spring Boot fournie, qui n'a pas été modifiée**.

Ce README explique comment lancer le projet, puis **la démarche suivie** (ordre des commits, vérifications) et **les choix techniques**, pour qu'un autre développeur puisse reprendre le travail.

---

## Sommaire

1. [Démarrer](#1-démarrer)
2. [La démarche, commit par commit](#2-la-démarche-commit-par-commit)
3. [Architecture du code](#3-architecture-du-code)
4. [Bibliothèque de composants et Storybook](#4-bibliothèque-de-composants-et-storybook)
5. [Appels au backend](#5-appels-au-backend)
6. [Authentification, expiration et refresh token](#6-authentification-expiration-et-refresh-token)
7. [Gestion des utilisateurs (CRUD)](#7-gestion-des-utilisateurs-crud)
8. [Bonnes pratiques UX/UI](#8-bonnes-pratiques-uxui)
9. [Tests et vérifications](#9-tests-et-vérifications)
10. [Choix, limites connues et pistes](#10-choix-limites-connues-et-pistes)

---

## 1. Démarrer

### Prérequis

- **nvm** : la version de Node est fixée par `.nvmrc` (26.13.1, npm 11.20).
- **Docker** + Docker Compose pour le backend (et, si besoin, pour servir le front).
- Le **backend fourni** (dossier `backend/` de l'archive du sujet). Il ne fait pas partie de ce dépôt et **ne doit pas être modifié**.

### 1.1 Lancer le backend (une fois)

```bash
cd <archive>/backend
cp .env.example .env          # mots de passe, JWT_SECRET, durée des jetons…
docker compose up --build -d  # PostgreSQL + API sur http://localhost:8080
```

- Swagger : http://localhost:8080/swagger-ui.html
- Au premier démarrage, l'API crée l'administrateur décrit dans `.env` : avec `.env.example`, c'est **admin@example.com / change-me**.
- La base est vide. Il n'y a ni enseignant, ni étudiant, ni salle (voir 1.4).

### 1.2 Lancer le front en développement

```bash
nvm install && nvm use   # lit .nvmrc
npm ci
npm run dev              # http://localhost:5152
```

Vite relaie `/api/*` vers `http://localhost:8080` (variable `API_URL` pour viser une autre adresse : `API_URL=http://autre:8080 npm run dev`). La [section 5](#5-appels-au-backend) explique pourquoi.

### 1.3 Commandes

| Commande | Effet |
|---|---|
| `npm run dev` | Serveur de développement sur le port 5152 (proxy `/api` → backend) |
| `npm run build` | Vérification TypeScript (strict) puis build Vite dans `dist/` |
| `npm run preview` | Sert le build de `dist/` sur le port 5152 (même proxy) |
| `npm run lint:styles` | Compile tous les fichiers `.scss` (détecte les erreurs Sass) |
| `npm run storybook` | Storybook sur http://localhost:6006 |
| `npm run build-storybook` | Storybook statique dans `storybook-static/` |
| `npm run test:e2e` | Test de bout en bout Playwright (backend lancé, voir [§ 9](#9-tests-et-vérifications)) |

Avec Docker, depuis ce dossier : `docker compose up --build -d` sert le build avec nginx sur le port 5152. nginx relaie `/api` vers le backend qui tourne sur la machine hôte (`host.docker.internal:8080`). Pour arrêter : `docker compose down`.

### 1.4 Premiers pas sur une base vide

1. Se connecter avec le compte admin.
2. **Utilisateurs** : créer au moins un enseignant (cocher « Enseignant ») et un étudiant.
3. **Référentiel** : créer une salle, un groupe (cocher l'étudiant), une matière rattachée au groupe.
4. **Construction** : placer un cours. La vérification des conflits s'affiche en direct.
5. Se reconnecter avec l'enseignant ou l'étudiant : **Ma semaine** affiche le cours (bouton → pour la semaine suivante).

### 1.5 Routes

Toutes les routes sauf `/login` exigent d'être connecté. Les routes ADMIN renvoient un utilisateur simple vers l'accueil, et l'API refuse de toute façon (403).

| Route | Page | Accès | Description |
|---|---|---|---|
| `/login` | `LoginPage` | Public | Connexion (retour à la page demandée ensuite) |
| `/` | `MyWeekPage` | Connecté | Mon emploi du temps (grille de la semaine) |
| `/view` | `ViewPage` | Connecté | Par groupe, enseignant ou salle |
| `/hours` | `HoursPage` | Connecté | Heures prévues, planifiées, réalisées |
| `/build` | `BuildPage` | ADMIN | Placement avec détection des conflits en direct |
| `/admin` | `ReferencePage` | ADMIN | Salles, groupes, matières |
| `/users` | `UsersPage` | ADMIN | **Nouvelle** : gestion des utilisateurs (CRUD) |

---

## 2. La démarche, commit par commit

Le principe : **séparer les changements de structure des changements de comportement**, et garder à chaque étape une application qui compile, s'affiche et fonctionne. Chaque commit a été vérifié (build TypeScript, build Storybook, contrôle visuel ou parcours dans le navigateur), puis poussé. Pour le détail de chaque étape, lire l'historique (`git log`) : chaque message de commit explique le quoi et le pourquoi.

| # | Commit | Pourquoi à ce moment-là |
|---|---|---|
| 1 | `chore: import du front … (état initial)` | Point de départ versionné tel quel, pour pouvoir comparer avant et après. |
| 2 | `chore: mise en place de Storybook` | L'outil vient avant les composants : chacun est développé et documenté isolément dès sa création. |
| 3 | `refactor(styles): extraction des design tokens…` | Les variables Sass sortent de la feuille unique (`_tokens.scss`) et le CSS mort est supprimé, avant de répartir les styles par composant. |
| 4 → 8 | `feat(ui)…`, `feat(layout)…`, `feat(timetable)…` | Création de la bibliothèque **par familles** : base, formulaire, mise en page, affichage, métier. Les pages sont migrées dans le même commit, et le CSS correspondant est retiré de `main.scss`. Les bouchons sont encore en place, ce qui permet de comparer **pixel à pixel** les captures avant et après. |
| 9 | `feat(api): branchement des appels au backend` | Une fois l'interface stabilisée, les bouchons sont remplacés par de vrais appels, et les états de chargement, d'erreur et de réessai arrivent. |
| 10 | `feat(auth): expiration du jeton et … refresh token` | Construit sur le client HTTP de l'étape 9. |
| 11 | `feat(users): page de gestion des utilisateurs (CRUD)` | Nouvelle fonctionnalité, construite avec les composants existants et quelques nouveaux (Pagination, SearchForm, UserForm, UserTable). |
| 12 | `test(e2e): parcours administrateur avec Playwright` | Test de bout en bout contre le vrai backend. |
| 13 | `docs: README de la démarche` | Ce document. |

**Pourquoi refactorer l'UI avant de brancher l'API ?** Tant que les données sont bouchonnées et l'heure figée, deux captures d'une même page sont strictement identiques. On peut donc prouver que le refactoring ne change pas le visuel, comme l'exige le sujet. Une fois le backend branché, les données changent et cette preuve n'est plus possible.

**Comment le « même rendu » a été vérifié :** un script Playwright local (non versionné : seuls les tests exigés par le sujet sont poussés) capture 10 écrans à une date fixe : connexion, erreur de connexion, chaque page, formulaire en édition, erreur de validation, vue enseignant. Un second script compare ces captures pixel par pixel avec celles de l'état initial, à chaque commit des étapes 3 à 8. Seuls apparaissent des écarts de 2 niveaux de couleur sur quelques dizaines de pixels (anti-crénelage), qui existent aussi entre deux captures successives de l'état initial.

---

## 3. Architecture du code

```
src/
├── main.tsx                 # point d'entrée (styles globaux puis App)
├── App.tsx                  # fournisseur d'auth, routeur, navigation, routes
├── api/                     # accès au backend, sans React
│   ├── client.ts            #   fetch JSON, jeton Bearer, renouvellement, erreurs
│   ├── tokens.ts            #   stockage des jetons
│   ├── errors.ts            #   normalisation au format ErrorResponse
│   ├── types.ts             #   types communs (UserDto, ApiError, Page…)
│   ├── auth.ts              #   /api/auth
│   ├── users.ts             #   /api/users
│   └── timetable.ts         #   /api/timetable
├── auth/                    # contexte d'authentification et garde de route
├── hooks/                   # useAsync (chargements), useAction (actions utilisateur)
├── components/
│   ├── ui/                  # bibliothèque générique, aucun métier
│   ├── layout/              # gabarits d'écran (AppLayout, AuthLayout, Page…)
│   ├── timetable/           # composants métier de l'emploi du temps
│   └── users/               # composants métier de la gestion des utilisateurs
├── pages/                   # une page par route : données + composition, sans CSS
├── styles/
│   ├── _tokens.scss         # design tokens + mixins (aucune règle émise)
│   └── main.scss            # reset et éléments HTML de base uniquement
└── utils/                   # cx (classes CSS), dates (semaines ISO)
```

**Règles de dépendance** (respectées partout, vérifiables avec `grep`) :

- `components/ui` et `components/layout` ne connaissent ni l'API ni le métier. Ils sont réutilisables tels quels dans une autre mini-application.
- `components/timetable` et `components/users` s'appuient sur `ui` et sur les types de `api` (DTO), mais n'appellent jamais le réseau.
- Les **pages** orchestrent : elles chargent les données (hooks + `api`) et composent les composants. **Aucune page ne contient de `className` ni de `style`.**

---

## 4. Bibliothèque de composants et Storybook

### Principes

- **Composant autoporteur.** Un dossier par composant contient `Composant.tsx`, `Composant.scss` (importé par le composant lui-même) et `Composant.stories.tsx`. Si un composant n'a aucun style propre (Select, Checkbox, WeekNav…), il n'a pas de `.scss`.
- **Contrat d'utilisation explicite.** Les props sont typées et commentées (JSDoc). La doc Storybook (onglet *Docs*, généré par `addon-docs`) les présente comme le contrat du composant. Les props décrivent l'**intention** (`variant="danger"`, `tone="muted"`, `size="small"`), jamais la présentation.
- **Pas de CSS dans les pages, garanti par le typage.** Les composants n'acceptent pas `className` ni `style` : les attributs natifs sont repris avec `Omit<…, 'className' | 'style'>`. Une page ne peut donc pas « corriger » un style localement.
- **Généricité puis spécialisation.** Les briques génériques sont composées en composants plus spécialisés :
  - `Alert` → `ErrorAlert` (format d'erreur de l'API + bouton « Réessayer ») ;
  - `Table<T>` → `UserTable` ;
  - `Card` + `Stack` + `ProgressBar` → `HoursCard` ;
  - `Row` + `Button` → `WeekNav`.
- **Design tokens.** Couleurs, espacements, rayons et ombres viennent de `styles/_tokens.scss` via `@use`. Les mixins `stack()` et `control` évitent de dupliquer des blocs de CSS (Stack et Page, Field et SearchForm).
- **Rendu d'origine conservé.** Les styles ont été déplacés tels quels. Deux règles sans effet visible (`.field--inline`, qui n'avait pas de `display: flex`, et `.small-input`, écrasée par une règle plus spécifique) ont été supprimées. Le rendu réel est reproduit par `Field inline`, pour ne pas changer le visuel.
- **Grille générée.** Les 48 + 16 + 12 classes de positionnement de la grille de la semaine, écrites à la main au départ, sont générées par des boucles Sass `@for`. Les constantes sont partagées entre `grid.ts` et `_grid.scss`.

### Inventaire

| Famille | Composants |
|---|---|
| **UI – base** | `Button` (variant, size), `Badge` (tone), `Alert` (tone, action), `ErrorAlert`, `Loader`, `Text` (as, tone, size) |
| **UI – formulaire** | `Field` (label, hint, error, inline), `Select` (options, placeholder), `Checkbox`, `SearchForm` |
| **UI – mise en page** | `Stack` (gap), `Row` (justify), `Grid`, `Card` (as) |
| **UI – affichage** | `Table<T>` (colonnes typées), `List<T>`, `ProgressBar` (tone), `Pagination` |
| **Gabarits** | `AppLayout` (navigation = données `NavItem[]`), `AuthLayout`, `Page` (narrow), `PageHeader`, `SplitLayout` |
| **Métier – emploi du temps** | `WeekGrid`, `CourseSlot`, `WeekNav`, `ConflictList`, `HoursCard` |
| **Métier – utilisateurs** | `UserForm` (create / edit, erreurs par champ), `UserTable` |

Chaque composant a plusieurs stories qui couvrent ses cas : variantes, états vide, désactivé, en erreur, valeurs limites (cours de 30 min et de 4 h, semaine 53…). Les stories des composants métier utilisent des données fixes (`components/timetable/fixtures.ts`).

```bash
npm run storybook   # http://localhost:6006
```

> Storybook **10** a été choisi plutôt que 11 : la version 11 exige TypeScript ≥ 5.9, alors que le projet est en 5.6. On évite ainsi de toucher la stack.

---

## 5. Appels au backend

### Pourquoi un proxy `/api`

Le backend n'autorise en CORS que les origines `localhost:5101` à `5111`. Ce front tourne sur le port 5152 et **le backend ne doit pas être modifié**. Le front appelle donc toujours des **URL relatives** (`/api/...`) sur sa propre origine :

- en développement (`npm run dev` / `preview`) : le proxy de Vite (`vite.config.ts`) relaie vers `API_URL` (par défaut `http://localhost:8080`) ;
- en production (Docker) : `nginx.conf` relaie `/api/` vers `host.docker.internal:8080`.

Dans les deux cas, l'en-tête `Origin` est retiré. Spring traite alors l'appel comme venant du même site et ne fait pas de contrôle CORS. Bonus : aucune adresse de backend n'est écrite dans le code du front.

### Client HTTP (`api/client.ts`)

- JSON en entrée et en sortie, jeton `Authorization: Bearer` ajouté automatiquement, renouvellement des jetons (voir [§ 6](#6-authentification-expiration-et-refresh-token)).
- **Une seule forme d'erreur** dans toute l'application, celle du backend (`ApiError` = `ErrorResponse` : `status`, `code`, `message`, `fields`). Les cas qui ne viennent pas du backend sont ramenés à cette forme :
  - réseau coupé ou backend arrêté : `status: 0`, `code: NETWORK_ERROR` ;
  - réponse non JSON (proxy, 502…) : message générique.
- Un module par domaine (`auth.ts`, `users.ts`, `timetable.ts`), avec des DTO typés, recopiés de Swagger.

### Hooks

- **`useAsync(load, deps)`** : chargement au montage et à chaque changement de dépendances. Il renvoie `{ data, error, loading, reload }`. Il ignore les réponses arrivées après un changement de dépendances, ce qui évite d'afficher la semaine précédente si l'on clique vite. `load` peut renvoyer `null` pour ne rien charger tant qu'aucune sélection n'est faite.
- **`useAction()`** : action utilisateur (enregistrer, supprimer). Il renvoie `{ run, pending, error, success }`. `pending` désactive les boutons pour empêcher le double envoi.

### Particularité : qui est enseignant ?

`GET /api/timetable/people` ne renvoie que `{ id, displayName }`. Le bouchon renvoyait aussi `teacher`. Seul un ADMIN peut lire les rôles (`GET /api/timetable/admin/roles`). `timetableApi.listPeople(withRoles)` croise donc les deux listes quand l'utilisateur est ADMIN (pages Construction, Référentiel, Consulter). Pour un non-ADMIN, la vue « Par enseignant » propose donc tous les utilisateurs actifs.

---

## 6. Authentification, expiration et refresh token

### Stockage

| Jeton | Durée (backend) | Où | Pourquoi |
|---|---|---|---|
| Accès | 15 min (`JWT_ACCESS_TTL`) | **Mémoire** uniquement (`api/tokens.ts`) | Jamais écrit dans le navigateur, donc inaccessible à un script injecté qui lirait le stockage. |
| Rafraîchissement | 7 j (`JWT_REFRESH_TTL`) | **sessionStorage** | Permet de garder la session après un rechargement de page. Limité à l'onglet et effacé à sa fermeture. |

Compromis assumé : le backend renvoie le refresh token **dans le corps JSON**. La solution idéale, un cookie `HttpOnly`, demanderait de modifier l'API. sessionStorage reste lisible par du JavaScript (exposition en cas de faille XSS), mais moins longtemps et moins largement que localStorage. Rien n'est écrit dans localStorage.

### Renouvellement (`api/client.ts`)

1. **Préventif.** Avant chaque appel protégé, si le jeton d'accès expire dans moins de 30 s (calculé à partir de `expiresIn`), le client appelle `POST /api/auth/refresh` d'abord.
2. **Curatif.** Si un appel reçoit quand même un 401 (jeton révoqué, horloge décalée…), le client fait **un** renouvellement puis **un seul** nouvel essai. Si un autre appel parallèle a déjà renouvelé le jeton entre-temps, il réessaie directement avec le nouveau.
3. **Mutualisé.** Plusieurs appels simultanés qui ont besoin d'un renouvellement partagent le même `POST /refresh` (une seule promesse en cours).
4. **Fin de session.** Si le refresh est refusé (400/401 : jeton expiré, compte désactivé ou supprimé), les jetons sont effacés et l'utilisateur revient à `/login` avec le message « Votre session a expiré ». Après reconnexion, il revient sur la page où il était. Si le serveur est simplement injoignable, la session est conservée et une erreur réseau est affichée.

### Cycle de vie

- **Connexion** : `POST /api/auth/login`. Les jetons sont enregistrés et l'utilisateur est redirigé vers la page demandée (mémorisée par `RequireAuth`).
- **Rechargement** : `AuthProvider` restaure la session à partir du refresh token. Un indicateur « Restauration de la session… » s'affiche pendant l'attente, pour éviter un affichage furtif de la page de connexion.
- **Déconnexion** : les jetons sont effacés. Le backend n'a pas d'endpoint de déconnexion : un JWT reste valide jusqu'à son expiration.
- Les gardes de route (`RequireAuth`, `admin`) sont un **confort d'interface**. C'est l'API qui contrôle réellement les droits (401/403).

---

## 7. Gestion des utilisateurs (CRUD)

Page `/users`, réservée aux ADMIN (endpoints `/api/users`).

- Liste **paginée** (10 par page, `Pagination`) et **recherche** sur le nom ou l'email. La recherche part à la validation, pas à chaque frappe.
- **Création** (nom, email, mot de passe de 8 à 100 caractères, rôle), **modification** (dont l'activation du compte), **suppression** avec confirmation. Le formulaire latéral reprend le modèle de la page Construction : « Nouvel utilisateur » par défaut, « Modifier l'utilisateur » après un clic sur *Modifier*.
- Rôle **Enseignant** (rôle `TEACHER` propre à l'emploi du temps) attribué ou retiré depuis le même formulaire. Sans lui, aucun cours ne peut être placé : sur une base vide, c'était le seul moyen de rendre l'application utilisable sans passer par Swagger.
- Erreurs :
  - validation (400) : affichée **sous chaque champ** ;
  - erreurs métier (409 `EMAIL_ALREADY_USED`, `LAST_ADMIN_REQUIRED`) : en alerte ;
  - compte encore référencé par des cours : la suppression est refusée par la base, et un message conseille de **désactiver** le compte à la place.
- On ne peut pas supprimer son propre compte (bouton désactivé). La règle « il reste toujours un admin actif » est appliquée par le backend.

---

## 8. Bonnes pratiques UX/UI

- **Chargement** : indicateur (`Loader`, `role="status"`) tant qu'aucune donnée n'est disponible. Les données déjà affichées restent visibles pendant un rechargement.
- **Erreurs** : message en français venant de l'API, détail par champ pour les erreurs de validation, bouton **« Réessayer »** sur les chargements qui échouent, erreurs réseau explicites. Avant, plusieurs erreurs étaient avalées silencieusement (`.catch(() => setX([]))`), et la page Volumes horaires tournait à l'infini si une requête échouait.
- **États vides** : « Aucun cours cette semaine », « Aucun groupe… », « Aucune matière… », « Aucun utilisateur ne correspond… ».
- **Actions** : bouton désactivé pendant l'envoi (pas de double soumission), message de succès, **confirmation avant toute suppression** (cours, utilisateur).
- **Formulaires** : contrôles natifs (`required`, `minLength`, `type="email"`), `autocomplete` adapté (identifiant, mot de passe actuel ou nouveau), bouton « Ajouter » des matières désactivé tant qu'aucun groupe n'est choisi.
- **Navigation** : retour à la page demandée après connexion, session conservée au rechargement, message clair quand la session expire.
- **Accessibilité** : alertes d'erreur en `role="alert"` et confirmations en `role="status"`, libellés reliés aux champs, `aria-label` sur les boutons à icône et les listes sans libellé visible, landmarks (`main`, `nav`, `aside`, `search`), `type="button"` par défaut. Le test E2E n'utilise que des sélecteurs accessibles (rôles et libellés), ce qui vérifie aussi ce point.

---

## 9. Tests et vérifications

### Test de bout en bout (versionné)

`e2e/users.spec.ts` déroule le parcours d'un administrateur contre le **vrai backend** :

1. une page protégée renvoie vers la connexion ;
2. après connexion, retour sur cette page ;
3. création d'un compte avec le rôle enseignant ;
4. recherche ;
5. modification (renommage, désactivation) ;
6. suppression.

L'email est unique à chaque exécution, donc le test se rejoue sur la même base.

```bash
# backend lancé (§ 1.1), puis, la première fois :
npx playwright install chromium
npm run test:e2e          # Playwright démarre lui-même le serveur Vite
```

Si le compte admin n'est pas celui de `.env.example`, utiliser `E2E_ADMIN_EMAIL` / `E2E_ADMIN_PASSWORD`. Le fuseau est forcé à `Europe/Paris`, celui dans lequel le backend valide les créneaux.

### Vérifications faites pendant le développement (non versionnées)

Comme demandé, seuls les tests exigés par le sujet (stories + au moins un E2E) sont poussés. Le reste a été vérifié avec des scripts Playwright locaux, contre le backend lancé en local (PostgreSQL 16 + `java -jar`, même configuration que `.env.example`) :

- **non-régression visuelle** des étapes 3 à 8 (voir [§ 2](#2-la-démarche-commit-par-commit)) ;
- **parcours métier complet** : référentiel, placement d'un cours, conflits salle / enseignant / groupe affichés en direct, volumes horaires, semaine de l'enseignant ;
- **cycle de vie des jetons** : session restaurée au rechargement, renouvellement préventif (horloge avancée de 16 min), renouvellement curatif sur 401 avec appels simultanés (un seul refresh), refresh refusé (retour à la connexion avec message, puis retour à la page), déconnexion (plus rien en sessionStorage) ;
- **pannes simulées** via l'API de simulation du backend (`PUT /api/simulation/failure`, voir le README de l'archive) : message d'erreur puis « Réessayer » ;
- **build de production** servi avec le `nginx.conf` du dépôt : routes SPA et proxy `/api` fonctionnels, test E2E rejoué dessus avec succès. L'image Docker elle-même n'a pas pu être construite dans l'environnement de travail (pas de démon Docker) : à valider avec `docker compose up --build`.

Pour reproduire les pannes et la latence à la main, voir la section « Simulation de latence et de pannes » du README de l'archive (par exemple `PUT /api/simulation/latency {"level":"LOW"}`).

---

## 10. Choix, limites connues et pistes

**Choix**

- Stack inchangée (React, React Router, Vite, Sass). Ajouts en dépendances de développement uniquement : Storybook 10 (+ addon-docs), `@playwright/test`, `@types/node` (typage de `vite.config.ts` et de la config Playwright).
- Les comptes de démonstration ont disparu de la page de connexion : ils n'existent pas côté backend, et afficher des mots de passe est une mauvaise pratique.
- `src/mocks` est supprimé : toutes les données viennent de l'API.

**Limites connues**

- Les dates saisies le sont dans le **fuseau du navigateur**, mais le backend valide les créneaux en **heure de Paris**. Hors de ce fuseau, un créneau « 9 h » peut être refusé.
- Vue « Par enseignant » pour un non-ADMIN : tous les utilisateurs actifs sont proposés (voir [§ 5](#5-appels-au-backend)).
- Refresh token en sessionStorage : compromis expliqué au [§ 6](#6-authentification-expiration-et-refresh-token).
- Latence simulée `HIGH` (60 s) : pas de délai maximal côté front, la requête attend. nginx coupe à 90 s (`proxy_read_timeout`).
- Le formulaire utilisateur enchaîne deux appels (compte puis rôle enseignant). Si le second échoue, le compte est enregistré et l'erreur affichée, à refaire depuis *Modifier*.

**Pistes**

- Tests unitaires (Vitest) du client HTTP (renouvellement, mutualisation) et des hooks.
- Tests d'interaction dans Storybook (`play`) et contrôle visuel automatisé des stories.
- ESLint et Prettier partagés.
- Retours d'action non bloquants (toasts) plutôt qu'une alerte en haut de page.
````


**Commit :**

````text
docs: README de la démarche

Démarrage (backend fourni, nvm, commandes, premiers pas sur une base
vide), démarche commit par commit et vérifications de non-régression,
architecture et règles de dépendance, bibliothèque de composants,
proxy /api et client HTTP, stratégie des jetons et du refresh token,
page Utilisateurs, bonnes pratiques UX/UI, tests, limites connues et
pistes de reprise.
````

---

# Partie C — Pour finir

## Historique attendu

`git log --oneline --reverse` doit montrer ces 13 commits, dans cet ordre (les identifiants seront différents chez toi) :

```text
chore: import du front Emploi du temps fourni (état initial)
chore: mise en place de Storybook
refactor(styles): extraction des design tokens et suppression du CSS mort
feat(ui): composants de base Button, Badge, Alert, Loader, Text
feat(ui): composants de formulaire Field, Select, Checkbox
feat(layout): primitives et gabarits de mise en page
feat(ui): composants d'affichage Table, List, ProgressBar
feat(timetable): composants métier WeekGrid, CourseSlot, WeekNav, ConflictList, HoursCard
feat(api): branchement des appels au backend Spring
feat(auth): expiration du jeton et renouvellement par refresh token
feat(users): page de gestion des utilisateurs (CRUD)
test(e2e): parcours administrateur avec Playwright
docs: README de la démarche
```

## Dernières vérifications avant le rendu

```bash
npx tsc -b && echo OK                                           # TypeScript strict
npm run lint:styles                                             # tous les .scss compilent
npm run build                                                   # build de production
npm run build-storybook                                         # Storybook
npm run test:e2e                                                # backend lancé
grep -rnE 'className|style=' src/pages src/App.tsx | wc -l      # attendu : 0 (pas de CSS dans les pages)
grep -rln "api/" src/components/ui src/components/layout        # attendu : rien (bibliothèque indépendante du métier)
git status                                                      # attendu : rien à commiter
```

Et dans le dépôt : `.nvmrc` (26.13.1), `README.md` à jour, aucun `node_modules`, `dist`, `storybook-static` ni capture d'écran.

## Pièges rencontrés

| Symptôme | Cause | Solution |
|---|---|---|
| Erreur CORS dans la console dès le branchement de l'API | le backend n'autorise que les ports 5101 à 5111 | URL relatives `/api` + proxy Vite / nginx qui retire `Origin` (étape 9) |
| `npm create storybook` installe une version qui ne compile pas | Storybook 11 exige TypeScript ≥ 5.9 | installer Storybook 10 à la main (étape 2) |
| Liste « Enseignant » vide dans Construction | `/people` ne dit pas qui enseigne, et la base est vide | croiser avec `/admin/roles` (étape 9) ; donner le rôle `TEACHER` (A.4 ou étape 11) |
| `Cannot find name 'process'` dans `vite.config.ts` | types Node absents | `npm i -D @types/node@^26` (étape 9) |
| Playwright : `Executable doesn't exist` | navigateur absent ou version différente | `npx playwright install chromium` après chaque installation de `@playwright/test` |
| Un créneau « 9 h » refusé par le backend | les dates sont saisies dans le fuseau du navigateur, le backend valide en heure de Paris | travailler avec une machine à l'heure de Paris (limite connue, à citer dans le README) |
| Suppression d'un enseignant refusée (409 `CONFLICT`) | il est encore référencé par des cours | le désactiver plutôt que le supprimer (message dédié à l'étape 11) |
| Les captures diffèrent légèrement sans changement de code | anticrénelage des polices | comparer à l'écart mesuré entre deux captures de l'état initial (A.5) |

## Tout arrêter

```bash
# front : Ctrl+C dans le terminal de npm run dev / storybook ; en Docker : docker compose down (dans mon-front)
# backend (dans source/backend) :
docker compose down        # garde les données
docker compose down -v     # efface la base : au redémarrage, il ne reste que l'admin
```
