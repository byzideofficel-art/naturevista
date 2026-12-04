import { supabase, configured } from "./supabase.js";
const grid = document.querySelector("#contentGrid");
const kind = document.body.dataset.kind;
const esc = s => String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
if (grid) {
  if (!configured) grid.innerHTML = `<p class="empty">Connect Supabase first. Follow SETUP-BN.md.</p>`;
  else {
    const {data,error} = await supabase.from("submissions").select("*").eq("status","approved").eq("media_type",kind).order("created_at",{ascending:false});
    if (error) grid.innerHTML = `<p class="empty">Unable to load content. Please try again later.</p>`;
    else if (!data?.length) grid.innerHTML = `<p class="empty">Nothing published here yet. Be the first to contribute!</p>`;
    else if (kind==="article") grid.innerHTML = data.map(x=>`<article class="article-card"><span class="tag">${esc(x.category)}</span><h3>${esc(x.title)}</h3><p>${esc(x.description)}</p><small>${new Date(x.created_at).toLocaleDateString()}</small></article>`).join("");
    else grid.innerHTML = data.map(x=>`<article class="media-card">${kind==="video"?`<video controls preload="metadata" src="${x.media_url}"></video>`:`<img loading="lazy" src="${x.media_url}" alt="${esc(x.title)}">`}<div class="media-info"><span class="tag">${esc(x.category)}</span><h3>${esc(x.title)}</h3><p>${esc(x.description)}</p></div></article>`).join("");
  }
}
