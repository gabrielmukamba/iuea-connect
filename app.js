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

  const ua=navigator.userAgent;
  const standalone=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
  const ios=/iphone|ipad|ipod/i.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  const inApp=/FBAN|FBAV|Instagram|WhatsApp|Line\/|TikTok|Snapchat|Twitter|MicroMessenger/i.test(ua);
  const safari=/safari/i.test(ua)&&!/crios|fxios|edgios|opios|gsa\//i.test(ua)&&!inApp;
  const keep=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{return null}};
  const sess=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch{return null}};
  let deferred=null,pill=null;

  // iPhone and iPad: Apple has no install button, so we show three simple steps
  function closeSheet(){const s=document.querySelector(".ios-sheet");if(s)s.remove()}
  function openSheet(){
    if(document.querySelector(".ios-sheet"))return;
    const shareSvg='<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4M5 11v9h14v-9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const plusSvg='<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8v8M8 12h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    const s=document.createElement("div");
    s.className="ios-sheet";
    s.innerHTML='<div class="ios-card" role="dialog" aria-modal="true" aria-label="Install IUEA Connect"><button type="button" class="ios-x" aria-label="Close">\u00D7</button>'
      +'<h3>Install IUEA Connect</h3><p class="ios-sub">Add it to your home screen in three taps.</p>'
      +(safari?'':'<div class="ios-warn"><b>Open this page in Safari first.</b> Installing works best there. Copy the link, open Safari and paste it.<br><button type="button" class="ios-copy">Copy link</button></div>')
      +'<ol class="ios-steps">'
      +'<li><span class="n">1</span><div><b>Tap the Share button</b> '+shareSvg+'<br><small>It is at the bottom of Safari, or inside the \u22EF menu. On iPad it is at the top right.</small></div></li>'
      +'<li><span class="n">2</span><div><b>Tap \u201CAdd to Home Screen\u201D</b> '+plusSvg+'<br><small>Scroll the menu if you cannot see it.</small></div></li>'
      +'<li><span class="n">3</span><div><b>Tap \u201CAdd\u201D</b><br><small>The IUEA Connect icon appears on your home screen. Open it from there.</small></div></li></ol>'
      +'<button type="button" class="ios-ok">Got it</button><button type="button" class="ios-done">I already installed it</button></div>';
    document.body.appendChild(s);
    s.addEventListener("click",e=>{
      if(e.target===s||e.target.closest(".ios-x")||e.target.closest(".ios-ok"))return closeSheet();
      if(e.target.closest(".ios-done")){keep("iueaInstallDone","1");closeSheet();hidePill();return}
      if(e.target.closest(".ios-copy")){
        const btn=e.target.closest(".ios-copy");
        if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(location.href).then(()=>{btn.textContent="Link copied \u2713"}).catch(()=>prompt("Copy this link and open it in Safari:",location.href));
        else prompt("Copy this link and open it in Safari:",location.href);
      }
    });
  }

  async function doPrompt(){
    if(deferred){deferred.prompt();const c=await deferred.userChoice;deferred=null;if(c.outcome==="accepted")hidePill();return c.outcome==="accepted"}
    if(ios){openSheet()}
    return false;
  }
  window.iueaInstall={isStandalone:standalone,isIOS:ios,canPrompt:()=>!!deferred,showIOS:openSheet,prompt:doPrompt};

  // The floating Install button (shown on every page until the app is installed)
  function hidePill(){if(pill){pill.remove();pill=null}document.body.style.paddingBottom=""}
  function showPill(){
    if(pill||standalone()||sess("iueaInstallHide")==="1")return;
    if(!deferred&&!(ios&&keep("iueaInstallDone")!=="1"))return;
    pill=document.createElement("div");pill.className="install-pill";
    pill.innerHTML='<button type="button" class="ip-go">\u{1F4F2} Install IUEA Connect</button><button type="button" class="ip-x" aria-label="Hide for now">\u00D7</button>';
    document.body.appendChild(pill);
    document.body.style.paddingBottom="84px";
    pill.querySelector(".ip-go").onclick=()=>doPrompt();
    pill.querySelector(".ip-x").onclick=()=>{sess("iueaInstallHide","1");hidePill()};
  }
  // Hide the button while someone is typing, so it never covers the keyboard or the chat box
  document.addEventListener("focusin",e=>{if(pill&&e.target.matches&&e.target.matches("input,textarea,select"))pill.style.display="none"});
  document.addEventListener("focusout",()=>{if(pill)pill.style.display=""});

  window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e;document.dispatchEvent(new Event("iuea-installable"));showPill()});
  window.addEventListener("appinstalled",()=>{deferred=null;hidePill();document.dispatchEvent(new Event("iuea-installed"))});
  if(ios)showPill();

  const st=document.createElement("style");
  st.textContent=".install-pill{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:60;display:flex;align-items:center;background:var(--gold,#f5d04c);border-radius:30px;box-shadow:0 8px 24px #000a;overflow:hidden}"
  +".install-pill button{border:0;background:none;color:#2a0b12;font:inherit;font-weight:800;cursor:pointer;padding:12px 16px;min-height:46px}.install-pill .ip-x{padding:12px 14px 12px 4px;font-size:1.2rem}"
  +".ios-sheet{position:fixed;inset:0;z-index:100;background:#000b;display:flex;align-items:flex-end;justify-content:center}"
  +".ios-card{position:relative;background:var(--card,#1a1214);color:var(--ink,#f4efe9);border:2px solid var(--gold,#f5d04c);border-radius:22px 22px 0 0;padding:22px 20px calc(22px + env(safe-area-inset-bottom,0px));width:100%;max-width:520px;max-height:92vh;overflow:auto}"
  +".ios-card h3{color:#fff;margin:0 0 4px;font-size:1.35rem}.ios-sub{margin:0 0 14px;color:var(--mute,#c9bfb6)}"
  +".ios-x{position:absolute;top:8px;right:12px;border:0;background:none;color:#fff;font-size:1.8rem;cursor:pointer;min-width:44px;min-height:44px}"
  +".ios-steps{list-style:none;margin:0 0 16px;padding:0}.ios-steps li{display:flex;gap:14px;align-items:flex-start;padding:12px 0;border-top:1px solid var(--line,#3a2428)}"
  +".ios-steps .n{flex:0 0 36px;height:36px;border-radius:50%;background:var(--gold,#f5d04c);color:#2a0b12;font-weight:800;display:grid;place-items:center}"
  +".ios-steps svg{vertical-align:middle;color:var(--gold,#f5d04c);margin-left:4px}.ios-steps small{color:var(--mute,#c9bfb6);font-size:.9rem}"
  +".ios-warn{background:#3a2428;border-radius:12px;padding:12px;margin-bottom:12px;font-size:.95rem}"
  +".ios-copy{margin-top:8px;border:2px solid var(--gold,#f5d04c);background:none;color:var(--gold,#f5d04c);border-radius:20px;padding:8px 16px;font:inherit;font-weight:700;cursor:pointer}"
  +".ios-ok{display:block;width:100%;border:0;border-radius:30px;background:var(--gold,#f5d04c);color:#2a0b12;font:inherit;font-weight:800;padding:14px;min-height:50px;cursor:pointer}"
  +".ios-done{display:block;width:100%;border:0;background:none;color:var(--mute,#c9bfb6);font:inherit;padding:14px;margin-top:6px;cursor:pointer;text-decoration:underline}";
  head.appendChild(st);
})();