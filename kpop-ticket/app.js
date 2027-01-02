(function(root){
const J=s=>new Date(s.length>10?s+":00+09:00":s+"T23:59:59+09:00");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const W="日月火水木金土";
function day(s){const d=new Date(s.slice(0,10)+"T00:00:00Z");return `${d.getUTCMonth()+1}/${d.getUTCDate()}（${W[d.getUTCDay()]}）`}
const fmt=s=>day(s)+(s.length>10?" "+s.slice(11,16):"");
function sales(D,now){return D.events.flatMap(e=>e.sales.map(s=>({e,s}))).filter(x=>+J(x.s.at)+864e5>now).sort((a,b)=>J(a.s.at)-J(b.s.at))}
function shows(D,now){return D.events.map(e=>({e,left:e.shows.filter(s=>new Date(s.slice(0,10)+"T23:59:59+09:00")>=now)})).filter(x=>x.left.length).sort((a,b)=>a.left[0].localeCompare(b.left[0]))}
function next(D,now){return sales(D,now).find(x=>+J(x.s.at)+36e5>now)}
function left(ms){if(ms<=0)return "受付開始";const m=Math.max(0,Math.ceil(ms/6e4)),d=Math.floor(m/1440),h=Math.floor(m%1440/60);return d?`あと${d}日${h}時間`:h?`あと${h}時間${m%60}分`:`あと${m}分`}
function ics(e,s){const u=d=>d.toISOString().replace(/[-:]|\.\d{3}/g,""),t=J(s.at),x=v=>v.replace(/([\\;,])/g,"\\$1");
 return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//yoontravel//kpop-ticket//JA","BEGIN:VEVENT",`UID:${e.id}-${s.at.replace(/\W/g,"")}@yoontravel`,`DTSTAMP:${u(t)}`,`DTSTART:${u(t)}`,`DTEND:${u(new Date(+t+18e5))}`,`SUMMARY:${x(e.name+" "+s.type)}`,`DESCRIPTION:${x(e.seller+" / "+s.note)}`,`URL:${e.url}`,...[60,10].flatMap(n=>["BEGIN:VALARM","ACTION:DISPLAY",`DESCRIPTION:${x(e.name+" "+s.type)}`,`TRIGGER:-PT${n}M`,"END:VALARM"]),"END:VEVENT","END:VCALENDAR",""].join("\r\n")}
const api={next,J,fmt,sales,shows,left,ics};
if(typeof module!=="undefined"){module.exports=api;return}
const D=root.DATA,$=i=>document.getElementById(i);let fav=[];try{fav=JSON.parse(localStorage.getItem("fav")||"[]")}catch(e){}
let only=false,shown=null;
const hit=e=>{const q=$("q").value.trim().toLowerCase();return(!q||(e.name+e.kana+D.venues[e.venue].name).toLowerCase().includes(q))&&(!only||fav.includes(e.id))};
const yen=n=>{const y=x=>(Math.round(x.replace(/,/g,"")/D.rate.krw/100)*100).toLocaleString("en-US"),l=n.length-1;return `<span class="yen">約${y(n[0])}${l?"〜"+y(n[l]):""}円</span>`};
const price=e=>{const r=e.info.find(r=>r[0]==="料金"),n=r?[...new Set(r[1].match(/[\d,]{6,}/g).map(x=>+x.replace(/,/g,"")))].sort((x,y)=>x-y).map(x=>x.toLocaleString("en-US")):[];return n.length?n[0]+(n.length>1?"〜"+n[n.length-1]:"")+"ウォン"+yen(n):""};
const info=e=>(e.top?`<p class="sub">公演ページが確認できるまで、ボタンはチケットサイトのトップページにつながります</p>`:"")+(e.info.length?`<dl>${e.info.map(r=>`<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join("")}</dl>`:`<p class="sub">料金や枚数は公式ページで確認してください</p>`);
const star=e=>`<button class="star" data-fav="${e.id}" aria-pressed="${fav.includes(e.id)}" aria-label="${esc(e.name)}を保存">${fav.includes(e.id)?"★":"☆"}</button>`;
const vid=e=>`<div class="vid"><iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/${e.yt}?rel=0" title="${esc(e.name)} ${esc(e.clip||"公式MV")} ${esc(e.song)}" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`;
const btn=e=>(e.status||"").includes("完売")?"公演ページを見る":esc(e.seller)+(e.top?"を開く":"で予約");
const share=(e,s)=>"https://x.com/intent/post?"+new URLSearchParams({text:`${e.name}\n${s?`${s.type} ${fmt(s.at)}`:"公演 "+e.shows.map(fmt).join("、")}\n${D.venues[e.venue].name}\n`,url:"https://yoontravel.github.io/kpop-ticket/",via:"yoontravel_kr"});
const foot=(e,s)=>`<div class="act"><a href="#v-${e.venue}">行き方・帰り方</a><a href="${esc(share(e,s))}" target="_blank" rel="noopener">Xでシェア</a><a class="go" href="${esc(e.url)}" target="_blank" rel="noopener">${btn(e)}</a></div>`;
function draw(){const now=new Date(),all=sales(D,now),S=all.filter(x=>hit(x.e)),L=shows(D,now).filter(x=>hit(x.e));
 // 中身が変わった時だけ描き直す（再生中の動画を止めないため）。残り時間だけ毎分更新
 const n=next(D,now),key=JSON.stringify([n&&n.e.id+n.s.at,S.map(x=>x.e.id+x.s.at+(J(x.s.at)>now)),L.map(x=>x.e.id+x.left.length)]);
 if(key!==shown){shown=key;const g=[...new Set(S.map(x=>x.e))];
 $("next").innerHTML=n?`<strong>${esc(n.e.name.split("（")[0])}</strong><div>次のチケット発売・${esc(n.s.type)}<b>${fmt(n.s.at)}</b><span data-at="${n.s.at}"></span></div><a class="go" href="${esc(n.e.url)}" target="_blank" rel="noopener">${esc(n.e.seller)}${n.e.top?"を開く":"で予約"}</a>`:"<strong>K-POP IN SEOUL</strong>";
 $("sales").innerHTML=g.map(e=>{const R=S.filter(x=>x.e===e);return `<li>${vid(e)}<div class="body"><h3>${esc(e.name)} ${star(e)}</h3><p class="sub">公演 ${day(e.shows[0])}${e.shows.length>1?"〜"+day(e.shows[e.shows.length-1]):""}・${esc(D.venues[e.venue].name)}</p><p class="pr">${price(e)}</p>${R.map(({s})=>`<div class="sale"><div><p class="when"><b>${fmt(s.at)}</b> <span data-at="${s.at}"></span></p><p class="type">${esc(s.type)}</p></div><button class="cal" data-ics="${e.id}|${s.at}" aria-label="${esc(e.name+" "+s.type)}をカレンダーに入れる">通知</button></div>`).join("")}<details class="in"><summary>くわしく</summary><ul>${R.map(({s})=>`<li>${esc(s.type)}：${esc(s.note)}</li>`).join("")}</ul>${info(e)}</details>${foot(e,(R.find(x=>J(x.s.at)>now)||R[R.length-1]).s)}</div></li>`}).join("")||`<li class="none">${L.length?`これからの発売予定はありません。公演は${L.length}件見つかりました<div class="act"><a class="go" href="#s3">公演日程を見る</a></div>`:"見つかりませんでした"}</li>`;
 $("shows").innerHTML=L.map(({e,left})=>`<li>${vid(e)}<div class="body"><h3>${esc(e.name)} ${star(e)}</h3><ul class="dates">${left.map(s=>`<li>${fmt(s)}</li>`).join("")}</ul><p class="sub">${esc(D.venues[e.venue].name)}${e.status?`<b class="sold">${esc(e.status)}</b>`:""}</p><p class="pr">${price(e)}</p><details class="in"><summary>席種・枚数・注意</summary>${info(e)}</details>${foot(e)}</div></li>`).join("")||`<li class="none">見つかりませんでした</li>`}
 document.querySelectorAll("[data-at]").forEach(x=>x.textContent=left(J(x.dataset.at)-now))}
const ren=b=>{const R=(b.rent||[]).map(k=>({...D.rentals[k],way:(b.way||{})[k]})),A=(u,x)=>`<a href="${esc(u)}" target="_blank" rel="noopener">${x}</a>`;return R.length?`<section class="rent"><h4>撮影用スマホのレンタル</h4><p class="sub">撮影できるかは公演ごとに違います。借りる前に公演のお知らせを確認してください</p><div class="rl">${R.map(r=>`<article><h5>${esc(r.name)}</h5><p>${esc(r.where)}</p><dl>${[["料金",r.price||(r.addr?"":b.pick)],["会場へ",r.way],["時間",r.time],["予約",r.foreign],["口コミ",r.review]].filter(x=>x[1]).map(x=>`<div><dt>${x[0]}</dt><dd>${esc(x[1])}${x[0]==="口コミ"&&r.src?" "+A(r.src,"元の投稿"):""}</dd></div>`).join("")}</dl><div class="act">${r.addr?A("https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(r.addr),"地図を見る"):""}${r.ko?"":A(r.url,"予約ページ")}</div></article>`).join("")}</div>${b.rent.includes("airport")?"":`<p>3日以上借りるなら、${A(D.rentals.airport.url,"仁川空港での受け取り")}もあります（Galaxy S23 Ultra 1日11,800ウォン、3日分から。早めに予約）</p>`}<p class="sub">料金と条件は${D.checked.replace(/-/g,"/")}に確認。写真を移すUSBメモリも忘れずに。広告ではありません</p></section>`:""};
let cur=Object.keys(D.venues)[0];
function ven(){const v=D.venues[cur],b=v.same?{...D.venues[v.same],...v}:v,box=(t,l,x)=>l&&l.length?`<section><h4>${t}</h4><ul>${l.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>${x||""}</section>`:"";
 $("vtabs").innerHTML=Object.entries(D.venues).map(([k,x])=>`<a href="#v-${k}"${k===cur?' aria-current="true"':""}>${esc(x.name)}</a>`).join("");
 $("venues").innerHTML=`<div class="vh"><h3>${esc(v.name)}</h3><p>${esc(v.read)}</p>${b.station?`<p class="st">${esc(b.station)}</p>`:""}<p>地図で検索：<span lang="ko">${esc(v.ko)}</span> <button data-copy="${esc(v.ko)}">コピー</button></p></div><div class="vg">${box("行き方",b.go)}${box("混みやすいところ",b.crowd,`<p class="sub">${esc(b.crowdSrc||"")}</p>`)}${box("荷物・トイレ・準備",b.tip)}<section><h4>帰りの電車</h4>${b.back.length?`<table>${b.back.map(r=>`<tr><th>${esc(r[0])}</th><td><b>${esc(r[1])}</b></td><td>${esc(r[2])}</td></tr>`).join("")}</table>`:""}<p>${esc(b.backNote)}</p></section></div>${ren(b)}`}
const tabs=["s1","s2","s3","s4"];
function open(first){const h=location.hash.slice(1);let t=tabs.includes(h)?h:"s1";if(h.startsWith("v-")&&D.venues[h.slice(2)]){cur=h.slice(2);t="s4";ven()}
 tabs.forEach(x=>{$(x).hidden=x!==t});document.querySelectorAll("nav a").forEach(x=>x.getAttribute("href")==="#"+t?x.setAttribute("aria-current","page"):x.removeAttribute("aria-current"));
 if(first!==true||h){const y=document.querySelector("nav").parentElement.querySelector("header").offsetHeight;if(first===true||scrollY>y)scrollTo(0,y)}}
$("rate").textContent=D.rate.date;$("checked").textContent=D.checked.replace(/-/g,"/");ven();draw();open(true);
addEventListener("hashchange",()=>open());$("q").addEventListener("input",()=>{if(!$("s1").hidden||!$("s3").hidden){}else location.hash="s3";draw()});$("only").onclick=()=>{only=!only;$("only").setAttribute("aria-pressed",only);draw()};setInterval(draw,1e4);
document.addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;
 if(b.dataset.fav){const i=b.dataset.fav;fav=fav.includes(i)?fav.filter(x=>x!==i):[...fav,i];try{localStorage.setItem("fav",JSON.stringify(fav))}catch(e){}document.querySelectorAll(`[data-fav="${i}"]`).forEach(s=>{const o=fav.includes(i);s.textContent=o?"★":"☆";s.setAttribute("aria-pressed",o)});draw()}
 if(b.dataset.ics){const[i,a]=b.dataset.ics.split("|"),e=D.events.find(x=>x.id===i),s=e.sales.find(x=>x.at===a),l=document.createElement("a");l.href=URL.createObjectURL(new Blob([ics(e,s)],{type:"text/calendar"}));l.download=i+"-ticket.ics";l.click();setTimeout(()=>URL.revokeObjectURL(l.href),9e3)}
 if(b.dataset.go){const s=$(b.dataset.t||"shows");s.scrollBy({left:b.dataset.go*(s.clientWidth+20),behavior:"smooth"})}
 if(b.dataset.copy)navigator.clipboard.writeText(b.dataset.copy).then(()=>{b.textContent="コピーしました"},()=>{b.textContent="長押しでコピーしてください"})});
})(typeof window!=="undefined"?window:globalThis);
