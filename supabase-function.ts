\
// Deploy as Supabase Edge Function: private-access
// Environment secrets required: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ADMIN_KEY
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Content-Type": "application/json" };
const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const enc = new TextEncoder();
const json = (data: unknown, status=200) => new Response(JSON.stringify(data), {status, headers:cors});
async function hash(s:string){const b=await crypto.subtle.digest("SHA-256",enc.encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");}
function newCode(){const chars="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";let s="";const b=new Uint8Array(15);crypto.getRandomValues(b);for(let i=0;i<b.length;i++){if(i===5||i===10)s+="-";s+=chars[b[i]%chars.length];}return s;}
const norm=(s:string)=>s.trim().toLowerCase();
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return json({error:"Method not allowed"},405);
 try{
  const body=await req.json();const action=String(body.action||"");
  if(action==="login"){
   const username=norm(String(body.username||""));const code=String(body.code||"");
   if(!username||!code||username.length>80||code.length>100)return json({error:"Username atau kode salah."},401);
   const {data,error}=await supabase.from("access_codes").select("username,code_hash,active").eq("username",username).maybeSingle();
   if(error||!data||!data.active||await hash(code)!==data.code_hash)return json({error:"Username atau kode salah, atau akses telah dicabut."},401);
   // This confirms credentials to the UI; it does NOT protect static files hosted on GitHub Pages.
   return json({ok:true,username:data.username});
  }
  const adminKey=String(body.adminKey||"");const expected=Deno.env.get("ADMIN_KEY")||"";
  if(!expected||adminKey.length!==expected.length||!crypto.subtle.timingSafeEqual) { /* timing-safe compare below */ }
  const a=enc.encode(adminKey),b=enc.encode(expected);let diff=a.length^b.length;for(let i=0;i<Math.max(a.length,b.length);i++)diff|=(a[i%Math.max(a.length,1)]||0)^(b[i%Math.max(b.length,1)]||0);
  if(!expected||diff!==0)return json({error:"Kunci admin salah."},403);
  if(action==="list"){
   const {data,error}=await supabase.from("access_codes").select("username,active,created_at,updated_at").order("created_at",{ascending:false});if(error)throw error;return json({users:data||[]});
  }
  if(action==="create"||action==="reset_code"){
   const username=norm(String(body.username||""));if(!/^[a-z0-9._-]{3,80}$/.test(username))return json({error:"Username harus 3–80 karakter: huruf, angka, titik, _ atau -."},400);
   const code=newCode();const row={username,code_hash:await hash(code),active:true,updated_at:new Date().toISOString()};
   const result=action==="create"?await supabase.from("access_codes").insert(row).select("username").single():await supabase.from("access_codes").update({code_hash:row.code_hash,active:true,updated_at:row.updated_at}).eq("username",username).select("username").single();
   if(result.error)return json({error:action==="create"?"Username sudah ada atau gagal dibuat.":"Pengguna tidak ditemukan atau gagal diperbarui."},400);return json({username:result.data.username,code});
  }
  if(action==="set_active"){
   const username=norm(String(body.username||""));const active=body.active===true;const {data,error}=await supabase.from("access_codes").update({active,updated_at:new Date().toISOString()}).eq("username",username).select("username,active").single();if(error||!data)return json({error:"Pengguna tidak ditemukan."},404);return json(data);
  }
  return json({error:"Aksi tidak dikenal."},400);
 }catch(e){console.error(e);return json({error:"Terjadi kesalahan server."},500);}
});
