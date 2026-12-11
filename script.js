(()=>{
const C=window.CONFIG,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

$$('.name').forEach(n=>n.textContent=C.name);$('#from').textContent=C.from;

// Confetti and fireworks
const cv=$('#fx'),cx=cv.getContext('2d');let bits=[],running=false;
const size=()=>{cv.width=innerWidth;cv.height=innerHeight};size();addEventListener('resize',size);
function burst(x=innerWidth/2,y=innerHeight/3,n=110){
  if(calm)return;
  for(let i=0;i<n;i++){const a=Math.random()*6.28,s=Math.random()*9+2;bits.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-3,life:90+Math.random()*50,c:['#9b1318','#c8102e','#e0607e','#c9a04e'][i%4],r:Math.random()*9+7})}
  if(!running){running=true;draw()}
}
function draw(){
  cx.clearRect(0,0,cv.width,cv.height);bits=bits.filter(b=>--b.life>0);
  for(const b of bits){b.vy+=.18;b.vx*=.98;b.x+=b.vx;b.y+=b.vy;cx.globalAlpha=Math.min(1,b.life/40);cx.fillStyle=b.c;cx.fillRect(b.x,b.y,b.r,b.r*.6)}
  if(bits.length)requestAnimationFrame(draw);else running=false;
}
const fireworks=()=>{for(let i=0;i<5;i++)setTimeout(()=>burst(innerWidth*(.15+Math.random()*.7),innerHeight*(.15+Math.random()*.4),80),i*400)};

// Music box: the Happy Birthday tune, generated in the browser
let audio,timer,playing=false;
const N={G4:392,A4:440,B4:494,C5:523,D5:587,E5:659,F5:698,G5:784};
const tune='G4.75 G4.25 A4 G4 C5 B4:2 G4.75 G4.25 A4 G4 D5 C5:2 G4.75 G4.25 G5 E5 C5 B4 A4:2 F5.75 F5.25 E5 C5 D5 C5:2'.split(' ').map(t=>{const m=t.match(/^([A-G]\d)(\.\d+|:\d)?$/);return[N[m[1]],m[2]?+m[2].replace(':',''):1]});
function play(){
  let t=audio.currentTime+.05;
  for(const[f,d]of tune){const o=audio.createOscillator(),g=audio.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d*.55);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+d*.6);t+=d*.55}
  timer=setTimeout(play,(t-audio.currentTime+1.5)*1000);
}
function music(on){
  if(on===playing)return;
  try{if(on){audio=new(window.AudioContext||window.webkitAudioContext)();play()}else{clearTimeout(timer);audio.close()}playing=on}catch(e){}
  $('#music').textContent='♪ Music '+(playing?'on':'off');$('#music').setAttribute('aria-pressed',playing);
}
$('#music').onclick=()=>music(!playing);

// Scenes
const steps=['ask','cake','balloons','memories','letter','notes','end'];
steps.forEach(()=>$('#dots').append(el('i')));
function go(id){
  $$('section').forEach(s=>s.classList.toggle('on',s.id===id));
  $$('#dots i').forEach((d,i)=>d.classList.toggle('on',steps[i]===(id==='angry'?'ask':id)));
  scrollTo(0,0);
  if(id==='cake')music(true);
  if(id==='end')fireworks();
}
$$('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
go('ask');

// Cake
let lit=5;
for(let i=0;i<5;i++){const c=el('button','candle');c.setAttribute('aria-label','Blow out candle '+(i+1));c.onclick=()=>{if(c.classList.contains('out'))return;c.classList.add('out');if(!--lit){burst();$('#cakeHint').textContent='Yay! May it come true ✨';$('#cake .next').hidden=false}};$('#candles').append(c)}

// Balloons
let popped=0;
C.reasons.forEach((r,i)=>{const b=el('button','pop'),img=new Image();img.src='img/balloon-'+['red','rose','gold','wine'][i%4]+'.png';img.alt='';img.style.animationDelay=-i*.4+'s';b.append(img,el('span','',r));b.setAttribute('aria-label','Pop balloon '+(i+1));
  b.onclick=()=>{if(b.classList.contains('done'))return;const q=b.getBoundingClientRect();b.classList.add('done');b.removeAttribute('aria-label');burst(q.x+q.width/2,q.y+q.height/2,28);if(++popped===C.reasons.length)$('#balloons .next').hidden=false};$('#pops').append(b)});

// Photos: shows where to add the file until it exists
function photo(box,m){const img=new Image();box.append(el('small','','Add '+m.file));img.alt=m.caption;img.onload=()=>box.replaceChildren(img);img.src=m.file}
C.photos.forEach(m=>{const f=el('figure'),p=el('div','pic');photo(p,m);f.append(p,el('figcaption','',m.caption));$('#reel').append(f)});
photo($('#lastPic'),C.lastPhoto);$('#lastCap').textContent=C.lastPhoto.caption;

$$('[data-slide]').forEach(b=>b.onclick=()=>{const f=$('#reel figure');$('#reel').scrollBy({left:(f.offsetWidth+24)*b.dataset.slide,behavior:'smooth'})});

// Letter: any length, empty line = new paragraph
const paragraphs=String(C.letter).trim().split(/\n\s*\n/);
const total=paragraphs.join('').length;
let opened=false,typing;
function finish(){clearInterval(typing);$('#body').replaceChildren(...paragraphs.map(t=>el('p','',t.trim())));$('#skip').hidden=true;$('#letter .next').hidden=false}
function type(){
  if(calm){finish();return}
  $('#skip').hidden=false;
  const step=Math.max(1,Math.ceil(total/500));let i=0,n=0,p;
  typing=setInterval(()=>{
    if(!p){p=el('p');$('#body').append(p)}
    const t=paragraphs[i].trim();n+=step;p.textContent=t.slice(0,n);
    if(n>=t.length){p=null;n=0;if(++i>=paragraphs.length)finish()}
  },28);
}
$('#skip').onclick=finish;
$('#envelope').onclick=()=>{if(opened)return;opened=true;$('#envelope').classList.add('open');
  setTimeout(()=>{['#envelope','#envHint','#envTitle'].forEach(s=>$(s).hidden=true);$('#paper').hidden=false;type()},1600)};

// Open-when notes
const note=$('#note');let last;
C.openWhen.forEach(o=>{const b=el('button','when');const s=new Image();s.src='img/seal.png';s.alt='';b.append(s,el('span','','Open when '+o.title));
  b.onclick=()=>{last=b;note.querySelector('h3').textContent='When '+o.title;note.querySelector('p').textContent=o.note;note.hidden=false;b.classList.add('read');$('#close').focus()};$('#cards').append(b)});
const shut=()=>{if(note.hidden)return;note.hidden=true;last&&last.focus()};
$('#close').onclick=shut;note.onclick=e=>{if(e.target===note)shut()};addEventListener('keydown',e=>{if(e.key==='Escape')shut()});

$('#boom').onclick=fireworks;
$('#again').onclick=()=>location.reload();

})();
