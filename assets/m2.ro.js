/* M2 Tools ortak yardımcılar: model yükleme, sinir ağı, üstte duran pencere */
const $=id=>document.getElementById(id);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const sig=x=>1/(1+Math.exp(-x));
const LANG=(document.documentElement.lang||'tr').slice(0,2);
const dec1=v=>{const t=(+v).toFixed(1);return LANG==='en'?t:t.replace('.',',')};
const pnum=v=>{const t=v.toFixed(v<10?1:0).replace(/\.0$/,'');return LANG==='en'?t:t.replace('.',',')};
const pct=p=>p==null||isNaN(p)?'–':LANG==='tr'?'%'+pnum(p*100):pnum(p*100)+'%';

function netFrom(d){
  const raw=atob(d.w),u=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)u[i]=raw.charCodeAt(i);
  const f=new Float32Array(u.buffer),L=[];let o=0;
  for(let l=0;l<d.dims.length-1;l++){const ni=d.dims[l],no=d.dims[l+1];L.push({ni,no,W:f.subarray(o,o+ni*no),b:f.subarray(o+ni*no,o+ni*no+no)});o+=ni*no+no}
  if(o!==f.length)throw new Error('fișierul modelului e deteriorat');
  return {L,meta:d};
}
function fwd(net,x){let a=x;const n=net.L.length;
  for(let l=0;l<n;l++){const {ni,no,W,b}=net.L[l],y=new Float32Array(no);
    for(let j=0;j<no;j++){let s=b[j];const r=j*ni;for(let i=0;i<ni;i++)s+=W[r+i]*a[i];y[j]=(l<n-1&&s<0)?0:s}a=y}
  return a}

/* Model: önce kullanıcının yüklediği (tarayıcıda saklı), yoksa sitedeki varsayılan. */
async function loadModel(game,nin,onInfo){
  let d=null,src='site';
  try{const s=localStorage.getItem('m2model_'+game);if(s){d=JSON.parse(s);src='senin'}}catch(e){}
  const okn=n=>Array.isArray(nin)?nin.includes(n):n===nin;
  if(d&&(d.oyun!==game||!okn(d.dims[0]))){d=null;src='site'}
  if(!d){d=await (await fetch('/assets/model_'+game+'.json',{cache:'no-cache'})).json()}
  const net=netFrom(d);
  onInfo&&onInfo(src,d);
  return net;
}
function modelUI(game,nin,el,onNet){
  const render=(src,d)=>{el.innerHTML=`Model: <b>${src==='senin'?'antrenat de tine':'modelul site-ului'}</b> · ${(d.oyun_sayisi||0).toLocaleString('tr-TR')} jocuri de antrenament${d.olcum?` · media la test ${dec1((+d.olcum))}`:''}. <label>Încarcă model<input type="file" accept=".json"></label>${src==='senin'?' · <a href="#" data-r>înapoi la modelul site-ului</a>':''}`;
    el.querySelector('input').onchange=async e=>{const f=e.target.files[0];if(!f)return;
      try{const t=await f.text(),j=JSON.parse(t);if(j.oyun!==game)throw new Error('acest fișier este un model pentru '+(j.oyun||'alt joc')+' ');if(!(Array.isArray(nin)?nin.includes(j.dims[0]):j.dims[0]===nin))throw new Error('modelul nu se potrivește cu versiunea acestei pagini');netFrom(j);
        localStorage.setItem('m2model_'+game,t);onNet(netFrom(j));render('senin',j)}catch(err){alert('Modelul nu s-a putut încărca: '+err.message)}};
    const r=el.querySelector('[data-r]');if(r)r.onclick=async e=>{e.preventDefault();localStorage.removeItem('m2model_'+game);onNet(await loadModel(game,nin,render))}};
  return loadModel(game,nin,render);
}

/* Üstte duran pencere: uygulama kutusunu (#app) olduğu gibi küçük pencereye taşır. */
function pipSetup(btn,appEl,msgEl,size){
  let pip=null;const home=document.createComment('app');
  btn.onclick=async()=>{
    if(!('documentPictureInPicture' in window)||window.top!==window.self){
      msgEl.textContent=window.top!==window.self?'Fereastra mereu deasupra nu funcționează în această previzualizare; deschide site-ul direct pe m2tools.net.':'Browserul tău nu acceptă fereastra mereu deasupra. Ai nevoie de Chrome, Edge, Opera, Brave actualizat sau Firefox 151 ori mai nou.';return}
    if(pip){try{pip.focus()}catch(e){}return}
    try{pip=await documentPictureInPicture.requestWindow(size||{width:420,height:620})}catch(e){msgEl.textContent='Fereastra mereu deasupra nu s-a putut deschide: '+(e&&e.message||e);return}
    for(const s of document.querySelectorAll('style,link[rel=stylesheet]')){const c=s.cloneNode(true);if(c.tagName==='LINK')c.href=s.href;pip.document.head.appendChild(c)}
    pip.document.body.className='pipbody';
    appEl.parentNode.insertBefore(home,appEl);pip.document.body.appendChild(appEl);
    document.body.classList.add('inpip');btn.textContent='Fereastră deschisă';
    pip.addEventListener('pagehide',()=>{home.parentNode.insertBefore(appEl,home);home.remove();pip=null;document.body.classList.remove('inpip');btn.textContent='Fereastră mereu deasupra'});
  };
}
