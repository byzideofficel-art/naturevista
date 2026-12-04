import { supabase, configured, showMessage } from "./supabase.js";
const list=document.querySelector("#pendingList"), msg=document.querySelector("#message");
const esc=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function init(){
 if(!configured){showMessage(msg,"Connect Supabase first.",true);return;}
 const {data:{user}}=await supabase.auth.getUser();
 if(!user){location.href="../login.html";return;}
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).single();
 if(profile?.role!=="admin"){showMessage(msg,"Access denied. This account is not an admin.",true);return;}
 await load();
}
async function load(){
 const {data,error}=await supabase.from("submissions").select("*").eq("status","pending").order("created_at",{ascending:true});
 if(error){showMessage(msg,error.message,true);return;}
 list.innerHTML=data?.length?data.map(x=>`<div class="admin-item"><div><b>${esc(x.title)}</b><p class="footer-note">${esc(x.media_type)} · ${esc(x.category)} · ${esc(x.description)}</p>${x.media_url?`<a class="text-link dark" target="_blank" rel="noopener" href="${x.media_url}">Open media</a>`:""}</div><div><button class="small-btn" data-action="approve" data-id="${x.id}">Approve</button><button class="small-btn danger" data-action="reject" data-id="${x.id}">Reject</button></div></div>`).join(""):`<p class="empty">No pending submissions.</p>`;
}
list?.addEventListener("click",async e=>{
 const b=e.target.closest("button[data-id]");if(!b)return;
 const status=b.dataset.action==="approve"?"approved":"rejected";
 const {error}=await supabase.from("submissions").update({status}).eq("id",b.dataset.id);
 if(error)showMessage(msg,error.message,true);else{showMessage(msg,"Submission "+status+".");await load();}
});
init();
