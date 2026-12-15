Rôle : Tu es un développeur frontend senior spécialisé en Svelte (Vite) et Supabase.
Objectif : Créer l'intégralité du code frontend d'une application d'entraînement orthographique type "Projet Voltaire", prête à être déployée sur GitHub Pages (`name.github.io`), connectée à une base de données Supabase déjà configurée.

### 1. Contraintes Techniques & Stack
- **Framework** : Svelte (avec Vite, template JavaScript standard, pas besoin de SvelteKit).
- **Dépendances à installer** : `@supabase/supabase-js` et `chart.js`.
- **Déploiement** : Configurer `vite.config.js` avec `base: './'` et créer un workflow GitHub Actions (`.github/workflows/deploy.yml`) pour déployer automatiquement sur GitHub Pages lors d'un push sur `main`.
- **Design / UI** : Interface ultra-minimaliste, sobre, épurée et responsive (CSS pur propre ou Pico.css, pas de framework lourd). Pas de routage par URL : gérer la navigation via une machine à états dans `App.svelte` (`login`, `menu`, `quiz`, `stats`).

### 2. Connexion Supabase (Déjà créée côté BDD)
- Créer `src/lib/supabase.js` initialisant le client avec les variables d'environnement `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` (créer un fichier `.env.example` correspondant).
- **Schéma des tables existantes** :
  1. `users` : `id` (uuid, PK), `email` (text, unique), `created_at` (timestamptz)
  2. `scores` : `id` (bigint, PK), `user_id` (uuid, FK -> users.id), `score` (int4), `total_questions` (int4), `percentage` (numeric, colonne générée automatiquement en BDD : ne pas l'envoyer lors de l'INSERT), `created_at` (timestamptz)

### 3. Base de données des questions (`public/questions.json`)
- Créer `public/questions.json` chargé via `fetch('./questions.json')`.
- Générer un exemple fonctionnel contenant 10 vraies questions d'orthographe/grammaire françaises de niveau Projet Voltaire (incluant des phrases sans faute où la réponse est `"D"`).
- **Format JSON strict à respecter** :
```json
[
  {
    "id": 1,
    "segments": [
      { "text": "Les fleurs que j'ai ", "option": null },
      { "text": "cueilli", "option": "A" },
      { "text": " ce matin ", "option": null },
      { "text": "sentent", "option": "B" },
      { "text": " vraiment ", "option": null },
      { "text": "bon", "option": "C" },
      { "text": ".", "option": null }
    ],
    "correct_answer": "A",
    "explanation": "Accord du participe passé avec le COD 'que' (les fleurs) placé avant : cueillies."
  }
]
```

### 4. Spécifications des Composants Svelte (`src/lib/`)

1. **`Login.svelte`** :
   - Uniquement un champ `email` (requis) et un bouton "Continuer" (aucun mot de passe).
   - Au clic : vérifier dans Supabase (`users`) si l'email existe (en minuscules et trim). S'il existe, récupérer son `id`. Sinon, faire un `INSERT` dans `users` et récupérer l'objet créé.
   - Stocker `{ id, email }` dans `localStorage` pour maintenir la session au rechargement de la page, puis basculer vers `menu`.

2. **`Menu.svelte`** :
   - Afficher l'email de l'utilisateur connecté et un bouton "Déconnexion" (qui vide le `localStorage` et renvoie à `login`).
   - Deux sections claires :
     - **S'entraîner** : 3 boutons (`10 questions`, `20 questions`, `50 questions`). Au clic, charger `questions.json`, mélanger aléatoirement (algorithme de Fisher-Yates), sélectionner N questions (ou le maximum disponible si le JSON en contient moins) et lancer `quiz`.
     - **Mon évolution** : Un bouton pour ouvrir la vue `stats`.

3. **`Quiz.svelte`** (Ergonomie identique au QCM Projet Voltaire) :
   - Afficher la progression (`Question X / N`).
   - **La phrase** : Reconstruire la phrase à partir de `segments`. Les segments ayant `option` (`"A"`, `"B"`, `"C"`) doivent être mis en évidence (soulignés/surlignés avec leur lettre affichée). Cliquer sur un mot surligné doit aussi sélectionner l'option correspondante.
   - **Choix par cases à cocher (pas de boutons A/B/C/D)** : Afficher une liste verticale de 4 cases à cocher à choix exclusif (comportement radio, visuel case à cocher) :
     - `[ ] A` — *(mot du segment A)*
     - `[ ] B` — *(mot du segment B)*
     - `[ ] C` — *(mot du segment C)*
     - `[ ] D` — *Il n'y a pas de faute*
   - **Validation en 2 temps** :
     - État 1 : Bouton **"Répondre"** (désactivé tant qu'aucune case n'est cochée).
     - État 2 (après clic sur "Répondre") : Verrouiller les cases, afficher visuellement si la réponse est juste (vert) ou fausse (rouge + indiquer la bonne réponse), afficher `explanation`, et transformer le bouton en **"Question suivante"** (ou **"Terminer"** sur la dernière question).
   - **Fin de session** : Envoyer `{ user_id, score, total_questions }` à la table `scores` de Supabase, afficher le score final et un bouton pour revenir au `menu`.

4. **`Stats.svelte`** :
   - Récupérer tous les enregistrements de l'utilisateur dans `scores` triés par `created_at` croissant.
   - Afficher un graphique linéaire (`Chart.js`) montrant l'évolution du `percentage` (axe Y de 0 à 100 %) en fonction de la date/heure des sessions (axe X).
   - Afficher un court résumé (nombre de sessions, moyenne globale) et un bouton "Retour au menu".

### 5. Livrables attendus
Initialise le projet, installe les dépendances, génère tous les fichiers nécessaires et vérifie que `npm run build` compile sans erreur.