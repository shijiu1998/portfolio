'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const copy = {
  title:['SHIJIU — 视觉设计作品集','SHIJIU — Visual Design Portfolio'],
  skip:['跳到作品','Skip to work'], works:['作品','Work'], about:['关于','About'],
  selected:['精选作品','Selected Work'], open:['查看项目','View project'], top:['回到顶部','Back to top'],
  hello:['你好，我是 SHIJIU。','Hello, I’m SHIJIU.'],
  bio:['我是一名视觉设计师，主要做品牌视觉、产品图像和角色插画。我喜欢从一件具体的东西开始，比如裙子上的印花、球面的缝线，或是火烈鸟弯曲的脖子，再把这个细节带进一整组画面。','I’m a visual designer working across brand imagery, product visuals and character illustration. I like to start with something tangible, a print on a dress, a seam on a ball or the bend of a flamingo’s neck, and follow it through a whole series.'],
  method:['部分作品使用 AI 辅助制作，包含视觉概念与应用效果图。','This selection includes AI-assisted imagery, concept studies and design mockups.'],
  closeCase:['返回作品','Back to work'], close:['关闭大图','Close image'], nextCase:['下一个项目','Next project'], prev:['上一张','Previous'],next:['下一张','Next'],
  featured:['焦点作品','Featured work'], category:['按类别筛选','Filter by category'],layout:['切换布局','Layout'],
  grid:['网格视图','Grid view'],list:['列表视图','List view'],zoom:['放大查看','Enlarge'], select:['切换到','Show']
};
let lang = 0;
try { lang = localStorage.getItem('shijiu-lang')==='en'?1:0; } catch {}
let current=0, filter=0, active=null, photo=0, photos=[];
const hero=$('.hero'), film=$('.film'), gallery=$('.projects'), modal=$('#case'), lightbox=$('#zoom');
const tr = value => value[lang];
const t = key => tr(copy[key]);
const aria = (el,label) => el.setAttribute('aria-label',label);
const asset = name => 'images/'+name+'.webp';
const route = p => '#work/'+p.id;
const mod = (n,size) => (n+size)%size;
function loadHero(index){
  current=mod(index,slides.length);
  const p=slides[current];
  const back=$('.backdrop');
  const img=back.querySelector('img:last-child');
  hero.dataset.id=p.id;
  if(img.dataset.pic!==p.feature){
    const pic = new Image();
    pic.dataset.pic=p.feature;
    pic.alt=tr(p.rows.flat().find(item=>item[0]===p.feature).slice(1));
    pic.src=asset(p.feature);
    back.append(pic);
    pic.decode().then(()=>{
      if(back.lastElementChild===pic){
        setTimeout(()=>{ if(back.lastElementChild===pic) back.replaceChildren(pic); },580);
      }
    }).catch(()=>{});
  } else img.alt=tr(p.rows.flat().find(item=>item[0]===p.feature).slice(1));
  $('.brand').textContent=p.brand;
  $('.hero .type').textContent=tr(categories[p.category]);
  $('.feature-title').innerHTML=p.titleParts[0]+' <em>'+p.titleParts[1]+'</em>';
  $('.feature-title').href=$('.view').href=route(p);
  aria($('.view'),t('open')+' '+p.title);
  [...film.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));
}
function drawGallery(){
  gallery.innerHTML=projects.filter(p=>!filter||filter===p.category).map(p=>
    '<a class="card" href="'+route(p)+'"><span class="art"><img loading="lazy" decoding="async" src="'+asset('c-'+p.cover)+'" data-pic="'+p.cover+'" alt=""></span><span class="cardline"><b>'+p.title+'</b><small>'+tr(p.label)+'</small></span></a>'
  ).join('');
  $$('.filters button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===filter)));
}
function render(){
  document.documentElement.lang=lang?'en':'zh-CN';
  document.title=t('title');
  $$('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));
  $('.language span').textContent=lang?'中文':'EN';
  aria($('.language'),lang?'切换至中文':'Switch to English');
  aria(hero,t('featured')); aria(film,t('featured')); aria($('.filters'),t('category'));
  aria($('.modes'),t('layout')); aria($('.x'),t('close'));
  $$('.modes button').forEach(b=>{aria(b,t(b.dataset.mode)); b.title=t(b.dataset.mode)});
  film.replaceChildren();
  slides.forEach((p,i)=>{
    const btn=document.createElement('button');
    btn.type='button'; aria(btn,t('select')+' '+p.title);
    btn.title=p.title;
    btn.innerHTML='<img src="'+asset('t-'+p.feature)+'" alt="">';
    btn.addEventListener('click',()=>loadHero(i));
    film.append(btn);
  });
  $('.filters').replaceChildren();
  categories.forEach((pair,i)=>{
    const btn=document.createElement('button');
    btn.type='button'; btn.textContent=tr(pair);
    btn.addEventListener('click',()=>{filter=i;drawGallery()});
    $('.filters').append(btn);
  });
  loadHero(current);drawGallery();
}
$('.language').addEventListener('click',()=>{
  lang=1-lang;
  try{localStorage.setItem('shijiu-lang',lang?'en':'zh')}catch{}
  render();
});
$$('.modes button').forEach(btn=>btn.addEventListener('click',()=>{
  gallery.dataset.view=btn.dataset.mode;
  $$('.modes button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
}));
function swipe(el,shift){
  let start;
  el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  el.addEventListener('touchend',e=>{
    if(!start)return;
    const end=e.changedTouches[0], dx=start.clientX-end.clientX, dy=start.clientY-end.clientY;
    start=null;
    if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.6)shift(Math.sign(dx));
  },{passive:true});
}
swipe(hero,d=>loadHero(current+d));
swipe(lightbox,d=>showImage(photo+d));
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  const d=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
  if(!d)return;
  if(lightbox.open){e.preventDefault();showImage(photo+d)}
  else if(!modal.open && (hero.contains(e.target)||e.target===document.body && hero.getBoundingClientRect().bottom>100)){
    e.preventDefault();loadHero(current+d);
    if(film.contains(e.target))film.children[current].focus({preventScroll:true});
  }
});
function showImage(n){
  photo=mod(n,photos.length);
  const [name,...alt]=photos[photo];
  const img=$('.stage img');
  img.classList.toggle('on-paper',name==='jade'||name==='purple');
  img.alt=tr(alt);img.src=asset(name);
  $('.photonav span').textContent=(photo+1)+' / '+photos.length;
  aria(lightbox,active.title+' · '+tr(alt));
  if(!lightbox.open)lightbox.showModal();
}
$('.prev').onclick=()=>showImage(photo-1);
$('.next').onclick=()=>showImage(photo+1);
$('.stage').onclick=$('.x').onclick=()=>lightbox.close();
function showProject(p){
  if(lightbox.open)lightbox.close();
  active=p;
  photos=p.rows.flat();
  const next=projects[mod(projects.indexOf(p)+1,projects.length)];
  document.title=p.title+' — SHIJIU';
  let i=0;
  const rows=p.rows.map(row=>'<div class="series '+(row.length===1?'solo':'')+'">'+row.map(([name,...label])=>{
    const alt=tr(label);
    return '<figure><button type="button" data-pic="'+name+'" data-photo="'+(i++)+'" aria-label="'+t('zoom')+' · '+alt+'"><img loading="'+(i===1?'eager':'lazy')+'" src="'+asset(name)+'" alt="'+alt+'"></button><figcaption>'+alt+'</figcaption></figure>';
  }).join('')+'</div>').join('');
  const detail=$('article');
  detail.innerHTML='<div class="caseintro"><div><p class="eyebrow"><span class="brand">'+p.brand+'</span><i></i><span>'+tr(p.label)+'</span></p><h2 id="case-title" class="case-title">'+p.title+'</h2></div><div class="explanation"><h3>'+tr(p.lead)+'</h3><p>'+tr(p.text)+'</p></div></div>'+rows+'<a class="next-project" href="'+route(next)+'"><span>'+t('nextCase')+'</span><strong>'+next.title+'</strong></a>';
  if(!modal.open) modal.showModal();
  modal.scrollTop=0;
  $('.close').focus({preventScroll:true});
}
$('article').addEventListener('click',e=>{
  const btn=e.target.closest('button[data-photo]');
  if(btn)showImage(Number(btn.dataset.photo));
});
function onRoute(){
  const p=projects.find(item=>route(item)===location.hash);
  if(p){showProject(p);return}
  if(lightbox.open)lightbox.close();
  if(modal.open)modal.close();
  active=null;document.title=t('title');
}
function closeProject(){
  if(history.state?.portfolio)history.back();
  else{
    history.replaceState(null,'','#works');
    onRoute();$('#works').scrollIntoView();
  }
}
document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#work/"]');
  if(!link||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  const url=link.getAttribute('href');
  if(modal.open) history.replaceState(history.state,'',url);
  else history.pushState({portfolio:true},'',url);
  onRoute();
});
$('.close').onclick=closeProject;
modal.addEventListener('cancel',e=>{e.preventDefault();closeProject()});
window.addEventListener('hashchange',onRoute);
render();onRoute();
