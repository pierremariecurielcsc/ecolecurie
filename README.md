# Site `ecolecurie.fr` v3 (Gemini 4 Hydrogen) (Astro + Pages CMS + Traduction auto + Prévisualisation Git + OVH Free 100M)

## Fonctionnement en 2 branches (Prévisualisation avant mise en ligne)

1. **Branche `brouillon` (branche par défaut dans GitHub pour Pages CMS) :**
   - Les parents rédigent en français dans Pages CMS (la case *Brouillon* est cochée par défaut).
   - À chaque sauvegarde, le workflow **`.github/workflows/brouillon-pipeline.yml`** :
     1. Exécute `scripts/translate.mjs` pour traduire automatiquement les nouveaux articles français dans les **8 autres langues** (sans aucune clé dans le Git) et enregistre les traductions sur `brouillon`.
     2. Compile le site en **mode prévisualisation** (affiche les brouillons avec un badge jaune `BROUILLON` + bandeau orange en haut + `robots.txt` bloquant toute indexation Google) et le publie sur **GitHub Pages** (`https://<compte>.github.io/<repo>/`).
   - **Rien n'est envoyé sur OVH** à cette étape.

2. **Branche `main` (Production officielle `ecolecurie.fr` sur OVH Free 100M) :**
   - Une fois l'aperçu vérifié (et la case *Brouillon* décochée sur les articles prêts), ouvrez et fusionnez une **Pull Request `brouillon` → `main`** sur GitHub.
   - Le workflow **`.github/workflows/deploy-ovh.yml`** lance le contrôle de sécurité (`scripts/check-security.mjs`), compile le site **sans les brouillons**, vérifie que la taille reste sous 80 Mo, puis transfère vers votre OVH Free 100M en SFTP sécurisé.

---

## Mise en place (10 minutes)

### 1. Branches GitHub + Prévisualisation
1. Poussez ce dossier sur `main`, puis créez une branche `brouillon` depuis `main`.
2. Dans GitHub (**Settings > Branches**), définissez **`brouillon`** comme branche par défaut (ainsi Pages CMS écrira toujours en brouillon sans jamais toucher à la prod).
3. Dans **Settings > Pages**, sélectionnez **Source : GitHub Actions** *(nécessite un dépôt public sur le plan gratuit ; si vous souhaitez un dépôt privé, vous pouvez déployer l'aperçu sur un dossier frère `www-preview` de votre OVH protégé par `.htpasswd`)*.
4. Dans **Settings > Branches > Add branch protection rule**, protégez `main` pour exiger une Pull Request avant fusion.

### 2. Secrets GitHub (**Settings > Secrets and variables > Actions**)
* **Pour le déploiement OVH (obligatoires) :**
  - `OVH_SFTP_HOST` : ex. `ftp.cluster031.hosting.ovh.net`
  - `OVH_SFTP_USER` : identifiant FTP/SFTP OVH
  - `OVH_SFTP_PASS` : mot de passe FTP/SFTP OVH
  - `OVH_SFTP_KNOWN_HOSTS` *(recommandé sécurité)* : résultat de `ssh-keyscan -p 22 ftp.clusterXXX.hosting.ovh.net` pour verrouiller l'empreinte SSH.
* **Pour la traduction automatique (choisir UNE des deux clés) :**
  - `DEEPL_API_KEY` : clé **DeepL API Free** (500 000 caractères/mois gratuits, prestataire européen, supporte les 8 langues), **OU**
  - `GEMINI_API_KEY` : clé **Google AI Studio** *(modèle modifiable via la variable `GEMINI_MODEL`, par défaut `gemini-4-hydrogen`)*.

### 3. Hygiène sécurité recommandée
- Exécutez `npm install` une fois en local et commitez le fichier `package-lock.json` généré (le workflow basculera automatiquement sur `npm ci` pour verrouiller les versions exactes).
- Activez **Dependabot alerts** dans *Settings > Security* de GitHub.
