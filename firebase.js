import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,updateProfile,sendEmailVerification,sendPasswordResetEmail} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,collection,doc,addDoc,setDoc,deleteDoc,updateDoc,arrayUnion,arrayRemove,query,orderBy,limit,onSnapshot,serverTimestamp,getCountFromServer} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {getMessaging,getToken,deleteToken,isSupported} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js";

const CONFIG={
  apiKey:"AIzaSyDMPGj-SB45jYeCiosKRd1TJKzq-VQZZp0",
  authDomain:"iuea-equal.firebaseapp.com",
  projectId:"iuea-equal",
  storageBucket:"iuea-equal.firebasestorage.app",
  messagingSenderId:"194358711293",
  appId:"1:194358711293:web:aee6026e409a734e02ff94"
};
// Photo, video, document, voice and profile picture uploads (Cloudinary). Keep your own values here.
const CLOUD={name:"rjjzbgbm",preset:"iuea_connect"};
const mediaReady=CLOUD.name!=="PASTE_CLOUD_NAME";
// Notifications. VAPID = Firebase "Web Push certificates" public key. NOTIFY_URL = your Cloudflare notifications Worker address.
const VAPID="BB3t7vM5RCqVK3ofAZLMsrejaQsGNGR2mQpVRYL4HH8TaygWJSrScq39u5mrVI_lyD1B3_1TixdoPP-P2ChaQbw";
const NOTIFY_URL="https://iuea-notify.gabrielmukamba7.workers.dev";
const pushReady=VAPID!=="PASTE_VAPID_KEY"&&NOTIFY_URL!=="PASTE_NOTIFY_URL";

const app=initializeApp(CONFIG),auth=getAuth(app),db=getFirestore(app);
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const say=(id,t)=>{const e=$(id);if(e){e.textContent=t;e.hidden=false}};
const cloudOk=u=>typeof u==="string"&&u.startsWith("https://res.cloudinary.com/");
const httpsOk=u=>typeof u==="string"&&/^https:\/\//i.test(u);
const ago=ts=>{if(!ts)return"just now";const s=Math.max(0,Date.now()/1000-ts.seconds);if(s<60)return"just now";if(s<3600)return Math.floor(s/60)+" min ago";if(s<86400)return Math.floor(s/3600)+" h ago";return new Date(ts.seconds*1000).toLocaleDateString()};
const ERR={"auth/email-already-in-use":"That email is already registered. Try logging in.","auth/invalid-credential":"Wrong email or password.","auth/wrong-password":"Wrong email or password.","auth/user-not-found":"Wrong email or password.","auth/weak-password":"The password must have at least 6 characters.","auth/invalid-email":"Please enter a valid email address.","auth/operation-not-allowed":"Email sign-in is not switched on yet.","auth/too-many-requests":"Too many attempts. Please wait and try again.","auth/network-request-failed":"No internet connection."};
const fe=e=>ERR[e.code]||"Something went wrong. Please try again.";
const myName=()=>((auth.currentUser&&auth.currentUser.displayName)||"Member").slice(0,40);
const photoOf=u=>u&&cloudOk(u.photoURL)?u.photoURL:"";
const avatar=(name,photo,size)=>cloudOk(photo)
  ?`<img class="av ${size||""}" src="${esc(photo)}" alt="" loading="lazy">`
  :`<span class="av ${size||""}">${esc(((name||"?").trim().charAt(0)||"?").toUpperCase())}</span>`;

const FACULTIES=["Engineering","Science and Technology","Business and Management","Law","Foundation / Higher Education Certificate","Other"];
["suFaculty","pfFaculty"].forEach(id=>{const s=$(id);if(s)s.innerHTML='<option value="">Faculty (optional)</option>'+FACULTIES.map(f=>`<option>${f}</option>`).join("")});
let myProfile={},pendingPhoto="",unsubProfile=null,unsubMembers=null,allProfiles=[],signingUp=false;
let groups=[],unsubGroups=null;
let user=null,posts=[],unsubChat=null,panelTab="emoji";
const unsubs={};
const EMOJI="😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 😉 😍 🥰 😘 😎 🤩 🥳 🤔 😮 😢 😭 😡 🙏 👍 👎 👏 🙌 💪 🔥 ❤️ 💯 🎉 🎓 📚 💡 🚀 ✅ ⭐ 🇺🇬 🇨🇩 🌍 🤝 😴 🤗 😜 🙈 🎶 ⚽ ☕ 🍕".split(" ");
const STICKERS="🎉 👍 ❤️ 😂 🔥 🙏 🎓 🚀 💡 👏 😎 🥳 😍 💯 🤝 🌍".split(" ");

// Uploads
async function upload(file,fname){
  if(file.size>25*1024*1024)throw new Error("big");
  const fd=new FormData();fd.append("file",file,fname||file.name||"file");fd.append("upload_preset",CLOUD.preset);
  const r=await fetch(`https://api.cloudinary.com/v1_1/${CLOUD.name}/auto/upload`,{method:"POST",body:fd});
  if(!r.ok)throw new Error("upload");
  return (await r.json()).secure_url;
}
async function shrink(file,size){
  const bmp=await createImageBitmap(file);
  const s=Math.min(bmp.width,bmp.height),sx=(bmp.width-s)/2,sy=(bmp.height-s)/2;
  const c=document.createElement("canvas");c.width=c.height=size;
  c.getContext("2d").drawImage(bmp,sx,sy,s,s,0,0,size,size);
  return await new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error("image")),"image/jpeg",0.85));
}
async function uploadAvatar(file){
  if(!file.type.startsWith("image/"))throw new Error("type");
  return upload(await shrink(file,256),"avatar.jpg");
}

// Member counter
if($("memberCount")){
  const loadCount=async()=>{try{const s=await getCountFromServer(collection(db,"members"));$("memberCount").textContent=s.data().count}catch{$("memberCount").textContent="–"}};
  window.refreshMembers=loadCount;loadCount();setInterval(loadCount,30000);
}

// Join, log in, sign out
if($("signupForm")){
  document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{const s=b.dataset.tab==="signup";$("signupForm").hidden=!s;$("loginForm").hidden=s;
    document.querySelectorAll("[data-tab]").forEach(x=>x.className="btn "+(x===b?"alt":"ghost"));$("authMsg").hidden=true});
  $("suPhoto").addEventListener("change",e=>{$("suPhotoName").textContent=e.target.files[0]?e.target.files[0].name:""});
  $("signupForm").addEventListener("submit",async e=>{
    e.preventDefault();const btn=e.target.querySelector("button[type=submit]");btn.disabled=true;signingUp=true;
    try{
      const c=await createUserWithEmailAndPassword(auth,$("suEmail").value.trim(),$("suPass").value);
      let photo="",note="";
      const f=$("suPhoto").files[0];
      if(f){
        if(!mediaReady)note=" Photo uploads are being set up, so you can add your photo later.";
        else{try{photo=await uploadAvatar(f)}catch{note=" Your photo could not be uploaded. You can add it later."}}
      }
      const nm=$("suName").value.trim().slice(0,40);
      await updateProfile(c.user,photo?{displayName:nm,photoURL:photo}:{displayName:nm});
      try{await setDoc(doc(db,"members",c.user.uid),{ts:serverTimestamp()})}catch{}
      try{await setDoc(doc(db,"profiles",c.user.uid),{name:nm,photo,faculty:$("suFaculty").value,bio:"",ts:serverTimestamp()})}catch{}
      sendEmailVerification(c.user).catch(()=>{});
      user=auth.currentUser;paintAuth();if(window.refreshMembers)window.refreshMembers();
      say("authMsg","Welcome! We sent a verification link to your email."+note);
    }catch(err){say("authMsg",fe(err))}
    signingUp=false;btn.disabled=false});
  $("loginForm").addEventListener("submit",async e=>{
    e.preventDefault();const btn=e.target.querySelector("button");btn.disabled=true;
    try{await signInWithEmailAndPassword(auth,$("liEmail").value.trim(),$("liPass").value);$("authMsg").hidden=true}
    catch(err){say("authMsg",fe(err))}
    btn.disabled=false});
  $("forgot").addEventListener("click",async e=>{
    e.preventDefault();const m=$("liEmail").value.trim();
    if(!m)return say("authMsg","Type your email above first, then press Forgot password.");
    try{await sendPasswordResetEmail(auth,m);say("authMsg","Password reset link sent. Check your email.")}catch(err){say("authMsg",fe(err))}});
  $("signOutBtn").addEventListener("click",()=>signOut(auth));
  const fillForm=()=>{$("pfName").value=user.displayName||"";$("pfFaculty").value=myProfile.faculty||"";$("pfBio").value=myProfile.bio||"";pendingPhoto="";$("pfAvatar").innerHTML=avatar(user.displayName||user.email,photoOf(user),"xl")};
  $("editProfileBtn").onclick=()=>{const f=$("profileForm");f.hidden=!f.hidden;if(!f.hidden&&user)fillForm();$("profileMsg").hidden=true};
  $("profilePhoto").addEventListener("change",async e=>{
    const f=e.target.files[0];e.target.value="";if(!f||!user)return;
    if(!mediaReady)return say("profileMsg","Photo uploads are being set up. Please check back soon.");
    say("profileMsg","Uploading your photo...");
    try{pendingPhoto=await uploadAvatar(f);$("pfAvatar").innerHTML=avatar($("pfName").value,pendingPhoto,"xl");say("profileMsg","Photo ready. Press Save profile.")}
    catch(err){say("profileMsg",err.message==="type"?"Please choose an image file.":"Could not upload your photo. Please try again.")}});
  $("profileForm").addEventListener("submit",async e=>{
    e.preventDefault();if(!user)return;
    const btn=e.target.querySelector("button[type=submit]");btn.disabled=true;
    const name=$("pfName").value.trim().slice(0,40),faculty=$("pfFaculty").value,bio=$("pfBio").value.trim().slice(0,160),photo=pendingPhoto||photoOf(user);
    if(!name){btn.disabled=false;return}
    try{
      await updateProfile(auth.currentUser,photo?{displayName:name,photoURL:photo}:{displayName:name});
      await setDoc(doc(db,"profiles",user.uid),{name,photo,faculty,bio,ts:serverTimestamp()});
      user=auth.currentUser;pendingPhoto="";paintAuth();$("profileForm").hidden=true;say("profileMsg","Profile saved!");
    }catch(err){say("profileMsg","Could not save your profile. Please try again.")}
    btn.disabled=false});
}
const needJoin=()=>{say("authMsg","Please create an account or log in to continue.");const j=$("join");if(j){j.hidden=false;j.scrollIntoView({behavior:"smooth"})}};

onAuthStateChanged(auth,u=>{user=u;paintAuth()});
function paintAuth(){
  if($("join"))$("join").hidden=!!user;
  if($("joinBox"))$("joinBox").hidden=!!user;
  if($("userBar")){$("userBar").hidden=!user;
    if(user){$("userName").textContent=user.displayName||user.email;$("userFaculty").textContent=myProfile.faculty||"";$("myAvatar").innerHTML=avatar(user.displayName||user.email,photoOf(user),"xl")}}
  if($("chatGate"))$("chatGate").hidden=!!user;
  if($("memGate"))$("memGate").hidden=!!user;
  if($("memBox"))$("memBox").hidden=!user;
  if($("notifCard")){$("notifCard").hidden=!user;if(user)paintNotif()}
  if(user){startChat();startProfile();startMembers();startGroups()}else{stopChat();stopProfile();stopMembers();stopGroups()}
  drawFeed();
}
function startProfile(){
  if(unsubProfile||!user)return;
  const uid=user.uid;
  unsubProfile=onSnapshot(doc(db,"profiles",uid),s=>{
    if(s.exists()){myProfile=s.data();if($("userFaculty"))$("userFaculty").textContent=myProfile.faculty||"";return}
    if(signingUp||s.metadata.fromCache)return;
    myProfile={};
    setDoc(doc(db,"profiles",uid),{name:myName(),photo:photoOf(auth.currentUser),faculty:"",bio:"",ts:serverTimestamp()}).catch(()=>{});
  },()=>{});
}
function stopProfile(){if(unsubProfile){unsubProfile();unsubProfile=null}myProfile={}}
function startMembers(){
  if(unsubMembers||!$("memList"))return;
  unsubMembers=onSnapshot(query(collection(db,"profiles"),orderBy("ts","desc"),limit(300)),snap=>{
    allProfiles=snap.docs.map(d=>({id:d.id,...d.data({serverTimestamps:"estimate"})}));drawMembers()},
    ()=>{$("memList").innerHTML="<p>Could not load members right now.</p>"});
}
function stopMembers(){if(unsubMembers){unsubMembers();unsubMembers=null}allProfiles=[];if($("memList"))$("memList").innerHTML=""}
function drawMembers(){
  const q=(($("memSearch")&&$("memSearch").value)||"").trim().toLowerCase();
  const rows=allProfiles.filter(p=>!q||(p.name||"").toLowerCase().includes(q)||(p.faculty||"").toLowerCase().includes(q));
  $("memCountText").textContent=rows.length+(rows.length===1?" member":" members");
  $("memList").innerHTML=rows.length?rows.map(p=>`<div class="mcard">${avatar(p.name,p.photo,"xl")}<b>${esc(p.name||"Member")}</b>${p.faculty?`<span class="tag">${esc(p.faculty)}</span>`:""}${p.bio?`<p>${esc(p.bio)}</p>`:""}${user&&p.id===user.uid?"<small>This is you</small>":""}</div>`).join(""):"<p>No members found.</p>";
}
if($("memSearch"))$("memSearch").addEventListener("input",drawMembers);

// Study groups
function startGroups(){
  if(unsubGroups||!$("grpList"))return;
  unsubGroups=onSnapshot(query(collection(db,"connect_groups"),orderBy("ts","desc"),limit(50)),snap=>{
    groups=snap.docs.map(d=>({id:d.id,...d.data({serverTimestamps:"estimate"})}));drawGroups()},
    ()=>{$("grpList").innerHTML="<p>Could not load study groups right now.</p>"});
}
function stopGroups(){if(unsubGroups){unsubGroups();unsubGroups=null}groups=[];drawGroups()}
function drawGroups(){
  const box=$("grpList");if(!box)return;
  if(!user){box.innerHTML="<p>Log in to see and join study groups.</p>";return}
  if(!groups.length){box.innerHTML="<p>No study groups yet. Start the first one!</p>";return}
  box.innerHTML=groups.map(g=>{
    const n=(g.joinedBy||[]).length,joined=(g.joinedBy||[]).includes(user.uid),mine=g.uid===user.uid;
    return `<div class="card top" data-gid="${esc(g.id)}"><span class="tag">${esc(g.faculty)}</span><h3>${esc(g.title)}</h3>${g.body?`<p>${esc(g.body)}</p>`:""}
<p style="display:flex;align-items:center;gap:8px">${avatar(g.name,g.photo,"sm")}<b>${esc(g.name)}</b></p>${g.contact?`<p>📞 ${esc(g.contact)}</p>`:""}
<p><b>${n}</b> ${n===1?"member":"members"}</p>
<div style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" class="btn ${joined?"ghost":"alt"} sm gjoin">${joined?"Leave group":"Join group"}</button>${mine?'<button type="button" class="btn ghost sm gdel">Delete</button>':""}</div></div>`}).join("");
}
if($("grpList")){
  drawGroups();
  $("grpList").addEventListener("click",async e=>{
    const c=e.target.closest("[data-gid]");if(!c||!user)return;const id=c.dataset.gid;
    if(e.target.closest(".gjoin")){
      const g=groups.find(x=>x.id===id),joined=(g.joinedBy||[]).includes(user.uid);
      try{await updateDoc(doc(db,"connect_groups",id),{joinedBy:joined?arrayRemove(user.uid):arrayUnion(user.uid)})}catch{}
    }else if(e.target.closest(".gdel")){
      if(confirm("Delete this study group?"))deleteDoc(doc(db,"connect_groups",id)).catch(()=>{});
    }});
}
if($("grpForm")){
  $("grpForm").addEventListener("submit",async e=>{
    e.preventDefault();if(!user)return needJoin();
    const btn=e.target.querySelector("button[type=submit]");btn.disabled=true;
    try{
      await addDoc(collection(db,"connect_groups"),{uid:user.uid,name:myName(),photo:photoOf(user),faculty:$("gFaculty").value,title:$("gTitle").value.trim().slice(0,100),body:$("gBody").value.trim().slice(0,300),contact:$("gContact").value.trim().slice(0,120),joinedBy:[user.uid],ts:serverTimestamp()});
      e.target.reset();say("grpMsg","Study group created!");
    }catch(err){say("grpMsg","Could not create the group. Please try again.")}
    btn.disabled=false});
}

// ---------- Notifications (push) ----------
const PUSH_KEY="iueaPushToken",PREF_KEY="iueaPushPrefs";
const getPrefs=()=>{try{return Object.assign({chat:true,posts:true},JSON.parse(localStorage.getItem(PREF_KEY)||"{}"))}catch{return{chat:true,posts:true}}};
const pushToken=()=>("Notification" in window&&Notification.permission==="granted")?(localStorage.getItem(PUSH_KEY)||""):"";
function paintNotif(){
  if(!$("notifBtn"))return;
  const on=!!pushToken(),p=getPrefs();
  $("notifBtn").textContent=on?"Turn off notifications":"Turn on notifications";
  $("notifInfo").textContent=on?"Notifications are on for this device.":"Get alerts for new chat messages and projects, even when IUEA Connect is closed.";
  $("ntChat").checked=p.chat;$("ntPosts").checked=p.posts;
}
async function callNotify(path,body){
  const r=await fetch(NOTIFY_URL.replace(/\/$/,"")+path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  if(!r.ok)throw new Error("notify "+r.status);
}
async function enablePush(){
  const I=window.iueaInstall||{};
  if(!pushReady)return say("notifMsg","Notifications are being set up. Please check back soon.");
  if(I.isIOS&&!(I.isStandalone&&I.isStandalone()))return say("notifMsg","On iPhone, install the app first: Share, then Add to Home Screen. Open IUEA Connect from your home screen and turn notifications on there.");
  try{
    if(!("serviceWorker" in navigator)||!("Notification" in window)||!(await isSupported()))return say("notifMsg","This browser does not support notifications.");
    const perm=await Notification.requestPermission();
    if(perm!=="granted")return say("notifMsg","Notifications are blocked. Allow them in your browser or phone settings, then try again.");
    const reg=await navigator.serviceWorker.ready;
    const token=await getToken(getMessaging(app),{vapidKey:VAPID,serviceWorkerRegistration:reg});
    if(!token)return say("notifMsg","Could not turn notifications on. Please try again.");
    const p={chat:$("ntChat").checked,posts:$("ntPosts").checked};
    await callNotify("/subscribe",{token,add:Object.keys(p).filter(k=>p[k]),remove:Object.keys(p).filter(k=>!p[k])});
    localStorage.setItem(PUSH_KEY,token);localStorage.setItem(PREF_KEY,JSON.stringify(p));
    say("notifMsg","Notifications are on!");paintNotif();
  }catch(e){say("notifMsg","Could not turn notifications on. Please try again.")}
}
async function disablePush(){
  const token=localStorage.getItem(PUSH_KEY);
  try{if(token)await callNotify("/subscribe",{token,remove:["chat","posts"]})}catch{}
  try{await deleteToken(getMessaging(app))}catch{}
  localStorage.removeItem(PUSH_KEY);say("notifMsg","Notifications are off.");paintNotif();
}
if($("notifBtn")){
  $("notifBtn").addEventListener("click",()=>pushToken()?disablePush():enablePush());
  ["ntChat","ntPosts"].forEach(id=>$(id).addEventListener("change",async()=>{
    const p={chat:$("ntChat").checked,posts:$("ntPosts").checked};localStorage.setItem(PREF_KEY,JSON.stringify(p));
    const token=pushToken();if(!token)return;
    try{await callNotify("/subscribe",{token,add:Object.keys(p).filter(k=>p[k]),remove:Object.keys(p).filter(k=>!p[k])});say("notifMsg","Saved.")}catch{say("notifMsg","Could not save. Please try again.")}}));
}
// Tell the server a new message or post exists so it can alert everyone who turned notifications on
const alertOthers=(kind,id)=>{if(pushReady)callNotify("/notify",{kind,id}).catch(()=>{})};

// ---------- Community chat (WhatsApp style) ----------
const COLORS=["#f5d04c","#ff8a65","#4dd0e1","#ba68c8","#81c784","#ff80ab","#64b5f6","#ffb74d","#a1887f","#90a4ae"];
const colorOf=id=>{let h=0;for(const c of String(id||""))h=(h*31+c.charCodeAt(0))>>>0;return COLORS[h%COLORS.length]};
const clock=ts=>ts?new Date(ts.seconds*1000).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}):"";
const dayKey=ts=>ts?new Date(ts.seconds*1000).toDateString():"";
const dayLabel=ts=>{const d=new Date(ts.seconds*1000),t=new Date(),y=new Date();y.setDate(t.getDate()-1);
  return d.toDateString()===t.toDateString()?"Today":d.toDateString()===y.toDateString()?"Yesterday":d.toLocaleDateString([],{day:"numeric",month:"long",year:"numeric"})};
const durText=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0");
const preview=m=>m.type==="image"?"📷 Photo":m.type==="video"?"🎥 Video":m.type==="file"?"📄 "+(m.fname||"Document"):m.type==="location"?"📍 Location":m.type==="audio"?"🎤 Voice message":m.type==="sticker"?(m.text||"Sticker"):String(m.text||"");
let chatRows=[],replyTo=null,seen=new Set(),unseen=0,firstLoad=true;

function bodyOf(m){
  if(m.type==="sticker")return `<div class="sticker">${esc(m.text)}</div>`;
  if(m.type==="image"&&cloudOk(m.url))return `<a href="${esc(m.url)}" target="_blank" rel="noopener"><img class="media" src="${esc(m.url)}" alt="Photo" loading="lazy"></a>`;
  if(m.type==="video"&&cloudOk(m.url))return `<video class="media" src="${esc(m.url)}" controls preload="metadata" playsinline></video>`;
  if(m.type==="audio"&&cloudOk(m.url))return `<audio controls preload="none"><source src="${esc(m.url)}"><source src="${esc(m.url.replace(/\.[a-z0-9]+$/i,".mp3"))}"></audio>${m.dur?`<small>${durText(m.dur)}</small>`:""}`;
  if(m.type==="file"&&cloudOk(m.url))return `<a class="filecard" href="${esc(m.url)}" target="_blank" rel="noopener">📄 ${esc(m.fname||"Document")}<em>Tap to open</em></a>`;
  if(m.type==="location"&&typeof m.lat==="number"&&typeof m.lng==="number")return `<a class="filecard" href="https://www.google.com/maps?q=${m.lat},${m.lng}" target="_blank" rel="noopener">📍 Shared location<em>Open in Maps</em></a>`;
  return esc(m.text||"");
}
function rowHTML(m,prev){
  const me=user&&m.uid===user.uid,stk=m.type==="sticker";
  const first=!prev||prev.uid!==m.uid||dayKey(prev.ts)!==dayKey(m.ts)||(m.ts&&prev.ts&&m.ts.seconds-prev.ts.seconds>300);
  const q=m.reply?`<div class="quote" data-q="${esc(m.reply.id)}">${cloudOk(m.reply.thumb)?`<img src="${esc(m.reply.thumb)}" alt="">`:""}<div><b style="color:${colorOf(m.reply.name)}">${esc(m.reply.name)}</b><span>${esc(m.reply.text)}</span></div></div>`:"";
  const tick=me?`<span class="tick${m._pending?"":" ok"}">${m._pending?"🕓":"✓✓"}</span>`:"";
  const av=me?"":`<div class="av-col">${first?avatar(m.name,m.photo,"md"):""}</div>`;
  const head=(!me&&first)?`<span class="sender" style="color:${colorOf(m.uid)}">${esc(m.name)}</span>`:"";
  const canCopy=m.type==="text";
  return `<div class="row ${me?"me":"other"}${first?" first":""}${stk?" stk":""}" data-id="${esc(m.id)}">${av}<div class="bub">${head}${m.fwd?'<span class="fwd">↪ Forwarded</span>':""}${q}${bodyOf(m)}<span class="meta">${clock(m.ts)} ${tick}</span>
<div class="acts"><button type="button" data-a="reply">↩ Reply</button><button type="button" data-a="fwd">↪ Forward</button>${canCopy?'<button type="button" data-a="copy">⧉ Copy</button>':""}${me?'<button type="button" data-a="del">🗑 Delete</button>':""}</div></div></div>`;
}
function drawChat(){
  const box=$("chatBox");if(!box)return;
  const near=box.scrollHeight-box.scrollTop-box.clientHeight<140;
  let html="",prev=null;
  for(const m of chatRows){
    if(!prev||dayKey(prev.ts)!==dayKey(m.ts))html+=`<div class="day">${m.ts?dayLabel(m.ts):""}</div>`;
    html+=rowHTML(m,prev);prev=m;
  }
  box.innerHTML=html||"<p>No messages yet. Say hello!</p>";
  const names=[];for(let i=chatRows.length-1;i>=0&&names.length<4;i--){const n=chatRows[i].name;if(n&&!names.includes(n))names.push(n)}
  if($("chatSub"))$("chatSub").textContent=names.length?names.join(", ")+(names.length>=4?"…":""):"Be the first to say hello";
  if(firstLoad||near){box.scrollTop=box.scrollHeight;unseen=0}
  firstLoad=false;paintBottomBtn();
}
function paintBottomBtn(){
  const box=$("chatBox"),b=$("toBottom");if(!box||!b)return;
  const far=box.scrollHeight-box.scrollTop-box.clientHeight>220;
  b.hidden=!far;$("newCount").hidden=!unseen;$("newCount").textContent=unseen||"";
}
function startChat(){
  const box=$("chatBox");if(!box||unsubChat)return;
  firstLoad=true;seen=new Set();unseen=0;
  unsubChat=onSnapshot(query(collection(db,"connect_chat"),orderBy("ts","desc"),limit(150)),snap=>{
    chatRows=snap.docs.map(d=>({id:d.id,...d.data({serverTimestamps:"estimate"}),_pending:d.metadata.hasPendingWrites})).reverse();
    const fresh=chatRows.filter(r=>!seen.has(r.id)&&user&&r.uid!==user.uid).length;
    if(seen.size&&fresh)unseen+=fresh;
    chatRows.forEach(r=>seen.add(r.id));drawChat()},
    ()=>{box.innerHTML="<p>Could not load the chat right now.</p>"});
}
function stopChat(){if(unsubChat){unsubChat();unsubChat=null}chatRows=[];const b=$("chatBox");if(b)b.innerHTML=""}

let last=0;
async function sendMsg(data){
  if(!user){needJoin();return false}
  if(Date.now()-last<1000){say("chatErr","Please wait a moment before sending again.");return false}
  last=Date.now();
  try{
    const payload={uid:user.uid,name:myName(),photo:photoOf(user),...data,ts:serverTimestamp()};
    if(replyTo){payload.reply=replyTo;}
    const ref=await addDoc(collection(db,"connect_chat"),payload);
    clearReply();$("chatErr").hidden=true;alertOthers("chat",ref.id);return true;
  }catch(e){say("chatErr","Message not sent. Please try again.");return false}
}
function clearReply(){replyTo=null;if($("replyBar"))$("replyBar").hidden=true}
function setReply(m){
  replyTo={id:m.id,name:m.name||"Member",text:preview(m).slice(0,90),thumb:m.type==="image"&&cloudOk(m.url)?m.url:""};
  $("replyName").textContent=replyTo.name;$("replyText").textContent=replyTo.text;$("replyBar").hidden=false;$("chatText").focus();
}
const kindOf=f=>f.type.startsWith("image/")?"image":f.type.startsWith("video/")?"video":"file";
async function sendFile(f){
  if(!user)return needJoin();
  if(!mediaReady)return say("chatErr","Photo, video and document sharing is being set up.");
  say("chatErr","Uploading...");
  try{const url=await upload(f);await sendMsg({type:kindOf(f),url,fname:f.name.slice(0,120)})}
  catch(e){say("chatErr",e.message==="big"?"That file is larger than 25 MB.":"Upload failed. Please try again.")}
}
function sendLocation(){
  if(!navigator.geolocation)return say("chatErr","Location is not available on this device.");
  if(!confirm("Share your current location with everyone in the chat?"))return;
  navigator.geolocation.getCurrentPosition(p=>sendMsg({type:"location",lat:+p.coords.latitude.toFixed(5),lng:+p.coords.longitude.toFixed(5)}),
    ()=>say("chatErr","Could not get your location. Please allow location access."),{enableHighAccuracy:true,timeout:10000});
}

// Voice messages
let rec=null,recChunks=[],recStart=0,recTimer=null,recStream=null;
async function startRec(){
  if(!user)return needJoin();
  if(!mediaReady)return say("chatErr","Voice messages need the file upload setup (Cloudinary).");
  if(!navigator.mediaDevices||!window.MediaRecorder)return say("chatErr","Voice messages are not supported on this browser.");
  try{recStream=await navigator.mediaDevices.getUserMedia({audio:true})}catch{return say("chatErr","Please allow microphone access to send voice messages.")}
  const mime=["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/ogg"].find(m=>MediaRecorder.isTypeSupported(m))||"";
  rec=new MediaRecorder(recStream,mime?{mimeType:mime}:undefined);recChunks=[];
  rec.ondataavailable=e=>{if(e.data&&e.data.size)recChunks.push(e.data)};
  rec.start();recStart=Date.now();
  $("recBar").hidden=false;$("chatForm").hidden=true;$("recTime").textContent="0:00";$("chatErr").hidden=true;
  recTimer=setInterval(()=>{const s=(Date.now()-recStart)/1000;$("recTime").textContent=durText(s);if(s>=180)finishRec(true)},250);
}
function endRecUi(){if(recStream)recStream.getTracks().forEach(t=>t.stop());recStream=null;clearInterval(recTimer);$("recBar").hidden=true;$("chatForm").hidden=false}
async function finishRec(send){
  if(!rec)return;const r=rec;rec=null;
  const dur=Math.round((Date.now()-recStart)/1000);
  await new Promise(res=>{r.onstop=res;try{r.stop()}catch{res()}});
  endRecUi();
  if(!send||dur<1||!recChunks.length)return;
  const type=r.mimeType||"audio/webm",blob=new Blob(recChunks,{type});
  const ext=type.includes("mp4")?"m4a":type.includes("ogg")?"ogg":"webm";
  say("chatErr","Sending voice message...");
  try{const url=await upload(blob,"voice."+ext);await sendMsg({type:"audio",url,dur})}
  catch{say("chatErr","Could not send the voice message. Please try again.")}
}

if($("chatForm")){
  const sheet=$("attachSheet"),panel=$("emojiPanel"),ta=$("chatText"),box=$("chatBox");
  const drawPanel=()=>{panel.innerHTML=`<div class="ptabs"><button type="button" data-t="emoji" class="${panelTab==="emoji"?"on":""}">Emoji</button><button type="button" data-t="sticker" class="${panelTab==="sticker"?"on":""}">Stickers</button></div><div class="${panelTab==="emoji"?"emojigrid":"stickergrid"}">${(panelTab==="emoji"?EMOJI:STICKERS).map(x=>`<button type="button" data-e="${x}">${x}</button>`).join("")}</div>`};
  const syncBtn=()=>{const t=!!ta.value.trim();$("sendBtn").textContent=t?"➤":"🎤";$("sendBtn").setAttribute("aria-label",t?"Send":"Voice message");ta.style.height="auto";ta.style.height=Math.min(ta.scrollHeight,130)+"px"};
  ta.addEventListener("input",syncBtn);
  ta.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&!/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)){e.preventDefault();$("chatForm").requestSubmit()}});
  $("chatForm").addEventListener("submit",async e=>{
    e.preventDefault();const t=ta.value.trim().slice(0,500);
    if(!t){startRec();return}
    if(await sendMsg({type:"text",text:t})){ta.value="";syncBtn()}});
  $("recSend").onclick=()=>finishRec(true);$("recCancel").onclick=()=>finishRec(false);
  $("replyX").onclick=clearReply;
  $("attachBtn").onclick=()=>{sheet.hidden=!sheet.hidden;panel.hidden=true};
  $("emojiBtn").onclick=()=>{panel.hidden=!panel.hidden;sheet.hidden=true;drawPanel()};
  $("camBtn").onclick=()=>$("fileCam").click();
  sheet.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const a=b.dataset.a;sheet.hidden=true;
    if(a==="doc")$("fileDoc").click();else if(a==="gallery")$("fileMedia").click();else if(a==="camera")$("fileCam").click();
    else if(a==="location")sendLocation();else if(a==="sticker"){panelTab="sticker";panel.hidden=false;drawPanel()}});
  panel.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
    if(b.dataset.t){panelTab=b.dataset.t;drawPanel()}
    else if(b.dataset.e){if(panelTab==="emoji"){ta.value+=b.dataset.e;syncBtn()}else{sendMsg({type:"sticker",text:b.dataset.e});panel.hidden=true}}});
  ["fileDoc","fileMedia","fileCam"].forEach(id=>$(id).addEventListener("change",e=>{const f=e.target.files[0];e.target.value="";if(f)sendFile(f)}));
  // message actions: tap a message to open reply / forward / copy / delete
  box.addEventListener("click",async e=>{
    const row=e.target.closest(".row"),qt=e.target.closest(".quote");
    if(qt){const t=box.querySelector(`.row[data-id="${CSS.escape(qt.dataset.q)}"]`);if(t){t.scrollIntoView({block:"center"});t.classList.remove("flash");void t.offsetWidth;t.classList.add("flash")}return}
    const act=e.target.closest("[data-a]");
    if(act&&row){
      const m=chatRows.find(x=>x.id===row.dataset.id);if(!m)return;
      if(act.dataset.a==="reply")setReply(m);
      else if(act.dataset.a==="copy"){try{await navigator.clipboard.writeText(m.text||"");say("chatErr","Copied.")}catch{}}
      else if(act.dataset.a==="del"){if(confirm("Delete this message for everyone?"))deleteDoc(doc(db,"connect_chat",m.id)).catch(()=>say("chatErr","Could not delete the message."))}
      else if(act.dataset.a==="fwd"){
        if(!confirm("Forward this message to the chat again?"))return;
        const d={type:m.type,fwd:true};["text","url","fname","dur"].forEach(k=>{if(m[k]!==undefined&&m[k]!==null)d[k]=m[k]});
        if(typeof m.lat==="number"){d.lat=m.lat;d.lng=m.lng}
        const keep=replyTo;replyTo=null;await sendMsg(d);replyTo=keep;
      }
      return;
    }
    if(e.target.closest("a,video,audio"))return;
    if(row){const was=row.classList.contains("open");box.querySelectorAll(".row.open").forEach(r=>r.classList.remove("open"));if(!was)row.classList.add("open")}
  });
  box.addEventListener("scroll",()=>{const near=box.scrollHeight-box.scrollTop-box.clientHeight<140;if(near)unseen=0;paintBottomBtn()},{passive:true});
  $("toBottom").onclick=()=>{unseen=0;box.scrollTo({top:box.scrollHeight,behavior:"smooth"})};
  // full screen chat
  const win=$("chatWin"),full=()=>{const on=win.classList.toggle("full");document.body.classList.toggle("noscroll",on);$("chatFull").textContent=on?"✕":"⤢";setTimeout(()=>{box.scrollTop=box.scrollHeight},50)};
  $("chatFull").onclick=full;
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&win.classList.contains("full"))full()});
}

// ---------- Community feed ----------
const feed=$("feedList");
const postHTML=p=>`<div class="head">${avatar(p.name,p.photo,"lg")}<div class="meta"><b>${esc(p.name)}</b><br><small class="when"></small></div></div>
<div><span class="tag">${esc(p.tag)}</span><span class="tag">${esc(p.faculty)}</span></div>
<p class="ptext">${esc(p.text)}</p>
${cloudOk(p.image)?`<img class="photo" src="${esc(p.image)}" alt="Photo shared by ${esc(p.name)}" loading="lazy">`:""}
${httpsOk(p.link)?`<p><a class="btn ghost sm" href="${esc(p.link)}" target="_blank" rel="noopener noreferrer">View project</a></p>`:""}
<div class="actions"><button type="button" class="like">🤍 <span class="lc">0</span></button><button type="button" class="cbtn">💬 Comments</button><button type="button" class="del" hidden>Delete</button></div>
<div class="comments" hidden><div class="clist"></div><form class="cform"><input maxlength="300" placeholder="Write a comment" required><button class="btn alt sm" type="submit">Send</button></form></div>`;
function drawFeed(){
  if(!feed)return;
  if(!posts.length){feed.innerHTML="<p>No posts yet. Be the first to share a project or idea.</p>";return}
  if(feed.querySelector(":scope > p"))feed.innerHTML="";
  const ids=new Set(posts.map(p=>p.id));
  [...feed.children].forEach(c=>{if(!ids.has(c.dataset.id)){if(unsubs[c.dataset.id]){unsubs[c.dataset.id]();delete unsubs[c.dataset.id]}c.remove()}});
  posts.forEach((p,i)=>{
    let c=feed.querySelector(`[data-id="${p.id}"]`);
    if(!c){c=document.createElement("div");c.className="card post";c.dataset.id=p.id;c.innerHTML=postHTML(p);feed.insertBefore(c,feed.children[i]||null)}
    const liked=!!user&&(p.likedBy||[]).includes(user.uid);
    c.querySelector(".lc").textContent=(p.likedBy||[]).length;
    const lb=c.querySelector(".like");lb.classList.toggle("on",liked);lb.firstChild.textContent=liked?"❤️ ":"🤍 ";
    c.querySelector(".when").textContent=ago(p.ts);
    c.querySelector(".del").hidden=!(user&&p.uid===user.uid);
  });
}
if(feed){
  feed.innerHTML="<p>Loading posts...</p>";
  onSnapshot(query(collection(db,"connect_posts"),orderBy("ts","desc"),limit(30)),snap=>{
    posts=snap.docs.map(d=>({id:d.id,...d.data({serverTimestamps:"estimate"})}));drawFeed()},
    ()=>{feed.innerHTML="<p>Could not load posts right now.</p>"});
  feed.addEventListener("click",async e=>{
    const c=e.target.closest(".post");if(!c)return;const id=c.dataset.id;
    if(e.target.closest(".like")){
      if(!user)return needJoin();
      const p=posts.find(x=>x.id===id),liked=(p.likedBy||[]).includes(user.uid);
      try{await updateDoc(doc(db,"connect_posts",id),{likedBy:liked?arrayRemove(user.uid):arrayUnion(user.uid)})}catch{}
    }else if(e.target.closest(".cbtn")){
      const box=c.querySelector(".comments");
      if(!box.hidden){box.hidden=true;if(unsubs[id]){unsubs[id]();delete unsubs[id]}return}
      box.hidden=false;
      unsubs[id]=onSnapshot(query(collection(db,"connect_posts",id,"comments"),orderBy("ts","asc"),limit(100)),s=>{
        box.querySelector(".clist").innerHTML=s.docs.map(d=>{const m=d.data({serverTimestamps:"estimate"});return `<div class="comment">${avatar(m.name,m.photo,"sm")}<div><b>${esc(m.name)}</b> ${esc(m.text)}</div></div>`}).join("")||"<p>No comments yet.</p>"});
    }else if(e.target.closest(".del")){
      if(confirm("Delete this post?"))deleteDoc(doc(db,"connect_posts",id)).catch(()=>{});
    }});
  feed.addEventListener("submit",async e=>{
    const f=e.target.closest(".cform");if(!f)return;e.preventDefault();
    if(!user)return needJoin();
    const inp=f.querySelector("input"),text=inp.value.trim();if(!text)return;
    try{await addDoc(collection(db,"connect_posts",f.closest(".post").dataset.id,"comments"),{uid:user.uid,name:myName(),photo:photoOf(user),text:text.slice(0,300),ts:serverTimestamp()});inp.value=""}catch{}});
}
if($("postBox")){
  $("pPhoto").addEventListener("change",e=>{$("pFile").textContent=e.target.files[0]?e.target.files[0].name:""});
  $("postBox").addEventListener("submit",async e=>{
    e.preventDefault();if(!user)return needJoin();
    const text=$("pText").value.trim();if(!text)return;
    const btn=e.target.querySelector("button[type=submit]");btn.disabled=true;
    try{
      let image="";const f=$("pPhoto").files[0];
      if(f){if(!mediaReady)throw new Error("media");image=await upload(f)}
      const link=$("pLink").value.trim();
      const ref=await addDoc(collection(db,"connect_posts"),{uid:user.uid,name:myName(),photo:photoOf(user),text,tag:$("pTag").value,faculty:$("pFaculty").value,link:httpsOk(link)?link:"",image,likedBy:[],ts:serverTimestamp()});
      e.target.reset();$("pFile").textContent="";say("postMsg","Posted!");alertOthers("post",ref.id);
    }catch(err){say("postMsg",err.message==="media"?"Photo sharing is being set up. Post without a photo for now.":err.message==="big"?"That photo is larger than 25 MB.":"Could not post. Please try again.")}
    btn.disabled=false});
}
