import assert from 'node:assert/strict';
for(const path of ['../dist/server/index.js','../dist/pages/_worker.js']){
 const worker=await import(path);
 assert.equal(typeof worker.default?.fetch,'function',path);
}
console.log('Modules de prévisualisation et de production valides.');
