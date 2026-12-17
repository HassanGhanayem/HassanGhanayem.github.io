;(()=>{
const $=s=>document.querySelector(s), ar=()=>document.documentElement.lang==='ar', motion=!matchMedia('(prefers-reduced-motion:reduce)').matches
const cards=[...document.querySelectorAll('.metric')]
const watcher=new IntersectionObserver(events=>events.forEach(e=>{
  const el=e.target
  if(!e.isIntersecting)return
  watcher.unobserve(el)
  if(!motion)return
  const b=el.querySelector('b'),s=b.textContent,delay=innerWidth>850?cards.indexOf(el)*140:0
  el.classList.add('lit')
  el.animate([{opacity:0,transform:'translateY(36px) rotateX(-14deg)'},{opacity:1,transform:'none'}],{duration:740,delay,fill:'backwards',easing:'cubic-bezier(.22,.74,.18,1)'})
  let t=performance.now()+delay
  function count(now){
    const n=Math.max(0,Math.min(1,(now-t)/1250))
    b.textContent=s.replace(/^\d+/,Math.round(parseInt(s)*(1-(1-n)**3)))
    if(n<1)requestAnimationFrame(count)
  }
  requestAnimationFrame(count)
}),{threshold:.18})
cards.forEach(el=>{
  watcher.observe(el)
  el.onpointermove=e=>{
    if(e.pointerType!=='mouse'||!motion)return
    const r=el.getBoundingClientRect(),x=(e.clientX-r.x)/r.width,y=(e.clientY-r.y)/r.height
    el.style.setProperty('--mx',100*x+'%')
    el.style.setProperty('--my',100*y+'%')
    el.style.transform='rotateX('+(0.5-y)*9+'deg) rotateY('+(x-.5)*10+'deg) translateY(-4px)'
  }
  el.onpointerleave=()=>el.style.transform=''
})
const chapters=[
  ['2016','Reading the blueprint','قراءة المخطط',
  'I graduated in civil engineering from Al al-Bayt University in 2016. On site, I learned to turn a drawing into a sequence of decisions. What has to happen first, and who needs to be there?',
  'تخرّجت في الهندسة المدنية من جامعة آل البيت عام ٢٠١٦. في الموقع، تعلّمت أن أحوّل خطوط المخطط إلى قرارات. من أين نبدأ؟ ومن نحتاج في كل خطوة؟'],
  ['NAJMAH','From sites to classrooms','من الموقع إلى قاعة التدريب',
  'At NAJMAH, I worked with employers and trained people looking for work. The result that stayed with me came after the course ended. 85% of participants found jobs.',
  'في مشروع نجمة، عملت مع أصحاب الأعمال ودرّبت باحثين عن عمل. أكثر ما أعتزّ به حدث بعد انتهاء الدورة، حين وجد ٨٥٪ من المشاركين عملًا.'],
  ['2022','Listening between the lines','ما وراء السؤال',
  'From 2022 to 2025, I supported customers by phone and live chat, including at Concentrix. I learned to listen for the problem behind the first question before offering an answer.',
  'بين ٢٠٢٢ و٢٠٢٥، عملت في خدمة العملاء عبر الهاتف والمحادثة المباشرة، ومنها تجربتي في كونسنتركس. تعلّمت أن أسمع ما وراء السؤال الأول لأفهم المشكلة قبل أن أجيب.'],
  ['2025+','From a sample to a shipment','من العيّنة إلى الشحنة',
  'At Al-Arabia, a conversation about a new drink can lead to a shipment overseas. I manage 30+ B2B accounts and bring procurement, production, finance and export teams together to deliver.',
  'في العربية، قد تبدأ الشحنة المتجهة إلى الخارج بمحادثة عن نكهة مشروب. أدير أكثر من ٣٠ حسابًا تجاريًا، وأنسّق بين التوريد والإنتاج والمالية والتصدير حتى التسليم.']
]
const path=$('#path'),scene=$('.cinema'),rail=$('.rail'),title=$('.story h2'),copy=$('.story p'),prev=$('.back'),next=$('.forward'),film=$('#film'),ctx=film.getContext('2d')
const stops=chapters.map((ch,i)=>{
  const button=document.createElement('button')
  button.onclick=()=>go(i)
  rail.append(button)
  return button
})
let backdrop=0,selected=-1,pos=0,wanted=0,visible=false,W,H,D,clock=0,travel=0,then=0,raf=0
function update(i,force=false){
  if(i===selected&&!force)return
  selected=i
  const lang=+ar(),ch=chapters[i]
  $('.frame').textContent='0'+(i+1)+' / 04'
  title.textContent=ch[1+lang];copy.textContent=ch[3+lang]
  stops.forEach((b,k)=>{
    b.setAttribute('aria-current',String(i===k))
    b.textContent=k===1&&lang?'نجمة':chapters[k][0]
    b.setAttribute('aria-label',b.textContent+' · '+chapters[k][1+lang])
  })
  prev.disabled=i===0;next.disabled=i===3
  prev.setAttribute('aria-label',lang?'المحطة السابقة':'Previous stop')
  next.setAttribute('aria-label',lang?'المحطة التالية':'Next stop')
  if(motion&&!force)$('.story').animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:440,easing:'ease-out'})
}
function length(){return path.offsetHeight-scene.offsetHeight}
function sync(){
  const r=path.getBoundingClientRect(),span=length()
  visible=r.top<innerHeight&&r.bottom>0
  if(span>1)wanted=Math.min(3,Math.max(0,-r.top/span*3))
  if(visible&&!raf)raf=requestAnimationFrame(render)
}
function go(i){
  if(i<0||i>3)return
  if(length()>1)window.scrollTo({top:scrollY+path.getBoundingClientRect().top+length()*i/3,behavior:'smooth'})
  else {wanted=i;if(!motion)pos=i;sync()}
}
prev.onclick=()=>go(selected-1);next.onclick=()=>go(selected+1)
rail.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){let i=stops.indexOf(e.target)+(e.key==='ArrowRight'?1:-1);if(stops[i]){e.preventDefault();stops[i].focus({preventScroll:true});go(i)}}}
let down
film.onpointerdown=e=>{down=e.clientX;film.setPointerCapture(e.pointerId)}
film.onpointerup=e=>{if(down!=null&&Math.abs(e.clientX-down)>35)go(selected+(e.clientX<down?1:-1));down=null}
film.onpointercancel=()=>down=null
$('#lang').addEventListener('click',()=>{update(selected,true);sync()})
const palettes=[
 ['#40416a','#d17c69','#ffcd7a','#ffefb3','#b46454','#723948','#332437','#141829'],
 ['#1e6480','#68b6ba','#ffe4a1','#fff4ce','#76958a','#3c7276','#184656','#0a2538'],
 ['#070e2f','#383e82','#e68a88','#fff8d2','#484880','#242b57','#161e43','#060e22'],
 ['#253758','#bd6759','#ffbf65','#fff4b8','#a25042','#583449','#292439','#0c1627']
]
let g,seed
const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
function circle(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
function poly(points,color,width=0){
  g.beginPath();g.moveTo(points[0],points[1])
  for(let k=2;k<points.length;k+=2)g.lineTo(points[k],points[k+1])
  if(width){g.strokeStyle=color;g.lineWidth=width;g.stroke()}else{g.closePath();g.fillStyle=color;g.fill()}
}
function glow(x,y,r,color){
  const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color);a.addColorStop(1,color.slice(0,7)+'00');circle(x,y,r,a)
}
function box(x,y,w,h,r,color){
  g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=color;g.fill()
}
function building(x,y,w,h,c,lit){
  rect(x,y,w,h,c);rect(x+w*.76,y,w*.24,h,'#050c202b')
  rect(x,y,w,1,'#ffda872f')
  for(let j=5;j<h-5;j+=8)for(let k=4;k<w-4;k+=6)if(random()<lit)rect(x+k,y+j,3,3,random()>.25?'#ffd68b':'#a6def3')
}
function crane(x,y,size,c){
  g.save();g.translate(x,y);g.scale(size,size)
  poly([-4,140,-4,0,4,0,4,140],c,2)
  for(let j=0;j<14;j++)poly([-4,j*10,4,j*10+5,-4,j*10+10],c,1)
  poly([-45,0,117,0,117,6,-45,6,-45,0],c,2)
  for(let j=-44;j<114;j+=10)poly([j,6,j+5,0,j+10,6],c,1)
  poly([-42,0,0,-26,90,0,0,-26,0,0],c,1.5)
  rect(-45,6,22,10,c);rect(-7,6,19,11,c)
  rect(70,6,1,42,c);rect(79,6,1,42,c);rect(63,48,23,10,c)
  circle(0,-26,2,'#ff8061');g.restore()
}
let cache=[]
function background(i){
  if(cache[i])return cache[i]
  seed=i+43
  const layer=document.createElement('canvas');layer.width=film.width;layer.height=film.height
  g=layer.getContext('2d');g.scale(D,D)
  const p=palettes[i],x=W*[.67,.27,.7,.47][i],y=[131,115,78,137][i]
  const sky=g.createLinearGradient(0,0,0,290)
  sky.addColorStop(0,p[0]);sky.addColorStop(.52,p[1]);sky.addColorStop(.84,p[2]);sky.addColorStop(1,p[5]);rect(0,0,W,360,sky)
  for(let k=0;k<W*.26;k++)circle(random()*W,random()*126,random()*.9,i===2?'#fffeeaca':'#fff7e059')
  glow(x,y,158,p[3]+'77');circle(x,y,i===2?25:45,p[3])
  for(let k=0;k<30;k++){
    const u=random()*W,v=44+random()*120
    poly([u-85,v,u+65,v-6,u+116,v-4,u+25,v+1],'#fff0de21')
  }
  for(let j=0;j<3;j++){
    const pts=[-5,350]
    for(let u=-5;u<W+14;u+=10)pts.push(u,164+j*33+28*Math.sin(u*.014+j*2+i)+11*Math.cos(u*.035+i)+random()*9)
    pts.push(W+14,360);poly(pts,p[j+4])
  }
  if(i===0){
    const u=W*.22
    for(let k=0;k<5;k++){
      rect(u-55,154+23*k,116,5,p[6])
      for(let n=0;n<5;n++)rect(u-50+25*n,143+23*k,5,35,p[6])
    }
    crane(u,88,1.18,p[6]);crane(W*.82,155,.75,p[5])
    for(let k=0;k<17;k++)building(W*random(),208+random()*32,22+random()*60,65,p[6],.12)
  }else if(i===1){
    for(let j=0;j<2;j++)for(let u=0;u<W;u+=22+random()*23){
      let v=161+j*46+Math.sin(u/90)*18+random()*32
      building(u,v,26+random()*28,90,p[5+j],.14)
      if(random()>.6){rect(u+5,v-6,15,7,p[5+j]);rect(u+8,v-11,2,7,p[5+j])}
    }
    const u=W*.66
    rect(u-73,176,146,78,p[7]);poly([u-84,176,u,138,u+84,176],p[7])
    rect(u-68,176,136,2,p[2]);circle(u,161,9,p[2]);poly([u,154,u,161,u+5,164],p[7],2)
    for(let j=-3;j<=3;j++){rect(u+j*19-5,190,10,24,p[2]);rect(u+j*19,190,1,24,p[7])}
    for(let j=0;j<14;j++){let u=random()*W;g.beginPath();g.ellipse(u,219,5,random()*27+17,0,0,7);g.fillStyle=p[7];g.fill()}
  }else if(i===2){
    for(let j=0;j<2;j++)for(let u=0;u<W;u+=21+random()*15){
      let v=85+random()*100+j*38
      building(u,v,25+random()*35,260-v,p[5+j],.4)
      rect(u+5,v-9,17,10,p[5+j])
      if(random()<.3){rect(u+15,v-28,1,26,p[6]);circle(u+15,v-28,1.6,'#ff7268')}
    }
    let u=W*.24
    building(u,70,51,188,p[7],.65);rect(u+5,56,39,14,p[7]);rect(u+25,18,1.8,42,p[7]);circle(u+26,18,2,'#ff836a')
    rect(u+5,67,40,2,'#9bfcff')
  }else{
    rect(0,201,W,140,p[5])
    for(let j=0;j<125;j++)rect(random()*W,205+random()*105,random()*54,1,'#ffcb804a')
    crane(W*.09,107,1,p[6]);crane(W*.25,130,.8,p[6])
    let u=W*.63
    poly([u-142,192,u+152,192,u+126,218,u-122,218],p[7])
    rect(u-117,153,32,42,p[7]);rect(u-122,151,42,7,p[7]);rect(u-106,128,2,25,p[7])
    for(let j=0;j<5;j++)rect(u-117+j*7,154,4,2,p[2])
    for(let j=0;j<7;j++)for(let k=0;k<(j%3?3:2);k++){
      let v=u-79+j*29,b=180-13*k
      rect(v,b,28,12,[p[6],p[4],p[7]][(j+k)%3])
      for(let a=0;a<7;a++)rect(v+2+a*4,b+1,1,10,'#ffd48240')
    }
  }
  for(let k=0;k<8;k++){
    const u=W*.44+random()*100,v=45+random()*40
    poly([u-6,v-2,u,v+1,u+5,v-3],p[6],1.35)
  }
  for(let k=0;k<W*19;k++)rect(random()*W,random()*360,1,1,random()<.5?'#ffffff14':'#00000014')
  cache[i]=layer;return layer
}
function train(t,pace){
  const dark='#08101d',gold='#f4c682',red='#8f332d',s=Math.min(1.27,W/473)
  g.save()
  g.translate(W*(.72+pace*.048),271);g.scale(s,s)
  for(let k=1;k<24;k++){
    let a=(k/24+t*.17)%1
    circle(-39-a*219,-56-Math.sin(a*1.6)*58+Math.cos(a*25+t)*5,6+25*a,'rgba(249,219,202,'+(.45*(1-a))+')')
  }
  const beam=g.createLinearGradient(-8,0,166,0);beam.addColorStop(0,'#fff1a040');beam.addColorStop(1,'#fff1a000');poly([-8,-31,166,-59,166,7,-8,-26],beam)
  for(let j=0;j<3;j++){
    const u=-245-j*133
    box(u,-46,126,39,5,dark)
    box(u-2,-49,130,6,3,'#28334b')
    rect(u,-23,126,8,red);rect(u,-25,126,2,gold);rect(u,-13,126,1,gold)
    for(let n=0;n<9;n++){
      const x=u+6+n*13
      box(x,-40,9,12,1.7,n%4?gold:'#cb8853')
      if(n%3){circle(x+5,-33,2.5,dark);rect(x+2,-31,6,4,dark)}
    }
    rect(u,-10,135,3,dark)
    for(let n of [10,25,100,115])circle(u+n,-6,6,dark)
  }
  rect(-119,-54,35,40,dark)
  box(-123,-59,44,6,2,red);rect(-122,-54,42,1.5,gold)
  rect(-112,-49,20,16,gold);rect(-103,-49,2,16,dark)
  box(-88,-39,73,26,8,dark)
  rect(-86,-39,60,3,'#545565')
  for(let n of [-75,-51,-27])rect(n,-39,2,23,'#b7945f')
  rect(-70,-48,13,10,dark);circle(-63.5,-48,6.5,dark)
  poly([-44,-38,-49,-57,-30,-57,-35,-38],dark);rect(-50,-59,21,4,dark);rect(-48,-55,17,1.5,gold)
  rect(-121,-21,114,8,red);rect(-120,-21,111,2,gold);poly([-20,-18,0,-3,-28,-3],dark)
  for(let n of [-103,-75,-47,-21]){
    let r=n===-21?7:12
    circle(n,-r,r,dark);circle(n,-r,r-2,'#ae7661');circle(n,-r,r-3,dark)
    for(let k=0;k<8;k++){
      let a=travel/12+k*Math.PI/4
      poly([n,-r,n+Math.cos(a)*(r-3),-r+Math.sin(a)*(r-3)],'#807270',1)
    }
  }
  rect(-103+4*Math.cos(travel/12),-13+4*Math.sin(travel/12),58,2,gold)
  glow(-13,-30,45,'#ffa438dd');circle(-13,-30,4,'#fffbc4')
  g.restore()
}
function paint(){
  const a=Math.floor(backdrop),frac=backdrop-a
  const bg=background(a),bg2=frac>.001?background(a+1):null
  g=ctx;g.setTransform(1,0,0,1,0,0);g.drawImage(bg,0,0)
  if(bg2){g.globalAlpha=frac*frac*(3-2*frac);g.drawImage(bg2,0,0);g.globalAlpha=1}
  g.scale(D,D)
  const ink='#070f1c'
  for(let x=-(travel*.52%132);x<W+10;x+=132){
    rect(x,294,12,70,ink)
    g.beginPath();g.moveTo(x,277);g.lineTo(x+132,277);g.lineTo(x+132,350);g.bezierCurveTo(x+132,266,x+12,266,x+12,350);g.lineTo(x,350);g.fillStyle=ink;g.fill()
    rect(x-4,321,20,4,ink)
  }
  rect(0,273,W,10,ink);rect(0,270,W,2,'#d6ad7d')
  for(let x=-(travel%18);x<W;x+=18)rect(x,271,12,4,ink)
  train(clock,pos)
  for(let x=-(travel*1.15%271);x<W;x+=271){
    rect(x,210,3,73,ink);rect(x-3,208,9,6,ink);rect(x-1,209,5,5,'#ffe395');glow(x+1,211,19,'#ffae45a0')
  }
  for(let x=-(travel*1.7%89);x<W+89;x+=89){
    for(let j=0;j<11;j++)circle(x+8*j,361+Math.sin(j*3)*4,15+Math.sin(j)*9,ink)
  }
}
function resize(){
  const r=film.getBoundingClientRect()
  D=r.height/360*Math.min(2,devicePixelRatio);W=360*r.width/r.height;H=360
  film.width=Math.round(W*D);film.height=Math.round(360*D)
  cache=[];sync()
}
function render(now){
  raf=0
  if(!visible)return
  if(motion&&now-then<33){raf=requestAnimationFrame(render);return}
  const dt=Math.min(60,now-then),old=pos;then=now
  pos=motion?pos+(wanted-pos)*(1-Math.exp(-dt/120)):wanted
  if(Math.abs(pos-wanted)<.002)pos=wanted
  if(motion){clock+=dt/1000;travel+=dt*.053+Math.abs(pos-old)*390}
  update(Math.round(pos));backdrop=motion?backdrop+(selected-backdrop)*(1-Math.exp(-dt/130)):selected;if(Math.abs(backdrop-selected)<.005)backdrop=selected;rail.style.setProperty('--fill',pos/3)
  paint()
  if(motion)raf=requestAnimationFrame(render)
}
addEventListener('scroll',sync,{passive:true})
new ResizeObserver(resize).observe(film)
update(0);resize()
})()
