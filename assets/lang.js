/* M2 Tools dil seçici: bayraklar + ilk girişte tarayıcı diline yönlendirme */
(function(){
var L=[['tr','Türkçe'],['en','English'],['de','Deutsch'],['pl','Polski'],['ro','Română'],['es','Español'],['it','Italiano'],['pt','Português'],['cs','Čeština'],['hu','Magyar'],['el','Ελληνικά']];
var CODES=L.map(function(x){return x[0]});
var cur=(document.documentElement.lang||'tr').slice(0,2);
var path=location.pathname,base=path;
var m=path.match(/^\/([a-z]{2})(\/.*)$/);if(m&&CODES.indexOf(m[1])>0)base=m[2];
function urlFor(c){return (c==='tr'?'':'/'+c)+base+location.search+location.hash}
/* ilk girişte, dil seçilmemişse tarayıcı diline git (arama motoru botlarına dokunma) */
try{
  var saved=localStorage.getItem('m2lang');
  if(!saved&&cur==='tr'&&!/bot|crawl|spider|slurp|lighthouse/i.test(navigator.userAgent)){
    var langs=(navigator.languages||[navigator.language||'']).map(function(x){return (x||'').slice(0,2).toLowerCase()});
    var pick=null;for(var i=0;i<langs.length;i++){if(langs[i]==='tr'){pick='tr';break}if(CODES.indexOf(langs[i])>0){pick=langs[i];break}}
    if(pick&&pick!=='tr'){localStorage.setItem('m2lang',pick);location.replace(urlFor(pick));return}
    if(pick==='tr')localStorage.setItem('m2lang','tr');
  }
}catch(e){}
var F={
tr:'<rect width="30" height="20" fill="#e30a17"/><circle cx="11" cy="10" r="5" fill="#fff"/><circle cx="12.3" cy="10" r="4" fill="#e30a17"/><path d="M17.2 10l-3.4 1.1 2.1-2.9v3.6l-2.1-2.9z" fill="#fff"/>',
en:'<rect width="30" height="20" fill="#012169"/><path d="M0 0l30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0l30 20M30 0L0 20" stroke="#c8102e" stroke-width="1.6"/><path d="M15 0v20M0 10h30" stroke="#fff" stroke-width="6"/><path d="M15 0v20M0 10h30" stroke="#c8102e" stroke-width="3.4"/>',
de:'<rect width="30" height="20" fill="#ffce00"/><rect width="30" height="13.3" fill="#d00"/><rect width="30" height="6.7" fill="#000"/>',
pl:'<rect width="30" height="20" fill="#dc143c"/><rect width="30" height="10" fill="#fff"/>',
ro:'<rect width="30" height="20" fill="#ce1126"/><rect width="20" height="20" fill="#fcd116"/><rect width="10" height="20" fill="#002b7f"/>',
es:'<rect width="30" height="20" fill="#aa151b"/><rect y="5" width="30" height="10" fill="#f1bf00"/>',
it:'<rect width="30" height="20" fill="#ce2b37"/><rect width="20" height="20" fill="#fff"/><rect width="10" height="20" fill="#009246"/>',
pt:'<rect width="30" height="20" fill="#da291c"/><rect width="12" height="20" fill="#046a38"/><circle cx="12" cy="10" r="3.6" fill="#ffe900"/><circle cx="12" cy="10" r="2.2" fill="#da291c"/>',
cs:'<rect width="30" height="20" fill="#d7141a"/><rect width="30" height="10" fill="#fff"/><path d="M0 0l15 10L0 20z" fill="#11457e"/>',
hu:'<rect width="30" height="20" fill="#477050"/><rect width="30" height="13.3" fill="#fff"/><rect width="30" height="6.7" fill="#ce2939"/>',
el:'<rect width="30" height="20" fill="#0d5eaf"/><g fill="#fff"><rect y="2.2" width="30" height="2.2"/><rect y="6.7" width="30" height="2.2"/><rect y="11.1" width="30" height="2.2"/><rect y="15.6" width="30" height="2.2"/></g><rect width="11" height="11.1" fill="#0d5eaf"/><path d="M5.5 0v11.1M0 5.55h11" stroke="#fff" stroke-width="2.2"/>'
};
function flag(c){return '<svg viewBox="0 0 30 20" width="22" height="15" aria-hidden="true" style="border-radius:2px;display:block;box-shadow:0 0 0 1px #0006">'+F[c]+'</svg>'}
function build(){
  var nav=document.querySelector('.m2nav');if(!nav)return;
  var st=document.createElement('style');
  st.textContent='.m2lang{position:relative;margin-left:4px}.m2lang>button{display:flex;align-items:center;gap:6px;background:#0006;border:1px solid #2a5249;border-radius:8px;padding:5px 8px;color:#efe6d2;font:600 13px Inter,system-ui,sans-serif;cursor:pointer}.m2lang .menu{position:absolute;right:0;top:calc(100% + 6px);background:#0b211e;border:1px solid #2a5249;border-radius:12px;padding:8px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;z-index:50;box-shadow:0 12px 30px #000a;min-width:260px}.m2lang .menu[hidden]{display:none}.m2lang .menu a{display:flex;align-items:center;gap:8px;padding:7px 8px;border-radius:8px;color:#efe6d2;text-decoration:none;font:500 14px Inter,system-ui,sans-serif}.m2lang .menu a:hover,.m2lang .menu a[aria-current]{background:#174039;color:#f3d58a}.m2flags{display:flex;gap:6px;align-items:center;margin-left:6px}.m2flags a{opacity:.55;padding:2px;border-radius:3px}.m2flags a:hover,.m2flags a[aria-current]{opacity:1}@media(max-width:1100px){.m2flags{display:none}}@media(min-width:1101px){.m2lang{display:none}}';
  document.head.appendChild(st);
  var row=document.createElement('div');row.className='m2flags';row.setAttribute('aria-label','Language');
  var box=document.createElement('div');box.className='m2lang';
  var curName='';L.forEach(function(x){if(x[0]===cur)curName=x[1]});
  box.innerHTML='<button type="button" aria-haspopup="true" aria-expanded="false" aria-label="Language: '+curName+'">'+flag(cur)+'<span>'+cur.toUpperCase()+'</span></button><div class="menu" hidden></div>';
  var menu=box.querySelector('.menu');
  L.forEach(function(x){
    var a=document.createElement('a');a.href=urlFor(x[0]);a.hreflang=x[0];a.lang=x[0];a.title=x[1];if(x[0]===cur)a.setAttribute('aria-current','true');
    a.innerHTML=flag(x[0]);var a2=a.cloneNode(true);a2.insertAdjacentHTML('beforeend','<span>'+x[1]+'</span>');
    [a,a2].forEach(function(el){el.addEventListener('click',function(){try{localStorage.setItem('m2lang',x[0])}catch(e){}})});
    row.appendChild(a);menu.appendChild(a2);
  });
  var btn=box.querySelector('button');
  btn.addEventListener('click',function(e){e.stopPropagation();var o=menu.hidden;menu.hidden=!o;btn.setAttribute('aria-expanded',o);if(o){var r=box.getBoundingClientRect();menu.style.left=(r.left+270>window.innerWidth)?'auto':'0';menu.style.right=(r.left+270>window.innerWidth)?'0':'auto'}});
  document.addEventListener('click',function(){menu.hidden=true;btn.setAttribute('aria-expanded','false')});
  nav.appendChild(row);nav.appendChild(box);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();
