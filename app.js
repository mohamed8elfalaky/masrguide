/* MasrGuide | Smart Tourism Platform for Egypt — app logic
   Firebase: optional. If firebase-config.js holds a real config, places sync
   with Firestore collection "places"; otherwise everything runs on the
   built-in seed data + localStorage (works fully offline). */
window.MG = (function(){
"use strict";
const $ = s => document.querySelector(s);
const LS = {
  get(k, d){ try{ const v = localStorage.getItem("mg_"+k); return v==null? d : JSON.parse(v); }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem("mg_"+k, JSON.stringify(v)); }catch(e){} }
};
const esc = s => String(s==null?"":s).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- i18n ---------- */
const I18N = {
  chooseLang:{ar:"اختر لغتك / Choose your language",en:"Choose your language / اختر لغتك"},
  langFoot:{ar:"يمكنك تغيير اللغة في أي وقت من أعلى الصفحة",en:"You can change the language anytime from the top of the page"},
  tagline:{ar:"Smart Tourism Platform for Egypt",en:"Smart Tourism Platform for Egypt"},
  navHome:{ar:"الرئيسية",en:"Home"}, navPlanner:{ar:"مخطط الرحلات",en:"Trip Planner"},
  navFav:{ar:"المفضلة ♥",en:"Favorites ♥"}, navAdmin:{ar:"لوحة الإدارة",en:"Admin"},
  footNote:{ar:"دليلك للسياحة في مصر — الأسعار تقريبية (2026)، تأكد قبل الزيارة.",en:"Your guide to tourism in Egypt — prices are approximate (2026), please confirm before visiting."},
  footPlaces:{ar:"مكاناً حقيقياً",en:"real places"}, footCats:{ar:"أقسام سياحية",en:"tourism categories"}, footLang:{ar:"عربي / English",en:"Arabic / English"},
  heroTitle:{ar:"اكتشف <span>مصر</span> كما لم ترها من قبل",en:"Discover <span>Egypt</span> like never before"},
  heroSub:{ar:"أماكن حقيقية، أسعار تذاكر، طرق وصول، خدمات قريبة، ومخطط رحلات ذكي — كل مصر في تطبيق واحد.",en:"Real places, ticket prices, routes, nearby services and a smart trip planner — all of Egypt in one app."},
  searchPh:{ar:"ابحث عن مكان… (مثال: الأهرامات، دهب، سيوة)",en:"Search a place… (e.g. Pyramids, Dahab, Siwa)"},
  search:{ar:"بحث",en:"Search"},
  categories:{ar:"أقسام السياحة",en:"Tourism Categories"},
  featured:{ar:"أماكن مميزة",en:"Featured Places"},
  places:{ar:"مكان",en:"places"},
  sort:{ar:"ترتيب حسب",en:"Sort by"}, byRating:{ar:"الأعلى تقييماً",en:"Highest rated"},
  byPriceAsc:{ar:"الأقل سعراً للتذكرة",en:"Lowest ticket price"}, byPriceDesc:{ar:"الأعلى سعراً للتذكرة",en:"Highest ticket price"},
  byName:{ar:"الاسم (أ – ي)",en:"Name (A – Z)"},
  filterCity:{ar:"كل المحافظات / المدن",en:"All cities"}, filterGov:{ar:"الموقع",en:"Location"},
  noResults:{ar:"لا توجد نتائج مطابقة — جرّب كلمة أخرى.",en:"No matching results — try another word."},
  details:{ar:"التفاصيل",en:"Details"}, addTrip:{ar:"أضف للرحلة",en:"Add to trip"},
  bookTicket:{ar:"احجز تذكرة",en:"Book ticket"}, booked:{ar:"تم تسجيل طلب حجز التذكرة! ستظهر العمولة في لوحة الإدارة.",en:"Ticket booking recorded! Its commission shows in the admin dashboard."},
  addedTrip:{ar:"تمت الإضافة إلى مخطط الرحلة",en:"Added to your trip plan"},
  addedFav:{ar:"أُضيف إلى المفضلة",en:"Added to favorites"}, removedFav:{ar:"أُزيل من المفضلة",en:"Removed from favorites"},
  hours:{ar:"مواعيد العمل",en:"Opening hours"}, tickets:{ar:"أسعار التذاكر",en:"Ticket prices"},
  duration:{ar:"مدة الزيارة",en:"Visit duration"}, season:{ar:"أفضل وقت",en:"Best season"},
  transport:{ar:"المواصلات",en:"Transport"}, routes:{ar:"طرق الوصول والتكلفة التقديرية",en:"How to get there & estimated cost"},
  nearby:{ar:"خدمات قريبة (تربط تلقائياً)",en:"Nearby services (auto-linked)"},
  restaurants:{ar:"مطاعم",en:"Restaurants"}, markets:{ar:"سوبر ماركت",en:"Supermarkets"}, pharmacies:{ar:"صيدليات",en:"Pharmacies"},
  free:{ar:"دخول مجاني",en:"Free entry"}, eg:{ar:"مصري",en:"Egyptian"}, foreign:{ar:"أجنبي",en:"Foreigner"},
  student:{ar:"طالب",en:"Student"}, child:{ar:"طفل",en:"Child"}, adult:{ar:"بالغ",en:"Adult"},
  rateIt:{ar:"قيّم هذا المكان",en:"Rate this place"}, yourComment:{ar:"اكتب رأيك…",en:"Write your review…"},
  sendRating:{ar:"أرسل التقييم",en:"Submit rating"}, thanksRating:{ar:"شكراً! تم حفظ تقييمك.",en:"Thank you! Your rating was saved."},
  similar:{ar:"أماكن مشابهة",en:"Similar places"}, mapLink:{ar:"عرض على خرائط جوجل",en:"View on Google Maps"},
  plannerTitle:{ar:"مخطط الرحلات الذكي",en:"Smart Trip Planner"},
  plannerSub:{ar:"اختر نوع الرحلة والأماكن، وسنرتّب لك الخطة تلقائياً حسب المدينة والوقت والمسافة، مع قائمة تجهيزات ذكية.",en:"Pick a trip type and places — we auto-organise the plan by city, time and distance, with a smart packing list."},
  tripType:{ar:"نوع الرحلة",en:"Trip type"}, days:{ar:"عدد الأيام",en:"Days"}, travelers:{ar:"عدد المسافرين",en:"Travelers"},
  visitorType:{ar:"نوع الزائر (لحساب التذاكر)",en:"Visitor type (for ticket total)"},
  choosePlaces:{ar:"اختر الأماكن",en:"Choose places"}, genPlan:{ar:"أنشئ خطتي",en:"Build my plan"},
  planReady:{ar:"خطتك جاهزة",en:"Your plan is ready"}, totalTickets:{ar:"إجمالي التذاكر",en:"Total tickets"},
  packing:{ar:"قائمة التجهيزات الذكية",en:"Smart packing list"},
  savePlan:{ar:"احفظ الخطة",en:"Save plan"}, planSaved:{ar:"تم حفظ الخطة",en:"Plan saved"},
  savedPlans:{ar:"خططي المحفوظة",en:"My saved plans"}, noPlans:{ar:"لا توجد خطط محفوظة بعد.",en:"No saved plans yet."},
  printPlan:{ar:"اطبع الخطة",en:"Print plan"},
  favTitle:{ar:"أماكني المفضلة",en:"My favorite places"}, noFav:{ar:"لا توجد أماكن مفضلة بعد — اضغط ♥ على أي مكان.",en:"No favorites yet — tap ♥ on any place."},
  adminTitle:{ar:"لوحة تحكم الإدارة",en:"Admin Dashboard"},
  adminPass:{ar:"كلمة مرور الإدارة (للتجربة: admin123)",en:"Admin password (demo: admin123)"},
  enter:{ar:"دخول",en:"Enter"}, wrongPass:{ar:"كلمة المرور غير صحيحة",en:"Wrong password"},
  totalPlaces:{ar:"إجمالي الأماكن",en:"Total places"}, avgRating:{ar:"متوسط التقييم",en:"Average rating"},
  totalReviews:{ar:"إجمالي التقييمات",en:"Total ratings"}, topCat:{ar:"أكثر قسم طلباً",en:"Most requested category"},
  catDemand:{ar:"أكثر الأقسام طلباً (نقرات الزوار)",en:"Most requested categories (visitor clicks)"},
  managePlaces:{ar:"إدارة الأماكن",en:"Manage places"}, addPlace:{ar:"إضافة مكان جديد",en:"Add new place"},
  edit:{ar:"تعديل",en:"Edit"}, del:{ar:"حذف",en:"Delete"}, save:{ar:"حفظ",en:"Save"}, cancel:{ar:"إلغاء",en:"Cancel"},
  placeNameAr:{ar:"الاسم (عربي)",en:"Name (Arabic)"}, placeNameEn:{ar:"الاسم (English)",en:"Name (English)"},
  city:{ar:"المدينة",en:"City"}, category:{ar:"القسم",en:"Category"}, priceEg:{ar:"سعر التذكرة — مصري (ج.م)",en:"Ticket price — Egyptian (EGP)"},
  featuredPaid:{ar:"مكان مميز / مدفوع ⭐",en:"Featured / paid place ⭐"},
  confirmDel:{ar:"هل أنت متأكد من حذف هذا المكان؟",en:"Are you sure you want to delete this place?"},
  placeSaved:{ar:"تم حفظ المكان",en:"Place saved"}, placeDeleted:{ar:"تم حذف المكان",en:"Place deleted"},
  reviewsList:{ar:"متابعة التقييمات",en:"Ratings & reviews"}, noReviews:{ar:"لا توجد تقييمات بعد.",en:"No ratings yet."},
  partners:{ar:"شراكات — هيئات سياحة وفنادق ووكالات سفر",en:"Partnerships — tourism authorities, hotels & travel agencies"},
  addPartner:{ar:"إضافة شريك",en:"Add partner"}, partnerName:{ar:"اسم الشريك",en:"Partner name"},
  revenue:{ar:"نموذج الربح",en:"Revenue model"},
  revFeatured:{ar:"أماكن مميزة مدفوعة",en:"Paid featured listings"},
  revCommission:{ar:"عمولة حجز التذاكر (10%)",en:"Ticket booking commission (10%)"},
  revSubs:{ar:"اشتراكات مطاعم ومحلات على الخريطة",en:"Restaurant & shop map subscriptions"},
  revPartners:{ar:"شراكات نشطة",en:"Active partnerships"},
  bookings:{ar:"حجوزات تذاكر مسجلة",en:"Ticket bookings recorded"},
  back:{ar:"← رجوع",en:"← Back"}, home:{ar:"الرئيسية",en:"Home"},
  egp:{ar:"ج.م",en:"EGP"}, perPerson:{ar:"للشخص",en:"per person"},
  day:{ar:"اليوم",en:"Day"}, freeDay:{ar:"يوم حر — استراحة أو نشاط اختياري",en:"Free day — rest or an optional activity"},
  from:{ar:"من",en:"From"}, time:{ar:"الوقت",en:"Time"}, cost:{ar:"التكلفة",en:"Cost"},
  desc:{ar:"الوصف",en:"Description"}, about:{ar:"عن المكان",en:"About the place"},
  open24:{ar:"مفتوح",en:"Open"}, reviewsCount:{ar:"تقييم",en:"ratings"}
};

/* ---------- state ---------- */
let lang = LS.get("lang", null);
let places = [];
let favs = new Set(LS.get("favs", []));
let ratings = LS.get("ratings", {});      // placeId -> [{stars, comment, at}]
let catClicks = LS.get("catClicks", {});  // catId -> count
let bookings = LS.get("bookings", []);    // {placeId, amount, at}
let partners = LS.get("partners", null);
let plans = LS.get("plans", []);
let tripSel = new Set(LS.get("tripSel", []));
let adminAuthed = false;
let editingId = null;

function seedPlaces(){
  const base = (window.MG_PLACES||[]).map(p=>({...p}));
  const over = LS.get("placesOverride", null);
  if(over){ // admin edits/deletes/adds stored locally
    const map = {}; base.forEach(p=>map[p.id]=p);
    over.forEach(p=>{ if(p._deleted){ delete map[p.id]; } else map[p.id]=p; });
    return Object.values(map);
  }
  return base;
}
function savePlacesOverride(){
  LS.set("placesOverride", places.map(p=>({...p})));
  syncPlacesToFirebase();
}
function getPlace(id){ return places.find(p=>p.id===id); }
function catOf(id){ return (window.MG_CATEGORIES||[]).find(c=>c.id===id); }
function L(o){ return o ? (o[lang] || o.ar || o.en || "") : ""; }
function t(k){ return (I18N[k] && I18N[k][lang]) || k; }
function stars(r){ const f=Math.round(r); return "★".repeat(f)+"☆".repeat(5-f); }
function fmt(n){ return Number(n||0).toLocaleString(lang==="ar"?"ar-EG":"en-US"); }
function priceLabel(p){
  if(!p.priceEg && !p.priceForeign) return t("free");
  return t("eg")+": "+fmt(p.priceEg)+" "+t("egp")+" • "+t("foreign")+": "+fmt(p.priceForeign)+" "+t("egp");
}
function avgRating(p){
  const rs = ratings[p.id]||[];
  if(!rs.length) return p.rating;
  const all = rs.map(r=>r.stars); all.push(p.rating*3); // seed weight
  return Math.round((all.reduce((a,b)=>a+b,0)/all.length)*10)/10;
}
function totalReviews(p){ return p.reviews + (ratings[p.id]||[]).length; }
function isFeatured(p){ return !!p.featured || (LS.get("featured",[]).includes(p.id)); }
function servicesNear(p){
  const list = (window.MG_SERVICES||[]).filter(s=>s.city===p.city.ar || s.city===p.city.en);
  const byDist = list.slice().sort((a,b)=>parseInt(a.dist)-parseInt(b.dist));
  return byDist;
}
function routesFor(p){
  const routes = window.MG_CITY_ROUTES||{};
  return routes[p.city.ar] || routes[p.city.en] || routes["default"] || [];
}
function coverHTML(p, cls){
  const cat = catOf(p.cat);
  const grad = "background:linear-gradient(135deg,"+(cat?cat.color:"#0f766e")+",#c9a227)";
  if(p.photo){
    return '<div class="'+cls+'" style="'+grad+'"><img src="'+esc(p.photo)+'" alt="'+esc(L(p.name))+'" loading="lazy" onload="this.parentElement.querySelector(\'.cover-emoji\').style.visibility=\'hidden\'" onerror="this.remove()">'
      +'<span class="cover-emoji">'+(cat?cat.icon:"📍")+'</span><div class="cover-grad"></div></div>';
  }
  return '<div class="'+cls+'" style="'+grad+'"><span class="cover-emoji">'+(cat?cat.icon:"📍")+'</span><div class="cover-grad"></div></div>';
}
function toast(msg){
  const el = $("#toast"); el.textContent = msg; el.classList.remove("hidden");
  clearTimeout(toast._t); toast._t = setTimeout(()=>el.classList.add("hidden"), 2600);
}

/* ---------- Firebase (optional, never blocks) ---------- */
let db = null;
function initFirebase(){
  try{
    const cfg = window.MG_FIREBASE_CONFIG;
    if(!cfg || !cfg.apiKey || cfg.apiKey.indexOf("PASTE")==0) return;
    if(typeof firebase==="undefined") return;
    firebase.initializeApp(cfg);
    db = firebase.firestore();
    db.collection("places").get().then(snap=>{
      if(snap.empty) return;
      const remote = {}; snap.forEach(d=>remote[d.id]=d.data());
      let changed=false;
      places = places.map(p=>{ if(remote[p.id]){ changed=true; return {...p, ...remote[p.id]}; } return p; });
      if(changed) render();
    }).catch(()=>{});
  }catch(e){ db=null; }
}
function syncPlacesToFirebase(){
  if(!db) return;
  try{ places.forEach(p=>db.collection("places").doc(p.id).set(p,{merge:true}).catch(()=>{})); }catch(e){}
}

/* ---------- language ---------- */
function setLang(l){
  lang = l; LS.set("lang", l);
  document.documentElement.lang = l;
  document.documentElement.dir = l==="ar" ? "rtl" : "ltr";
  $("#lang-label").textContent = l==="ar" ? "العربية" : "English";
  $("#lang-screen").classList.add("hidden");
  $("#app").classList.remove("hidden");
  applyI18nStatic();
  render();
}
function showLangScreen(){
  $("#lang-screen").classList.remove("hidden");
  $("#app").classList.add("hidden");
}
function applyI18nStatic(){
  document.querySelectorAll("[data-i18n]").forEach(el=>{
    const k = el.getAttribute("data-i18n");
    if(I18N[k]) el.innerHTML = I18N[k][lang];
  });
}
function toggleMenu(){ $("#mobile-nav").classList.toggle("hidden"); }

/* ---------- router ---------- */
function route(){
  const h = location.hash || "#/home";
  document.querySelectorAll(".topnav a").forEach(a=>{
    a.classList.toggle("active", h.indexOf(a.getAttribute("href"))===0 && a.getAttribute("href")!=="#/home" || (h==="#/home"&&a.getAttribute("href")==="#/home"));
  });
  $("#mobile-nav").classList.add("hidden");
  const parts = h.replace(/^#\//,"").split("/");
  if(parts[0]==="category") return renderCategory(parts[1]);
  if(parts[0]==="place") return renderPlace(parts[1]);
  if(parts[0]==="planner") return renderPlanner();
  if(parts[0]==="favorites") return renderFavorites();
  if(parts[0]==="admin") return renderAdmin();
  return renderHome();
}
window.addEventListener("hashchange", route);

/* ---------- shared bits ---------- */
function placeCard(p){
  const r = avgRating(p);
  return '<article class="place-card" onclick="location.hash=\'#/place/'+p.id+'\'">'
    + coverHTML(p,"place-cover")
    + (isFeatured(p)?'<span class="badge-featured">⭐ '+t("featuredPaid")+'</span>':"")
    + '<span class="badge-free">'+(p.priceEg? fmt(p.priceEg)+" "+t("egp") : t("free"))+'</span>'
    + '<div class="place-body"><h3>'+esc(L(p.name))+'</h3>'
    + '<div class="place-meta"><span>📍 '+esc(L(p.city))+' • '+esc(L(p.gov))+'</span>'
    + '<span class="stars">'+stars(r)+' '+r+'</span><span>('+fmt(totalReviews(p))+')</span></div>'
    + '<div class="place-meta"><span class="price">'+priceLabel(p)+'</span></div>'
    + '<div class="place-actions"><button class="btn btn-teal" type="button">'+t("details")+'</button>'
    + '<button class="heart '+(favs.has(p.id)?"on":"")+'" type="button" onclick="event.stopPropagation();MG.toggleFav(\''+p.id+'\')">♥</button></div>'
    + '</div></article>';
}
function toggleFav(id){
  if(favs.has(id)){ favs.delete(id); toast(t("removedFav")); }
  else { favs.add(id); toast(t("addedFav")); }
  LS.set("favs", [...favs]); render();
}
function toggleTrip(id){
  if(tripSel.has(id)){ tripSel.delete(id); }
  else { tripSel.add(id); toast(t("addedTrip")); }
  LS.set("tripSel", [...tripSel]);
  var _pc = document.getElementById("pick-count");
  if(_pc) _pc.textContent = tripSel.size + " ✓";
}

/* ---------- home ---------- */
function renderHome(){
  const cats = window.MG_CATEGORIES||[];
  const feat = places.filter(isFeatured);
  const top = places.slice().sort((a,b)=>avgRating(b)-avgRating(a)).slice(0,6);
  let html = '<section class="hero"><div class="wrap"><h1>'+t("heroTitle")+'</h1><p>'+t("heroSub")+'</p>'
    + '<div class="searchbar"><input id="home-q" placeholder="'+esc(t("searchPh"))+'" onkeydown="if(event.key===\'Enter\')MG.searchHome()">'
    + '<button class="btn" onclick="MG.searchHome()">'+t("search")+'</button></div></div></section>'
    + '<div class="wrap"><section class="section"><div class="section-head"><h2>'+t("categories")+'</h2></div><div class="cat-grid">'
    + cats.map(c=>{
        const n = places.filter(p=>p.cat===c.id).length;
        return '<div class="cat-card" onclick="MG.openCat(\''+c.id+'\')"><div class="cat-icon">'+c.icon+'</div><h3>'+esc(L(c.name))+'</h3><p>'+n+' '+t("places")+'</p><span class="cat-count">'+fmt(catClicks[c.id]||0)+' 👁</span></div>';
      }).join("")
    + '</div></section>'
    + '<section class="section"><div class="section-head"><h2>⭐ '+t("featured")+'</h2></div><div class="place-grid">'
    + feat.map(placeCard).join("") + '</div></section>'
    + '<section class="section"><div class="section-head"><h2>🏆 '+t("byRating")+'</h2></div><div class="place-grid">'
    + top.map(placeCard).join("") + '</div></section></div>';
  $("#view").innerHTML = html;
}
function openCat(id){
  catClicks[id]=(catClicks[id]||0)+1; LS.set("catClicks", catClicks);
  location.hash = "#/category/"+id;
}
function searchHome(){
  const q = ($("#home-q").value||"").trim();
  if(!q) return;
  sessionStorage.setItem("mg_q", q);
  location.hash = "#/category/all";
}

/* ---------- category ---------- */
function renderCategory(catId){
  const cats = window.MG_CATEGORIES||[];
  const cat = catOf(catId);
  const q0 = sessionStorage.getItem("mg_q")||""; sessionStorage.removeItem("mg_q");
  const govs = [...new Set(places.map(p=>L(p.gov)))].sort();
  const title = cat ? L(cat.name) : t("search");
  let html = '<div class="wrap"><section class="section">'
    + '<p><a href="#/home">← '+t("home")+'</a></p>'
    + '<div class="section-head"><h2>'+(cat?cat.icon+" ":"🔎 ")+esc(title)+'</h2><span class="muted" id="res-count"></span></div>'
    + '<div class="filters">'
    + '<div><label>'+t("search")+'</label><input id="f-q" value="'+esc(q0)+'" placeholder="'+esc(t("searchPh"))+'"></div>'
    + '<div><label>'+t("filterGov")+'</label><select id="f-gov"><option value="">'+t("filterCity")+'</option>'
    + govs.map(g=>'<option>'+esc(g)+'</option>').join("") + '</select></div>'
    + '<div><label>'+t("sort")+'</label><select id="f-sort">'
    + '<option value="rating">'+t("byRating")+'</option><option value="priceAsc">'+t("byPriceAsc")+'</option>'
    + '<option value="priceDesc">'+t("byPriceDesc")+'</option><option value="name">'+t("byName")+'</option></select></div>'
    + '</div><div id="cat-results" class="place-grid"></div></section></div>';
  $("#view").innerHTML = html;
  const apply = ()=>{
    const q = ($("#f-q").value||"").toLowerCase();
    const gov = $("#f-gov").value;
    const sort = $("#f-sort").value;
    let list = places.filter(p=>(catId==="all"||p.cat===catId));
    if(q) list = list.filter(p=>(L(p.name)+" "+L(p.city)+" "+L(p.desc)+" "+(p.name.en||"")).toLowerCase().includes(q));
    if(gov) list = list.filter(p=>L(p.gov)===gov);
    if(sort==="rating") list.sort((a,b)=>avgRating(b)-avgRating(a));
    if(sort==="priceAsc") list.sort((a,b)=>(a.priceForeign||0)-(b.priceForeign||0));
    if(sort==="priceDesc") list.sort((a,b)=>(b.priceForeign||0)-(a.priceForeign||0));
    if(sort==="name") list.sort((a,b)=>L(a.name).localeCompare(L(b.name), lang==="ar"?"ar":"en"));
    $("#res-count").textContent = list.length+" "+t("places");
    $("#cat-results").innerHTML = list.length ? list.map(placeCard).join("") : '<p class="muted">'+t("noResults")+'</p>';
  };
  ["f-q","f-gov","f-sort"].forEach(id=>$("#"+id).addEventListener("input", apply));
  apply();
}

/* ---------- place detail ---------- */
function renderPlace(id){
  const p = getPlace(id);
  if(!p){ $("#view").innerHTML = '<div class="wrap"><p class="muted">'+t("noResults")+'</p><p><a href="#/home">← '+t("home")+'</a></p></div>'; return; }
  const r = avgRating(p);
  const cat = catOf(p.cat);
  const svcs = servicesNear(p);
  const routes = routesFor(p);
  const sim = places.filter(x=>x.cat===p.cat && x.id!==p.id).slice(0,3);
  const myRatings = ratings[p.id]||[];
  const svcBlock = (type, icon, label)=>{
    const items = svcs.filter(s=>s.type===type);
    if(!items.length) return "";
    return '<h3>'+icon+' '+label+'</h3>' + items.map(s=>
      '<div class="svc-card"><b>'+esc(L(s.name))+'</b><div class="muted small">📍 '+esc(s.dist)+' • '+stars(s.rating)+' '+s.rating+' • '+esc(L(s.hours))+'</div></div>'
    ).join("");
  };
  let html = coverHTML(p,"detail-cover")
    + '<div class="detail-title"><h1>'+esc(L(p.name))+'</h1><p>📍 '+esc(L(p.city))+' • '+esc(L(p.gov))+' • '+(cat?esc(L(cat.name)):"")+'</p></div>'
    + '<div class="wrap"><div class="detail-body">'
    + '<p><a href="#/home">← '+t("home")+'</a> &nbsp; <a href="#/category/'+p.cat+'">← '+esc(cat?L(cat.name):"")+'</a></p>'
    + (isFeatured(p)?'<p><span class="pill paid">⭐ '+t("featuredPaid")+'</span></p>':"")
    + '<div class="place-meta"><span class="stars">'+stars(r)+' '+r+'</span><span>('+fmt(totalReviews(p))+' '+t("reviewsCount")+')</span>'
    + '<span class="price">'+priceLabel(p)+'</span></div>'
    + '<div class="place-actions" style="display:flex;gap:8px;flex-wrap:wrap">'
    + '<button class="btn btn-teal" onclick="MG.toggleTripSel(\''+p.id+'\')">'+(tripSel.has(p.id)?"✓ ":"＋ ")+t("addTrip")+'</button>'
    + '<button class="btn" onclick="MG.bookTicket(\''+p.id+'\')">🎟 '+t("bookTicket")+'</button>'
    + '<button class="heart '+(favs.has(p.id)?"on":"")+'" onclick="MG.toggleFav(\''+p.id+'\')">♥</button>'
    + '<a class="btn btn-ghost" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(L(p.name)+" "+L(p.city))+'">🗺 '+t("mapLink")+'</a></div>'
    + '<h2 style="margin-top:20px">'+t("about")+'</h2><p>'+esc(L(p.desc))+'</p>'
    + '<div class="info-grid">'
    + '<div class="info-box"><b>🕐 '+t("hours")+'</b>'+esc(L(p.hours))+'</div>'
    + '<div class="info-box"><b>⏱ '+t("duration")+'</b>'+esc(L(p.duration))+'</div>'
    + '<div class="info-box"><b>🌤 '+t("season")+'</b>'+esc(L(p.season))+'</div>'
    + '<div class="info-box"><b>🚌 '+t("transport")+'</b>'+esc(L(p.transport))+'</div>'
    + '</div>'
    + '<h2>'+t("tickets")+'</h2><table class="tickets"><tr><th>'+t("adult")+'</th><th>'+t("eg")+'</th><th>'+t("foreign")+'</th><th>'+t("student")+'</th><th>'+t("child")+'</th></tr>'
    + '<tr><td>'+esc(L(p.name))+'</td><td>'+(p.priceEg?fmt(p.priceEg)+" "+t("egp"):t("free"))+'</td><td>'+(p.priceForeign?fmt(p.priceForeign)+" "+t("egp"):t("free"))+'</td><td>'+(p.priceStudent?fmt(p.priceStudent)+" "+t("egp"):"—")+'</td><td>'+(p.priceChild?fmt(p.priceChild)+" "+t("egp"):t("free"))+'</td></tr></table>'
    + '<p class="muted small">'+t("footNote")+'</p>'
    + '<h2 style="margin-top:18px">🛣 '+t("routes")+'</h2>'
    + routes.map(rt=>'<div class="route-card"><div><span class="route-mode">'+esc(L(rt.mode))+'</span><div class="muted small">'+t("from")+': '+esc(L(rt.from))+' • '+t("time")+': '+esc(L(rt.time))+'</div></div><span class="route-cost">'+esc(rt.cost)+'</span></div>').join("")
    + '<h2 style="margin-top:18px">📍 '+t("nearby")+'</h2><div class="svc-grid">'
    + svcBlock("restaurant","🍽",t("restaurants")) + svcBlock("market","🛒",t("markets")) + svcBlock("pharmacy","💊",t("pharmacies"))
    + '</div>'
    + '<h2 style="margin-top:18px">⭐ '+t("rateIt")+'</h2>'
    + '<div class="panel"><div class="stars-input" id="rate-stars">'
    + [1,2,3,4,5].map(n=>'<button type="button" onclick="MG.setRate('+n+')" data-n="'+n+'">★</button>').join("")
    + '</div><textarea id="rate-comment" rows="2" placeholder="'+esc(t("yourComment"))+'"></textarea>'
    + '<div style="margin-top:10px"><button class="btn btn-teal" onclick="MG.submitRating(\''+p.id+'\')">'+t("sendRating")+'</button></div>'
    + myRatings.map(x=>'<div class="review-box"><span class="stars">'+stars(x.stars)+'</span> '+esc(x.comment||"")+'</div>').join("")
    + '</div>'
    + (sim.length? '<h2>🧭 '+t("similar")+'</h2><div class="place-grid">'+sim.map(placeCard).join("")+'</div>' : "")
    + '</div></div>';
  $("#view").innerHTML = html;
  try{ window.scrollTo(0,0); }catch(e){}
}
let _rate = 5;
function setRate(n){
  _rate = n;
  document.querySelectorAll("#rate-stars button").forEach(b=>b.classList.toggle("on", +b.dataset.n<=n));
}
function submitRating(id){
  const comment = ($("#rate-comment").value||"").trim();
  ratings[id] = ratings[id]||[];
  ratings[id].push({stars:_rate, comment, at:Date.now()});
  LS.set("ratings", ratings);
  toast(t("thanksRating")); render();
}
function bookTicket(id){
  const p = getPlace(id); if(!p) return;
  const amount = p.priceForeign||p.priceEg||0;
  bookings.push({placeId:id, amount, at:Date.now()});
  LS.set("bookings", bookings);
  toast(t("booked"));
}

/* ---------- planner ---------- */
function packingFor(type, cats){
  const P = window.MG_PACKING||{};
  const out = [...(P.base?L2(P.base):[])];
  const add = arr=>{ (arr||[]).forEach(x=>{ if(!out.includes(x)) out.push(x); }); };
  if(P[type]) add(L2(P[type]));
  cats.forEach(c=>{ if(P[c]) add(L2(P[c])); });
  return out;
  function L2(o){ return o[lang]||o.ar||[]; }
}
function renderPlanner(){
  const types = window.MG_TRIP_TYPES||[];
  let html = '<div class="wrap"><section class="section"><h2>🧳 '+t("plannerTitle")+'</h2><p class="muted">'+t("plannerSub")+'</p>'
    + '<div class="panel"><div class="form-grid">'
    + '<div><label>'+t("tripType")+'</label><select id="pl-type">'+types.map(x=>'<option value="'+x.id+'">'+esc(L(x.name))+'</option>').join("")+'</select></div>'
    + '<div><label>'+t("days")+'</label><input id="pl-days" type="number" min="1" max="14" value="3"></div>'
    + '<div><label>'+t("travelers")+'</label><input id="pl-trav" type="number" min="1" max="20" value="2"></div>'
    + '<div><label>'+t("visitorType")+'</label><select id="pl-vis"><option value="eg">'+t("eg")+'</option><option value="foreign">'+t("foreign")+'</option></select></div>'
    + '</div><div style="margin-top:14px"><label style="font-weight:700">'+t("choosePlaces")+' (<span id="pick-count">'+tripSel.size+' ✓</span>)</label>'
    + '<div class="pick-list" id="pick-list">'
    + (window.MG_CATEGORIES||[]).map(c=>{
        const items = places.filter(p=>p.cat===c.id);
        return '<div><b>'+c.icon+' '+esc(L(c.name))+'</b>'+items.map(p=>
          '<label class="pick-item"><input type="checkbox" data-pid="'+p.id+'" '+(tripSel.has(p.id)?"checked":"")+'><span>'+esc(L(p.name))+' — '+esc(L(p.city))+'</span></label>'
        ).join("")+'</div>';
      }).join("")
    + '</div></div>'
    + '<div style="margin-top:14px"><button class="btn btn-teal btn-block" onclick="MG.buildPlan()">✨ '+t("genPlan")+'</button></div>'
    + '</div><div id="plan-out"></div>'
    + '<div class="panel"><h2>💾 '+t("savedPlans")+'</h2><div id="saved-plans">'
    + (plans.length? plans.map((pl,i)=>'<div class="partner-row"><div><b>'+esc(pl.title)+'</b><div class="muted small">'+esc(pl.typeName)+' • '+pl.days+' '+t("days")+' • '+fmt(pl.total)+' '+t("egp")+'</div></div><button class="btn btn-sm btn-danger" onclick="MG.delPlan('+i+')">'+t("del")+'</button></div>').join("") : '<p class="muted">'+t("noPlans")+'</p>')
    + '</div></div></section></div>';
  $("#view").innerHTML = html;
  /* v1.2: checkbox state is bound by event delegation on the list itself,
     not by inline onchange — so a tick always reaches the state, and the
     counter is updated from the real Set. */
  var plEl = $("#pick-list");
  if(plEl) plEl.addEventListener("change", function(e){
    var cb = e.target && e.target.closest ? e.target.closest("input[type=checkbox][data-pid]") : null;
    if(!cb) return;
    var id = cb.dataset.pid;
    if(cb.checked) tripSel.add(id); else tripSel.delete(id);
    LS.set("tripSel", [...tripSel]);
    var pc = document.getElementById("pick-count");
    if(pc) pc.textContent = tripSel.size + " ✓";
  });
  return;
}
function buildPlan(){
  const type = $("#pl-type").value;
  const days = Math.max(1, Math.min(14, +$("#pl-days").value||3));
  const trav = Math.max(1, +$("#pl-trav").value||1);
  const vis = $("#pl-vis").value;
  const sel = places.filter(p=>tripSel.has(p.id));
  if(!sel.length){ toast(t("choosePlaces")); return; }
  /* auto-organise by governorate: one governorate per day (a group with
     more than 3 places spans consecutive days); leftover days are free.
     If there are more day-chunks than days, extras merge into the last day
     and the day title lists every governorate it contains. */
  const groups = {};
  sel.forEach(p=>{ const g=L(p.gov); (groups[g]=groups[g]||[]).push(p); });
  /* keep groups in itinerary order (Cairo/Giza first, then south) — do not
     re-sort groups by rating, or Luxor would jump ahead of Cairo. */
  const groupList = Object.values(groups)
    .map(g=>g.sort((a,b)=>avgRating(b)-avgRating(a)));
  const perDay = 3;
  const dayLists = [];
  groupList.forEach(g=>{ for(let i=0;i<g.length;i+=perDay) dayLists.push(g.slice(i,i+perDay)); });
  while(dayLists.length<days) dayLists.push([]);
  while(dayLists.length>days){ const ex=dayLists.pop(); dayLists[dayLists.length-1].push(...ex); }
  const priceOf = p => vis==="foreign" ? (p.priceForeign||0) : (p.priceEg||0);
  const total = sel.reduce((s,p)=>s+priceOf(p),0)*trav;
  const typeName = L((window.MG_TRIP_TYPES||[]).find(x=>x.id===type).name);
  const cats = [...new Set(sel.map(p=>p.cat))];
  const pack = packingFor(type, cats);
  const title = typeName+" — "+sel.length+" "+t("places");
  const out = '<div class="panel"><h2>✅ '+t("planReady")+' — '+esc(title)+'</h2>'
    + '<p><b>'+t("totalTickets")+': '+fmt(total)+' '+t("egp")+'</b> <span class="muted">('+trav+' × '+t("perPerson")+')</span></p>'
    + dayLists.map((list,i)=> '<div class="day-plan"><h4>📅 '+t("day")+' '+(i+1)+(list.length?' — '+esc([...new Set(list.map(p=>L(p.gov)))].join(" + ")):"")+'</h4>'
        + (list.length? list.map(p=>'<div>• <a href="#/place/'+p.id+'">'+esc(L(p.name))+'</a> — '+esc(L(p.city))+' • '+esc(L(p.duration))+' • '+(priceOf(p)?fmt(priceOf(p))+" "+t("egp"):t("free"))+'</div>').join("") : '<div class="muted">🌴 '+t("freeDay")+'</div>') + '</div>').join("")
    + '<h3>🎒 '+t("packing")+' <span class="muted small">('+esc(typeName)+' + '+cats.map(c=>esc(L(catOf(c).name))).join("، ")+')</span></h3>'
    + '<ul class="pack-list">'+pack.map(x=>'<li>☑ '+esc(x)+'</li>').join("")+'</ul>'
    + '<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn btn-teal" onclick="MG.savePlan(\''+esc(title.replace(/'/g,""))+'\','+total+','+days+')">'+t("savePlan")+'</button>'
    + '<button class="btn btn-ghost" onclick="window.print()">🖨 '+t("printPlan")+'</button></div></div>';
  $("#plan-out").innerHTML = out;
  var _po = $("#plan-out"); if(_po && _po.scrollIntoView) _po.scrollIntoView({behavior:"smooth"});
  window._lastPlan = {title, typeName, total, days};
}
function savePlan(title, total, days){
  const pl = window._lastPlan || {title, typeName:title, total, days};
  plans.push(pl); LS.set("plans", plans);
  toast(t("planSaved")); renderPlanner();
}
function delPlan(i){ plans.splice(i,1); LS.set("plans", plans); renderPlanner(); }

/* ---------- favorites ---------- */
function renderFavorites(){
  const list = places.filter(p=>favs.has(p.id));
  $("#view").innerHTML = '<div class="wrap"><section class="section"><h2>♥ '+t("favTitle")+'</h2>'
    + (list.length? '<div class="place-grid">'+list.map(placeCard).join("")+'</div>' : '<p class="muted">'+t("noFav")+'</p>')
    + '</section></div>';
}

/* ---------- admin ---------- */
function renderAdmin(){
  if(!adminAuthed){
    $("#view").innerHTML = '<div class="wrap"><section class="section"><div class="panel" style="max-width:440px;margin:40px auto">'
      + '<h2>🔐 '+t("adminTitle")+'</h2><label>'+t("adminPass")+'</label>'
      + '<input id="admin-pass" type="password" placeholder="••••••••" onkeydown="if(event.key===\'Enter\')MG.adminLogin()">'
      + '<div style="margin-top:12px"><button class="btn btn-teal btn-block" onclick="MG.adminLogin()">'+t("enter")+'</button></div>'
      + '<p id="admin-err" class="muted" style="color:var(--red)"></p></div></section></div>';
    return;
  }
  const avg = places.length? Math.round(places.reduce((s,p)=>s+avgRating(p),0)/places.length*10)/10 : 0;
  const totalRev = places.reduce((s,p)=>s+totalReviews(p),0);
  const topCatId = Object.entries(catClicks).sort((a,b)=>b[1]-a[1])[0];
  const topCatName = topCatId? L(catOf(topCatId[0]).name) : "—";
  const featCount = places.filter(isFeatured).length;
  const commission = Math.round(bookings.reduce((s,b)=>s+b.amount,0)*0.10);
  const activePartners = (partners||[]).filter(x=>x.status==="active").length;
  const subs = (window.MG_SERVICES||[]).length; // restaurants & shops on the map
  const maxClick = Math.max(1, ...Object.values(catClicks));
  const allRatings = [];
  Object.entries(ratings).forEach(([pid, arr])=>arr.forEach(r=>allRatings.push({pid, ...r})));
  let html = '<div class="wrap"><section class="section"><h2>📊 '+t("adminTitle")+'</h2>'
    + '<div class="stat-grid">'
    + '<div class="stat-card"><b>'+places.length+'</b><span>'+t("totalPlaces")+'</span></div>'
    + '<div class="stat-card"><b>'+avg+' ★</b><span>'+t("avgRating")+'</span></div>'
    + '<div class="stat-card"><b>'+fmt(totalRev)+'</b><span>'+t("totalReviews")+'</span></div>'
    + '<div class="stat-card"><b>'+esc(topCatName)+'</b><span>'+t("topCat")+'</span></div>'
    + '</div>'
    + '<div class="panel"><h2>📈 '+t("catDemand")+'</h2>'
    + (window.MG_CATEGORIES||[]).map(c=>{
        const n = catClicks[c.id]||0;
        return '<div class="bar-row"><label>'+c.icon+' '+esc(L(c.name))+'</label><div class="bar"><i style="width:'+Math.round(n/maxClick*100)+'%"></i></div><span>'+fmt(n)+'</span></div>';
      }).join("") + '</div>'
    + '<div class="panel"><h2>💰 '+t("revenue")+'</h2><div class="rev-grid">'
    + '<div class="rev-card"><b>'+featCount+' ⭐</b><span>'+t("revFeatured")+'</span></div>'
    + '<div class="rev-card"><b>'+fmt(commission)+' '+t("egp")+'</b><span>'+t("revCommission")+' — '+bookings.length+' '+t("bookings")+'</span></div>'
    + '<div class="rev-card"><b>'+subs+'</b><span>'+t("revSubs")+'</span></div>'
    + '<div class="rev-card"><b>'+activePartners+'</b><span>'+t("revPartners")+'</span></div>'
    + '</div></div>'
    + '<div class="panel"><h2>🤝 '+t("partners")+'</h2>'
    + (partners||[]).map((pt,i)=>'<div class="partner-row"><div><b>'+esc(L(pt.name))+'</b> <span class="muted small">'+esc(pt.type)+'</span> <span class="pill '+(pt.status==="active"?"":"pending")+'">'+esc(pt.status)+'</span></div><button class="btn btn-sm btn-danger" onclick="MG.delPartner('+i+')">'+t("del")+'</button></div>').join("")
    + '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><input id="pt-name" placeholder="'+esc(t("partnerName"))+'" style="flex:1;min-width:180px">'
    + '<select id="pt-type" style="width:auto"><option value="authority">authority</option><option value="hotel">hotel</option><option value="agency">agency</option><option value="transport">transport</option></select>'
    + '<button class="btn btn-teal" onclick="MG.addPartner()">＋ '+t("addPartner")+'</button></div></div>'
    + '<div class="panel"><h2>⭐ '+t("reviewsList")+'</h2>'
    + (allRatings.length? allRatings.slice(-10).reverse().map(r=>{ const p=getPlace(r.pid); return '<div class="review-box"><b>'+esc(p?L(p.name):r.pid)+'</b> <span class="stars">'+stars(r.stars)+'</span><div>'+esc(r.comment||"")+'</div></div>'; }).join("") : '<p class="muted">'+t("noReviews")+'</p>')
    + '</div>'
    + '<div class="panel"><h2>🗂 '+t("managePlaces")+'</h2>'
    + '<button class="btn btn-teal" onclick="MG.editPlace(\'\')">＋ '+t("addPlace")+'</button>'
    + '<div style="overflow:auto;margin-top:12px"><table class="admin"><tr><th>'+t("placeNameAr")+'</th><th>'+t("category")+'</th><th>'+t("city")+'</th><th>'+t("priceEg")+'</th><th>⭐</th><th></th></tr>'
    + places.map(p=>'<tr><td><b>'+esc(L(p.name))+'</b>'+(isFeatured(p)?' <span class="pill paid">⭐</span>':"")+'</td><td>'+esc(catOf(p.cat)?L(catOf(p.cat).name):p.cat)+'</td><td>'+esc(L(p.city))+'</td><td>'+fmt(p.priceEg)+'</td><td>'+avgRating(p)+'</td>'
      + '<td style="white-space:nowrap"><button class="btn btn-sm btn-ghost" onclick="MG.editPlace(\''+p.id+'\')">'+t("edit")+'</button> '
      + '<button class="btn btn-sm btn-ghost" onclick="MG.toggleFeatured(\''+p.id+'\')">'+(isFeatured(p)?"★":"☆")+'</button> '
      + '<button class="btn btn-sm btn-danger" onclick="MG.delPlace(\''+p.id+'\')">'+t("del")+'</button></td></tr>').join("")
    + '</table></div></div>'
    + '<div class="panel" id="edit-panel" style="display:none"><h2 id="edit-title"></h2><div class="form-grid">'
    + '<div><label>'+t("placeNameAr")+'</label><input id="e-name-ar"></div>'
    + '<div><label>'+t("placeNameEn")+'</label><input id="e-name-en"></div>'
    + '<div><label>'+t("city")+'</label><input id="e-city"></div>'
    + '<div><label>'+t("category")+'</label><select id="e-cat">'+(window.MG_CATEGORIES||[]).map(c=>'<option value="'+c.id+'">'+esc(L(c.name))+'</option>').join("")+'</select></div>'
    + '<div><label>'+t("priceEg")+'</label><input id="e-price" type="number" min="0" value="0"></div>'
    + '<div><label>'+t("featuredPaid")+'</label><select id="e-feat"><option value="0">No</option><option value="1">Yes ⭐</option></select></div>'
    + '</div><div style="display:flex;gap:8px;margin-top:12px"><button class="btn btn-teal" onclick="MG.savePlace()">'+t("save")+'</button>'
    + '<button class="btn btn-ghost" onclick="document.getElementById(\'edit-panel\').style.display=\'none\'">'+t("cancel")+'</button></div></div>'
    + '</section></div>';
  $("#view").innerHTML = html;
}
function adminLogin(){
  const v = ($("#admin-pass").value||"").trim();
  if(v==="admin123"){ adminAuthed=true; renderAdmin(); }
  else { $("#admin-err").textContent = t("wrongPass"); }
}
function editPlace(id){
  editingId = id||null;
  const p = id? getPlace(id) : null;
  $("#edit-panel").style.display="block";
  $("#edit-title").textContent = p? t("edit")+" — "+L(p.name) : t("addPlace");
  $("#e-name-ar").value = p? p.name.ar : "";
  $("#e-name-en").value = p? p.name.en : "";
  $("#e-city").value = p? p.city.ar : "";
  $("#e-cat").value = p? p.cat : "cultural";
  $("#e-price").value = p? p.priceEg : 0;
  $("#e-feat").value = (p&&isFeatured(p))? "1":"0";
  var _ep = $("#edit-panel"); if(_ep && _ep.scrollIntoView) _ep.scrollIntoView({behavior:"smooth"});
}
function savePlace(){
  const nameAr = $("#e-name-ar").value.trim(), nameEn = $("#e-name-en").value.trim()||nameAr;
  const city = $("#e-city").value.trim()||"القاهرة";
  if(!nameAr){ toast(t("placeNameAr")); return; }
  const feat = $("#e-feat").value==="1";
  if(editingId){
    const p = getPlace(editingId);
    p.name.ar=nameAr; p.name.en=nameEn; p.city.ar=city; p.city.en=city; p.cat=$("#e-cat").value; p.priceEg=+$("#e-price").value||0; p.featured=feat;
  } else {
    const id = "custom-"+Date.now();
    places.push({ id, cat:$("#e-cat").value, featured:feat, rating:4.5, reviews:0,
      priceEg:+$("#e-price").value||0, priceForeign:(+$("#e-price").value||0)*2, priceStudent:0, priceChild:0,
      name:{ar:nameAr,en:nameEn}, city:{ar:city,en:city}, gov:{ar:city,en:city},
      hours:{ar:"يومياً 9 ص – 5 م",en:"Daily 9 AM – 5 PM"}, duration:{ar:"ساعتان",en:"2 hours"}, season:{ar:"طوال العام",en:"All year"},
      desc:{ar:"مكان أضيف من لوحة الإدارة.",en:"Place added from the admin dashboard."},
      transport:{ar:"تاكسي أو أوبر.",en:"Taxi or Uber."}, nearby:{ar:[],en:[]} });
  }
  savePlacesOverride(); toast(t("placeSaved")); renderAdmin();
}
function delPlace(id){
  if(!confirm(t("confirmDel"))) return;
  places = places.filter(p=>p.id!==id);
  savePlacesOverride(); toast(t("placeDeleted")); renderAdmin();
}
function toggleFeatured(id){
  const p = getPlace(id); if(!p) return;
  p.featured = !isFeatured(p);
  savePlacesOverride(); renderAdmin();
}
function addPartner(){
  const name = ($("#pt-name").value||"").trim(); if(!name) return;
  partners.push({id:"p"+Date.now(), type:$("#pt-type").value, status:"pending", name:{ar:name,en:name}});
  LS.set("partners", partners); renderAdmin();
}
function delPartner(i){ partners.splice(i,1); LS.set("partners", partners); renderAdmin(); }

/* ---------- boot ---------- */
function render(){ route(); }
function boot(){
  places = seedPlaces();
  if(!partners){ partners = (window.MG_PARTNERS_SEED||[]).map(p=>({...p})); LS.set("partners", partners); }
  if(!lang){
    document.documentElement.lang="ar"; document.documentElement.dir="rtl";
    $("#lang-screen").classList.remove("hidden");
    $("#app").classList.add("hidden");
    return;
  }
  document.documentElement.lang = lang;
  document.documentElement.dir = lang==="ar"?"rtl":"ltr";
  $("#lang-label").textContent = lang==="ar"?"العربية":"English";
  $("#lang-screen").classList.add("hidden");
  $("#app").classList.remove("hidden");
  applyI18nStatic();
  initFirebase();
  render();
}
window.MG_t = k => t(k);
return {
  boot, setLang, showLangScreen, toggleMenu, toggleFav, toggleTripSel: toggleTrip,
  openCat, searchHome, setRate, submitRating, bookTicket, buildPlan, savePlan, delPlan,
  adminLogin, editPlace, savePlace, delPlace, toggleFeatured, addPartner, delPartner
};
})();
/* boot immediately (script is at end of body) */
window.MG.boot();
