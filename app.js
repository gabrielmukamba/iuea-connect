const SIGNUP="https://applicants.iuea.ac.ug/";
const PAGES=[["index.html","Home","🏠"],["documentary.html","Documentary","🎬"],["about.html","About IUEA","🎓"],["community.html","Community","💬"],["members.html","Members","🧑‍🎓"],["discover.html","Discover","🔎"],["resources.html","Resources","🧰"],["apply.html","Apply","📝"],["contact.html","Contact","👤"]];
const here=location.pathname.split("/").pop()||"index.html";

// shared styles (menu, footer, icons, animations), built in so pages never flash unstyled
const UI_CSS=`/* IUEA Connect: menu, footer, icons and animations */
html{scroll-behavior:smooth}
body{overflow-x:hidden}
body.noscroll{overflow:hidden}
.progress{position:fixed;top:0;left:0;height:3px;width:100%;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#f5d04c,#ff8a65,#f5d04c);z-index:200;will-change:transform}

/* header + menu button */
.navbar{max-width:1400px}
.menu-btn{display:inline-flex!important;align-items:center;gap:10px;border:0;border-radius:14px;background:var(--gold,#f5d04c);color:#2a0b12;font:inherit;font-weight:800;padding:10px 16px;cursor:pointer;min-height:46px;transition:transform .2s,box-shadow .2s}
.menu-btn:hover{transform:translateY(-2px);box-shadow:0 8px 18px #0006}
.burger{display:grid;gap:4px;width:20px}
.burger i{display:block;height:2.5px;border-radius:2px;background:#2a0b12;transition:transform .3s,opacity .3s,width .3s}
.burger i:nth-child(2){width:14px;margin-left:auto}
.menu-btn:hover .burger i:nth-child(2){width:20px}
@media(min-width:1300px){.menu-btn{display:none!important}.site-header .links{display:flex!important;position:static!important;flex-direction:row!important;background:none!important;padding:0!important;height:auto!important;transform:none!important}}
@media(max-width:1299px){.site-header .links{display:none!important}}

/* side drawer (inside a clipping box, so it can never make the page wider) */
.dr-wrap{position:fixed;inset:0;z-index:150;overflow:hidden;pointer-events:none;visibility:hidden;transition:visibility 0s linear .45s}
.dr-wrap.open{pointer-events:auto;visibility:visible;transition-delay:0s}
.scrim{position:absolute;inset:0;background:#000b;opacity:0;transition:opacity .35s}
.scrim.open{opacity:1}
.drawer{position:absolute;top:0;right:0;bottom:0;width:min(86vw,380px);display:flex;flex-direction:column;gap:8px;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px));
 background:linear-gradient(160deg,#3a0f18 0%,#160b0e 55%,#0d0a0b 100%);border-left:2px solid var(--gold,#f5d04c);border-radius:26px 0 0 26px;box-shadow:-20px 0 50px #000a;
 transform:translateX(105%);transition:transform .45s cubic-bezier(.22,1,.36,1);overflow-y:auto}
.drawer.open{transform:none}
.dr-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:4px}
.dr-head .brand{font-size:1.12rem}
.dr-close{border:0;background:#ffffff14;color:#fff;font-size:1.7rem;width:44px;height:44px;border-radius:50%;cursor:pointer;transition:transform .3s,background .3s}
.dr-close:hover{transform:rotate(90deg);background:#ffffff26}
.dr-links{display:grid;gap:2px}
.dr-links a{display:flex;align-items:center;gap:14px;padding:11px 14px;border-radius:14px;color:#fff;text-decoration:none;font-weight:700;font-size:1.02rem;opacity:0;transform:translateX(30px)}
.drawer.open .dr-links a{opacity:1;transform:none;transition:opacity .4s ease,transform .5s cubic-bezier(.22,1,.36,1),background .2s;transition-delay:calc(var(--i)*45ms + 120ms),calc(var(--i)*45ms + 120ms),0s}
.dr-links a:hover{background:#ffffff14}
.dr-links a.active{background:linear-gradient(90deg,#8f1b2d,#6e1220);box-shadow:inset 3px 0 0 var(--gold,#f5d04c)}
.dr-ic{font-size:1.25rem;width:30px;text-align:center}
.dr-join,.dr-inst{margin-top:4px;text-align:center}
.dr-soc{display:flex;gap:10px;flex-wrap:wrap;margin-top:auto;padding-top:12px}
@media(prefers-reduced-motion:reduce){.drawer,.scrim,.dr-links a{transition:none!important}}

/* footer */
.site-footer .foot-top{display:flex;align-items:center;gap:18px;flex-wrap:wrap}
.site-footer .foot-top img{width:96px;border-radius:14px}
.site-footer .foot-top p{flex:1;min-width:200px;margin:0}
.foot-cols{display:grid;grid-template-columns:repeat(2,1fr);gap:28px 18px;margin:30px 0}
@media(min-width:760px){.foot-cols{grid-template-columns:repeat(4,1fr)}}
.foot-cols h4,.foot-contact h4{color:var(--gold,#f5d04c);margin:0 0 10px;font-size:1rem;letter-spacing:.04em;text-transform:uppercase}
.foot-cols a{display:block;padding:7px 0;color:#e9dfd6;text-decoration:none;position:relative;transition:color .2s,transform .2s}
.foot-cols a:hover{color:var(--gold,#f5d04c);transform:translateX(5px)}
.foot-contact{display:grid;gap:22px;margin-bottom:22px}
@media(min-width:760px){.foot-contact{grid-template-columns:1fr 1fr;align-items:start}}
.foot-contact address{font-style:normal;display:grid;gap:8px;color:#e9dfd6}
.foot-contact address a{color:#fff;text-decoration:none}
.foot-contact iframe{width:100%;height:240px;border:0;border-radius:16px}
.foot-soc{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}

/* social icons */
.soc-row{display:flex;flex-wrap:wrap;gap:14px;margin-top:12px}
.soc{width:54px;height:54px;border-radius:50%;display:inline-grid;place-items:center;background:#1a1214;border:1px solid var(--line,#3a2428);color:var(--gold,#f5d04c);text-decoration:none;transition:transform .25s,background .25s,color .25s,box-shadow .25s,border-color .25s}
.soc svg{width:25px;height:25px;fill:currentColor}
.soc.sm{width:44px;height:44px}.soc.sm svg{width:21px;height:21px}
.soc:hover,.soc:focus-visible{transform:translateY(-6px) scale(1.08);color:#fff;border-color:transparent;box-shadow:0 12px 24px #0009;outline:none}
.soc-instagram:hover{background:radial-gradient(circle at 30% 107%,#fdf497 0,#fd5949 45%,#d6249f 60%,#285aeb 90%)}
.soc-facebook:hover{background:#1877f2}.soc-youtube:hover{background:#f00}.soc-linkedin:hover{background:#0a66c2}
.soc-github:hover{background:#30363d}.soc-whatsapp:hover{background:#25d366}.soc-upwork:hover{background:#14a800}
.soc-pinterest:hover{background:#e60023}.soc-tiktok:hover{background:#000;box-shadow:-3px -3px 0 #25f4ee,3px 3px 0 #fe2c55}
.soc-email:hover,.soc-portfolio:hover{background:var(--gold,#f5d04c);color:#2a0b12}

/* scroll reveal */
.anim .rv{opacity:0;transform:translateY(18px);transition:opacity .5s ease,transform .5s cubic-bezier(.22,1,.36,1);transition-delay:var(--d,0ms)}
.anim .rv.in{opacity:1;transform:none}

/* buttons */
.btn{position:relative;overflow:hidden;transition:transform .25s,box-shadow .25s,background .25s}
.btn:hover{transform:translateY(-3px);box-shadow:0 10px 22px #0006}
.btn::after{content:"";position:absolute;top:0;left:-70%;width:45%;height:100%;background:linear-gradient(100deg,transparent,#ffffff40,transparent);transform:skewX(-20deg);transition:left .6s}
.btn:hover::after{left:130%}
.card,.feature{transition:transform .3s,box-shadow .3s,border-color .3s}
.card:hover,.feature:hover{transform:translateY(-5px);box-shadow:0 16px 30px #0007}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.anim .rv{opacity:1;transform:none}}

/* home page: members joined */
.joined{display:inline-flex;align-items:center;flex-wrap:wrap;gap:14px;margin-top:28px;padding:14px 20px;border:1px solid #ffffff30;border-radius:18px;background:#00000040}
.joined .live{position:relative;width:12px;height:12px;border-radius:50%;background:#3ddc84;flex-shrink:0}
.joined .live::after{content:"";position:absolute;inset:-5px;border-radius:50%;border:2px solid #3ddc84;animation:ping 1.8s ease-out infinite;opacity:0}
@keyframes ping{0%{transform:scale(.6);opacity:.9}100%{transform:scale(1.5);opacity:0}}
.joined .num{font-size:2rem;line-height:1;font-weight:800;color:var(--gold,#f5d04c);margin-right:8px}
.joined .txt{color:#f4efe9}
.joined a{color:var(--gold,#f5d04c);font-weight:800;text-decoration:none}
`;
(function(){const s=document.createElement("style");s.id="ui-css";s.textContent=UI_CSS;document.head.appendChild(s)})();

// ---- social icons ----
const IC={
email:"M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z",
github:"M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.113-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.138 20.161 22 16.416 22 12c0-5.523-4.477-10-10-10z",
portfolio:"M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z",
linkedin:"M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z",
whatsapp:"M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0012.04 2zm5.79 13.56c-.24.68-1.43 1.27-1.96 1.35-.49.07-1.12.13-3.27-.76-2.75-1.13-4.52-3.93-4.66-4.12-.14-.19-1.14-1.52-1.14-2.9 0-1.38.72-2.05.98-2.33.26-.27.56-.34.75-.34.19 0 .38 0 .54.01.17.01.39-.06.61.47.23.56.79 1.93.86 2.07.07.14.12.3.02.49-.1.19-.15.31-.3.49-.15.17-.32.39-.46.53-.16.15-.33.32-.14.65.19.32.85 1.39 1.82 2.26.11.1.2.15.3.15.11 0 .21-.05.28-.12.35-.41.79-.93 1.09-1.24.23-.23.49-.19.75-.09.26.1 1.67.79 1.96.93.29.14.49.21.56.33.07.12.07.7-.17 1.38z",
facebook:"M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c4.56-.93 8-4.96 8-9.75z",
instagram:"M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z",
tiktok:"M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.05 1.62 4.2 1.22 1.4 3 2.2 4.9 2.4v3.9c-1.78-.12-3.48-.77-4.88-1.9-.15-.12-.29-.26-.42-.4-.06.14-.09.3-.09.46v7.1c0 4.29-3.08 8.13-7.39 8.24-4.87.13-8.87-3.84-8.62-8.68.21-4.04 3.66-7.31 7.71-7.27.35 0 .69.03 1.03.09v3.9c-.33-.1-.69-.14-1.04-.13-2.39.04-4.38 2.07-4.29 4.46.09 2.25 1.99 4.04 4.25 3.93 2.19-.1 3.86-1.97 3.86-4.17v-13.2h-.05z",
youtube:"M23.498 6.163a3.003 3.003 0 0 0-2.11-2.11C19.517 3.545 12 3.545 12 3.545s-7.516 0-9.387.507a3.003 3.003 0 0 0-2.11 2.11C0 8.033 0 12 0 12s0 3.967.503 5.837a3.003 3.003 0 0 0 2.11 2.11c1.871.507 9.387.507 9.387.507s7.517 0 9.387-.507a3.003 3.003 0 0 0 2.11-2.11C24 15.967 24 12 24 12s0-3.967-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z",
upwork:"M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z",
pinterest:"M12 2C6.48 2 2 6.48 2 12c0 4.27 2.68 7.91 6.46 9.32-.09-.8-.17-2.03.04-2.91.19-.79 1.24-5.26 1.24-5.26s-.31-.63-.31-1.57c0-1.47.85-2.57 1.91-2.57.9 0 1.34.68 1.34 1.49 0 .91-.58 2.27-.88 3.53-.25 1.05.52 1.91 1.56 1.91 1.87 0 3.31-1.97 3.31-4.82 0-2.52-1.81-4.28-4.4-4.28-3 0-4.76 2.25-4.76 4.58 0 .91.35 1.88.78 2.4.09.11.1.2.07.31-.08.32-.25 1.01-.28 1.15-.04.18-.14.22-.33.13-1.24-.58-2.01-2.4-2.01-3.87 0-3.15 2.29-6.04 6.6-6.04 3.46 0 6.16 2.47 6.16 5.77 0 3.44-2.17 6.21-5.18 6.21-1.01 0-1.97-.53-2.29-1.14 0 0-.5 1.91-.62 2.38-.23.87-.84 1.96-1.25 2.62A10 10 0 0 0 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2z"};
const icon=(k,href,label,cls)=>`<a class="soc soc-${k}${cls?" "+cls:""}" href="${href}"${href.startsWith("mailto:")?"":' target="_blank" rel="noopener"'} aria-label="${label}" title="${label}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg></a>`;
const IUEA_SOC=[["instagram","https://www.instagram.com/iuea_uganda","Instagram"],["facebook","https://www.facebook.com/IUEAUganda","Facebook"],["tiktok","https://www.tiktok.com/@iuea_uganda","TikTok"],["youtube","https://youtube.com/@iuea_uganda","YouTube"],["linkedin","https://www.linkedin.com/school/international-university-of-east-africa-iuea-/","LinkedIn"]];
const PROFILES=[["email","mailto:gabrielmukamba7@gmail.com","Email"],["github","https://github.com/gabrielmukamba","GitHub"],["portfolio","https://sites.google.com/view/gabrielmukambagm/home","Portfolio"],["linkedin","https://www.linkedin.com/in/gabriel-mukamba-80368241a","LinkedIn"],["whatsapp","https://wa.me/256727440898","WhatsApp"],["facebook","https://www.facebook.com/profile.php?id=61573141967189","Facebook"],["instagram","https://www.instagram.com/mukambagabriel","Instagram"],["tiktok","https://www.tiktok.com/@gabrielmukamba3","TikTok"],["youtube","https://www.youtube.com/@Gabrielmukamba3","YouTube"],["upwork","https://www.upwork.com/freelancers/~0152dc1335b1a22940","Upwork"],["pinterest","https://pin.it/5E0O0x1Uh","Pinterest"]];
const socialIcons=(cls)=>IUEA_SOC.map(([k,h,l])=>icon(k,h,l,cls)).join("");

// ---- header, side menu, footer ----
const navLinks=PAGES.map(([h,t])=>`<li><a href="${h}" class="${h===here?"active":""}">${t}</a></li>`).join("");
document.body.insertAdjacentHTML("afterbegin",`<div class="progress" id="prog"></div>
<header class="site-header"><nav class="navbar">
<a class="brand" href="index.html"><img src="images/iuea-logo.png" alt="IUEA logo" onerror="this.style.display='none'">IUEA Connect</a>
<ul class="links">${navLinks}<li><a class="join" href="${SIGNUP}" target="_blank" rel="noopener">Join IUEA</a></li></ul>
<button class="menu-btn" id="menuBtn" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="drawer"><span class="burger"><i></i><i></i><i></i></span><span>Menu</span></button>
</nav></header>
<div class="dr-wrap" id="drWrap"><div class="scrim" id="scrim"></div>
<aside class="drawer" id="drawer" aria-hidden="true" aria-label="Main menu">
<div class="dr-head"><a class="brand" href="index.html"><img src="images/iuea-logo.png" alt="" onerror="this.style.display='none'">IUEA Connect</a><button class="dr-close" id="drClose" type="button" aria-label="Close menu">&times;</button></div>
<nav class="dr-links">${PAGES.map(([h,t,i],n)=>`<a href="${h}" style="--i:${n}" class="${h===here?"active":""}"><span class="dr-ic">${i}</span>${t}</a>`).join("")}</nav>
<a class="btn alt dr-join" href="${SIGNUP}" target="_blank" rel="noopener">Join IUEA</a>
<a class="btn ghost dr-inst" href="install.html">📲 Install the app</a>
<div class="dr-soc">${socialIcons("sm")}</div></aside></div>`);
(function(){
  const d=document.getElementById("drawer"),s=document.getElementById("scrim"),b=document.getElementById("menuBtn");
  const w=document.getElementById("drWrap");const set=o=>{w.classList.toggle("open",o);d.classList.toggle("open",o);s.classList.toggle("open",o);document.body.classList.toggle("noscroll",o);b.setAttribute("aria-expanded",o);d.setAttribute("aria-hidden",!o);if(o)setTimeout(()=>{const a=d.querySelector(".dr-links a");a&&a.focus()},350);else b.focus()};
  b.onclick=()=>set(true);s.onclick=()=>set(false);document.getElementById("drClose").onclick=()=>set(false);
  d.addEventListener("click",e=>{if(e.target.closest("a"))set(false)});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&d.classList.contains("open"))set(false)});
  matchMedia("(min-width:1300px)").addEventListener("change",e=>{if(e.matches)set(false)});
})();

const FOOT=(t,items)=>`<div><h4>${t}</h4>${items.map(([h,l,ext])=>`<a href="${h}"${ext?' target="_blank" rel="noopener"':""}>${l}</a>`).join("")}</div>`;
document.body.insertAdjacentHTML("beforeend",`<footer class="site-footer"><div class="wrap">
<div class="foot-top"><img src="images/iuea-logo.png" alt="IUEA logo" onerror="this.style.display='none'"><p>Kampala · Science, Business, Engineering &amp; Law.</p>
<a class="btn alt" href="${SIGNUP}" target="_blank" rel="noopener">Join IUEA</a><a class="btn ghost" href="mailto:info@iuea.ac.ug">Request Info</a></div>
<div class="foot-cols">
${FOOT("Explore",[["index.html","Home"],["documentary.html","Documentary"],["about.html","About IUEA"],["install.html","Install app"]])}
${FOOT("Community",[["community.html","Community chat"],["members.html","Members"],["discover.html","Discover"],["https://gabrielmukamba.github.io/iuea-equal/","IUEA EQUAL",1]])}
${FOOT("University",[["about.html#faculties","Faculties"],["apply.html","Apply"],["resources.html","Resources"],["https://iuea.ac.ug","IUEA website",1],["https://vote.iuea.ac.ug/vote","IUEA Ballot",1]])}
${FOOT("More",[["contact.html","Contact"],["privacy.html","Privacy"]])}
</div>
<div class="foot-contact"><div><h4>Contact</h4><address>Plot No. 11/13, Kansanga Ggaba Rd, P.O. Box 23332, Kampala, Uganda
<a href="tel:+256703722300">+256 703 722 300</a><a href="tel:800330330">Toll-Free 800 330 330</a><a href="mailto:info@iuea.ac.ug">info@iuea.ac.ug</a></address>
<div class="foot-soc">${socialIcons("sm")}</div></div>
<div><h4>Find us</h4><iframe title="IUEA map" loading="lazy" src="https://www.google.com/maps?q=International+University+of+East+Africa+Kansanga&output=embed"></iframe></div></div></div>
<p class="copy">&copy; 2026 IUEA Connect · Not an official IUEA system.<br>Designed and created by <a href="contact.html" style="color:var(--gold)">Gabriel Mukamba</a></p></footer>`);

// Official profiles on the contact page become icon buttons; other social links become icons too
document.querySelectorAll(".social-container").forEach(c=>{c.className="social-container soc-row";c.innerHTML=PROFILES.map(([k,h,l])=>icon(k,h,l)).join("")});
(function(){
  const map=[["instagram.com","instagram"],["facebook.com","facebook"],["tiktok.com","tiktok"],["youtube.com","youtube"],["linkedin.com","linkedin"],["github.com","github"],["upwork.com","upwork"],["pinterest.com","pinterest"],["pin.it","pinterest"],["wa.me","whatsapp"]];
  document.querySelectorAll(".social-pills a[href^=http]:not(.soc)").forEach(a=>{
    let h="";try{h=new URL(a.href).hostname}catch{}
    const m=map.find(([d])=>h===d||h.endsWith("."+d));if(!m)return;
    const label=a.textContent.trim()||m[1];a.className="soc soc-"+m[1];a.setAttribute("aria-label",label);a.title=label;
    a.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[m[1]]}"/></svg>`;
    if(a.parentElement)a.parentElement.classList.add("soc-row");
  });
})();

// ---- reading progress bar and scroll animations ----
(function(){
  const p=document.getElementById("prog");let tick=false;
  const upd=()=>{tick=false;const h=document.documentElement;const m=h.scrollHeight-h.clientHeight;p.style.transform="scaleX("+(m>0?Math.min(1,h.scrollTop/m):0)+")"};
  addEventListener("scroll",()=>{if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});upd();
  if(matchMedia("(prefers-reduced-motion: reduce)").matches||!("IntersectionObserver" in window))return;
  document.documentElement.classList.add("anim");
  const sel=".card:not(.post):not(.userbar),.feature,.stack>div,.feat,.how,.mcard,.sec-head,.page-hero .wrap>*,.hero .wrap>*,section>.wrap>h2,.watchbar,.cta,.founder,.steps li";
  const els=[...document.querySelectorAll(sel)].filter(e=>!e.closest("[hidden]")&&!e.closest(".chat")&&!e.closest(".drawer")&&!e.closest("footer")&&!e.closest("header"));
  const io=new IntersectionObserver(en=>en.forEach(x=>{if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target)}}),{threshold:.1,rootMargin:"0px 0px -30px 0px"});
  els.forEach(e=>{const sib=[...e.parentElement.children].indexOf(e);e.style.setProperty("--d",Math.min(sib,8)*70+"ms");e.classList.add("rv");io.observe(e)});
})();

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
  document.addEventListener("focusin",e=>{if(pill&&e.target.matches&&e.target.matches("input,textarea,select"))pill.style.display="none"});
  document.addEventListener("focusout",()=>{if(pill)pill.style.display=""});
  window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e;document.dispatchEvent(new Event("iuea-installable"));showPill()});
  window.addEventListener("appinstalled",()=>{deferred=null;hidePill();document.dispatchEvent(new Event("iuea-installed"))});
  if(ios)showPill();
  const st=document.createElement("style");
  st.textContent=".install-pill{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:60;display:flex;align-items:center;background:var(--gold,#f5d04c);border-radius:30px;box-shadow:0 8px 24px #000a;overflow:hidden}"
  +".install-pill button{border:0;background:none;color:#2a0b12;font:inherit;font-weight:800;cursor:pointer;padding:12px 16px;min-height:46px}.install-pill .ip-x{padding:12px 14px 12px 4px;font-size:1.2rem}"
  +".ios-sheet{position:fixed;inset:0;z-index:300;background:#000b;display:flex;align-items:flex-end;justify-content:center}"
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
