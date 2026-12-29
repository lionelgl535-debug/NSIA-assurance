'use strict';
const productCodes=['AUTO','SANTE','VIE','VOYAGE','MRH','ACCIDENTS','RETRAITE','ETUDES','PRO'];
function nextMonth(date,n){
 const [y,m,d]=date.split('-').map(Number);
 return new Date(Date.UTC(y,m-1+n,Math.min(d,new Date(Date.UTC(y,m+n,0)).getUTCDate()))).toISOString().slice(0,10);
}
// Paramètres fictifs de démonstration. Aucune tarification contractuelle.
const select=(label,options)=>({label,options});
const count=(label,min,max)=>({label,min,max});
const products=[
 {name:'Auto',icon:'car',base:8500,desc:'Protégez votre véhicule et les personnes à bord.',official:'nsia-auto',fields:[select('Formule',['Tiers simple','Tiers collision','Tous risques']),select('Puissance fiscale',['1 à 6 CV','7 à 10 CV','11 CV et plus'])],coverage:['Responsabilité civile, vol, incendie et défense et recours.','Formule au tiers avec dommages par collision et vandalisme.','Dommages tous accidents, bris de glace, vol et responsabilité civile.'],factor:(a,b)=>[1,1.6,2.5][a]*[1,1.25,1.55][b]},
 {name:'Santé',title:'NSIA Santé',icon:'health',base:12500,desc:'Facilitez l’accès aux soins pour votre équipe.',official:null,fields:[select('Prise en charge',['Remboursement','Tiers payant']),count('Personnes à couvrir',2,1000)],coverage:['Santé collective avec avance des frais puis remboursement selon le contrat.','Santé collective avec prise en charge directe dans le réseau conventionné.'],factor:(a,b)=>[1,1.2][a]*b},
 {name:'Vie',icon:'life',base:5000,desc:'Prévoyez un capital pour protéger vos proches.',official:'nsia-mobateli',vie:true,fields:[select('Capital souhaité',['1 000 000 FCFA','2 000 000 FCFA','5 000 000 FCFA']),select('Tranche d’âge',['18 à 35 ans','36 à 50 ans','51 ans et plus'])],coverage:['La prévoyance MOBATELI prévoit le versement d’un capital aux bénéficiaires désignés en cas de décès.'],factor:(a,b)=>[1,2,5][a]*[1,1.5,2.4][b]},
 {name:'Voyage',icon:'plane',base:10000,desc:'Partez avec une assistance médicale à l’étranger.',official:'nsia-voyage',trip:true,fields:[select('Destination',['Afrique','Europe','Autre destination']),count('Nombre de voyageurs',1,30)],coverage:['Frais médicaux à l’étranger, assistance et rapatriement selon les conditions du séjour.'],factor:(a,b,days)=>[1,1.5,2][a]*b*Math.ceil(days/7)},
 {name:'Multirisque Habitation',icon:'house',base:4000,desc:'Assurez votre logement et vos biens du quotidien.',official:'nsia-mrh',fields:[select('Type de logement',['Appartement','Maison']),select('Valeur du mobilier',['Jusqu’à 2 millions FCFA','2 à 5 millions FCFA','Plus de 5 millions FCFA'])],coverage:['La multirisque habitation couvre notamment le vol, l’incendie et les dégâts des eaux.'],factor:(a,b)=>[1,1.45][a]*[1,1.5,2.2][b]},
 {name:'Accidents',icon:'shield',base:3000,desc:'Faites face aux conséquences d’un accident.',official:'nsia-individuelle-accidents',fields:[select('Capital souhaité',['1 000 000 FCFA','3 000 000 FCFA','5 000 000 FCFA']),select('Activité',['Bureau','Terrain','Travail en hauteur'])],coverage:['Protection individuelle en cas d’invalidité permanente ou de décès accidentel et participation aux frais médicaux.'],factor:(a,b)=>[1,2.7,4.2][a]*[1,1.4,2][b]},
 {name:'Retraite',icon:'retire',base:15000,desc:'Constituez une épargne pour votre retraite.',official:'nsia-retraite',vie:true,saving:true,fields:[select('Objectif de versements',['3 600 000 FCFA','7 200 000 FCFA','12 000 000 FCFA']),select('Durée d’épargne',['20 ans','15 ans','10 ans'])],coverage:['Complément de retraite en capital ou en rente. L’estimation répartit vos versements sans rendement ni frais.'],factor:(a,b)=>[3600000,7200000,12000000][a]/([20,15,10][b]*12*15000)},
 {name:'Études',icon:'grad',base:10000,desc:'Préparez le financement des études de votre enfant.',official:'nsia-etudes',vie:true,saving:true,fields:[select('Objectif de versements',['1 800 000 FCFA','3 600 000 FCFA','5 400 000 FCFA']),select('Début des études',['Dans 15 ans','Dans 10 ans','Dans 5 ans'])],coverage:['Constituez une épargne pour les études supérieures de votre enfant. Calcul des versements hors rendement et frais.'],factor:(a,b)=>[1800000,3600000,5400000][a]/([15,10,5][b]*12*10000)},
 {name:'Multirisque Professionnelle',icon:'business',base:18000,
  desc:'Assurez vos locaux, votre matériel et vos stocks.',
  official:'nsia-multirisque-pro',
  fields:[select('Activité',['Bureau ou cabinet','Commerce','Atelier ou artisanat']),select('Valeur des biens',['Jusqu’à 5 millions FCFA','De 5 à 20 millions FCFA','Plus de 20 millions FCFA'])],
  coverage:['Locaux, mobilier et équipements informatiques selon les garanties choisies.','Locaux commerciaux, matériel et marchandises selon les garanties choisies.','Atelier, machines, outillage et stocks selon les garanties choisies.'],
  factor:(activity,assets)=>[1,1.35,1.65][activity]*[1,1.75,2.8][assets]}
];

function quotePolicy(id,params,date,end,cycle){
 const p=products[id];
 const days=p.trip?1+(Date.parse(end)-Date.parse(date))/86400000:0;
 const total=Math.round(p.base*p.factor(...params,days)*(p.trip?1:12));
 const times=cycle==='month'?12:1;
 const schedule=Array.from({length:times},(_,i)=>({day:nextMonth(date,i),value:Math.round(total*(i+1)/times)-Math.round(total*i/times)}));
 return {total,schedule,days};
}
