import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=file=>readFileSync(new URL('../public/'+file,import.meta.url),'utf8');
const {translate}=runInNewContext(source('language.js')+'\nlanguage');
for(const [fr,en] of [
 ['Code de test · ','Test ID ·'],
 ['+242 06 633 64 21','+242 06 633 64 21'],
 ['06 123 45 67','06 123 45 67'],
 ['NSIA-DEMO-001','NSIA-DEMO-001'],
 ['1 000 000 FCFA','1,000,000 FCFA'],
 ['Continuer · 8\u202f798 FCFA','Continue · 8,798 FCFA'],
 ['3 / 12 tranches réglées','3 / 12 instalments paid'],
 ['Échéance du 29 déc. 2026','Due 29 Dec 2026'],
 ['Versement partiel de 500 FCFA sur l’échéance du 3 mai 2027','Partial payment of 500 FCFA towards the instalment due 3 May 2027'],
 ['Prochaine échéance du 28 févr. 2027 · 8 500 FCFA','Next due date on 28 Feb 2027 · 8,500 FCFA'],
 ['Démonstration uniquement. Aucun débit réel.','Demo only. No money will be debited.'],
 ['Aide','Help'],['Contacter NSIA Congo','Contact NSIA Congo']
])assert.equal(translate(fr),en);
const products=runInNewContext(source('products.js')+'\nproducts');
for(const product of products){
 for(const key of [product.name,...product.coverage,...product.fields.map(f=>f.label)]){
  if(key!=='Destination')assert.notEqual(translate(key),key);
 }
}
const pdf=runInNewContext(['receipt-layout.js','receipt-layout-en.js','receipt.js'].map(source).join('\n')+'\nreceiptPDF',
 {language:{english:true,translate},Blob,atob});
const bytes=await pdf({ref:'DEMO',code:'NSIA-DEMO-001',holder:'MABIALA Grâce',date:'29/12/2026',progress:'3 / 12 tranches réglées',
 product:'Assurance Auto',coveredDates:'Échéance du 29 déc. 2026',instalment:'8 500 FCFA',quantity:'1',
 method:'MTN MoMo',amount:'8 500 FCFA',fee:'298 FCFA',total:'8 798 FCFA',balance:'76 500 FCFA',next:'Prochaine échéance du 29 janv. 2027'}).arrayBuffer();
const receipt=Buffer.from(bytes).toString('latin1');
assert.ok(receipt.includes('RECEIPT')&&receipt.includes('Demo only.'));
assert.ok(receipt.includes(Buffer.from('Motor insurance').toString('hex')));
assert.ok(receipt.includes(Buffer.from('8,798 FCFA').toString('hex')));
console.log('OK: traductions, numéros de téléphone, échéances et reçu anglais.');
