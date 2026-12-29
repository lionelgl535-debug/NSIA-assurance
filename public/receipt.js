'use strict';
// The ReportLab template includes the NSIA logo, contact QR and Times-Roman
// metrics. Only transaction fields are populated here, entirely offline.
function receiptPDF(data){
 const {prefix,suffix,space,widths}=language.english?receiptLayoutEN:receiptLayout;
 const ink='0.063 0.09 0.133',navy='0.063 0.161 0.373';
 let commands='q\n';
 function text(x,y,size,value,maxWidth,align='left',color=ink){
  // WinAnsi hex strings keep names, parentheses and references out of PDF syntax.
  const normalized=(language.english?language.translate(value):String(value)).normalize('NFC').replace(/\s/g,' ').replace(/’/g,"'");
  const codes=Array.from(normalized,c=>c.charCodeAt(0)<=255?c.charCodeAt(0):63);
  const em=codes.reduce((sum,c)=>sum+widths[c],0)/1000;
  const fontSize=Math.min(size,maxWidth/(em||1));
  const start=x-em*fontSize*(align==='right'?1:align==='center'?0.5:0);
  const hex=codes.map(c=>c.toString(16).padStart(2,'0')).join('');
  commands+=color+' rg BT /F1 '+fontSize.toFixed(2)+' Tf '+start.toFixed(2)+' '+y+' Td <'+hex+'> Tj ET\n';
 }
 text(58,680,13,'N° '+data.ref,242);
 text(537,680,12,data.date+' (Brazzaville)',230,'right');
 text(537,593,14,data.holder,225,'right');
 text(537,573,12,'Code client · '+data.code,223,'right');
 text(537,554,12,data.progress,223,'right');
 text(58,441,14,data.product,189);
 text(58,421,11.3,data.coveredDates,189);
 text(304.5,432,12,data.instalment,90,'center');
 text(391,432,12,data.quantity,67,'center');
 text(537,432,13,data.amount,100,'right');
 text(58,327,14,data.method,183);
 if(data.method==='MTN MoMo'||data.method==='Airtel Money')text(58,308,11.8,'Paiement Mobile Money',184);
 text(537,353,12,data.amount,104,'right');
 text(267,327,12,'Frais',140);
 text(537,327,12,data.fee??'Sans frais',104,'right');
 text(537,283,14,data.total,110,'right',navy);
 text(58,215,14,data.balance,178,'left',navy);
 if(data.allocation)text(267,234,11.5,data.allocation,270);
 text(267,data.allocation?215:229,12,data.next,270);
 commands+='Q\n';
 if(commands.length>space)throw Error('Reçu trop long.');
 const bytes=encoded=>Uint8Array.from(atob(encoded),ch=>ch.charCodeAt(0));
 return new Blob([bytes(prefix),commands.padEnd(space,' '),bytes(suffix)],{type:'application/pdf'});
}
