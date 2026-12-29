// Isolate fictitious schedules per browser. The public build has no live gateway.
const visitorCookie='__Host-nsia-demo';
export default {
 async fetch(request,env){
  const path=new URL(request.url).pathname;
  const isApi=path.startsWith('/api/');
  const saved=request.headers.get('cookie')?.split(/;\s*/).find(c=>c.startsWith(visitorCookie+'='))?.slice(visitorCookie.length+1);
  const known=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(saved);
  const id=known?saved:crypto.randomUUID();
  const result=await api.fetch(request,{ASSETS:env.ASSETS,DB:env.DB,VISITOR_ID:id,NSIA_AUTH_MODE:'demo'});
  const response=new Response(result.body,result);
  const headers=response.headers;
  headers.set('X-Content-Type-Options','nosniff');
  headers.set('X-Frame-Options','DENY');
  headers.set('X-Robots-Tag','noindex, nofollow');
  headers.set('Referrer-Policy','no-referrer');
  if(isApi||headers.get('Content-Type')?.startsWith('text/html')){
   headers.set('Cache-Control','private, no-store');
   if(!known)headers.append('Set-Cookie',visitorCookie+'='+id+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=2592000');
  }
  return response;
 }
};
