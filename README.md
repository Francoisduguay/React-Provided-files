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
