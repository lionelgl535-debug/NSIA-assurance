import {createServer} from 'node:http';
import {db} from '../tests/db.mjs';
import worker from '../dist/server/index.js';
const env={DB:db(),VISITOR_ID:'test-local'};
const origin='http://127.0.0.1:8682';
createServer(async(req,res)=>{
 try{
  const chunks=[];
  for await(const bytes of req)chunks.push(bytes);
  const headers={...req.headers};
  if(headers.cookie)headers.cookie=headers.cookie.replace(/(^|; )nsia-client=/,'$1__Host-nsia-client=');
  const request=new Request(origin+req.url,{method:req.method,headers,body:chunks.length?Buffer.concat(chunks):undefined});
  const response=await worker.fetch(request,env);
  const outgoing=Object.fromEntries(response.headers);
  if(outgoing['set-cookie'])outgoing['set-cookie']=outgoing['set-cookie'].replace('; Secure;',';').replace('__Host-','');
  res.writeHead(response.status,outgoing);res.end(Buffer.from(await response.arrayBuffer()));
 }catch{res.writeHead(500);res.end()}
}).listen(8682,'127.0.0.1',()=>console.log(origin));
