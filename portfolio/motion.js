'use strict';
(() => {
  const scene = document.querySelector('.scene'), cloud=scene.querySelector('.cloud');
  const portrait=scene.querySelector('.portrait');
  const back=document.querySelector('#deep'),front=document.querySelector('#near');
  const deep=back.getContext('2d',{willReadFrequently:true}),near=front.getContext('2d',{willReadFrequently:true});
  const motion=document.querySelector('#motion'),caption=motion.querySelector('#motion-text');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let enabled=!reduced.matches;
  try{const prior=localStorage.getItem('si:motion');if(prior==='off')enabled=false}catch{}
  const {cos,sin,PI,exp,abs,min,max,pow,sqrt}=Math;
  const clamp=(n,a,b)=>max(a,min(n,b));
  let seed=537;
  function random(){seed=seed*16807%2147483647;return seed/2147483647}
  const starData=Array.from({length:720},()=>[random(),random(),random(),random()*6.283,random()]);
  const dustData=Array.from({length:3400},()=>[random(),random(),random(),random()*6.283,random(),random()+random()+random()-1.5]);
  const filament=Array.from({length:138},()=>[random()*2-1,random(),random(),random()]);
  let w,h,cx,cy,s,dpr,mobile,active=true,frameId=0,lastTime=0,time=0;
  let mx=0,my=0,tx=0,ty=0,scroll=0;
  function size(){
    w=scene.clientWidth;h=scene.clientHeight;
    cx=portrait.offsetLeft;cy=portrait.offsetTop;s=portrait.offsetWidth;
    mobile=window.innerWidth<=760;dpr=min(window.devicePixelRatio||1,mobile?1.4:1.25);
    for(const context of [near,deep]){
      context.canvas.width=Math.round(w*dpr);context.canvas.height=Math.round(h*dpr);
      context.setTransform(dpr,0,0,dpr,0,0);
    }
    resizeFluid(); draw();
  }
  const glow=document.createElement('canvas');
  glow.width=glow.height=32;
  function bloom(c,x,y,r,gain){
    const a=c.globalAlpha;
    c.globalAlpha=a*gain;
    c.drawImage(glow,x-r,y-r,r*2,r*2);
    c.globalAlpha=a;
  }
  (function(c,x,y,r,gain){
    let g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba(140,255,248,'+gain+')');
    g.addColorStop(.11,'rgba(37,244,238,'+gain*.54+')');
    g.addColorStop(.42,'rgba(0,212,234,'+gain*.19+')');
    g.addColorStop(1,'rgba(0,174,230,0)');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  })(glow.getContext("2d"),16,16,16,1);
  function stars(){
    const n=mobile?240:530;
    deep.fillStyle='#abfaff';
    for(let i=0;i<n;i++){
      const [a,b,z,phase,l]=starData[i];
      // Project a slowly drifting point cloud at a range of camera depths.
      const k=1/(1.48-z*.58),x=w*.5+((a-.5)*w*1.38+mx*(z*25-10)+sin(time*.23+phase)*6)*k;
      const y=h*.5+((b-.5)*h*1.42+my*(z*25-10)+cos(time*.2+phase)*8+scroll*z*60)*k;
      const strength=(mobile?1:clamp((x/w-.19)*2,.22,1))*(.55+.35*cos(phase+time*.85))*(.24+.83*l);
      const r=k*(.5+1.35*pow(l,3));
      deep.globalAlpha=strength;deep.fillStyle='#adf7ff';deep.fillRect(x,y,r,r);
      if(l>.96)bloom(deep,x,y,r*5,.86);
    }
    deep.globalAlpha=1;
  }
  // Each section of the ribbon has a center, twist and depth. Project the
  // individual strands independently so folds gather light at grazing angles.
  function ribbon(c, layer){
    const fore=layer===1, low=layer===2;
    const start=mobile?-.88:(-cx/s-.12), end=mobile?.88:((w-cx)/s+.11);
    const left=fore?max(start,-1.4):start;
    const count=mobile?100:134;
    const points=[];
    const t=time*.33, lift=mobile?.285:.34;
    for(let i=0;i<=count;i++){
      const u=left+(end-left)*i/count;
      let v,twist,spread,z;
      if(fore){
        v=lift+.072*sin(6.1*u+.60+t*.56)-.158*u+.021*cos(u*11.5-1.1-t*.92);
        twist=5.3*u+1.37+.35*sin(3*u+t)+.35*cos(7*u-1.1*t);
        spread=.085+.036*cos(u*6.7-t*.55);
        z=.06*cos(u*5+t);
      }else if(low){
        v=.40+.097*sin(u*5.1+t*.6-.8)-.13*u;
        twist=6*u-1+.6*sin(u*3+t);
        spread=.113+.02*cos(u*7+t);
        z=.1*cos(u*4.2);
      }else{
        v=.08+.12*sin(4*u+.9+t*.45)-.24*u+.023*cos(9*u+t);
        twist=u*6+.6*sin(t+u);
        spread=.102+.042*cos(u*5.2+t);
        z=.09*sin(5.2*u+t);
      }
      const fold=spread*cos(twist),depth=spread*sin(twist);
      points.push([u,v,fold,depth,z,cos(8*u-1.3*t),sin(6*u+1.03*t)]);
    }
    const g=c.createLinearGradient(cx+left*s,0,cx+end*s,0);
    const fade=fore?'#24cbc800':'#22acde75';
    g.addColorStop(0,mobile?'#12a5d3e0':fade);
    if(!mobile){
      g.addColorStop(clamp((-0.8-left)/(end-left),.04,.88),fore?'#008fc634':'#129ca42c');
      g.addColorStop(clamp((-.45-left)/(end-left),.09,.91),fore?'#22d9e9bb':'#43d7d8af');
    }
    g.addColorStop(clamp((.01-left)/(end-left),.1,.96),'#35ecdcfc');
    g.addColorStop(1,'#25c5edee');
    c.strokeStyle=g;
    const n=mobile?(fore?84:45):(fore?138:65);
    for(let i=0;i<n;i++){
      const [a,r,k,b]=filament[i];
      const d=(i<11?i/5-1:a),curve=(r-.5)*.055;
      c.beginPath();
      for(let j=0;j<=count;j++){
        const [u,v,fold,depth,z,f,q]=points[j];
        const z3=z+depth*d+curve*q;
        const magnify=1/(1-.36*z3),offset=d*fold+.035*(d*d-.5)*q+curve*f*(.33+abs(d));
        const x=cx+s*u*magnify+mx*(fore?11:-10)+mx*z3*67;
        const y=cy+s*(v+offset)*magnify+my*(fore?11:-8)+my*z3*64+scroll*(fore?-18:46);
        if(j===0)c.moveTo(x,y);else c.lineTo(x,y);
      }
      c.globalAlpha=(low?.35:fore?1:.63)*(i<7?.032:.054+.22*pow(b,2));
      c.lineWidth=i<7?(5+i*1.8):(.36+k*.63);
      c.stroke();
    }
    c.globalAlpha=1;
    if(low)return;
    const total=mobile?800:(fore?2000:1350);
    for(let i=0;i<total;i++){
      const [a,r,k,b,l,o]=dustData[i];
      const pos=((a+time*(.003+.006*r))%1)*count;
      const j=pos|0, p=pos-j;
      const P=points[j],Q=points[j+1];
      const u=P[0]+p*(Q[0]-P[0]),d=r*2-1;
      const z3=P[4]+d*P[3]+o*.12;
      const scale=1/(1-.36*z3);
      const J=o*(.043+.19*k*k*k);
      const x=cx+s*u*scale+mx*(fore?11:-10)+mx*z3*67;
      const y=cy+s*scale*(P[1]+p*(Q[1]-P[1])+d*P[2]+J+.009*sin(time*.77+b))+my*(fore?11:-8)+my*z3*64+scroll*(fore?-18:46);
      let light=mobile?1:clamp((u+1.09)*1.45,fore?0:.1,1);
      if(x<0||y>h||x>w||light===0)continue;
      const rad=(.45+1.5*pow(l,5))*scale*(mobile?.8:1);
      c.fillStyle=l>.9?'#c9ffff':'#49e4e8';
      c.globalAlpha=light*(.27+.69*l)*(.59+.4*sin(time*1.2+b))*(fore?.95:.72);
      c.fillRect(x,y,rad,rad);
      if(l>.979)bloom(c,x,y,rad*6,.78);
    }
    c.globalAlpha=1;
  }
  function draw(){
    scroll=enabled?clamp(window.scrollY/h,0,1):0;
    const shift=mobile?0:scroll;
    portrait.style.transform='translate3d(calc(-50% + '+mx*7+'px),calc(-50% + '+(my*6+shift*23)+'px),0)';
    cloud.style.transform='translate3d(calc(-50% - '+mx*16+'px),calc(-50% + '+(-my*17+shift*72)+'px),0)';
    deep.clearRect(0,0,w,h);near.clearRect(0,0,w,h);
    deep.globalCompositeOperation=near.globalCompositeOperation='lighter';
    stars();ribbon(deep,0);ribbon(near,2);ribbon(near,1);
  }
  // Cursor dye is transported by a velocity field on a small grid. Advect,
  // project out divergence and dissipate, leaving a curl after each stroke.
  const ink=document.querySelector('#ink'),ctx=ink.getContext('2d',{alpha:true});
  let W,H,N,vx,vy,dx,dy,dye,tmp,pressure,pressure2,divergence,pixels;
  let previous=null,fluidTime=0;
  function resizeFluid(){
    const scale=min(.23,360/window.innerWidth,270/window.innerHeight);
    W=ink.width=max(54,Math.round(window.innerWidth*scale));H=ink.height=max(54,Math.round(window.innerHeight*scale));N=W*H;
    [vx,vy,dx,dy,dye,tmp,pressure,pressure2,divergence]=Array.from({length:9},()=>new Float32Array(N));
    pixels=ctx.createImageData(W,H);fluidTime=0;previous=null;
  }
  function stroke(x,y){
    x=x/window.innerWidth*W;y=y/window.innerHeight*H;
    const now=performance.now();
    const gap=previous ? now-previous.t : Infinity;
    // Sparse events from touch or lower frame rates still leave a local curl.
    const old=gap<1300 ? previous : {x:x-1.5,y:y+.7};
    previous={x,y,t:now};
    const reach=gap<230 ? 1 : min(1,16/(Math.hypot(x-old.x,y-old.y)||1));
    const ax=(x-old.x)*reach,ay=(y-old.y)*reach,mag=sqrt(ax*ax+ay*ay);
    if(mag<.16)return;
    const n=min(18,Math.ceil(mag/2)),power=min(.46,5/mag);
    for(let k=0;k<n;k++){
      const xx=x-ax*k/n,yy=y-ay*k/n;
      const x1=max(1,Math.floor(xx)-9),x2=min(W-1,Math.ceil(xx)+9);
      for(let j=max(1,Math.floor(yy)-9);j<min(H-1,Math.ceil(yy)+9);j++){
        for(let i=x1;i<x2;i++){
          const ix=j*W+i,rx=i-xx,ry=j-yy,dist=rx*rx+ry*ry;
          const intensity=exp(-dist/26)/min(n,4);
          vx[ix]+=(power*ax-ry*.3)*intensity;
          vy[ix]+=(power*ay+rx*.3)*intensity;
          dye[ix]=min(1.8,dye[ix]+exp(-dist/13)*min(.64,mag*.18));
        }
      }
    }
    fluidTime=1.55;
  }
  function sample(field,p,f,g){return (field[p]*(1-f)+field[p+1]*f)*(1-g)+(field[p+W]*(1-f)+field[p+W+1]*f)*g}
  function fluid(step){
    fluidTime-=step/60;
    if(fluidTime<=0){ctx.clearRect(0,0,W,H);dye.fill(0);vx.fill(0);vy.fill(0);return}
    const decay=pow(.958,step),fade=pow(.945,step);
    for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){
      const m=j*W+i, x=clamp(i-step*vx[m]*.57,.5,W-1.5),y=clamp(j-step*vy[m]*.57,.5,H-1.5);
      const p=(y|0)*W+(x|0),f=x%1,g=y%1;
      tmp[m]=sample(dye,p,f,g)*fade;dx[m]=sample(vx,p,f,g)*decay;dy[m]=sample(vy,p,f,g)*decay;
    }
    [tmp,dye]=[dye,tmp];pressure.fill(0);
    for(let m=W+1;m<N-W-1;m++)divergence[m]=(dx[m+1]-dx[m-1]+dy[m+W]-dy[m-W])*.5;
    for(let k=0;k<6;k++){
      for(let m=W+1;m<N-W-1;m++)pressure2[m]=(pressure[m-1]+pressure[m+1]+pressure[m-W]+pressure[m+W]-divergence[m])*.25;
      [pressure,pressure2]=[pressure2,pressure];
    }
    const px=pixels.data;
    for(let m=W+1;m<N-W-1;m++){
      vx[m]=dx[m]-.5*(pressure[m+1]-pressure[m-1]);vy[m]=dy[m]-.5*(pressure[m+W]-pressure[m-W]);
      const v=dye[m],q=m*4;
      px[q]=v*v*39;px[q+1]=155+v*69;px[q+2]=229;px[q+3]=min(141,v*114);
    }
    ctx.putImageData(pixels,0,0);
  }
  // Keep the hero idle under the intro, during the case studies and offscreen.
  let occluded=Boolean(document.querySelector('.opening'));
  const modal=document.querySelector('dialog');
  const cover=new MutationObserver(()=>{
    occluded=modal.open||document.documentElement.classList.contains('opening');
    if(occluded){fluidTime=0;previous=null;ctx.clearRect(0,0,W,H);dye.fill(0);vx.fill(0);vy.fill(0)}
    else{lastTime=performance.now();wake()}
  });
  cover.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  cover.observe(modal,{attributes:true,attributeFilter:['open']});
  function animate(now){
    frameId=0;
    if(occluded||!enabled||document.hidden||(!active&&fluidTime<=0))return;
    const delta=now-lastTime;
    if(delta>=(mobile?32:22)){
      lastTime=now;
      time+=min(delta,55)*.001;
      mx+=(tx-mx)*.1;my+=(ty-my)*.1;
      if(active)draw();
      if(fluidTime>0)fluid(min(2.5,delta*.06));
    }
    wake();
  }
  function wake(){if(!occluded&&!frameId&&enabled&&(active||fluidTime>0)&&!document.hidden)frameId=requestAnimationFrame(animate)}
  function updateMotion(){
    document.documentElement.classList.toggle('still',!enabled);
    motion.setAttribute('aria-pressed',String(enabled));caption.textContent=enabled?'Motion on':'Motion off';
    if(!enabled){mx=my=tx=ty=0;resizeFluid();draw()}
    wake();
  }
  window.addEventListener('pointerdown',e=>{
    if(occluded||!enabled)return;
    previous=null;stroke(e.clientX,e.clientY);wake();
  },{passive:true});
  window.addEventListener('pointermove',e=>{
    if(occluded||!enabled)return;
    tx=e.clientX/window.innerWidth*2-1;ty=e.clientY/window.innerHeight*2-1;
    if(e.pointerType!=='touch'||e.isPrimary)stroke(e.clientX,e.clientY);
    wake();
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{tx=ty=0;previous=null});
  motion.addEventListener('click',()=>{
    enabled=!enabled;
    try{localStorage.setItem('si:motion',enabled?'on':'off')}catch{}
    updateMotion();
  });
  reduced.addEventListener('change',e=>{enabled=!e.matches;updateMotion()});
  new IntersectionObserver(entries=>{active=entries[0].isIntersecting;wake()}).observe(scene);
  document.addEventListener('visibilitychange',wake);
  let resizePending=false;
  window.addEventListener('resize',()=>{
    if(!resizePending)requestAnimationFrame(()=>{resizePending=false;size()});
    resizePending=true;
  });
  size();updateMotion();
})();
