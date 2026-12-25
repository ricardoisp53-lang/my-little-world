(() => {
  const canvas = document.getElementById('game'), c = canvas.getContext('2d');
  c.imageSmoothingEnabled = false;
  const scoreEl = document.getElementById('score');
  const mission = document.getElementById('mission');
  const prompt = document.getElementById('prompt');
  const startScreen = document.getElementById('startScreen');
  const endScreen = document.getElementById('endScreen');
  const keys = new Set();
  const touchE = document.getElementById('touchE');
  let destination = null;
  const startHearts = [
    {x:215,y:385},{x:370,y:318},{x:520,y:419},
    {x:650,y:325},{x:735,y:427}
  ];
  let hearts, count, running=false, completed=false, t=0, last=0;
  const hero = {x:108,y:415,face:1,moving:false};
  const xxxx = {x:852,y:400};
  const nearxxxx = () => Math.hypot(hero.x-xxxx.x,hero.y-xxxx.y)<83;

  function loadSprite(src) {
    const img = new Image();
    img.src = src;
    return img;
  }
  const sprites = {
    isa: loadSprite('Isa.png'),
    connie: loadSprite('connie.png'),
    niki: loadSprite('Niki.png')
  };

  function resizeViewport(){
    const box=canvas.getBoundingClientRect();
    const narrow=window.matchMedia('(max-width:720px)').matches;
    canvas.height=540;
    canvas.width=narrow&&box.height ? Math.max(280,Math.min(960,Math.round(540*box.width/box.height))) : 960;
    c.imageSmoothingEnabled=false;
  }
  const cameraX=()=>Math.max(0,Math.min(960-canvas.width,hero.x-canvas.width/2));
  let seed=14;
  function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
  const stars=Array.from({length:110},()=>({x:random()*960,y:random()*265,s:random()*2.2+1,phase:random()*6.28}));
  const flowers=Array.from({length:95},()=>({
    x:random()*960,
    y:376+random()*158,
    color:random()>.45?'#8e6fa3':(random()>.5?'#b594c9':'#586d78')
  }));

  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
  function pixelText(text,x,y,color='#ffffff',size=16,align='center'){
    c.textAlign=align;c.font=`bold ${size}px monospace`;c.fillStyle='#070c14';c.fillText(text,x+2,y+3);c.fillStyle=color;c.fillText(text,x,y)
  }
  function heart(x,y,s=4){
    const grid=['0110110','1111111','1111111','0111110','0011100','0001000'];
    c.save();
    c.shadowColor='#ff2ec4';
    c.shadowBlur=12;
    grid.forEach((line,row)=>[...line].forEach((v,col)=>{
      if(v==='1')rect(x+(col-3)*s,y+(row-3)*s,s,s,row<2?'#ff70eb':'#ff14b8');
    }));
    c.shadowBlur=0;
    rect(x-2*s,y-2*s,s,s,'#fff2fc');
    c.restore();
  }

  function drawSunsetDoor(x,y,w,h,time){
    rect(x-6,y-6,w+12,h+6,'#1b1d24');
    const doorSky=c.createLinearGradient(0,y,0,y+h*0.68);
    doorSky.addColorStop(0,'#8fb7dc');
    doorSky.addColorStop(0.55,'#e9b7a6');
    doorSky.addColorStop(1,'#f7d8c4');
    c.fillStyle=doorSky;
    c.fillRect(x,y,w,h*0.68);
    const sea=c.createLinearGradient(0,y+h*0.62,0,y+h);
    sea.addColorStop(0,'#2e6f8e');
    sea.addColorStop(1,'#132b3d');
    c.fillStyle=sea;
    c.fillRect(x,y+h*0.62,w,h*0.38);
    const shimmer=Math.sin(time*2.2)*6;
    rect(x+w*0.25+shimmer,y+h*0.72,w*0.45,3,'#e6d5d8');
    c.fillStyle='#5c5b63';
    c.beginPath();
    c.moveTo(x+w,y);
    c.lineTo(x+w+34,y+12);
    c.lineTo(x+w+34,y+h+8);
    c.lineTo(x+w,y+h);
    c.closePath();
    c.fill();
    rect(x+w+6,y+h*0.52,5,5,'#c9c2ba');
  }

  function background(time){
    const sky=c.createLinearGradient(0,0,0,375);
    sky.addColorStop(0,'#060a12');
    sky.addColorStop(0.55,'#111c2d');
    sky.addColorStop(1,'#1d2d40');
    c.fillStyle=sky;
    c.fillRect(0,0,960,540);

    stars.forEach(st=>{
      const shine=0.35+0.55*Math.sin(time*1.7+st.phase);
      c.globalAlpha=shine;
      rect(st.x,st.y,st.s,st.s,'#dce8f7');
    });
    c.globalAlpha=1;

    c.fillStyle='#131d2b';
    c.beginPath();
    c.moveTo(0,335);c.lineTo(155,265);c.lineTo(310,330);c.lineTo(480,275);
    c.lineTo(665,328);c.lineTo(820,258);c.lineTo(960,330);c.lineTo(960,540);c.lineTo(0,540);
    c.fill();

    rect(0,322,960,65,'#0b1824');
    for(let i=0;i<18;i++){
      const ry=332+i*3;
      const rx=60+((i*53+Math.floor(time*12))%820);
      rect(rx,ry,28,1,'#27495e');
    }

    drawSunsetDoor(432,208,96,166,time);

    const grass=c.createLinearGradient(0,368,0,540);
    grass.addColorStop(0,'#1f3328');
    grass.addColorStop(0.55,'#192822');
    grass.addColorStop(1,'#0d1514');
    c.fillStyle=grass;
    c.fillRect(0,368,960,172);

    c.fillStyle='#243133';
    c.beginPath();c.ellipse(480,478,510,74,0,0,Math.PI*2);c.fill();
    c.fillStyle='#2d393d';
    c.beginPath();c.ellipse(480,485,465,50,0,0,Math.PI*2);c.fill();

    flowers.forEach(f=>{
      rect(f.x,f.y,2,5,'#121d19');
      rect(f.x-2,f.y,6,3,f.color);
      rect(f.x,f.y-2,2,4,'#d9c5e6');
    });
  }

  function drawSpriteImg(img,x,y,targetHeight,label,labelColor,time,phase=0,moving=false,face=1){
    const bob=moving?Math.abs(Math.sin(time*11))*-4:Math.sin(time*2.6+phase)*2;
    c.save();
    c.translate(Math.round(x),Math.round(y+bob));
    c.fillStyle='#060a1099';
    c.beginPath();
    c.ellipse(0,3,targetHeight*0.26,7,0,0,Math.PI*2);
    c.fill();
    if(img.complete&&img.naturalWidth>0){
      const ratio=img.naturalWidth/img.naturalHeight;
      const h=targetHeight;
      const w=h*ratio;
      c.scale(face,1);
      c.drawImage(img,-w/2,-h+4,w,h);
    }
    c.restore();
    if(label)pixelText(label,x,y-targetHeight-6,labelColor,14);
  }

  function drawSparkle(x,y,time){
    const pulse=1+0.12*Math.sin(time*4+x);
    c.globalAlpha=0.55+0.35*Math.sin(time*3+x);
    rect(x-23*pulse,y,46*pulse,2,'#ff42d6');
    rect(x,y-23*pulse,2,46*pulse,'#ff42d6');
    c.globalAlpha=1;
  }

  function draw(time){
    c.clearRect(0,0,canvas.width,canvas.height);
    c.save();c.translate(-cameraX(),0);
    background(time);
    hearts.forEach(h=>{if(!h.got){const y=h.y+Math.sin(time*3+h.x)*6;drawSparkle(h.x,y,time);heart(h.x,y,4)}});
    drawSpriteImg(sprites.niki,xxxx.x-62,xxxx.y+18,74,'NIKI ♥','#e8d8f2',time,1.2,false,1);
    drawSpriteImg(sprites.connie,xxxx.x,xxxx.y,108,'Connie ♡','#f7d8c4',time,2,false,1);
    drawSpriteImg(sprites.isa,hero.x,hero.y,108,'Isa','#d6e8f7',time,0,hero.moving,hero.face);
    if(count===5){heart(xxxx.x-49,xxxx.y-101+Math.sin(time*3)*4,3)}
    c.restore();
  }

  function reset(){
    hearts=startHearts.map(h=>({...h,got:false}));count=0;hero.x=108;hero.y=415;hero.face=1;hero.moving=false;
    running=true;completed=false;destination=null;scoreEl.textContent='0 / 5';
    mission.textContent='ENCUENTRA 5 CORAZONES';prompt.textContent='Muévete con ← ↑ ↓ → o WASD';
    startScreen.classList.add('hidden');endScreen.classList.add('hidden');keys.clear();touchE.classList.remove('ready');
  }
  function confetti(){
    const icons=['♥','♡','✦','✿'];
    for(let i=0;i<55;i++)setTimeout(()=>{
      const el=document.createElement('span');el.className='petal';el.textContent=icons[i%icons.length];
      el.style.left=(Math.random()*94+3)+'vw';el.style.top=(Math.random()*70+20)+'vh';
      el.style.color=['#ff14b8','#ff70eb','#ff9ef0'][i%3];document.body.append(el);
      setTimeout(()=>el.remove(),1600);
    },i*45);
  }
  function finish(){
    if(!running||completed||count<5||!nearxxxx())return;
    completed=true;running=false;endScreen.classList.remove('hidden');confetti();
  }
  function update(dt){
    if(!running){hero.moving=false;return;}
    let dx=0,dy=0;
    if(keys.has('arrowleft')||keys.has('a'))dx--;
    if(keys.has('arrowright')||keys.has('d'))dx++;
    if(keys.has('arrowup')||keys.has('w'))dy--;
    if(keys.has('arrowdown')||keys.has('s'))dy++;
    if(dx||dy) destination=null;
    else if(destination){
      const tx=destination.x-hero.x,ty=destination.y-hero.y;
      const distance=Math.hypot(tx,ty);
      if(distance<5)destination=null;
      else{dx=tx/distance;dy=ty/distance;}
    }
    if(dx||dy){
      if(dx<0)hero.face=-1;
      else if(dx>0)hero.face=1;
      const l=Math.hypot(dx,dy);
      const step=destination?Math.min(dt*205,Math.hypot(destination.x-hero.x,destination.y-hero.y)):dt*205;
      hero.x+=dx/l*step;hero.y+=dy/l*step;
      hero.moving=true;
    } else {
      hero.moving=false;
    }
    hero.x=Math.max(30,Math.min(930,hero.x));hero.y=Math.max(315,Math.min(485,hero.y));
    hearts.forEach(h=>{if(!h.got&&Math.hypot(hero.x-h.x,hero.y-h.y)<36){h.got=true;count++;scoreEl.textContent=count+' / 5';if(count===5)mission.textContent='¡BUSCA A Connie!'}});
    touchE.classList.toggle('ready',count===5&&nearxxxx());
    if(count===5){prompt.textContent=nearxxxx()?' ¡TOCA ENTREGAR ♥':'¡Ya tienes todos! Ve con Connie →';}
    else prompt.textContent='Recoge los Corazones ('+count+'/5)';
  }
  function frame(ts){const dt=Math.min((ts-last)/1000||0,.045);last=ts;t+=dt;update(dt);draw(t);requestAnimationFrame(frame)}
  document.getElementById('startBtn').addEventListener('click',reset);
  document.getElementById('againBtn').addEventListener('click',reset);
  window.addEventListener('keydown',e=>{
    const k=e.key.toLowerCase();if(['arrowleft','arrowup','arrowdown','arrowright',' '].includes(k))e.preventDefault();
    keys.add(k);if(k==='e'||k==='enter')finish();
  });
  window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur',()=>{keys.clear();document.querySelectorAll('.touch button').forEach(b=>b.classList.remove('pressed'))});
  document.querySelectorAll('.touch [data-key]').forEach(btn=>{
    const k=btn.dataset.key.toLowerCase();
    btn.addEventListener('pointerdown',e=>{e.preventDefault();destination=null;keys.add(k);btn.classList.add('pressed');btn.setPointerCapture(e.pointerId)});
    for(const ev of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(ev,()=>{keys.delete(k);btn.classList.remove('pressed')});
  });
  touchE.addEventListener('click',finish);
  canvas.addEventListener('pointerdown',e=>{
    if(!running)return;
    e.preventDefault();
    if(count===5&&nearxxxx()){finish();return;}
    const bounds=canvas.getBoundingClientRect();
    destination={
      x:Math.max(30,Math.min(930,cameraX()+(e.clientX-bounds.left)*canvas.width/bounds.width)),
      y:Math.max(315,Math.min(485,(e.clientY-bounds.top)*canvas.height/bounds.height))
    };
  });
  window.addEventListener('resize',resizeViewport);
  window.addEventListener('orientationchange',()=>setTimeout(resizeViewport,120));
  hearts=startHearts.map(h=>({...h,got:false}));
  resizeViewport();
  requestAnimationFrame(frame);
})();