import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs';
import {dirname,extname} from 'node:path';
const types={'.svg':'image/svg+xml','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.woff2':'font/woff2','.jpg':'image/jpeg','.png':'image/png','.txt':'text/plain; charset=utf-8'};
const files=['index.html','style.css','fees.js','app.js','account.js','payment.js','receipt-layout.js','receipt.js','assets/manrope-license.txt','assets/montserrat-license.txt'];
for(const f of ['index.html','style.css']){
 for(const m of readFileSync('public/'+f,'utf8').matchAll(/assets\/[\w./-]+/g))files.push(m[0]);
}
const assets={};
for(const f of new Set(files)){
 if(!types[extname(f)]||!existsSync('public/'+f))throw Error(f);
 assets['/'+f]=[types[extname(f)],readFileSync('public/'+f).toString('base64')];
}
const source=readFileSync('worker/index.js','utf8').replace('/*PUBLIC_FILES*/{}',()=>JSON.stringify(assets));
writeFileSync('dist/server/index.js',readFileSync('public/fees.js','utf8')+'\n'+source);

// Only ship the assets used by the public form. Pages serves them separately.
for(const [name,[,data]] of Object.entries(assets)){
 const path='dist/pages'+name;
 mkdirSync(dirname(path),{recursive:true});
 writeFileSync(path,Buffer.from(data,'base64'));
}
const api=readFileSync('worker/index.js','utf8').replace('export default {','const api = {');
writeFileSync('dist/pages/_worker.js',[
 readFileSync('public/fees.js','utf8'),api,readFileSync('worker/pages.js','utf8')
].join('\n'));
