# Refaire toutes les vérifications à la main

Ce guide reprend, étape par étape, tout ce qui a été fait pour vérifier ce projet : installation, lancement du backend, contrôle du rendu, parcours dans l'application, jetons, pannes, page Utilisateurs, test E2E et image Docker. Chaque étape donne les commandes exactes et **le résultat attendu**. Si tu n'obtiens pas ce résultat, l'étape a échoué.

Le pourquoi des choix techniques est dans le [README](README.md). Ce fichier ne couvre que le **comment vérifier**.

> Un point n'a **jamais** pu être vérifié jusqu'ici : la construction de l'image Docker du front ([étape 12](#12-image-docker-du-front-jamais-vérifiée)). C'est la vérification la plus utile à faire.

---

## Sommaire

0. [Ce qu'il te faut](#0-ce-quil-te-faut)
1. [Installer Node avec nvm](#1-installer-node-avec-nvm)
2. [Récupérer le front](#2-récupérer-le-front)
3. [Lancer le backend](#3-lancer-le-backend)
4. [Créer des données de test](#4-créer-des-données-de-test)
5. [Lancer le front et les contrôles de build](#5-lancer-le-front-et-les-contrôles-de-build)
6. [Storybook](#6-storybook)
7. [Vérifier que le refactoring n'a pas changé le visuel](#7-vérifier-que-le-refactoring-na-pas-changé-le-visuel)
8. [Parcours métier complet](#8-parcours-métier-complet)
9. [Erreurs, pannes et lenteurs simulées](#9-erreurs-pannes-et-lenteurs-simulées)
10. [Jetons : expiration et refresh token](#10-jetons--expiration-et-refresh-token)
11. [Page Utilisateurs (CRUD)](#11-page-utilisateurs-crud)
12. [Image Docker du front (jamais vérifiée)](#12-image-docker-du-front-jamais-vérifiée)
13. [Test E2E Playwright](#13-test-e2e-playwright)
14. [Tout arrêter et remettre à zéro](#14-tout-arrêter-et-remettre-à-zéro)

---

## 0. Ce qu'il te faut

- **L'archive du sujet** (`source.tar.gz`), qui contient le dossier `backend/`. Le backend n'est pas dans ce dépôt et ne doit **pas** être modifié.
- **Docker** avec Docker Compose (Docker Desktop ou Docker Engine).
- **nvm** pour installer la bonne version de Node.
- **Google Chrome ou Chromium** pour les vérifications dans le navigateur. Les outils de développement (`F12`) servent beaucoup aux étapes 9 et 10.
- Optionnel, seulement si Docker ne marche pas pour le backend : **Java 21**, **Maven** et **PostgreSQL 16** ([étape 3.B](#3b-sans-docker-java--postgresql-en-local)).

Ports utilisés : `8080` (backend), `5432` (PostgreSQL), `5152` (front), `5153` (deuxième front, étape 7 uniquement), `6006` (Storybook).

---

## 1. Installer Node avec nvm

```bash
# si nvm n'est pas installé
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
# puis ouvrir un nouveau terminal
```

Dans le dossier du dépôt :

```bash
nvm install      # lit .nvmrc et installe Node 26.13.1
nvm use
node -v          # attendu : v26.13.1
npm -v           # attendu : 11.20.x
```

---

## 2. Récupérer le front

```bash
git clone https://github.com/Francoisduguay/React-Provided-files.git
cd React-Provided-files
nvm use
npm ci
```

**Attendu** : `npm ci` se termine sans erreur. Des avertissements `install-scripts` peuvent apparaître : ils sont sans conséquence.

Pour voir les étapes du travail :

```bash
git log --oneline --reverse
```

Chaque commit correspond à une étape, et son message explique ce qui a changé et pourquoi (`git show <hash>` pour le détail).

---

## 3. Lancer le backend

### 3.A Avec Docker (méthode normale)

```bash
tar -xzf source.tar.gz          # là où tu as mis l'archive
cd source/backend
cp .env.example .env
docker compose up --build -d    # premier lancement : plusieurs minutes (Maven)
```

Vérifier qu'il répond (attendre une trentaine de secondes après le démarrage) :

```bash
curl -s localhost:8080/api/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"admin@example.com","password":"change-me"}'
```

**Attendu** : un JSON qui commence par `{"accessToken":"eyJ…`.

- Swagger : http://localhost:8080/swagger-ui.html
- Compte admin : **admin@example.com / change-me** (valeurs de `.env.example`).
- Logs : `docker compose logs -f backend` (`Ctrl+C` pour quitter).
- Si un PostgreSQL tourne déjà sur ta machine, il occupe le port 5432 : arrête-le d'abord.

### 3.B Sans Docker (Java + PostgreSQL en local)

C'est la méthode utilisée pendant le développement, parce que l'environnement de travail n'avait pas de démon Docker.

```bash
# 1. Base PostgreSQL 16 : utilisateur platform / change-me, base platform
sudo -u postgres psql -c "create user platform with password 'change-me';"
sudo -u postgres psql -c "create database platform owner platform;"

# 2. Construire le backend (Java 21 obligatoire)
cd source/backend
mvn -B -DskipTests package       # produit target/platform-1.0.0.jar

# 3. Lancer l'API avec les variables de .env.example
POSTGRES_DB=platform POSTGRES_USER=platform POSTGRES_PASSWORD=change-me \
JWT_SECRET=change-me-with-at-least-32-characters \
JWT_ACCESS_TTL=PT15M JWT_REFRESH_TTL=P7D \
ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=change-me \
java -jar target/platform-1.0.0.jar
```

Même vérification avec `curl` qu'en 3.A. Les migrations Flyway créent les tables au premier lancement.

---

## 4. Créer des données de test

La base est vide au départ : il n'y a que l'admin. Ces commandes créent un enseignant (Prof. Martin) et une étudiante (Léa), et donnent à Martin le rôle `TEACHER` de l'emploi du temps.

```bash
B=localhost:8080
TOKEN=$(curl -s $B/api/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"admin@example.com","password":"change-me"}' | sed 's/.*"accessToken":"\([^"]*\)".*/\1/')
H="Authorization: Bearer $TOKEN"

MARTIN=$(curl -s $B/api/users -H "$H" -H 'Content-Type: application/json' \
  -d '{"email":"martin@example.com","password":"martin123","displayName":"Prof. Martin","role":"USER"}' \
  | sed 's/.*"id":"\([^"]*\)".*/\1/')

curl -s $B/api/users -H "$H" -H 'Content-Type: application/json' \
  -d '{"email":"lea@example.com","password":"lea12345","displayName":"Léa Étudiante","role":"USER"}'

curl -s -X PUT $B/api/timetable/admin/roles/$MARTIN -H "$H" -H 'Content-Type: application/json' \
  -d '{"role":"TEACHER"}'
```

**Attendu** : la dernière commande renvoie `{"userId":"…","displayName":"Prof. Martin","role":"TEACHER"}`.

Tu peux aussi tout faire depuis la page **Utilisateurs** du front ([étape 11](#11-page-utilisateurs-crud)), en cochant « Enseignant » pour Martin.

Pour tester la pagination de la page Utilisateurs, il faut plus de 10 comptes. Ajoute-en 9 de plus :

```bash
for i in $(seq 1 9); do
  curl -s -o /dev/null $B/api/users -H "$H" -H 'Content-Type: application/json' \
    -d "{\"email\":\"etudiant$i@example.com\",\"password\":\"password$i\",\"displayName\":\"Étudiant $i\",\"role\":\"USER\"}"
done
```

Le jeton d'accès expire au bout de 15 minutes. Si une commande renvoie `401`, relance la ligne `TOKEN=…`.

---

## 5. Lancer le front et les contrôles de build

Dans le dossier du dépôt, backend lancé :

```bash
npm run dev            # http://localhost:5152
```

Vite relaie `/api/*` vers `http://localhost:8080`. Pour viser un autre backend : `API_URL=http://autre-machine:8080 npm run dev`.

Dans un autre terminal, lancer les trois contrôles :

```bash
npx tsc -b && echo OK          # attendu : OK (aucune erreur TypeScript)
npm run lint:styles            # attendu : aucune sortie d'erreur (tous les .scss compilent)
npm run build                  # attendu : se termine par « ✓ built in … »
```

Vérifier qu'**aucune page ne porte de CSS** (exigence du sujet) :

```bash
grep -rnE 'className|style=' src/pages src/App.tsx | wc -l     # attendu : 0
```

Vérifier que la bibliothèque générique ne dépend pas de l'API :

```bash
grep -rln "api/" src/components/ui src/components/layout       # attendu : aucune ligne
```

---

## 6. Storybook

```bash
npm run storybook      # ouvre http://localhost:6006
```

**À vérifier dans Storybook :**

1. Le menu de gauche contient quatre familles : **UI** (dont le sous-dossier *Layout*), **Layout**, **Timetable** et **Users**.
2. Clique sur un composant, par exemple *UI › Button* :
   - chaque story (Default, Primary, Danger, Ghost, Small, Disabled, IconOnly) s'affiche sans erreur ;
   - l'entrée **Docs** montre le tableau des props avec leurs commentaires : c'est le contrat d'utilisation du composant ;
   - le panneau **Controls**, en bas, permet de changer les props en direct ;
   - le panneau **Actions** affiche un événement quand on clique sur le bouton.
3. Passe sur quelques cas limites :
   - *Timetable › WeekGrid › With Courses* : cours passé grisé le lundi, cours de 30 min le jeudi à 8 h, cours de 4 h le vendredi ;
   - *UI › ErrorAlert › Validation Fields* : messages par champ séparés par « · » ;
   - *UI › Pagination › Single Page* : rien ne s'affiche (c'est voulu) ;
   - *Users › UserForm › With Field Errors* : erreurs en rouge sous les champs Email et Mot de passe.

Build statique (même vérification que la CI) :

```bash
npm run build-storybook        # attendu : « Storybook build completed successfully »
```

Le résultat est dans `storybook-static/`, un dossier ignoré par git.

Chaque composant est **autoporteur** : vérifie dans `src/components/**/` que chaque dossier contient `Composant.tsx` et `Composant.stories.tsx`, ainsi que `Composant.scss` quand le composant a des styles.

---

## 7. Vérifier que le refactoring n'a pas changé le visuel

Le sujet impose de **ne pas changer le visuel**. Pendant les commits 3 à 8, les pages utilisaient encore les données bouchonnées : on peut donc comparer l'état initial et l'état après refactoring avec exactement les mêmes données.

| Version | Commit | Signification |
|---|---|---|
| Avant | `29e34f2` | import du front fourni, aucun changement |
| Après | `09d559d` | dernier commit du refactoring UI, avant le branchement de l'API |

### 7.1 Lancer les deux versions côte à côte

Le backend n'est **pas** nécessaire pour cette étape : les deux versions sont bouchonnées. Depuis le dossier du dépôt :

```bash
git worktree add ../tt-avant 29e34f2
git worktree add ../tt-apres 09d559d

(cd ../tt-avant && npm ci && npx vite --port 5152 --strictPort)   # terminal 1
(cd ../tt-apres && npm ci && npx vite --port 5153 --strictPort)   # terminal 2
```

Si `npm run dev` du dépôt principal tourne encore sur 5152, arrête-le d'abord.

Ouvre http://localhost:5152 (avant) et http://localhost:5153 (après) dans **deux fenêtres de même taille**, par exemple 1280 × 900.

### 7.2 Comparer écran par écran

Les comptes bouchonnés sont affichés sur la page de connexion (bouton « Utiliser »). **Fais exactement les mêmes actions dans les deux fenêtres** et compare :

| # | Écran | Action | Ce qui doit être identique |
|---|---|---|---|
| 1 | Connexion | ouvrir `/login` | carte, dégradé, tableau des comptes de démo |
| 2 | Erreur de connexion | email `x@example.com`, mot de passe `bad`, *Se connecter* | alerte rouge « Email ou mot de passe incorrect » |
| 3 | Ma semaine (admin) | se connecter avec `admin@example.com` / `admin123` | en-tête, navigation, grille, cours |
| 4 | Consulter | lien *Consulter* | deux listes déroulantes, grille |
| 5 | Volumes horaires | lien *Volumes horaires* | cartes centrées, barres de progression |
| 6 | Construction | lien *Construction* | grille + formulaire « Placer un cours » à droite |
| 7 | Construction, édition | clic sur un cours de la grille | titre « Modifier le cours », boutons Supprimer et Annuler |
| 8 | Référentiel | lien *Référentiel* | trois cartes Salles / Groupes / Matières |
| 9 | Référentiel, erreur | clic sur le premier *Ajouter* sans nom | alerte « ne doit pas être vide » |
| 10 | Ma semaine (enseignant) | *Déconnexion*, puis `martin@example.com` / `martin123` | grille avec « TD1 · Salle 201 » |

**Attendu** : aucune différence visible (marges, couleurs, tailles, alignements). Les données bouchonnées sont calculées par rapport à la semaine en cours : les deux versions affichent donc les mêmes cours.

Pendant le développement, cette comparaison a été automatisée : captures Playwright à date fixe, comparées pixel par pixel. Le seul écart trouvé était un bruit d'anticrénelage de 2 niveaux de couleur sur quelques dizaines de pixels, présent aussi entre deux captures successives de la même version.

### 7.3 Nettoyer

```bash
git worktree remove ../tt-avant
git worktree remove ../tt-apres
```

---

## 8. Parcours métier complet

Backend lancé, données de l'[étape 4](#4-créer-des-données-de-test) créées, `npm run dev`, puis ouvre http://localhost:5152.

| # | Action | Résultat attendu |
|---|---|---|
| 1 | Se connecter avec `admin@example.com` / `mauvais` | alerte rouge « Email ou mot de passe incorrect » |
| 2 | Se connecter avec `admin@example.com` / `change-me` | arrivée sur **Ma semaine** ; badge « admin » et 6 liens dans la navigation (dont *Utilisateurs*) |
| 3 | *Référentiel* → premier bouton *Ajouter* (salle) sans nom | alerte « ne doit pas être vide » |
| 4 | Salle : nom `Salle 201`, capacité `32`, *Ajouter* | « Salle ajoutée. » et la salle apparaît dans la liste |
| 5 | Groupe : nom `TD1`, effectif `28`, cocher **Léa Étudiante**, *Ajouter* | « Groupe ajouté. » ; Prof. Martin n'est **pas** proposé (c'est un enseignant) |
| 6 | Matière : vérifier que *Ajouter* est grisé tant qu'aucun groupe n'est choisi | bouton désactivé |
| 7 | Matière : `React`, `24` heures, groupe `TD1`, *Ajouter* | « Matière ajoutée. » |
| 8 | *Construction* : la semaine affichée est la **semaine prochaine** ; choisir Matière `React (24 h)`, Enseignant `Prof. Martin`, Salle `Salle 201 (32 pl.)` | après environ 0,3 s : « ✓ Aucun conflit » en vert ; *Placer* devient cliquable |
| 9 | *Placer* | « Cours placé. » ; le cours apparaît le lundi de 9 h à 11 h |
| 10 | Re-sélectionner la même matière (même créneau) | liste rouge avec `ROOM_CONFLICT`, `TEACHER_CONFLICT`, `GROUP_CONFLICT` ; *Placer* grisé |
| 11 | Mettre le début à 18:00 et la fin à 21:00 | message de validation « pas après 20 h » ; *Placer* grisé |
| 12 | Cliquer sur le cours placé dans la grille | « Modifier le cours » ; changer l'heure puis *Déplacer* → « Cours déplacé. » |
| 13 | *Supprimer* sur un cours | une fenêtre de confirmation s'ouvre ; *Annuler* ne fait rien |
| 14 | *Volumes horaires* | carte React : « 2 h planifiées / 24 h prévues », « Reste 22 h à placer. » |
| 15 | *Consulter* → *Semaine suivante* (→) | le cours apparaît ; essayer « Par enseignant » et « Par salle » |
| 16 | *Déconnexion*, puis `martin@example.com` / `martin123` → *Ma semaine* → → | le cours affiche « TD1 · Salle 201 » (vue enseignant) ; seulement 3 liens dans la navigation |
| 17 | Toujours connecté avec Martin, taper l'URL `/build` | redirection vers `/` |
| 18 | *Déconnexion*, puis `lea@example.com` / `lea12345` → semaine suivante | le cours affiche « Prof. Martin · Salle 201 » (vue étudiante) |

Le créneau proposé par défaut dans Construction est le lundi à 9 h, dans le **fuseau du navigateur**. Le backend valide les créneaux en heure de Paris : si ta machine n'est pas à l'heure de Paris, un créneau peut être refusé. C'est une limite connue, documentée dans le README.

---

## 9. Erreurs, pannes et lenteurs simulées

Le backend fournit une API qui permet de le ralentir ou de le faire échouer, sans toucher au code. Il faut un jeton admin (`$TOKEN` et `$B` de l'[étape 4](#4-créer-des-données-de-test)).

### 9.1 Panne : message d'erreur et bouton « Réessayer »

1. Dans le front, connecté en admin, va sur *Ma semaine*.
2. Active la panne (toutes les routes des mini-applications répondent `503`) :
   ```bash
   curl -s -X PUT $B/api/simulation/failure -H "Authorization: Bearer $TOKEN" \
     -H 'Content-Type: application/json' -d '{"mode":"FIXED","status":503}'
   ```
3. Clique sur *Volumes horaires*.
   **Attendu** : alerte rouge « Erreur simulée (HTTP 503)… » avec un bouton **Réessayer**, et pas de chargement infini.
4. Coupe la panne :
   ```bash
   curl -s -X PUT $B/api/simulation/failure -H "Authorization: Bearer $TOKEN" \
     -H 'Content-Type: application/json' -d '{"mode":"NONE"}'
   ```
5. Clique sur **Réessayer**.
   **Attendu** : l'alerte disparaît et les volumes horaires s'affichent.

La connexion et la page Utilisateurs (`/api/auth/**`, `/api/users/**`) ne sont jamais touchées par la simulation : c'est voulu par le backend.

### 9.2 Lenteur : indicateur de chargement

```bash
curl -s -X PUT $B/api/simulation/latency -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' -d '{"level":"LOW"}'      # 1 s par requête
```

Navigue entre les pages. **Attendu** : le spinner « Chargement… » apparaît pendant l'attente. Sur Construction, le bouton *Placer* reste grisé pendant l'envoi, ce qui empêche le double clic.

Remettre à zéro :

```bash
curl -s -X DELETE $B/api/simulation -H "Authorization: Bearer $TOKEN"
```

### 9.3 Backend arrêté : erreur réseau

Arrête le backend (`docker compose stop backend` dans `source/backend`), puis change de page dans le front.

**Attendu** : un message d'erreur (serveur injoignable ou erreur 5xx renvoyée par le proxy), jamais d'écran blanc. Relance le backend (`docker compose start backend`), puis *Réessayer*.

---

## 10. Jetons : expiration et refresh token

Ouvre les outils de développement (`F12`) et garde deux onglets sous la main :
- **Network** (Réseau), filtré sur `api`, pour voir les appels ;
- **Application → Session Storage → http://localhost:5152**, pour voir le refresh token.

### 10.1 Stockage et rechargement

1. Connecte-toi.
   **Attendu** : Session Storage contient une seule clé, `timetable.refreshToken`. Local Storage est **vide**. Le jeton d'accès n'est stocké nulle part : il reste en mémoire.
2. Recharge la page (`F5`).
   **Attendu** : bref message « Restauration de la session… », puis tu restes connecté sur la même page. Dans Network, le premier appel est un `POST /api/auth/refresh`.

### 10.2 Retour à la page demandée

1. Déconnecte-toi, puis tape directement l'URL http://localhost:5152/hours.
   **Attendu** : redirection vers `/login`.
2. Connecte-toi.
   **Attendu** : retour sur `/hours`, et non sur l'accueil.

### 10.3 Renouvellement avant expiration (préventif)

Le jeton d'accès dure 15 minutes. Pour ne pas attendre, raccourcis sa durée **dans le `.env` du backend**. Le code du backend n'est pas modifié, seule sa configuration change :

```bash
# dans source/backend/.env
JWT_ACCESS_TTL=PT1M
```

```bash
cd source/backend && docker compose up -d      # recrée le conteneur avec la nouvelle valeur
```

1. Reconnecte-toi dans le front.
2. Attends **au moins 30 secondes**. Le front renouvelle le jeton quand il reste moins de 30 s de validité.
3. Change de page, par exemple *Construction*.
   **Attendu** dans Network : **un seul** `POST /api/auth/refresh` (statut 200), suivi des appels de la page, tous en 200. Construction fait 4 appels en parallèle, mais ils partagent le même renouvellement : un seul refresh, pas un par appel.

### 10.4 Session expirée (refresh refusé)

Raccourcis aussi la durée du refresh token :

```bash
# dans source/backend/.env
JWT_ACCESS_TTL=PT1M
JWT_REFRESH_TTL=PT2M
```

```bash
docker compose up -d
```

1. Reconnecte-toi, va sur *Volumes horaires*, puis ne touche à rien pendant **plus de 2 minutes**.
2. Clique sur *Consulter*.
   **Attendu** : retour à `/login` avec le message bleu « Votre session a expiré : reconnectez-vous pour continuer. » La clé `timetable.refreshToken` a disparu de Session Storage.
3. Reconnecte-toi.
   **Attendu** : retour sur la page que tu voulais ouvrir.

Autre façon de déclencher la fin de session : changer `JWT_SECRET` dans `.env`, puis `docker compose up -d`. Tous les jetons déjà émis deviennent invalides.

**Remets ensuite les valeurs d'origine** (`JWT_ACCESS_TTL=PT15M`, `JWT_REFRESH_TTL=P7D`, `JWT_SECRET` d'origine), puis `docker compose up -d`.

### 10.5 Déconnexion

Clique sur *Déconnexion*, puis recharge la page.

**Attendu** : Session Storage vide, et tu restes sur `/login`.

### 10.6 Ce qui ne se teste pas simplement à la main

Le **renouvellement curatif** (un appel reçoit un 401 alors que le jeton semblait valide, le front renouvelle puis réessaie une fois) est difficile à provoquer depuis le navigateur. Pendant le développement, il a été testé avec un script Playwright qui interceptait les requêtes (`page.route`) pour renvoyer un 401 au premier passage. Le résultat : les pages se chargent sans erreur visible, avec un seul refresh par vague d'appels. Le code concerné est `request()` dans `src/api/client.ts`.

---

## 11. Page Utilisateurs (CRUD)

Connecté en admin, avec plus de 10 comptes ([étape 4](#4-créer-des-données-de-test)), clique sur *Utilisateurs*.

| # | Action | Résultat attendu |
|---|---|---|
| 1 | Ouvrir la page | tableau de 10 lignes, « Page 1 sur 2 », formulaire « Nouvel utilisateur » à droite |
| 2 | *Suivante →* | page 2, *← Précédente* devient cliquable |
| 3 | Créer : nom `Prof. Leroy`, email `leroy@example.com`, mot de passe `leroy1234`, cocher *Enseignant* → *Créer* | « Utilisateur créé. », formulaire vidé |
| 4 | Recréer avec l'email `LEROY@example.com` | alerte « Cet email est déjà utilisé » (l'email est insensible à la casse) |
| 5 | Créer avec le mot de passe `court` | le navigateur bloque l'envoi (8 caractères minimum) |
| 6 | Rechercher `leroy` (Entrée ou *Rechercher*) | une seule ligne, avec le badge bleu « enseignant » |
| 7 | Rechercher `zzz` | « Aucun utilisateur ne correspond à « zzz ». » |
| 8 | *Modifier* sur Leroy | titre « Modifier l'utilisateur », *Enseignant* coché, case *Compte actif* visible, pas de champ mot de passe |
| 9 | Décocher *Compte actif* → *Enregistrer* | « Utilisateur modifié. » et badge rouge « désactivé » |
| 10 | Se déconnecter et essayer de se connecter avec Leroy | erreur « Ce compte est désactivé » (puis se reconnecter en admin) |
| 11 | Rechercher `admin` : bouton *Supprimer* de ta propre ligne | grisé (on ne peut pas supprimer son propre compte) |
| 12 | *Modifier* sur l'admin, rôle `Utilisateur`, *Enregistrer* | alerte « L'application doit conserver au moins un administrateur actif » |
| 13 | *Supprimer* sur Leroy | fenêtre de confirmation ; *OK* → « Utilisateur supprimé. » |
| 14 | *Supprimer* sur Prof. Martin (il a un cours, [étape 8](#8-parcours-métier-complet)) | alerte « Ce compte est encore utilisé (cours de l'emploi du temps…) : désactivez-le plutôt que de le supprimer. » |
| 15 | Se connecter avec un compte non admin et taper `/users` | redirection vers `/` |

---

## 12. Image Docker du front (jamais vérifiée)

**Cette étape n'a jamais été faite.** L'environnement de développement n'avait pas de démon Docker, et sur le PC de François, Docker Desktop s'est arrêté pendant le téléchargement des images (voir [12.4](#124-si-docker-desktop-sarrête-pendant-le-build)). La configuration nginx a été testée seule, avec un nginx local : routes et proxy fonctionnaient, et le test E2E passait dessus. Le `Dockerfile` et le `docker-compose.yml` du front, eux, n'ont jamais tourné.

### 12.1 Construire et lancer

Backend lancé ([étape 3](#3-lancer-le-backend)), port 5152 libre (arrête `npm run dev` s'il tourne). Dans le dossier du dépôt :

```bash
docker compose up --build -d
docker compose ps        # attendu : front-timetable « running », port 0.0.0.0:5152->80
```

**Attendu** : le build passe par `npm ci`, puis `npm run build` (dans `node:26-alpine`), puis copie `dist/` dans l'image `nginx:alpine`.

### 12.2 Vérifier les routes et le proxy

```bash
curl -s -o /dev/null -w '%{http_code}\n' localhost:5152/            # attendu : 200
curl -s -o /dev/null -w '%{http_code}\n' localhost:5152/users       # attendu : 200 (fallback SPA vers index.html)
curl -s localhost:5152/api/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"admin@example.com","password":"change-me"}' | head -c 40   # attendu : {"accessToken":"eyJ…
curl -s localhost:5152/api/auth/me     # attendu : JSON 401 « Authentification requise » (le proxy joint bien le backend)
```

Si `/api/...` renvoie **502 Bad Gateway**, nginx n'arrive pas à joindre le backend. Vérifie que :
- le backend publie bien le port 8080 sur la machine (`curl localhost:8080/api/auth/me` doit répondre) ;
- `host.docker.internal` est résolu dans le conteneur. Le `docker-compose.yml` du front l'ajoute avec `extra_hosts: host-gateway`. Pour tester :
  ```bash
  docker compose exec front-timetable wget -qO- http://host.docker.internal:8080/api/auth/me
  ```
- aucun pare-feu de la machine ne bloque le port 8080 venant du réseau Docker.

### 12.3 Tester dans le navigateur

Ouvre http://localhost:5152, connecte-toi et refais quelques lignes de l'[étape 8](#8-parcours-métier-complet). Recharge ensuite une page profonde, par exemple `/users` : elle doit s'afficher, et non une erreur 404 de nginx.

Pour rejouer le test E2E **sur l'image Docker**, lance `npm run test:e2e` pendant que le conteneur tourne ([étape 13](#13-test-e2e-playwright)). Playwright réutilise le serveur déjà présent sur le port 5152 au lieu de lancer Vite.

### 12.4 Si Docker Desktop s'arrête pendant le build

C'est ce qui est arrivé sur le PC de François : le moteur (la machine virtuelle QEMU de Docker Desktop) s'est arrêté pendant le téléchargement de `node:26-alpine` et `nginx:alpine`, et le build a échoué avec `failed to solve: Unavailable: error reading from server: EOF`. Les logs (`journalctl --user -u docker-desktop`) montrent `qemu: process exited with status -1` et une mise à jour de Docker Desktop disponible. Pistes, dans l'ordre :

1. Mettre à jour Docker Desktop.
2. Libérer de l'espace disque (le disque était plein à 88 %) : `docker system prune`.
3. Dans Docker Desktop → *Settings → Resources*, augmenter la mémoire de la VM (3,7 Go par défaut).
4. Télécharger les images une par une avant le build : `docker pull node:26-alpine && docker pull nginx:alpine`.
5. Utiliser Docker Engine (paquet `docker-ce`) plutôt que Docker Desktop.

---

## 13. Test E2E Playwright

Le seul test versionné : `e2e/users.spec.ts`. Il déroule le parcours d'un admin : redirection vers la connexion, création d'un compte enseignant, recherche, modification, suppression. Il tourne contre le vrai backend.

```bash
npx playwright install chromium     # la première fois seulement
npm run test:e2e
```

**Attendu** :

```
✓  1 [chromium] › e2e/users.spec.ts:7:1 › un administrateur crée, modifie puis supprime un compte utilisateur
1 passed
```

- Playwright démarre lui-même `npm run dev`, ou réutilise ce qui tourne déjà sur le port 5152 (Vite ou l'image Docker).
- Le test crée un email unique à chaque fois : on peut le relancer autant qu'on veut sur la même base.
- Si ton admin n'est pas `admin@example.com` / `change-me` :
  `E2E_ADMIN_EMAIL=… E2E_ADMIN_PASSWORD=… npm run test:e2e`
- Pour regarder le test se dérouler : `npx playwright test --headed`, ou `npx playwright test --ui`.
- En cas d'échec, `npx playwright show-report` montre l'étape fautive et une capture.

---

## 14. Tout arrêter et remettre à zéro

```bash
# front Docker (dans le dossier du dépôt)
docker compose down

# front en dev / Storybook : Ctrl+C dans leur terminal

# backend (dans source/backend)
docker compose down        # garde les données
docker compose down -v     # efface la base : au redémarrage, il ne reste que l'admin
```

Si tu as modifié `JWT_ACCESS_TTL`, `JWT_REFRESH_TTL` ou `JWT_SECRET` à l'[étape 10](#10-jetons--expiration-et-refresh-token), remets les valeurs de `.env.example`.
