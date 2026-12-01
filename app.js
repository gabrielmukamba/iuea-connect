const SIGNUP="https://applicants.iuea.ac.ug/";
const PAGES=[["index.html","Home"],["documentary.html","Documentary"],["about.html","About IUEA"],["community.html","Community"],["members.html","Members"],["discover.html","Discover"],["resources.html","Resources"],["apply.html","Apply"],["contact.html","Contact"]];
const API="http://127.0.0.1:5000/api";
const here=location.pathname.split("/").pop()||"index.html";
const SOCIAL=`<div class="social-pills" style="margin-top:14px">
<a href="https://www.instagram.com/iuea_uganda" target="_blank" rel="noopener">Instagram</a>
<a href="https://www.facebook.com/IUEAUganda" target="_blank" rel="noopener">Facebook</a>
<a href="https://www.tiktok.com/@iuea_uganda" target="_blank" rel="noopener">TikTok</a>
<a href="https://youtube.com/@iuea_uganda" target="_blank" rel="noopener">YouTube</a>
<a href="https://www.linkedin.com/school/international-university-of-east-africa-iuea-/" target="_blank" rel="noopener">LinkedIn</a></div>`;

document.body.insertAdjacentHTML("afterbegin",`<header class="site-header"><nav class="navbar">
<a class="brand" href="index.html"><img src="images/iuea-logo.png" alt="IUEA logo" onerror="this.style.display='none'">IUEA Connect</a>
<button class="menu-btn" aria-label="Menu" onclick="document.querySelector('.links').classList.toggle('open')">Menu</button>
<ul class="links">${PAGES.map(([h,t])=>`<li><a href="${h}" class="${h===here?"active":""}">${t}</a></li>`).join("")}
<li><a class="join" href="${SIGNUP}" target="_blank" rel="noopener">Join IUEA</a></li></ul></nav></header>`);

document.body.insertAdjacentHTML("beforeend",`<footer class="site-footer"><div class="wrap">
<div class="foot-cta"><img src="images/iuea-logo.png" alt="IUEA logo" onerror="this.style.display='none'"><p>Kampala · Science, Business, Engineering &amp; Law.</p>
<a class="btn alt" href="${SIGNUP}" target="_blank" rel="noopener">Join IUEA</a><a class="btn ghost" href="mailto:info@iuea.ac.ug">Request Info</a><a class="btn ghost" href="https://gabrielmukamba.github.io/iuea-equal/" target="_blank" rel="noopener">IUEA EQUAL</a></div>
<div class="foot-grid"><div><h4>Quick links</h4><ul>
<li><a href="documentary.html">Documentary</a></li><li><a href="install.html">Install app</a></li><li><a href="community.html">Community</a></li><li><a href="members.html">Members</a></li><li><a href="discover.html">Discover</a></li><li><a href="about.html#faculties">Faculties</a></li><li><a href="resources.html">Resources</a></li><li><a href="apply.html">Apply</a></li><li><a href="contact.html">Contact</a></li><li><a href="privacy.html">Privacy</a></li>
<li><a href="https://gabrielmukamba.github.io/iuea-equal/" target="_blank" rel="noopener">IUEA EQUAL</a></li>
<li><a href="https://iuea.ac.ug" target="_blank" rel="noopener">IUEA website</a></li><li><a href="https://vote.iuea.ac.ug/vote" target="_blank" rel="noopener">IUEA Ballot</a></li></ul></div>
<div><h4>Contact</h4><address>Plot No. 11/13, Kansanga Ggaba Rd, P.O. Box 23332, Kampala, Uganda
<a href="tel:+256703722300">+256 703 722 300</a><a href="tel:800330330">Toll-Free 800 330 330</a><a href="mailto:info@iuea.ac.ug">info@iuea.ac.ug</a></address>${SOCIAL}</div></div>
<h4>Find us</h4><iframe title="IUEA map" loading="lazy" src="https://www.google.com/maps?q=International+University+of+East+Africa+Kansanga&output=embed"></iframe></div>
<p class="copy">&copy; 2026 IUEA Connect · Not an official IUEA system.<br>Designed and created by <a href="contact.html" style="color:var(--gold)">Gabriel Mukamba</a></p></footer>`);

const store={get:k=>JSON.parse(localStorage.getItem(k)||"[]"),set:(k,v)=>localStorage.setItem(k,JSON.stringify(v))};
async function load(kind){try{const r=await fetch(`${API}/${kind}`);if(!r.ok)throw 0;return await r.json()}catch{return store.get(kind)}}
async function save(kind,item){try{const r=await fetch(`${API}/${kind}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(item)});if(!r.ok)throw 0}catch{const a=store.get(kind);a.unshift(item);store.set(kind,a)}}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function render(kind,el,fn){const items=await load(kind);document.getElementById(el).innerHTML=items.length?items.map(fn).join(""):"<p>Nothing here yet. Be the first to post.</p>"}
const postCard=p=>`<div class="card top"><span class="tag">${esc(p.faculty)}</span><span class="tag">${esc(p.type)}</span><h3>${esc(p.title)}</h3><p>${esc(p.body)}</p><small>${esc(p.name)}</small></div>`;
function wire(kind,formId,listId,fn){const f=document.getElementById(formId);if(!f)return;render(kind,listId,fn);
f.addEventListener("submit",async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f));d.time=new Date().toISOString();await save(kind,d);f.reset();render(kind,listId,fn)})}
wire("posts","postForm","postList",postCard);
wire("groups","groupForm","groupList",g=>`<div class="card"><span class="tag">${esc(g.faculty)}</span><h3>${esc(g.title)}</h3><p>${esc(g.body)}</p><a href="mailto:${esc(g.contact)}">Contact organiser</a></div>`);

// ---- Installable app (PWA) ----
(function(){
  const head=document.head;
  const add=(tag,attrs)=>{const el=document.createElement(tag);for(const k in attrs)el.setAttribute(k,attrs[k]);head.appendChild(el)};
  if(!document.querySelector('link[rel="manifest"]'))add("link",{rel:"manifest",href:"manifest.json"});
  if(!document.querySelector('link[rel="apple-touch-icon"]'))add("link",{rel:"apple-touch-icon",href:"icons/apple-touch-icon.png"});
  add("meta",{name:"apple-mobile-web-app-capable",content:"yes"});
  add("meta",{name:"mobile-web-app-capable",content:"yes"});
  add("meta",{name:"apple-mobile-web-app-title",content:"IUEA Connect"});
  if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost"||location.hostname==="127.0.0.1")){
    window.addEventListener("load",()=>navigator.serviceWorker.register("service-worker.js").catch(()=>{}));
  }
  const standalone=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  let deferred=null,pill=null;
  window.iueaInstall={isStandalone:standalone,isIOS:ios,canPrompt:()=>!!deferred,
    prompt:async()=>{if(!deferred)return false;deferred.prompt();const c=await deferred.userChoice;deferred=null;if(pill){pill.remove();pill=null}return c.outcome==="accepted"}};
  function showPill(){
    if(pill||standalone()||here!=="index.html"||localStorage.getItem("installDismissed"))return;
    pill=document.createElement("div");pill.className="install-pill";
    pill.innerHTML='<button type="button" class="ip-go">\u{1F4F2} Install IUEA Connect</button><button type="button" class="ip-x" aria-label="Dismiss">\u00D7</button>';
    document.body.appendChild(pill);
    pill.querySelector(".ip-go").onclick=()=>window.iueaInstall.prompt();
    pill.querySelector(".ip-x").onclick=()=>{localStorage.setItem("installDismissed","1");pill.remove();pill=null};
  }
  window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e;document.dispatchEvent(new Event("iuea-installable"));showPill()});
  window.addEventListener("appinstalled",()=>{deferred=null;if(pill){pill.remove();pill=null}document.dispatchEvent(new Event("iuea-installed"))});
  const st=document.createElement("style");
  st.textContent=".install-pill{position:fixed;right:16px;bottom:16px;z-index:60;display:flex;align-items:center;background:var(--gold);border-radius:30px;box-shadow:0 8px 24px #000a;overflow:hidden}.install-pill button{border:0;background:none;color:#2a0b12;font:inherit;font-weight:800;cursor:pointer;padding:12px 16px;min-height:46px}.install-pill .ip-x{padding:12px 14px 12px 4px;font-size:1.2rem}";
  head.appendChild(st);
})();