;(()=>{
const book=document.getElementById('case'),find=s=>book.querySelector(s)
const pages=[...book.querySelectorAll('.leaf')],forward=find('.later'),back=find('.earlier'),leaves=find('.leaves')
let n=0,touch,seen=false
const rtl=()=>document.documentElement.lang==='ar'
const motion=()=>!matchMedia('(prefers-reduced-motion:reduce)').matches
function show(i){
 const arabic=rtl(),dir=(i>n?1:-1)*(arabic?-1:1)
 const changed=n!==i
 n=i
 pages.forEach((p,j)=>{p.hidden=n!==j;p.setAttribute('aria-hidden',String(n!==j))})
 find('.turntext').textContent=(arabic?['لحاف الملك','مع العائلات','إلى البداية']:['The king’s blanket','Family readings','Start again'])[n]
 back.disabled=n===0
 back.setAttribute('aria-label',arabic?'الصفحة السابقة':'Previous page')
 find('.folio').textContent=arabic?['١ من ٣','٢ من ٣','٣ من ٣'][n]:(n+1)+' / 3'
 find('.folio').dir=arabic?'rtl':'ltr'
 find('.plate img').alt=arabic?'أب يقرأ لابنه في ضوء فانوس تحت قوس أندلسي':'A father and son share a book by lantern light beneath an Andalusian arch'
 if(changed&&motion()){
   pages[n].animate([{transform:'rotateY('+(-dir*32)+'deg) translateX('+dir*12+'%)',opacity:0},{transform:'rotateY(0) translateX(0)',opacity:1}],{duration:520,easing:'cubic-bezier(.16,.76,.29,1)'})
   find('.illuminated').animate([{boxShadow:'inset '+dir*58+'px 0 38px -15px #77421347'}, {boxShadow:'inset 0 0 0 transparent'}],{duration:610})
 }
}
back.onclick=()=>show(Math.max(n-1,0))
forward.onclick=()=>show((n+1)%3)
leaves.addEventListener('touchstart',e=>{touch=e.touches[0]},{passive:true})
leaves.addEventListener('touchend',e=>{
 if(!touch)return
 const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)show(Math.max(0,Math.min(2,n+(dx>0?1:-1)*(rtl()?1:-1))))
 touch=null
},{passive:true})
document.getElementById('lang').addEventListener('click',()=>show(n))
for(let j=0;j<16;j++){
 const speck=document.createElement('span')
 speck.style.cssText='left:'+(5+(j*23)%90)+'%;top:'+(10+(j*29)%83)+'%;animation-delay:-'+j*.79+'s;animation-duration:'+(6+j%5)+'s'
 find('.motes').append(speck)
}
new IntersectionObserver(([entry])=>{
 book.classList.toggle('inview',entry.isIntersecting)
 if(entry.isIntersecting&&!seen&&motion()){
  seen=true
  find('.binding').animate([{opacity:.35,transform:'translateY(32px)'},{opacity:1,transform:'none'}],{duration:850,easing:'ease-out'})
 }
}).observe(book)
show(0)
})()
if(new URLSearchParams(location.search).get('lang')==='ar'&&document.documentElement.lang!=='ar')document.getElementById('lang').click()
