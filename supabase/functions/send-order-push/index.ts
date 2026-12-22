import {createClient} from 'npm:@supabase/supabase-js@2';
Deno.serve(async req=>{
 if(req.method!=='POST')return new Response('Method not allowed',{status:405});
 const url=Deno.env.get('SUPABASE_URL')!,anon=Deno.env.get('SUPABASE_ANON_KEY')!,service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
 const userClient=createClient(url,anon,{global:{headers:{Authorization:req.headers.get('Authorization')||''}}});
 const {data:{user}}=await userClient.auth.getUser();if(!user)return new Response('Unauthorized',{status:401});
 const {data:profile}=await userClient.from('profiles').select('role').eq('id',user.id).single();if(profile?.role!=='admin')return new Response('Forbidden',{status:403});
 const {notificationId}=await req.json();const db=createClient(url,service);
 const {data:n,error}=await db.from('notifications').select('*').eq('id',notificationId).single();if(error||!n)return new Response('Not found',{status:404});
 const {data:tokens,error:te}=await db.from('push_tokens').select('token').eq('user_id',n.user_id);if(te)return new Response('Token lookup failed',{status:500});
 const messages=(tokens||[]).filter(t=>/^(Exponent|Expo)PushToken\[.+\]$/.test(t.token)).map(t=>({to:t.token,title:n.title,body:n.body,sound:'default',channelId:'laundry',data:{orderId:n.order_id,uid:n.user_id}}));
 if(!messages.length)return Response.json({sent:0});
 const resp=await fetch('https://exp.host/--/api/v2/push/send',{method:'POST',headers:{'Content-Type':'application/json',...(Deno.env.get('EXPO_ACCESS_TOKEN')?{Authorization:'Bearer '+Deno.env.get('EXPO_ACCESS_TOKEN')}:{})},body:JSON.stringify(messages.slice(0,100))});
 return Response.json({tickets:await resp.json()},{status:resp.ok?200:502});
});
