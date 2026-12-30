'use strict';
// Keep the French source text alongside its English equivalent. Only presentation
// strings change. Form values, customer identities and API payloads stay intact.
const language=(()=>{
 const labels={
  'NSIA Démo':'NSIA Demo','Votre assurance,':'Your insurance,','à portée':'at your','de main.':'fingertips.',
  'Langue':'Language','Aide':'Help','Fermer':'Close','Retour':'Back','Continuer':'Continue','Réessayer':'Try again','Modifier':'Edit','Imprimer':'Print',
  'Pour votre première connexion, munissez-vous du code client figurant sur votre contrat NSIA.':'To sign in for the first time, use the customer ID on your NSIA policy.',
  'Utilisez le code client et les coordonnées de votre dossier NSIA.':'Use your customer ID and the contact details on your NSIA account.',
  'Recevoir le code par SMS':'Send code by SMS','Recevoir le code par e-mail':'Send code by email',
  'Code client NSIA':'NSIA customer ID','Connexion vérifiée par SMS.':'Sign-in verified by SMS.','Connexion vérifiée par e-mail.':'Sign-in verified by email.',
  'Mon assurance':'My policy','Ma cotisation':'My premium','Paiement':'Payment','Fiche':'Receipt',
  'Paiement des cotisations':'Premium payments','Étapes du paiement':'Payment steps',
  'Accédez à votre espace.':'Access your account.','Code client':'Customer ID','Votre code client':'Your customer ID',
  'Saisissez votre code client':'Enter your customer ID','Code de test':'Test ID','Autres codes':'Other IDs',
  'Code client oublié ?':'Forgot your customer ID?','Démonstration uniquement. Aucun débit réel.':'Demo only. No money will be debited.',
  'Utilisez le code client de test indiqué ci-dessus.':'Use the test customer ID shown above.',
  'Vérification…':'Checking…','Démonstration':'Demo','Codes clients de test':'Test customer IDs',
  'Chaque profil fictif possède sa propre assurance et son historique de versements.':'Each test profile has its own policy and payment history.',
  'Assurance de test indisponible.':'Test policy unavailable.',
  'Me connecter':'Sign in','M’inscrire':'Sign up','Mon espace':'My account','Espace client':'Customer area',
  'Besoin d’aide ?':'Need help?','Ouverture…':'Opening…','Accès indisponible':'Access unavailable',
  'Votre numéro de téléphone':'Your phone number','Votre adresse e-mail':'Your email address','Profil de test':'Test profile',
  'nom@exemple.com':'name@example.com','Retrouver mon code client':'Recover my customer ID',
  'Utiliser mon e-mail':'Use my email','Utiliser mon téléphone':'Use my phone',
  'Renseignez le numéro de téléphone associé au profil de test. Utilisez uniquement les coordonnées fictives proposées.':'Enter the phone number for the test profile. Use only the sample details provided.',
  'Renseignez l’adresse e-mail associée au profil de test. Utilisez uniquement les coordonnées fictives proposées.':'Enter the email address for the test profile. Use only the sample details provided.',
  'Si vous n’avez plus accès à ce numéro, contactez NSIA Congo au':'If you no longer have access to this number, call NSIA Congo on',
  'Si vous n’avez plus accès à cette adresse, contactez NSIA Congo au':'If you no longer have access to this email address, call NSIA Congo on',
  'Activer mon espace':'Activate my account','Vérification par':'Verify by','Téléphone':'Phone','E-mail':'Email',
  'Utilisez le profil de test proposé ci-dessous. Ne saisissez aucune donnée personnelle.':'Use the test profile below. Do not enter personal information.',
  'Données fictives uniquement':'Sample data only','Utiliser un profil de test':'Use a test profile',
  'Indiquez les neuf chiffres du numéro congolais.':'Enter the nine digits of the Congolese phone number.',
  'Démonstration uniquement. Utilisez le profil de test.':'Demo only. Use the test profile.',
  'Vérifier mon identité':'Verify my identity','Confirmer mon inscription':'Confirm registration','Confirmer la connexion':'Confirm sign-in',
  'Code de démonstration. Aucun envoi par SMS.':'Demo code. No text message was sent.',
  'Code de démonstration. Aucun envoi par e-mail.':'Demo code. No email was sent.',
  'Code de vérification':'Verification code','Utiliser ce code':'Use this code','Modifier mes informations':'Edit my details',
  'Nouveau code':'New code','Validité restante':'Time remaining','Renvoyer':'Resend',
  'Code expiré. Demandez un nouveau code.':'Code expired. Request a new one.',
  'Compte de démonstration':'Demo account','Utiliser ce code client':'Use this customer ID',
  'Utilisez ce code pour vous connecter avec votre téléphone ou votre e-mail.':'Sign in with this ID and your phone number or email address.',
  'Reprendre mon inscription':'Resume registration','Retour à la connexion':'Back to sign-in',
  'Votre session a expiré. Reconnectez-vous pour continuer.':'Your session has expired. Sign in again to continue.',
  'Cette assurance figure déjà dans votre espace.':'You already have this policy.',
  'Un autre versement a modifié votre solde. Vérifiez les échéances actualisées.':'Another payment has changed the balance. Check the updated schedule.',
  'Code client de test inconnu. Vérifiez votre code ou utilisez celui proposé.':'Unknown test customer ID. Check your ID or use the one provided.',
  'Cet espace est déjà activé. Choisissez « Me connecter ».':'This account is active. Select “Sign in”.',
  'Ce profil de test n’est pas encore activé. Choisissez « M’inscrire ».':'This test profile is inactive. Select “Sign up”.',
  'Ce code client ou cette coordonnée ne correspond pas au compte fictif. Utilisez les données de test.':'The customer ID or contact details do not match the demo account. Use the test data provided.',
  'Vérifiez le format des informations saisies.':'Check the format of the information you entered.',
  'Code de vérification incorrect. Vérifiez les six chiffres et réessayez.':'Incorrect code. Check the six digits and try again.',
  'Ce code a expiré ou a déjà été utilisé. Demandez un nouveau code.':'This code has expired or has already been used. Request a new one.',
  'Trop de demandes de vérification. Réessayez dans dix minutes.':'Too many requests. Try again in ten minutes.',
  'Rechargez la page pour relancer la démonstration.':'Reload the page to restart the demo.',
  'Rechargez la page pour rétablir la connexion.':'Reload the page to reconnect.',
  'Le service client est momentanément indisponible. Veuillez réessayer.':'The customer service is temporarily unavailable. Please try again.',
  'Aide et contact':'Help and support','Contacter NSIA Congo':'Contact NSIA Congo',
  'Pour confirmer un tarif ou finaliser votre souscription, contactez une agence.':'Contact a branch to confirm a price or complete your application.',
  'Par e-mail':'Email','Le paiement mensuel est-il garanti ?':'Can I always pay monthly?',
  'La mensualisation est proposée à titre de simulation. Vérifiez auprès de NSIA les fréquences de règlement autorisées pour votre contrat.':'Monthly payments are simulated here. Ask NSIA which payment frequencies are available for your policy.',
  'Quand serai-je couvert ?':'When does my coverage start?',
  'Cette démonstration ne fournit aucune couverture. Seul votre contrat définitif précise la date de prise d’effet.':'This demo provides no coverage. Your final policy will specify its start date.',
  'Immeuble Eden, avenue Cardinal Émile Biayenda':'Eden Building, avenue Cardinal Émile Biayenda',
  'Immeuble NBY, rond-point Kassaï':'NBY Building, Kassaï roundabout',
  'Mes versements':'My payments','Cotisations hors frais':'Premiums before fees','Total des frais':'Total fees','Solde à régler':'Outstanding balance',
  'Historique des versements':'Payment history','Télécharger le reçu PDF':'Download PDF receipt','Aucun versement pour cette assurance.':'No payments for this policy.',
  'Reste sur l’échéance':'Remaining instalment','Échéance actuelle':'Current instalment','Tranches à payer':'Instalments to pay',
  'Retirer une tranche':'Remove one instalment','Ajouter une tranche':'Add one instalment','Cotisation hors frais':'Premium before fees',
  'Solde actuel':'Current balance','Solde après paiement':'Balance after payment','Frais':'Fees','Total à payer':'Total due',
  'Cotisation soldée':'Premium paid in full','0 FCFA restant':'0 FCFA remaining','Voir le dernier reçu':'View latest receipt',
  'Derniers versements':'Recent payments','Tout voir':'View all','Retour à mon espace':'Back to my account','Changer de code client':'Change customer ID',
  'Mode de paiement':'Payment method','Cotisation':'Premium','Numéro Mobile Money':'Mobile Money number',
  'Utilisez un numéro fictif. L’opérateur sera détecté automatiquement.':'Use a test number. The network will be detected automatically.',
  'Numéro fictif uniquement.':'Test number only.','Simuler le paiement':'Simulate payment','Modifier ma cotisation':'Edit my premium',
  'Saisissez un numéro commençant par 04 ou 05.':'Enter a number starting with 04 or 05.',
  'Saisissez un numéro commençant par 06.':'Enter a number starting with 06.',
  'Saisissez les 9 chiffres du numéro, en commençant par 04, 05 ou 06.':'Enter a 9-digit number starting with 04, 05 or 06.',
  'Payé':'Paid','Télécharger le reçu':'Download receipt','Total payé':'Total paid','Partielle':'Partial','Sans frais':'No fees',
  'Paiement Mobile Money':'Mobile Money payment','Séjour réglé':'Trip paid in full','Séjour en cours':'Trip in progress','Séjour':'Trip',
  'Prochaine échéance':'Next due date','Versement partiel':'Partial payment','Simulé':'Simulated',
  'Chargement de votre espace…':'Loading your account…','Retour au paiement':'Back to payment','Se déconnecter':'Sign out',
  'Mes assurances':'My policies','Choisir une assurance':'Choose a policy','Souscrire une autre assurance':'Add another policy',
  'Mes transactions':'My transactions','Toutes assurances confondues':'Across all policies','Montant total payé':'Total paid','Dont frais':'Fees included',
  'Aucun versement pour le moment.':'No payments yet.','Reçu PDF':'PDF receipt','Réduire l’historique':'Show less',
  'Cotisations versées':'Premiums paid','Échéancier et versements':'Schedule and payments','Payer ma cotisation':'Pay my premium',
  'Simulation uniquement. Aucun contrat ni débit réel.':'Demo only. No policy is issued and no money is debited.',
  'Souscription simulée enregistrée. Votre assurance a été ajoutée.':'Your simulated policy has been added to your account.',
  'Choisissez une protection pour personnaliser votre cotisation.':'Choose a policy to personalise your premium.',
  'Simulation uniquement. Aucun contrat réel ne sera créé.':'Demo only. No real policy will be issued.',
  'Cette assurance sera ajoutée à votre espace de démonstration. Vous pourrez ensuite simuler le paiement de votre cotisation.':'This policy will be added to your demo account. You can then simulate a premium payment.',
  'Confirmer la souscription':'Confirm demo policy','Mes simulations':'My simulations',
  'Auto':'Motor','Santé':'Health','Vie':'Life','Voyage':'Travel','Multirisque Habitation':'Home insurance',
  'Accidents':'Personal accident','Retraite':'Retirement','Études':'Education','Multirisque Professionnelle':'Business insurance',
  'Assurance Auto':'Motor insurance','NSIA Santé':'NSIA Health','Assurance Vie':'Life insurance','Assurance Voyage':'Travel insurance',
  'NSIA Multirisque Habitation':'NSIA Home insurance','Assurance Accidents':'Personal accident insurance','NSIA Retraite':'NSIA Retirement',
  'NSIA Études':'NSIA Education','NSIA Multirisque Professionnelle':'NSIA Business insurance',
  'Formule':'Plan','Tiers simple':'Third party','Tiers collision':'Third party with collision','Tous risques':'Comprehensive',
  'Puissance fiscale':'Tax horsepower','1 à 6 CV':'1 to 6 CV','7 à 10 CV':'7 to 10 CV','11 CV et plus':'11 CV or more',
  'Responsabilité civile, vol, incendie et défense et recours.':'Third-party liability, theft, fire and legal protection.',
  'Formule au tiers avec dommages par collision et vandalisme.':'Third-party cover with collision and vandalism damage.',
  'Dommages tous accidents, bris de glace, vol et responsabilité civile.':'Accidental damage, glass breakage, theft and third-party liability.',
  'Prise en charge':'Coverage','Remboursement':'Reimbursement','Tiers payant':'Direct billing','Personnes à couvrir':'People to insure',
  'Santé collective avec avance des frais puis remboursement selon le contrat.':'Group health cover with upfront payment and reimbursement under the policy.',
  'Santé collective avec prise en charge directe dans le réseau conventionné.':'Group health cover with direct billing at network providers.',
  'Capital souhaité':'Desired sum insured','Tranche d’âge':'Age group','18 à 35 ans':'18 to 35 years','36 à 50 ans':'36 to 50 years','51 ans et plus':'51 years or older',
  'La prévoyance MOBATELI prévoit le versement d’un capital aux bénéficiaires désignés en cas de décès.':'MOBATELI provides a lump sum to named beneficiaries in the event of death.',
  'Afrique':'Africa','Autre destination':'Other destination','Nombre de voyageurs':'Number of travellers',
  'Frais médicaux à l’étranger, assistance et rapatriement selon les conditions du séjour.':'Medical expenses abroad, assistance and repatriation under the terms of your travel policy.',
  'Type de logement':'Property type','Appartement':'Flat','Maison':'House','Valeur du mobilier':'Contents value',
  'Jusqu’à 2 millions FCFA':'Up to 2 million FCFA','2 à 5 millions FCFA':'2 to 5 million FCFA','Plus de 5 millions FCFA':'Over 5 million FCFA',
  'La multirisque habitation couvre notamment le vol, l’incendie et les dégâts des eaux.':'Home insurance covers theft, fire and water damage, among other risks.',
  'Activité':'Occupation','Bureau':'Office','Terrain':'Field work','Travail en hauteur':'Work at height',
  'Protection individuelle en cas d’invalidité permanente ou de décès accidentel et participation aux frais médicaux.':'Personal cover for permanent disability or accidental death and a contribution towards medical expenses.',
  'Objectif de versements':'Savings target','Durée d’épargne':'Savings period','Début des études':'Start of studies',
  'Complément de retraite en capital ou en rente. L’estimation répartit vos versements sans rendement ni frais.':'Extra retirement income as a lump sum or annuity. The estimate excludes returns and fees.',
  'Constituez une épargne pour les études supérieures de votre enfant. Calcul des versements hors rendement et frais.':'Save for your child’s higher education. Contributions exclude returns and fees.',
  'Bureau ou cabinet':'Office or practice','Commerce':'Retail','Atelier ou artisanat':'Workshop or craft business','Valeur des biens':'Asset value',
  'Jusqu’à 5 millions FCFA':'Up to 5 million FCFA','De 5 à 20 millions FCFA':'5 to 20 million FCFA','Plus de 20 millions FCFA':'Over 20 million FCFA',
  'Locaux, mobilier et équipements informatiques selon les garanties choisies.':'Premises, furniture and IT equipment, depending on the cover selected.',
  'Locaux commerciaux, matériel et marchandises selon les garanties choisies.':'Commercial premises, equipment and goods, depending on the cover selected.',
  'Atelier, machines, outillage et stocks selon les garanties choisies.':'Workshop, machinery, tools and stock, depending on the cover selected.',
  'Simulation en ligne':'Online simulation','Que souhaitez-vous assurer ?':'What would you like to insure?',
  'Choisissez une offre pour estimer votre cotisation.':'Select a policy to estimate your premium.',
  'Démonstration avec des tarifs fictifs. Aucun contrat ne sera créé.':'Demo with sample prices. No policy will be issued.',
  'Souscription simulée':'Demo application','Départ':'Departure','Début souhaité':'Preferred start date','Versement':'Payment frequency',
  'Par séjour':'Per trip','Mensuel':'Monthly','Annuel':'Annual','Total du séjour':'Trip total','Total sur 12 mois':'12-month total',
  'Tarifs fictifs pour cette démonstration. Seul NSIA peut confirmer votre éligibilité, vos garanties et votre tarif.':'Demo prices only. Only NSIA can confirm your eligibility, coverage and premium.',
  'Consulter l’offre':'View policy','Autre assurance':'Other policy','Vérifiez les valeurs et les dates indiquées.':'Check the values and dates entered.',
  'Première année':'First year','Échéancier':'Payment schedule','Estimation':'Estimate','Demander un devis par e-mail':'Request a quote by email',
  'Pour obtenir un devis officiel, ouvrez le courriel prérempli et envoyez-le à NSIA depuis votre messagerie. Aucun envoi automatique.':'For an official quote, open the draft email and send it to NSIA from your email account. Nothing is sent automatically.',
  'Tester la souscription':'Try applying','Continuez pour simuler le règlement par MTN MoMo ou Airtel Money.':'Continue to simulate payment via MTN MoMo or Airtel Money.',
  'Passer au paiement':'Proceed to payment','Premier versement sur 12':'First of 12 payments',
  'Paiement fictif. Aucun prélèvement, aucune transmission à NSIA et aucune couverture. La simulation sera conservée dans ce navigateur.':'Demo only. No charge, transfer to NSIA or coverage. The simulation will be stored in this browser.',
  'Paiement simulé':'Simulated payment','Contrat de test':'Test policy','Échéances réglées':'Paid instalments',
  'Aucun débit ni contrat réel. Cette simulation est accessible dans ce navigateur.':'No charge or real policy. This simulation is available in this browser.',
  'Aucun débit ni contrat réel. Le stockage local est indisponible. Imprimez votre récapitulatif avant de quitter.':'No charge or real policy. Local storage is unavailable. Print your summary before leaving.',
  'Revoir ma cotisation':'Review my premium','Souscrire auprès de NSIA':'Apply with NSIA',
  'Contactez NSIA pour valider l’offre et vérifier si le paiement souhaité est disponible. Vos données de simulation ne sont pas transférées au portail.':'Contact NSIA to confirm the offer and available payment methods. Simulation data is not transferred to the portal.',
  'Ces copies sont enregistrées dans ce navigateur. Les supprimer ne modifie pas l’échéancier du profil de test.':'These copies are saved in this browser. Deleting them does not change the test payment schedule.',
  'Voir le détail':'View details','Supprimer':'Delete','Confirmer la suppression':'Confirm deletion','Nouvelle simulation':'New simulation',
  'Accéder à un contrat réel':'Access a real policy','Aucune simulation de paiement pour le moment.':'No payment simulations yet.',
  'Saisissez un montant entier de 1 FCFA ou plus.':'Enter a whole number of at least 1 FCFA.',
  'Cotisations réglées':'Premiums paid','Mon compte':'My account','Votre espace est activé':'Your account is active','Connexion simulée par SMS.':'Simulated sign-in by SMS.',
  'Connexion simulée par e-mail.':'Simulated sign-in by email.','Ce profil fictif ne donne accès à aucun contrat réel.':'This demo profile does not give access to a real policy.'
 };
 const months={'janv.':'Jan','févr.':'Feb',mars:'Mar','avr.':'Apr',mai:'May',juin:'Jun','juil.':'Jul',août:'Aug','sept.':'Sep','oct.':'Oct','nov.':'Nov','déc.':'Dec'};
 function translate(value){
  const s=String(value).trim();
  if(Object.hasOwn(labels,s))return labels[s];
  if(s==='1 / 1 échéance réglée')return '1 / 1 instalment paid';
  if(s.includes('·'))return s.split('·').map(translate).join(' · ').trim();
  return s.replace(/^Si ces informations correspondent à un compte, un code a été envoyé /,'If your information matches an account, a code has been sent ')
   .replace(/^Bonjour, /,'Hello, ').replace(/^Voir toutes les transactions /,'View all transactions ')
   .replace(/^Renvoyer dans (\d+) s$/,'Resend in $1 s').replace(/^(\d+) sur (\d+)$/,'$1 of $2')
   .replace(/^(\d+) versement(s?)$/,'$1 payment$2').replace(/^(\d+) jour\(s\)$/,(_,n)=>n+(n==='1'?' day':' days'))
   .replace(/^(\d+) voyageur\(s\)$/,(_,n)=>n+(n==='1'?' traveller':' travellers'))
   .replace(/^Dans (\d+) ans$/,'In $1 years').replace(/^(\d+) ans$/,'$1 years')
   .replace(/ par mois$/,' per month').replace(/ par an$/,' per year').replace(/ par séjour$/,' per trip')
   .replace(/^Simuler (.+) dont (.+) de frais$/,'Simulate $1 including $2 in fees')
   .replace(/^Le montant dépasse le solde de /,'The amount exceeds the balance of ')
   .replace('Versement partiel. ','Partial payment. ').replace(' sur la tranche suivante. ',' towards the next instalment. ')
   .replace(' resteront à régler sur cette échéance.',' remains due on this instalment.')
   .replace(' sélectionné',' selected').replace(/^N° /,'No. ')
   .replace(/^(.+) du (?=\d)/,(_,label)=>Object.hasOwn(labels,label)?labels[label]+' on ':label+' du ')
   .replace(/^Versement partiel de /,'Partial payment of ').replace(' sur l’échéance du ',' towards the instalment due ')
   .replace('Versement partiel sur l’échéance du ','Partial payment towards the instalment due ')
   .replace(' sur la tranche du ',' towards the instalment due ').replace(/^Échéance du /,'Due ')
   .replace(/^(\d+) tranche(s?)$/,'$1 instalment$2').replace(' sur la suivante',' towards the next instalment')
   .replace(/^Du /,'From ').replace(' au ',' to ').replace(' restants sur ',' remaining of ')
   .replace(/(\d+) (?:tranches?|échéances?) réglées?/,'$1 instalments paid')
   .replace(/(\d+) tranche(s?) restantes?/,'$1 instalment$2 remaining')
   .replace(/(\d+) tranche(s?) du /,'$1 instalment$2 from ').replace(/(\d+) échéances$/,'$1 instalments')
   .replace(' FCFA sur ',' FCFA of ').replace(/(\d+) ([a-zéû]+\.?) (\d{4})/g,(_,d,m,y)=>d+' '+(months[m]||m)+' '+y)
   .replace(/\d+(?:[\u202f\u00a0 ]\d{3})+(?= FCFA)/g,n=>n.replace(/\s/g,','));
 }
 let english=false;
 const key='nsia-language';
 try{english=localStorage.getItem(key)==='en'}catch{}
 const tools=()=>'<div class="site-tools"><div class="language-switch" role="group" aria-label="Langue">'+
  '<button type="button" data-language="fr" lang="fr" aria-label="Français" aria-pressed="'+!english+'">FR</button>'+
  '<button type="button" data-language="en" lang="en" aria-label="English" aria-pressed="'+english+'">EN</button></div>'+
  '<button type="button" data-action="help" class="site-help">'+icon('help')+'Aide</button></div>';
 if(typeof document==='undefined')return {translate};
 const originals=new WeakMap();
 function localise(node){
  if(node.nodeType===Node.TEXT_NODE||node.nodeType===Node.ATTRIBUTE_NODE){
   const old=originals.get(node);
   if(!english){
    if(old&&node.nodeValue===old.en)node.nodeValue=old.fr;
    originals.delete(node);
    return;
   }
   const fr=node.nodeValue;
   if(!fr.trim()||fr===old?.en)return;
   const isReturnDate=fr.trim()==='Retour'&&node.parentElement?.matches('label,.row span');
   const en=isReturnDate?'Return date':fr.replace(/\S(?:[\s\S]*\S)?/,s=>translate(s));
   if(en!==fr){originals.set(node,{fr,en});node.nodeValue=en}
   return;
  }
  if(node.nodeType!==Node.ELEMENT_NODE||node.matches('script,style,noscript,textarea,svg'))return;
  for(const key of attributes){
   const attr=node.getAttributeNode(key);
   if(attr)localise(attr);
  }
  for(const child of node.childNodes)localise(child);
 }
 // New views and messages are rendered in French by the existing form.
 // Only change the visible strings, preserving live controls and focus.
 const attributes=['placeholder','aria-label','title'];
 const observer=new MutationObserver(changes=>{
  for(const change of changes){
   if(change.type==='childList')change.addedNodes.forEach(localise);
   else localise(change.target);
  }
 });
 function apply(){
  observer.disconnect();
  const lang=english?'en':'fr';
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-language]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.language===lang)));
  localise(document.body);
  localise(document.querySelector('title'));
  if(english){
   observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributeFilter:attributes});
   observer.observe(document.querySelector('title'),{childList:true});
  }
 }
 document.addEventListener('click',event=>{
  const button=event.target.closest('[data-language]');
  if(!button)return;
  english=button.dataset.language==='en';
  try{localStorage.setItem(key,button.dataset.language)}catch{}
  apply();
 });
 apply();
 return {tools,translate,get english(){return english}};
})();
