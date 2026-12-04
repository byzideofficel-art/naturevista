import { supabase, configured } from "./supabase.js";

const menu = document.querySelector("#menuToggle");
menu?.addEventListener("click", () => document.querySelector("#mainNav")?.classList.toggle("open"));
document.querySelector("#year") && (document.querySelector("#year").textContent = new Date().getFullYear());

async function renderAuthNav() {
  const link = document.querySelector("#authNav");
  if (!link || !configured) return;
  const { data: { user } } = await supabase.auth.getUser();
  if (user) { link.textContent = "My account"; link.href = "account.html"; }
}
function card(item) {
  const media = item.media_type === "video"
    ? `<video controls preload="metadata" src="${item.media_url}"></video>`
    : `<img loading="lazy" src="${item.media_url}" alt="${escapeHtml(item.title)}">`;
  return `<article class="media-card">${media}<div class="media-info"><span class="tag">${escapeHtml(item.category || "Nature")}</span><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description || "")}</p></div></article>`;
}
function escapeHtml(value="") {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
async function loadHome() {
  if (!configured) {
    for (const id of ["homePhotos","homeArticles"]) {
      const el = document.getElementById(id);
      if (el) el.innerHTML = `<p class="empty">Connect your Supabase project to display community content. See SETUP-BN.md.</p>`;
    }
    return;
  }
  const { data: media, error: mediaError } = await supabase.from("submissions").select("*").eq("status","approved").in("media_type",["image","video"]).order("created_at",{ascending:false}).limit(6);
  const photoBox = document.querySelector("#homePhotos");
  if (photoBox) photoBox.innerHTML = mediaError ? `<p class="empty">Could not load photos right now.</p>` :
    (media || []).filter(x=>x.media_type==="image").slice(0,3).map(card).join("") || `<p class="empty">No community photos yet. Be the first to share!</p>`;
  const articleBox = document.querySelector("#homeArticles");
  if (!articleBox) return;
  const { data: articles, error } = await supabase.from("submissions").select("id,title,description,category,created_at").eq("status","approved").eq("media_type","article").order("created_at",{ascending:false}).limit(3);
  articleBox.innerHTML = error ? `<p class="empty">Could not load articles.</p>` :
    (articles || []).map(a=>`<article class="article-card"><span class="tag">${escapeHtml(a.category||"Nature")}</span><h3>${escapeHtml(a.title)}</h3><p>${escapeHtml(a.description||"")}</p></article>`).join("") || `<p class="empty">No articles published yet.</p>`;
}
renderAuthNav();
loadHome();
