(function(){
const AI_URL="https://iuea-ai.gabrielmukamba7.workers.dev";
const CSE_ID="b64b3285db0cd45c3";
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const md=s=>esc(s).replace(/```([\s\S]*?)```/g,(m,c)=>"<pre>"+c.replace(/^\w*\n/,"")+"</pre>").replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/`([^`]+)`/g,"<code>$1</code>").replace(/^[-*] (.+)$/gm,"• $1").replace(/\n/g,"<br>");

// ---- tabs: Search first, Ask AI second, World news last ----
const TABS=["search","ask","news"];
let cseLoaded=false;
function show(t){
  TABS.forEach(x=>{$("p-"+x).hidden=x!==t;document.querySelector('[data-tab="'+x+'"]').classList.toggle("on",x===t)});
  try{history.replaceState(null,"","#"+t)}catch{}
  if(t==="search")loadCSE();
  if(t==="news")loadNews(curCat);
}
document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>show(b.dataset.tab));
function loadCSE(){if(cseLoaded)return;cseLoaded=true;const s=document.createElement("script");s.async=true;s.src="https://cse.google.com/cse.js?cx="+CSE_ID;document.head.appendChild(s)}
document.querySelectorAll(".gchips button").forEach(b=>b.onclick=()=>{
  try{const el=google.search.cse.element.getElement("gsearch_0");if(el){el.execute(b.dataset.q);return}}catch{}
  const i=document.querySelector("input.gsc-input");if(i){i.value=b.dataset.q;i.focus()}});

// ---- world news (BBC) ----
const FEEDS={World:"world",Africa:"world/africa",Technology:"technology",Science:"science_and_environment",Business:"business",Education:"education"};
let curCat="World",headlines=[];
const strip=h=>{const d=document.createElement("div");d.innerHTML=h||"";return d.textContent.trim()};
async function fetchFeed(cat){
  const u="https://feeds.bbci.co.uk/news/"+FEEDS[cat]+"/rss.xml";
  try{
    const r=await fetch("https://api.rss2json.com/v1/api.json?rss_url="+encodeURIComponent(u));const j=await r.json();
    if(j.status==="ok"&&j.items&&j.items.length)return j.items.map(i=>({title:i.title,link:i.link,date:i.pubDate,desc:strip(i.description)}));
  }catch{}
  const r=await fetch("https://api.allorigins.win/raw?url="+encodeURIComponent(u));
  const x=new DOMParser().parseFromString(await r.text(),"text/xml");
  const t=(n,k)=>{const e=n.querySelector(k);return e?e.textContent:""};
  return [...x.querySelectorAll("item")].map(i=>({title:t(i,"title"),link:t(i,"link"),date:t(i,"pubDate"),desc:strip(t(i,"description"))}));
}
$("newsCats").innerHTML=Object.keys(FEEDS).map(c=>'<button type="button" data-c="'+c+'" class="'+(c===curCat?"on":"")+'">'+c+'</button>').join("");
$("newsCats").onclick=e=>{const b=e.target.closest("button");if(!b)return;curCat=b.dataset.c;[...$("newsCats").children].forEach(x=>x.classList.toggle("on",x===b));loadNews(curCat)};
async function loadNews(cat){
  const box=$("newsList");box.innerHTML="<p>Loading news...</p>";
  try{
    const items=(await fetchFeed(cat)).slice(0,18);
    if(cat==="World"&&!headlines.length)headlines=items.slice(0,8).map(i=>i.title);
    box.innerHTML=items.length?items.map((n,i)=>'<a class="ncard'+(i===0?" lead":"")+'" href="'+esc(n.link)+'" target="_blank" rel="noopener"><small>'+esc(cat)+(n.date?" · "+esc(new Date(n.date).toLocaleDateString([],{day:"numeric",month:"short",year:"numeric"})):"")+'</small><h3>'+esc(n.title)+'</h3><p>'+esc(n.desc.slice(0,i===0?260:150))+'</p></a>').join(""):"<p>No stories right now.</p>";
  }catch{box.innerHTML="<p>Could not load the news right now. Please try again.</p>"}
}
fetchFeed("World").then(i=>{headlines=i.slice(0,8).map(x=>x.title)}).catch(()=>{});

// ---- Ask AI: text, photos, files, voice, image creation ----
const ta=$("aiText"),msgs=$("aiMsgs"),chips=$("aiChips");
let history=[],pending=[],mode="chat",busy=false;
const autosize=()=>{ta.style.height="auto";ta.style.height=Math.min(ta.scrollHeight,180)+"px"};
ta.addEventListener("input",autosize);
ta.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&!/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)){e.preventDefault();$("aiForm").requestSubmit()}});
const scrollEnd=()=>{msgs.scrollTop=msgs.scrollHeight};
function addMsg(who,html){const d=document.createElement("div");d.className="aimsg "+who;d.innerHTML='<div class="aibub">'+html+'</div>';msgs.appendChild(d);scrollEnd();return d}
const b64=blob=>new Promise(res=>{const f=new FileReader();f.onload=()=>res(String(f.result).split(",")[1]);f.readAsDataURL(blob)});
async function toJpeg(file,max=1280){
  const bmp=await createImageBitmap(file);const s=Math.min(1,max/Math.max(bmp.width,bmp.height));
  const c=document.createElement("canvas");c.width=Math.round(bmp.width*s);c.height=Math.round(bmp.height*s);
  c.getContext("2d").drawImage(bmp,0,0,c.width,c.height);
  return await new Promise(r=>c.toBlob(r,"image/jpeg",.82));
}
async function addFiles(list){
  for(const f of [...list]){
    if(pending.length>=3){addMsg("bot","You can attach up to 3 files at a time.");break}
    try{
      if(f.type.startsWith("image/")){const j=await toJpeg(f);pending.push({kind:"image",name:f.name||"photo.jpg",mime:"image/jpeg",data:await b64(j),url:URL.createObjectURL(j)})}
      else if(f.type==="application/pdf"){if(f.size>8*1024*1024){addMsg("bot","That PDF is larger than 8 MB.");continue}pending.push({kind:"pdf",name:f.name,mime:"application/pdf",data:await b64(f)})}
      else if(/\.(txt|md|csv|json)$/i.test(f.name)||f.type.startsWith("text/")){pending.push({kind:"text",name:f.name,text:(await f.text()).slice(0,60000)})}
      else addMsg("bot","I can read photos, PDFs and text files. For a Word document, save it as a PDF first.");
    }catch{addMsg("bot","Could not read that file.")}
  }
  drawChips();
}
function drawChips(){
  chips.innerHTML=pending.map((p,i)=>'<span class="achip">'+(p.url?'<img src="'+p.url+'" alt="">':"📄")+'<span>'+esc(p.name.slice(0,22))+'</span><button type="button" data-i="'+i+'" aria-label="Remove">&times;</button></span>').join("");
}
chips.onclick=e=>{const b=e.target.closest("button");if(b){pending.splice(+b.dataset.i,1);drawChips()}};
$("aiPlus").onclick=e=>{e.stopPropagation();$("aiMenu").hidden=!$("aiMenu").hidden};
document.addEventListener("click",e=>{if(!e.target.closest(".aiplus"))$("aiMenu").hidden=true});
$("aiMenu").onclick=e=>{const b=e.target.closest("button");if(!b)return;$("aiMenu").hidden=true;const a=b.dataset.a;if(a==="file")$("aiFile").click();else if(a==="cam")$("aiShot").click();else setMode("image")};
$("aiModeX").onclick=()=>setMode("chat");
$("aiFile").onchange=e=>{addFiles(e.target.files);e.target.value=""};$("aiShot").onchange=e=>{addFiles(e.target.files);e.target.value=""};
function setMode(m){mode=m;$("aiMode").hidden=m!=="image";ta.placeholder=m==="image"?"Describe the picture you want to create...":"Ask anything...";ta.focus()}
$("aiSug").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.img)setMode("image");ta.value=b.textContent;autosize();ta.focus()};

// voice dictation
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(!SR)$("aiMic").hidden=true;
else{let r=null,on=false;
  $("aiMic").onclick=()=>{
    if(on){r.stop();return}
    r=new SR();r.lang=navigator.language||"en-US";r.interimResults=true;r.continuous=false;
    const base=ta.value;
    r.onresult=e=>{let t="";for(const x of e.results)t+=x[0].transcript;ta.value=(base?base+" ":"")+t;autosize()};
    r.onend=()=>{on=false;$("aiMic").classList.remove("rec")};
    r.onerror=()=>{on=false;$("aiMic").classList.remove("rec");addMsg("bot","I could not hear you. Please allow the microphone and try again.")};
    try{r.start();on=true;$("aiMic").classList.add("rec")}catch{}
  };
}

async function ask(text){
  const now=new Date().toLocaleDateString([],{weekday:"long",day:"numeric",month:"long",year:"numeric"});
  const system="You are the IUEA Connect Assistant, a friendly and accurate helper for students of the International University of East Africa in Kampala, Uganda. Today's date is "+now+". Answer clearly and keep it concise unless asked for detail. If you are not sure, say so."+(headlines.length?" Latest BBC headlines: "+headlines.join("; ")+".":"");
  const parts=[];
  pending.forEach(p=>{if(p.kind==="text")parts.push({text:'File "'+p.name+'":\n'+p.text});else parts.push({inlineData:{mimeType:p.mime,data:p.data}})});
  parts.push({text:text||"Please describe or summarize what I attached."});
  const contents=[...history.slice(-8).map(h=>({role:h.role,parts:[{text:h.text}]})),{role:"user",parts}];
  const r=await fetch(AI_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({system,contents})});
  const j=await r.json().catch(()=>({}));
  if(r.status===429||j.error==="busy")throw new Error("busy");
  if(!r.ok||!j.text)throw new Error("fail");
  return j.text;
}
async function makeImage(prompt){
  const r=await fetch(AI_URL.replace(/\/$/,"")+"/image",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt})});
  const j=await r.json().catch(()=>({}));
  if(r.status===503)throw new Error("noimg");
  if(!r.ok||!j.image)throw new Error("fail");
  return j.image;
}
$("aiForm").addEventListener("submit",async e=>{
  e.preventDefault();if(busy)return;
  const text=ta.value.trim();
  if(!text&&!pending.length)return;
  busy=true;$("aiSug").hidden=true;
  const shots=pending.filter(p=>p.url).map(p=>'<img class="att" src="'+p.url+'" alt="">').join("");
  const names=pending.filter(p=>!p.url).map(p=>"📄 "+esc(p.name)).join("<br>");
  addMsg("me",shots+(names?names+"<br>":"")+md(text));
  const typing=addMsg("bot",'<span class="typing"><span></span><span></span><span></span></span>');
  ta.value="";autosize();
  try{
    if(mode==="image"){
      const img=await makeImage(text);
      typing.querySelector(".aibub").innerHTML='Here is your image:<img class="gen" src="'+img+'" alt="Generated image"><a class="dl" download="iuea-image.jpg" href="'+img+'">⬇ Download</a>';
    }else{
      const reply=await ask(text);
      history.push({role:"user",text:text||"(attachment)"},{role:"model",text:reply});
      typing.querySelector(".aibub").innerHTML=md(reply);
    }
    pending=[];drawChips();
  }catch(err){
    typing.querySelector(".aibub").textContent=err.message==="busy"?"The AI is busy right now. Please wait a minute and try again.":err.message==="noimg"?"Image creation is not switched on yet.":"Something went wrong. Please try again.";
  }
  busy=false;scrollEnd();
});

const start=TABS.includes(location.hash.slice(1))?location.hash.slice(1):"search";
show(start);
})();
