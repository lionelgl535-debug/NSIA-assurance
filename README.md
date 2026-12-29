# NSIA Démo

[Ouvrir la simulation](https://nsia-demo.pages.dev/)

Démonstration indépendante du paiement de cotisations d’assurance en République du Congo. Elle ne consulte aucun dossier NSIA et ne déclenche aucun débit, SMS ou e-mail. Utilisez uniquement les profils fictifs fournis. Le reçu PDF est un exemple sans valeur de preuve de paiement.

## Essai

Sélectionnez le code de test `NSIA-DEMO-001` ou ouvrez « Autres codes » pour changer de type d’assurance. Choisissez une ou plusieurs mensualités, ou saisissez un montant libre. Testez la détection de l’opérateur avec un numéro fictif, puis téléchargez le reçu de simulation.

Pour consulter **Mon espace**, cliquer sur « Me connecter » ou « M’inscrire », puis sur « Utiliser un profil de test ». Après confirmation du code de démonstration, la page présente les assurances du profil, les prochaines échéances et les reçus. « Souscrire une autre assurance » ajoute une simulation au compte. Le paiement reste une action distincte.

Chaque navigateur dispose de son propre échéancier. Un cookie aléatoire, valable 30 jours, permet de retrouver les données fictives dans la base D1. Une copie de l’historique des simulations terminées reste dans le navigateur.

## Développement

Node.js 22.13 ou plus récent et Bash suffisent. Le projet n’a pas de dépendances npm à installer.

```sh
bash scripts/build.sh
node scripts/validate-artifact.mjs
node tests/auth.mjs
node tests/pages.mjs
node tests/portfolio.mjs
node scripts/preview.mjs
```

La prévisualisation démarre sur [127.0.0.1:8682](http://127.0.0.1:8682) avec une base SQLite temporaire. Les tests couvrent les échéances, les frais, le solde, la prévention des doublons, les profils, les sessions et le mode démo.

## Hébergement

Cloudflare Pages sert `dist/pages` en mode avancé avec `_worker.js`. Pour une nouvelle instance, créer une base Cloudflare D1 vide, exécuter les fichiers SQL de `drizzle/` dans l’ordre, puis lier cette base au projet Pages sous le nom `DB`. Le module public impose le mode démo et ignore les paramètres d’une passerelle réelle.

Le déploiement se fait par envoi direct après compilation. Pour mettre à jour cette instance avec un compte Cloudflare autorisé et Wrangler installé, exécuter `wrangler pages deploy dist/pages --project-name nsia-demo --branch main`. Un push GitHub seul ne met pas le site à jour.

Les détails du simulateur et les prérequis pour une éventuelle intégration autorisée figurent dans [INTEGRATION.md](INTEGRATION.md).
