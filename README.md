# AMINE GE105 — AI Presentation Studio

Application web responsive pour créer, prévisualiser, modifier et exporter des présentations pédagogiques.

## Fonctionnalités
- Interface académique moderne, adaptée au mobile et au bureau.
- Génération de présentations avec OpenAI Responses API (JSON structuré).
- Édition d'une présentation complète via instructions en langage naturel.
- Édition manuelle des diapositives, ajout/suppression, navigation et aperçu.
- Export PowerPoint `.pptx` (PptxGenJS) et PDF via la boîte d'impression du navigateur.
- Sauvegarde locale des projets dans le navigateur.
- Mode démo sans clé API.

## Démarrage

Prérequis : Node.js 18 ou plus.

```bash
npm install
cp .env.example .env
```

Ouvrez `.env`, ajoutez votre clé API OpenAI dans `OPENAI_API_KEY`, puis :

```bash
npm start
```

Ouvrez http://localhost:3000

Sans clé API, le mode démo fonctionne, mais la génération et l'édition par IA sont désactivées. L'utilisation de l'API peut entraîner des frais selon votre compte et votre modèle. La clé reste côté serveur et ne doit jamais être publiée.

## Configuration
- `OPENAI_API_KEY` : clé API OpenAI.
- `OPENAI_MODEL` : modèle disponible pour votre compte (valeur initiale : `gpt-6.2-astra`).
- `PORT` : port du serveur (par défaut 3000).

## Remarques
- Les fichiers PowerPoint sont générés avec les diapositives et leur contenu. La transition de fondu est appliquée ; les animations complexes et les objets 3D devront être enrichis dans une prochaine version du moteur de présentation.
- Le PDF est une exportation statique, sans animations.
- Les projets sont stockés dans le `localStorage` du navigateur utilisé ; ce n'est pas encore une synchronisation cloud multi-appareils.
- Pour une mise en production publique, ajoutez authentification, base de données, limites anti-abus, HTTPS, validation renforcée et politique de confidentialité.
