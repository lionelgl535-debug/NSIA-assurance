# Espace client NSIA Congo

Cette démonstration publique utilise exclusivement des données fictives. Le serveur valide un profil fictif dans la table D1 `demo_clients`. Les codes de test sont affichés dans le formulaire. Aucun message ne part. Ne pas importer le fichier clients NSIA dans cette table.

## Essais

Exécuter `npm run build`, `npm run validate` puis `node tests/auth.mjs` avec Node 22.13 ou plus récent. Pour essayer le formulaire localement, lancer `node scripts/preview.mjs`. Cette prévisualisation utilise une base temporaire et simule un navigateur de test.

Dans Mon espace, cliquer sur « Me connecter », choisir Téléphone ou E-mail puis utiliser le bouton de remplissage. Le profil de test utilise NSIA-DEMO-001, +242 00 000 00 01 et client@example.com. Le lien « Code client oublié ? » permet de vérifier une seule coordonnée et de retrouver le code sans ouvrir de session.

« M’inscrire » active l’espace numérique d’un assuré disposant déjà d’un code client. Le bouton « Utiliser un profil de test » propose le prochain dossier fictif disponible. La vérification active ce profil pour l’utilisateur du site dans `demo_access`. Les essais suivants de connexion et de récupération proposent son dernier profil activé.

Le portail propose neuf dossiers fictifs sous « Autres codes ». Les codes NSIA-DEMO-001 à NSIA-DEMO-009 correspondent respectivement aux assurances Auto, Santé, Vie, Voyage, Habitation, Accidents, Retraite, Études et Professionnelle. Les nouvelles inscriptions créent des profils de test supplémentaires. Chaque dossier commence avec une assurance principale.

## Espace après vérification

La connexion et l’inscription ouvrent la page `#mon-espace`. Les routes `POST /api/client/portfolio` et `POST /api/client/subscribe` exigent une session valide pour le code et le navigateur. La première renvoie les assurances et les versements. La seconde vérifie les options, recalcule les échéances à partir de `public/products.js` et ajoute une assurance fictive sans enregistrer de paiement. Un profil peut simuler une souscription par type d’assurance.

La migration additive `0003_demo_subscriptions.sql` crée la table des assurances complémentaires. Pour les consulter ou simuler leurs versements, les routes de paiement vérifient la session et utilisent la clé `subscription` du produit. Les anciennes requêtes par code seul continuent à cibler uniquement l’assurance principale de démonstration. Le récapitulatif cumule les paiements frais inclus, tandis que les soldes affichés par assurance sont hors frais.

Chaque code de démonstration correspond à un nom et un prénom fictifs. Cette identité apparaît à l’étape 2 « Ma cotisation » et sur le reçu PDF. À l’étape 4 « Fiche », le statut « Payé » confirme uniquement le versement simulé, y compris lorsqu’il reste des échéances à régler.

Au premier accès, le serveur crée un échéancier de douze mois avec trois versements fictifs antérieurs, sauf pour le voyage qui comporte une seule échéance. Les versements simulés sont conservés dans D1 (`demo_policies`) par navigateur et par code. Une copie locale des simulations terminées reste accessible dans « Mes simulations ». Les anciennes simulations du navigateur sont conservées séparément et ne sont pas importées dans la base.

Les nouveaux versements simulés incluent des frais supplémentaires de 3,5 % du montant saisi, arrondis au franc le plus proche (0,5 vers le haut). Le navigateur et le serveur utilisent la même fonction de calcul. Seule la cotisation hors frais réduit le solde. Les versements historiques sans frais conservent leurs montants.

Le serveur vérifie le montant entier en FCFA entre 1 et le solde restant. Il affecte les fonds aux échéances les plus anciennes et reporte le versement partiel sur la première tranche non soldée. Le solde attendu et l’historique sont vérifiés pour éviter les doubles paiements. Le numéro Mobile Money fictif sert uniquement à choisir l’opérateur dans le navigateur. Il ne figure ni dans les requêtes ni dans les reçus sauvegardés. Les routes de démonstration refusent toute opération en mode live. Aucun contrat réel n’est consulté et aucun débit n’est effectué. Pour une mise en service réelle, NSIA devra notamment fournir une API authentifiée pour les contrats et les versements, ainsi qu’un prestataire de paiement. Le seul code client ne doit jamais donner accès aux données personnelles réelles.

## Raccordement à valider avec NSIA

Les routes suivantes décrivent le protocole proposé par le projet. Elles restent à mettre en correspondance avec le service d’identité autorisé de NSIA dans `worker/index.js`. Prévoir un environnement de recette et valider le format des identifiants et des téléphones avec NSIA avant toute utilisation réelle.

Le serveur appelle la passerelle en HTTPS avec un jeton Bearer et du JSON. Configurer côté serveur `NSIA_IDENTITY_URL` pour l’URL de base, `NSIA_IDENTITY_TOKEN` dans le gestionnaire de secrets et `NSIA_AUTH_MODE=live` pour activer le raccordement. Ne jamais inclure de secret dans le dépôt ou les fichiers publics. Le site refuse une configuration partielle.

- `POST /start` reçoit `purpose` (login, register ou recover), `channel` (phone ou email), `contact` (téléphone +242 suivi de neuf chiffres ou e-mail) et, en connexion et en inscription, `code`. La réponse attendue est `{"challengeId":"identifiant opaque"}`.
- NSIA vérifie que la coordonnée est enregistrée sur le compte correspondant au code. Pour la récupération, la coordonnée doit identifier un seul compte. En cas d’ambiguïté ou d’absence de correspondance, ne rien envoyer et produire une réponse indistinguable sans possibilité de validation. Prévoir une assistance pour les comptes ambigus.
- La passerelle génère un code aléatoire à six chiffres et le transmet exclusivement à la coordonnée vérifiée du dossier NSIA. Elle limite les demandes par compte et destination, invalide les codes précédents et impose une durée maximale de cinq minutes et cinq essais. Ne jamais renvoyer le code de vérification au site.
- `POST /verify` reçoit `challengeId`, `purpose` et `pin` (chaîne de six chiffres). Pour register, la passerelle active l’accès du client existant uniquement après validation du code à usage unique et refuse toute activation en double. La passerelle vérifie la demande liée au compte, au canal et à l’opération, puis la consomme une seule fois. Elle répond en HTTP 200 avec `{"verified":true,"code":"CODE-CLIENT"}` ou `{"verified":false}`. Une indisponibilité doit renvoyer une erreur HTTP.

Une récupération valide révèle le code client sans ouvrir de session. Une connexion valide crée une session de vingt minutes liée au navigateur et à un cookie HttpOnly. La session conserve le code client et le canal dans D1. Les lignes expirées sont ignorées et purgées à la prochaine demande de vérification. Valider la conservation et la purge des données avec NSIA avant mise en service. Ne jamais journaliser les coordonnées, les identifiants, les codes ou les jetons.

L’historique des simulations reste local au navigateur et accessible hors connexion. Les contrats réels restent sur les portails NSIA. La version publique Cloudflare Pages impose le mode de démonstration.

## Reçus PDF

Le PDF A4 est généré localement à partir de la transaction sélectionnée. Le QR code renvoie vers la page de contact publique de NSIA Congo. Il ne transmet ni code client ni référence de paiement. Les anciens versements conservent leur date et leurs frais d’origine. L’heure locale de Brazzaville est ajoutée aux nouveaux versements.

Le fond du reçu et les métriques de police sont fournis par `public/receipt-layout.js`. Après modification du logo ou de la mise en page, régénérer cette ressource avec `python3 scripts/receipt-layout.py` et ReportLab 4.4.9. Le déploiement normal n’a pas besoin de Python.
