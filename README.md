# 52 — Emploi du temps

L'administration place les cours des groupes (de 8 h à 20 h, en quarts d'heure, 30 min à 4 h) sans jamais mettre une salle, un enseignant ou un groupe dans deux cours simultanés, dans une salle assez grande et sans dépasser le volume prévu de la matière. La vérification des conflits se fait en direct pendant la saisie ; enseignants et étudiants consultent leur semaine.

Application React (TypeScript strict, Vite, React Router, Sass). Les appels à l'API sont **bouchonnés** dans `src/mocks/api.ts` : l'application fonctionne seule, sans backend. Les données de démonstration (`src/mocks/data.ts`) sont en mémoire et réinitialisées à chaque rechargement.

Spécification de l'API : [`project/CLAUDE.md`](../../../CLAUDE.md), §5.52.

## Démarrer

Version de Node : **26.13.1** (fichier `.nvmrc`), avec npm 11.20 ; Vite 8.3, React 19.3 et React Router 8.5.

```bash
nvm use            # lit .nvmrc (nvm install si la version manque)
npm install
npm run dev        # http://localhost:5152
```

| Commande | Effet |
|---|---|
| `npm run dev` | Serveur de développement sur le port 5152 |
| `npm run build` | Vérification TypeScript (strict) puis build Vite dans `dist/` |
| `npm run preview` | Sert le build de `dist/` sur le port 5152 |
| `npm run lint:styles` | Vérifie que la feuille Sass `src/styles/main.scss` compile |

Avec Docker, depuis ce dossier : `docker compose up --build -d` (même port), `docker compose down` pour arrêter.

## Comptes de démonstration

Rappelés sur la page de connexion (bouton « Utiliser »).

| E-mail | Mot de passe | Rôle |
|---|---|---|
| admin@example.com | admin123 | ADMIN — construit l'emploi du temps |
| martin@example.com | martin123 | USER — TEACHER, React |
| leroy@example.com | leroy123 | USER — TEACHER, Java |
| lea@example.com | lea123 | USER — groupe TD1 |

## Routes

Toutes les routes, sauf `/login`, exigent d'être connecté. Les routes **ADMIN** redirigent un utilisateur simple vers l'accueil.

| Route | Page | Accès | Description |
|---|---|---|---|
| `/login` | `LoginPage` | Public | Connexion |
| `/` | `MyWeekPage` | Connecté | Mon emploi du temps (grille de la semaine) |
| `/view` | `ViewPage` | Connecté | Par groupe, enseignant ou salle |
| `/hours` | `HoursPage` | Connecté | Heures prévues, planifiées, réalisées |
| `/build` | `BuildPage` | ADMIN | Placement avec détection des conflits en direct |
| `/admin` | `ReferencePage` | ADMIN | Salles, groupes, matières |

## Endpoints bouchonnés

Mêmes routes, DTO, règles métier et format d'erreur que l'API Spring Boot.

- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/timetable/me/roles`
- `GET /api/timetable/week?week=&groupId=|teacherId=|roomId=`
- `GET /api/timetable/me?week=`
- `POST /api/timetable/courses/check` — ADMIN
- `POST /api/timetable/courses` — ADMIN
- `PUT /api/timetable/courses/{id}` — ADMIN
- `DELETE /api/timetable/courses/{id}` — ADMIN
- `GET /api/timetable/hours?groupId=`
- `GET /api/timetable/rooms`
- `POST /api/timetable/rooms` — ADMIN
- `GET /api/timetable/groups`
- `POST /api/timetable/groups` — ADMIN
- `GET /api/timetable/subjects?groupId=`
- `POST /api/timetable/subjects` — ADMIN
- `GET /api/timetable/people`

## Organisation

```
src/
├── main.tsx          # point d'entrée
├── App.tsx           # contexte d'authentification, en-tête, routes
├── pages/            # une page par route
├── mocks/api.ts      # API bouchonnée (mockApi)
├── mocks/data.ts     # données de démonstration
└── styles/main.scss  # feuille de style unique
```
