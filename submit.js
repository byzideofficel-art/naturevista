import { supabase, configured, STORAGE_BUCKET, showMessage } from "./supabase.js";
const form=document.querySelector("#submitForm"), msg=document.querySelector("#message");
if(form){
  if(!configured) showMessage(msg,"Connect Supabase first using SETUP-BN.md.",true);
  form.addEventListener("submit",async e=>{
    e.preventDefault(); if(!configured) return;
    const {data:{user}}=await supabase.auth.getUser();
    if(!user){showMessage(msg,"Please sign in before submitting content.",true);return;}
    const title=form.title.value.trim(), description=form.description.value.trim(), category=form.category.value, type=form.type.value, file=form.file.files[0];
    if(type!=="article"&&!file){showMessage(msg,"Please select an image or video file.",true);return;}
    if(file && file.size>50*1024*1024){showMessage(msg,"File is larger than 50 MB. Choose a smaller file.",true);return;}
    let media_url=null;
    if(file){
      const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
      const path=`${user.id}/${crypto.randomUUID()}-${safeName}`;
      const {error:uploadError}=await supabase.storage.from(STORAGE_BUCKET).upload(path,file,{upsert:false,contentType:file.type});
      if(uploadError){showMessage(msg,uploadError.message,true);return;}
      const {data}=supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
      media_url=data.publicUrl;
    }
    const {error}=await supabase.from("submissions").insert({user_id:user.id,title,description,category,media_type:type,media_url,status:"pending"});
    if(error){showMessage(msg,"Submission failed: "+error.message,true);return;}
    form.reset();showMessage(msg,"Submitted successfully! Your content is pending admin review.");
  });
}
