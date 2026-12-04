import { supabase, configured, showMessage } from "./supabase.js";
const box=document.querySelector("#mySubmissions"), msg=document.querySelector("#message");
const logout=document.querySelector("#logout");
logout?.addEventListener("click",async()=>{if(configured)await supabase.auth.signOut();location.href="index.html";});
if(!configured) showMessage(msg,"Connect Supabase first.",true);
else{
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)location.href="login.html";
 else{
  const {data}=await supabase.from("submissions").select("title,status,media_type,created_at").eq("user_id",user.id).order("created_at",{ascending:false});
  box.innerHTML=data?.length?data.map(x=>`<div class="admin-item"><b>${x.title.replace(/[<>&"]/g,"")}</b><span class="tag">${x.status}</span></div>`).join(""):`<p class="empty">You have not submitted anything yet.</p>`;
 }
}
