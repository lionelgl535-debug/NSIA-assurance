'use strict';
// Shared by the browser and Worker. Round once per payment to whole FCFA.
function paymentCost(amount){
 const fee=Math.round(amount*35/1000);
 return {fee,total:amount+fee};
}
