import { supabase, configured } from "./supabase.js";
import { showMessage } from "./supabase.js";
const form = document.querySelector("#authForm");
const msg = document.querySelector("#message");
const mode = document.body.dataset.mode;
if (!configured && msg) showMessage(msg,"First connect Supabase using SETUP-BN.md.",true);
form?.addEventListener("submit",async e=>{
  e.preventDefault(); if(!configured) return;
  const email=form.email.value.trim(), password=form.password.value;
  let result;
  if(mode==="signup") result=await supabase.auth.signUp({email,password});
  else result=await supabase.auth.signInWithPassword({email,password});
  if(result.error) showMessage(msg,result.error.message,true);
  else if(mode==="signup") showMessage(msg,"Account created. Check your email to confirm, then sign in.");
  else location.href="account.html";
});
document.querySelector("#logout")?.addEventListener("click",async()=>{await supabase.auth.signOut();location.href="index.html";});
