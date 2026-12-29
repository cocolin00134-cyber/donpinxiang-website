/* 丼品香網站共用腳本：門市／菜單資料、線上點餐卡片、菜單與介紹視窗、首頁輪播、站內影片播放。每頁依實際存在的元素啟用。 */
var BASE=document.documentElement.getAttribute("data-base")||"";
// ===== 內容設定：把「待補」換成實際資料即可 =====
var STORES=[
 {name:"三重雙園店",addr:"新北市三重區雙園街105號",tel:"0963-571-849",hours:"11:00–14:00／16:30–02:00",
  line:"https://line.me/R/ti/p/@469wmrul",uber:"https://www.ubereats.com/tw/store/%E4%B8%BC%E5%93%81%E9%A6%99-%E4%B8%BC%E9%A3%AF%E5%92%96%E5%93%A9%E9%A3%AF%E5%B0%88%E8%B3%A3-%E4%B8%89%E9%87%8D%E5%BA%97/HFAEr3odXqOGn_Exjzl7ng?diningMode=DELIVERY&surfaceName=",panda:"https://www.foodpanda.com.tw/restaurant/i2x5/jing-pin-xiang"},
 {name:"基隆新豐店",addr:"基隆市中正區新豐街283號",tel:"0936-366-397",hours:"11:00–21:00",
  line:"https://line.me/R/ti/p/@621eyvui",uber:"https://www.ubereats.com/tw/store/%E4%B8%BC%E5%93%81%E9%A6%99-%E5%9F%BA%E9%9A%86%E6%96%B0%E8%B1%90%E5%BA%97/AlehlFl3X2Wnk4hs9MSs-w?diningMode=DELIVERY&surfaceName=",panda:"https://www.foodpanda.com.tw/restaurant/ixo3/jing-pin-xiang-ji-long-xin-feng-dian"},
 {name:"板橋新埔店",addr:"新北市板橋區莊敬路210號",tel:"0970-396-273",hours:"11:00–21:00",
  line:"https://line.me/R/ti/p/@688bncqk",uber:"https://www.ubereats.com/store-browse-uuid/cf68a61b-00b8-5883-b01b-5782f9401287?diningMode=DELIVERY",panda:""}
];
function P(n,p,x){return {name:n,price:"$"+p,hot:x}}
var MENU={
"丼飯":[P("雞肉親子丼","120　特盛 $200"),P("牛五花丼飯","135　特盛 $215"),P("牛雞雙享丼","145　特盛 $225",1),P("咔滋豬排丼",170),P("炸唐揚雞丼",170),P("日式炸蝦丼","190　特盛 $250"),P("日式炸牡蠣丼","250　特盛 $340"),P("美國無骨牛小排丼",380)],
"咖哩飯":[P("日式咖哩飯（無肉）",100),P("嫩燒雞肉咖哩飯",140),P("牛五花咖哩飯",160),P("辣味雞球咖哩飯",160),P("炸可樂餅咖哩飯",170),P("咔滋豬排咖哩飯",190),P("炸唐揚雞咖哩飯",190,1),P("日式炸蝦咖哩飯",210),P("酥炸牡蠣咖哩飯",270),P("美國無骨牛小排咖哩飯",390)],
"烏龍麵":[P("雞肉咖哩烏龍麵",150),P("牛五花炒烏龍麵",170)],
"小菜":[P("嚴選紅藜麥飯",30),P("水煮蛋",20),P("日式黃金泡菜",50),P("胡麻花椰菜",50),P("手做玉子燒",75),P("起司玉子燒",95),P("單點咖哩醬",80)],
"炸物":[P("日本炸牡蠣（2顆）",100),P("日式炸豬排",90),P("日式唐揚雞",90),P("咖哩可樂餅",45),P("日式炸蝦（2尾）",60),P("雙色QQ球",60),P("辣味雞球",60),P("日式脆薯",55),P("炸洋蔥圈",55),P("香蕉春捲（2支）",50),P("爆漿榴槤球",50)],
"例湯":[P("味噌湯",35),P("蛋包味噌湯",60)],
"甜品":[P("茉莉茶凍",35),P("貓山王榴槤125g",299),P("香蘭藍花米糕",45),P("香蘭芋頭娘惹糕",45),P("香蘭咖椰糕",45)],
"飲品":[P("古早味冬瓜茶",35),P("零卡可口可樂",35),P("美粒果柳橙汁",35),P("蜜香烏龍冷泡茶",35)]};
var NOTES={"丼飯":"經典人氣丼飯，滿滿料，大滿足。可加購起司。全品項使用紅藜麥飯。","咖哩飯":"濃郁日式咖哩，經典美味。可加購起司。全品項使用紅藜麥飯。","烏龍麵":"","小菜":"","炸物":"外酥內嫩，人氣必點。","例湯":"","甜品":"","飲品":"餐搭飲料／組合另有優惠。"};
// ===============================================
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function row(k,v){return "<dt>"+k+"</dt><dd>"+(v?esc(v):'<span class="todo">待補</span>')+"</dd>"}
function btn(cls,label,url){return url?'<a class="'+cls+'" href="'+esc(url)+'" target="_blank" rel="noopener">'+label+'</a>':'<a class="'+cls+' off">'+label+'（連結待補）</a>'}
var __st=document.getElementById("stores");if(__st)__st.innerHTML=STORES.map(function(s){
 var map=s.addr?'<a class="map" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent("丼品香 "+s.addr)+'">📍 位置導航</a>':'<a class="map off">📍 位置導航</a>';
 var tel=s.tel?'<a class="map" target="_top" href="tel:'+s.tel.replace(/[^0-9+]/g,"")+'">📞 '+esc(s.tel)+'</a>':'<a class="map off">📞 撥打電話</a>';
 return '<div class="store"><h3>'+s.name+'</h3><dl>'+row("地址",s.addr)+row("營業時間",s.hours)+'</dl><div class="acts">'+
  btn("line","LINE 線上點餐",s.line)+btn("uber","Uber Eats",s.uber)+btn("panda","foodpanda 熊貓",s.panda)+map+tel+'</div></div>'}).join("");
var IMG={"味噌湯": "assets/menu/m-392ba517b6.jpg", "咖哩可樂餅": "assets/menu/m-655ffedfd5.jpg", "日式唐揚雞": "assets/menu/m-89b045d2b9.jpg", "日式脆薯": "assets/menu/m-c6ed4098b3.jpg", "日式黃金泡菜": "assets/menu/m-7658aea343.jpg", "辣味雞球": "assets/menu/m-795ab57635.jpg", "蔬菜可樂餅": "assets/menu/m-0f4179348a.jpg", "炸洋蔥圈": "assets/menu/m-c41fa74721.jpg", "日式炸蝦（2尾）": "assets/menu/m-b2193438d7.jpg", "日式炸鱈魚": "assets/menu/m-8a89599328.jpg", "起司玉子燒": "assets/menu/m-c31716b72c.jpg", "日式炸豬排": "assets/menu/m-cd1ad8dceb.jpg", "胡麻花椰菜": "assets/menu/m-0ee6331734.jpg", "日本炸牡蠣（2顆）": "assets/menu/m-206d92d6fb.jpg", "牛五花炒烏龍麵": "assets/menu/m-de481d04f6.jpg", "辣味雞球咖哩飯": "assets/menu/m-a110a7bf82.jpg", "日式咖哩飯（無肉）": "assets/menu/m-82e07da347.jpg", "牛五花咖哩飯": "assets/menu/m-98e711600c.jpg", "炸可樂餅咖哩飯": "assets/menu/m-804bbd9005.jpg", "酥炸牡蠣咖哩飯": "assets/menu/m-0c1143c0cd.jpg", "日式炸蝦咖哩飯": "assets/menu/m-adc8e093f4.jpg", "美國無骨牛小排咖哩飯": "assets/menu/m-2f1f8a0620.jpg", "炸唐揚雞咖哩飯": "assets/menu/m-a4b103413f.jpg", "嫩燒雞肉咖哩飯": "assets/menu/m-5423a305c7.jpg", "咔滋豬排咖哩飯": "assets/menu/m-05ec86a7bb.jpg", "咔滋鱈魚咖哩飯": "assets/menu/m-c175fb9003.jpg", "牛五花丼飯": "assets/menu/m-8d4dd890ad.jpg", "牛雞雙享丼": "assets/menu/m-b8c27a1bf1.jpg", "炸唐揚雞丼": "assets/menu/m-233a2e21f5.jpg", "日式炸蝦丼": "assets/menu/m-3de5af01a6.jpg", "美國無骨牛小排丼": "assets/menu/m-dcddbc899d.jpg", "咔滋豬排丼": "assets/menu/m-817a4ba45b.jpg", "雞肉親子丼": "assets/menu/m-d3b5e4adfd.jpg", "咔滋鱈魚丼": "assets/menu/m-5bc08ec2d2.jpg", "雙色QQ球": "assets/menu/m-74e8316267.jpg", "零卡可口可樂": "assets/menu/m-47c5e5d244.jpg", "美粒果柳橙汁": "assets/menu/m-2186bf9c5d.jpg", "蛋包味噌湯": "assets/menu/m-b475efa4b7.jpg", "水煮蛋": "assets/menu/m-1db122c420.jpg", "單點咖哩醬": "assets/menu/m-3901527625.jpg", "茉莉茶凍": "assets/menu/m-a8913501dd.jpg", "絲滑綿布丁": "assets/menu/m-1570337503.jpg", "招牌霜淇淋": "assets/menu/m-1224089f75.jpg", "嚴選紅藜麥飯": "assets/menu/m-789fe314e5.jpg"};
var DESC={"嫩炒牛五花":"精選油花分布均勻的牛五花，經大火嫩炒，帶出牛肉鮮香與豐富肉汁。口感軟嫩、香氣十足，搭配粒粒分明的紅藜麥飯，每一口都滿足。","嫩炒雞腿丁":"嚴選鮮嫩雞腿肉，切成適口大小，炒出外香內嫩的迷人風味。肉質鮮嫩多汁，口感飽滿，搭配紅藜麥飯，簡單吃也能享受豐富美味。","招牌霜淇淋":"口感細緻綿密，入口滑順，帶來恰到好處的甜蜜享受。無論是餐後解膩，還是午後想來點小確幸，都是為日常增添幸福感的美味甜點。","絲滑綿布丁":"細緻滑嫩的口感，入口柔滑、奶香迷人，搭配香甜風味，每一口都散發療癒魅力。簡單純粹的經典甜點，讓用餐時光多一份甜蜜。","零卡可口可樂":"熟悉的可樂氣泡與暢快口感，搭配無糖、零熱量的清爽選擇。冰涼暢飲，搭配丼飯或咖哩飯都合適，享受美食也能多一種選擇。","嚴選紅藜麥飯":"以紅藜麥入飯，為日常米飯增添自然穀香與豐富口感。每一口都能感受米飯的香氣與紅藜麥的細緻層次，讓平凡主食也多一份營養搭配的可能。","美國無骨牛小排丼":"嚴選美國 USDA Choice 特選級無骨牛小排，油花與肉質兼具，經細心烹調，展現牛肉鮮嫩口感與濃郁肉香。搭配嚴選紅藜麥飯，讓牛肉的醇厚風味與米飯香氣相互襯托，打造層次豐富、令人滿足的美味丼飯。","美國無骨牛小排咖哩飯":"嚴選美國 USDA Choice 特選級無骨牛小排，搭配香濃日式咖哩醬汁，讓牛肉的鮮美肉香與咖哩的醇厚風味完美融合。佐以嚴選紅藜麥飯，呈現濃郁、豐富且令人回味的咖哩美味。","雞肉親子丼": "嫩雞腿肉搭配滑嫩蛋液，以日式醬汁細火燉煮，鹹甜醇香，搭配熱騰騰白飯，每一口都充滿日式家常風味。", "牛五花丼飯": "香嫩牛五花大火拌炒，搭配洋蔥與特製日式醬汁，肉香濃郁、鹹甜順口，簡單卻讓人一口接一口。", "牛雞雙享丼": "一碗同時享受牛五花與嫩雞肉，搭配特製日式醬汁與白飯，雙重肉香一次滿足，適合想吃多一點的你。", "咔滋豬排丼": "厚實豬排裹上酥脆麵衣，炸至金黃咔滋，搭配香甜日式醬汁與白飯，外酥內嫩、份量滿足。", "炸唐揚雞丼": "嫩雞肉醃製入味後酥炸至金黃，外酥內嫩、肉汁豐富，搭配白飯與日式風味醬汁，美味超涮嘴。", "咔滋鱈魚丼": "鮮嫩鱈魚裹上酥脆麵衣，炸至金黃酥香，外酥內嫩、魚肉細緻，搭配白飯享受滿滿海味。", "日式炸蝦丼": "精選鮮甜蝦子裹上輕盈酥脆麵衣，炸至金黃香脆，搭配白飯與日式醬汁，鮮香酥脆超滿足。", "日式咖哩飯（無肉）": "濃郁日式咖哩醬搭配香Q白飯，醇厚鹹甜、香氣十足，簡單純粹也很滿足。", "嫩燒雞肉咖哩飯": "嫩燒雞肉搭配濃郁日式咖哩，雞肉鮮嫩入味，咖哩香醇順口，每一口都超下飯。", "牛五花咖哩飯": "香嫩牛五花搭配濃郁日式咖哩，肉香與咖哩完美融合，鹹香濃郁、口口滿足。", "辣味雞球咖哩飯": "酥香辣味雞球搭配濃郁日式咖哩，微辣爽口、外酥內嫩，喜歡辣味的你一定不能錯過。", "炸可樂餅咖哩飯": "金黃酥脆可樂餅搭配濃郁日式咖哩，外酥內綿、咖哩香醇，經典日式美味一次滿足。", "咔滋豬排咖哩飯": "厚實豬排炸至金黃酥脆，搭配香濃日式咖哩，外酥內嫩、咖哩濃郁超下飯。", "炸唐揚雞咖哩飯": "日式唐揚雞炸至金黃酥脆，外酥內嫩、肉汁豐富，搭配濃郁咖哩，香氣十足。", "咔滋鱈魚咖哩飯": "香酥鱈魚搭配濃郁日式咖哩，魚肉細嫩、外酥內香，海味與咖哩碰撞出獨特風味。", "日式炸蝦咖哩飯": "鮮甜炸蝦裹上金黃酥脆麵衣，搭配濃郁日式咖哩，酥脆鮮香、超級下飯。", "酥炸牡蠣咖哩飯": "鮮嫩牡蠣裹上酥脆麵衣炸至金黃，搭配濃郁日式咖哩，外酥內嫩、滿滿海味。", "雞肉咖哩烏龍麵": "嫩燒雞肉搭配濃郁日式咖哩醬與Q彈烏龍麵，咖哩香醇入味，麵條滑順又有嚼勁。", "牛五花炒烏龍麵": "香嫩牛五花搭配Q彈烏龍麵大火拌炒，吸附滿滿日式醬香，肉香濃郁、鹹香涮嘴。", "日本炸牡蠣（2顆）": "鮮嫩牡蠣裹上金黃酥脆麵衣，外酥內嫩、海味濃郁，一份兩顆剛剛好。", "日式炸豬排": "厚實豬排裹上酥脆麵衣，炸至金黃香酥，外酥內嫩、肉香十足。", "日式唐揚雞": "嫩雞肉日式醃製入味後酥炸，外酥內嫩、肉汁豐富，香酥涮嘴。", "日式炸鱈魚": "鱈魚炸至外皮金黃酥脆，魚肉細嫩、油脂香氣十足，滿滿日式海味。", "蔬菜可樂餅": "金黃酥脆的蔬菜可樂餅，外酥內綿，蔬菜香甜搭配細緻口感，清爽又涮嘴。", "咖哩可樂餅": "酥脆金黃外皮包裹濃郁咖哩內餡，外酥內綿、咖哩香氣十足，經典日式風味。", "日式炸蝦（2尾）": "鮮甜蝦肉裹上金黃酥脆麵衣，外酥內嫩、蝦味鮮甜，一份兩尾超滿足。", "雙色QQ球": "紫、黃雙色QQ球，外酥內Q、口感香甜有嚼勁，一口一顆超涮嘴。", "辣味雞球": "金黃酥脆辣味雞球，外酥內嫩、香辣涮嘴，越吃越過癮。", "日式脆薯": "金黃酥脆的日式脆薯，外酥內鬆、鹹香涮嘴，簡單卻讓人一口接一口。", "炸洋蔥圈": "洋蔥裹上酥脆麵衣炸至金黃，外酥內嫩、洋蔥香甜，經典人氣小點。", "日式黃金泡菜": "酸甜爽脆的黃金泡菜，清爽開胃又解膩，搭配丼飯或咖哩都非常適合。", "胡麻花椰菜": "清脆花椰菜搭配濃郁培煎胡麻醬，芝麻香氣十足，爽口又涮嘴。", "手做玉子燒": "手工製作的日式玉子燒，蛋香濃郁、口感柔嫩，帶有淡淡日式甜香。", "起司玉子燒": "柔嫩玉子燒包裹濃郁起司，蛋香與起司香完美融合，鹹香滑嫩超滿足。", "單點咖哩醬": "特製日式咖哩醬，濃郁滑順、香氣十足，搭配白飯、炸物都超下飯。", "水煮蛋": "簡單美味的水煮蛋，蛋白滑嫩、蛋黃香濃，清爽又有飽足感。", "味噌湯": "日式味噌湯，湯頭溫潤甘醇，搭配豆腐與海帶，暖胃又順口。", "蛋包味噌湯": "溫潤味噌湯搭配柔嫩蛋花，蛋香融入濃郁湯頭，口感滑順又暖胃。", "古早味冬瓜茶": "古早味冬瓜茶，清甜順口、茶香淡雅，冰涼暢飲最適合搭配餐點。", "美粒果柳橙汁": "香甜柳橙風味，果香清新、酸甜順口，冰涼享用更加爽口。", "蜜香烏龍冷泡茶": "冷泡蜜香烏龍茶，茶香清雅並帶淡淡蜜香，甘醇順口、清爽解膩。", "茉莉茶凍": "茉莉茶香融入Q彈茶凍，清香淡雅、口感滑嫩，飯後來一份剛剛好。"};
var cats=Object.keys(MENU),cur=cats[0];
function renderMenu(){
 document.getElementById("cats").innerHTML=cats.map(function(c){return '<button class="'+(c===cur?"on":"")+'" data-c="'+c+'">'+c+'</button>'}).join("");
 var list=MENU[cur];
 document.getElementById("items").innerHTML=list.map(function(i){return '<div class="item'+(DESC[i.name]?' click" tabindex="0" role="button" data-n="'+esc(i.name):'')+'">'+(IMG[i.name]?'<img loading="lazy" decoding="async" src="'+BASE+IMG[i.name]+'" alt="'+esc(i.name)+'">':'')+'<b>'+esc(i.name)+(i.hot?' 🔥':'')+'</b></div>'}).join("");
 document.getElementById("menuNote").textContent=NOTES[cur]||"";
}
if(document.getElementById("cats"))document.getElementById("cats").addEventListener("click",function(e){var c=e.target.getAttribute("data-c");if(c){cur=c;renderMenu()}});
var PARTNER_URL="https://line.me/ti/p/~holy7758";
(function(){var b=document.getElementById("pbtn");if(b&&PARTNER_URL){b.href=PARTNER_URL;b.target="_blank";b.rel="noopener";b.className="btn";b.textContent="洽詢品牌合作"}})();
if(document.getElementById("cats"))renderMenu();
(function(){if(!document.getElementById("modal"))return;var m=document.getElementById("modal"),mi=document.getElementById("mimg"),mt=document.getElementById("mtitle"),md=document.getElementById("mdesc"),last=null;
function openM(n){mt.textContent=n;md.textContent=DESC[n]||"";if(IMG[n]){mi.src=BASE+IMG[n];mi.alt=n;mi.style.display="block"}else{mi.removeAttribute("src");mi.style.display="none"}m.hidden=false;document.body.style.overflow="hidden";last=document.activeElement;document.getElementById("mclose").focus()}
function closeM(){m.hidden=true;document.body.style.overflow="";if(last&&last.focus)last.focus()}
var box=document.getElementById("items");
box.addEventListener("click",function(e){var t=e.target.closest(".item.click");if(t)openM(t.getAttribute("data-n"))});
box.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){var t=e.target.closest(".item.click");if(t){e.preventDefault();openM(t.getAttribute("data-n"))}}});
m.addEventListener("click",function(e){if(e.target===m)closeM()});
document.getElementById("mclose").onclick=closeM;document.getElementById("mcta").onclick=closeM;
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!m.hidden)closeM()})})();
(function(){if(!document.getElementById("car"))return;var car=document.getElementById("car"),sl=car.querySelectorAll(".slide"),dots=document.getElementById("dots"),i=0,t=null,n=sl.length;
for(var k=0;k<n;k++){(function(k){var b=document.createElement("button");b.setAttribute("aria-label","第"+(k+1)+"張");b.onclick=function(){go(k);restart()};dots.appendChild(b)})(k)}
function go(x){i=(x+n)%n;for(var k=0;k<n;k++){sl[k].classList.toggle("on",k===i);dots.children[k].classList.toggle("on",k===i)}}
function restart(){stop();if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches)t=setInterval(function(){go(i+1)},5000)}
function stop(){if(t){clearInterval(t);t=null}}
car.querySelector(".prev").onclick=function(){go(i-1);restart()};
car.querySelector(".next").onclick=function(){go(i+1);restart()};
car.addEventListener("mouseenter",stop);car.addEventListener("mouseleave",restart);
var sx=null;car.addEventListener("touchstart",function(e){sx=e.touches[0].clientX},{passive:true});
car.addEventListener("touchend",function(e){if(sx===null)return;var d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>40){go(i+(d<0?1:-1));restart()}sx=null});
go(0);restart()})();

// ===== 首頁：三間門市快捷卡片（資料同上方 STORES）=====
(function(){var sm=document.getElementById("storesMini");if(!sm)return;
 sm.innerHTML=STORES.map(function(s){
  var map=s.addr?'<a class="map" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent("丼品香 "+s.addr)+'">📍 位置導航</a>':'<a class="map off">📍 位置導航</a>';
  return '<div class="store"><h3>'+s.name+'</h3><dl>'+row("營業時間",s.hours)+'</dl><div class="acts"><a class="go" href="'+BASE+'order/">線上點餐</a>'+map+'</div></div>'}).join("")})();

// ===== 站內影片：點「在此播放」才載入播放器，影片留在本站播放 =====
(function(){
 function mk(c){
  if(c.getAttribute("data-init"))return;c.setAttribute("data-init","1");
  var src=c.getAttribute("data-embed"),shape=c.getAttribute("data-shape")||"land",box=c.querySelector(".vbox"),btn=c.querySelector(".vplay");
  var th=c.getAttribute("data-thumb");
  if(th){var im=new Image();im.onload=function(){btn.style.backgroundImage='linear-gradient(rgba(0,0,0,.25),rgba(0,0,0,.25)),url("'+th+'")';btn.classList.add("hasth")};im.onerror=function(){};im.src=th}
  btn.addEventListener("click",function(){
   var f=document.createElement("iframe");
   f.src=src;f.title=c.getAttribute("data-title")||"影片";f.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";f.setAttribute("allowfullscreen","");f.setAttribute("referrerpolicy","strict-origin-when-cross-origin");
   box.replaceChild(f,btn);
   if(typeof window.gtag==="function"){try{window.gtag("event","video_play",{platform:c.getAttribute("data-platform")||"",video_title:c.getAttribute("data-title")||"",page_location:location.href,section:c.getAttribute("data-section")||"news"})}catch(e){}}
  });
 }
 window.initVideoCards=function(root){var w=(root||document).querySelectorAll(".vcard[data-embed]");for(var i=0;i<w.length;i++)mk(w[i])};
 window.initVideoCards();
})();

;(function(){document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[data-lb]");if(!a)return;e.preventDefault();
var d=document.createElement("div");d.className="lb";d.setAttribute("role","dialog");d.setAttribute("aria-label","放大照片");
var im=document.createElement("img");im.src=a.getAttribute("href");im.alt=(a.querySelector("img")||{}).alt||"";
var b=document.createElement("button");b.type="button";b.setAttribute("aria-label","關閉");b.textContent="\u2715";
function close(){d.remove();document.removeEventListener("keydown",k)}function k(ev){if(ev.key==="Escape")close()}
d.addEventListener("click",close);b.addEventListener("click",close);document.addEventListener("keydown",k);d.appendChild(im);d.appendChild(b);document.body.appendChild(d)})})();
