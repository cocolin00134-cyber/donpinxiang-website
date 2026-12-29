(function(){
"use strict";
var view=document.getElementById("blogView");if(!view)return;
var BASE=document.documentElement.getAttribute("data-base")||"";
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function fmt(d){try{return new Date(d).toLocaleDateString("zh-TW",{timeZone:"Asia/Taipei",year:"numeric",month:"long",day:"numeric"})}catch(e){return ""}}
function safeImg(u){try{var x=new URL(u);return x.protocol==="https:"?x.href:""}catch(e){return ""}}
function embed(u){
 try{var x=new URL(u),h=x.hostname.replace(/^www\.|^m\./,""),id;
  if(h==="youtu.be")id=x.pathname.slice(1);else if(h==="youtube.com"){id=x.searchParams.get("v");var m=x.pathname.match(/^\/(shorts|embed|live)\/([\w-]{11})/);if(m)id=m[2]}
  if(id&&/^[\w-]{11}$/.test(id))return {src:"https://www.youtube-nocookie.com/embed/"+id+"?autoplay=1&rel=0&playsinline=1",shape:"land",platform:"youtube",thumb:"https://i.ytimg.com/vi/"+id+"/hqdefault.jpg",name:"YouTube"};
  if(h==="instagram.com"){var q=x.pathname.match(/^\/(reel|p)\/([\w-]+)/);if(q)return {src:"https://www.instagram.com/"+q[1]+"/"+q[2]+"/embed/",shape:"port",platform:"instagram",name:"Instagram"}}
  if(h==="facebook.com"||h==="fb.watch")return {src:"https://www.facebook.com/plugins/video.php?href="+encodeURIComponent(u)+"&show_text=false&autoplay=true",shape:"port",platform:"facebook",name:"Facebook"};
 }catch(e){}
 return null}
function videoCard(u,title){
 var m=embed(u);if(!m)return null;
 var c=el("div","vcard");c.setAttribute("data-embed",m.src);c.setAttribute("data-shape",m.shape);c.setAttribute("data-platform",m.platform);c.setAttribute("data-section","blog");c.setAttribute("data-title",m.name+"｜"+title);
 if(m.thumb)c.setAttribute("data-thumb",m.thumb);
 var box=el("div","vbox "+m.shape),b=el("button","vplay");b.type="button";b.setAttribute("aria-label","在此播放："+title);
 var i=el("i",null,"▶");b.appendChild(i);b.appendChild(document.createTextNode("在此播放"));box.appendChild(b);c.appendChild(box);
 var f=el("span","vfall","無法播放？");var a=el("a",null,"在新分頁開啟原影片");a.href=u;a.target="_blank";a.rel="noopener noreferrer";f.appendChild(a);c.appendChild(f);return c}
function paragraphs(text,host){
 String(text).split(/\n{2,}/).forEach(function(blk){if(!blk.trim())return;var p=el("p");blk.split("\n").forEach(function(line,i){if(i)p.appendChild(document.createElement("br"));p.appendChild(document.createTextNode(line))});host.appendChild(p)})}
function setMeta(t){document.title=t?t+"｜丼品香部落格":"部落格｜丼品香"}
function getJson(u){return fetch(u,{headers:{accept:"application/json"}}).then(function(r){if(!r.ok)throw 0;return r.json()})}
function list(){
 setMeta("");
 var apiFailed=false;
 Promise.all([
  getJson("/blog/posts.json").catch(function(){return {posts:[]}}),
  getJson("/api/posts").catch(function(){apiFailed=true;return {posts:[]}})
 ]).then(function(r){
  view.textContent="";var seen={},ps=[];
  (r[0].posts||[]).concat(r[1].posts||[]).forEach(function(p){if(p&&p.slug&&!seen[p.slug]){seen[p.slug]=1;ps.push(p)}});
  ps.sort(function(a,b){return a.date<b.date?1:-1});
  if(!ps.length){view.appendChild(el("p","hint",apiFailed?"文章暫時無法載入，請稍後再試。":"目前還沒有文章，敬請期待。"));return}
  var g=el("div","devs");
  ps.forEach(function(p){
   var a=el("a","dev blogcard");a.href=p.url||("?p="+encodeURIComponent(p.slug));
   var cv=safeImg(p.cover);if(cv){var im=el("img");im.src=cv;im.alt="";im.loading="lazy";a.appendChild(im)}
   a.appendChild(el("b",null,p.title));a.appendChild(el("span",null,fmt(p.date)+(p.tags&&p.tags.length?"・"+p.tags.join("、"):"")));
   if(p.summary)a.appendChild(el("span","full",p.summary));
   g.appendChild(a)});
  view.appendChild(g)
 })}
function one(slug){
 fetch("/api/posts/"+encodeURIComponent(slug),{headers:{accept:"application/json"}}).then(function(r){if(!r.ok)throw r.status;return r.json()}).then(function(d){
  var p=d.post;setMeta(p.title);view.textContent="";
  var back=el("a","blogback","← 回到文章列表");back.href="./";view.appendChild(back);
  view.appendChild(el("h3",null,p.title));
  view.appendChild(el("p","hint",fmt(p.date)+(p.tags&&p.tags.length?"・"+p.tags.join("、"):"")));
  var cv=safeImg(p.cover);if(cv){var im=el("img","blogcover");im.src=cv;im.alt=p.title;view.appendChild(im)}
  paragraphs(p.body,view);
  var vs=(p.videos||[]),made=false;vs.forEach(function(u){var c=videoCard(u,p.title);if(c){view.appendChild(c);made=true}});
  if(made&&window.initVideoCards)window.initVideoCards(view);
 }).catch(function(s){view.textContent="";view.appendChild(el("p","hint",s===404?"找不到這篇文章。":"文章暫時無法載入，請稍後再試。"));var back=el("a","blogback","← 回到文章列表");back.href="./";view.appendChild(back)})}
var q=new URLSearchParams(location.search).get("p");if(q)one(q);else list();
})();
