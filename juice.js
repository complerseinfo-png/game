// juice.js — shared "game feel" effects for the games in this folder.
// Load after three.js:  <script src="../juice.js"></script>
// Then: JUICE.init({scene, camera});  each frame: dt = JUICE.time(dt); ...game update(dt)...; JUICE.update(dt); JUICE.applyShake(camera); render.
(function(){
const J={};let scene=null,camera=null,hs=0,slowT=0,slowK=1,shakeA=0,flashA=0,flashEl=null,slowEl=null,comboEl=null,comboT=0,bannerEl=null;
const st=document.createElement('style');st.textContent=`
.jz-pop{position:fixed;font-weight:900;pointer-events:none;text-shadow:0 2px 0 #333,0 0 4px #333;transform:translate(-50%,-50%);white-space:nowrap;z-index:60;font-family:inherit}
.jz-fly{position:fixed;font-size:26px;pointer-events:none;transform:translate(-50%,-50%);transition:left .55s cubic-bezier(.5,0,.9,.6),top .55s cubic-bezier(.2,.6,.4,1),transform .55s;z-index:60}
.jz-flash{position:fixed;inset:0;pointer-events:none;opacity:0;z-index:55}
.jz-slow{position:fixed;top:60px;left:50%;transform:translateX(-50%);font-weight:900;font-size:17px;background:#333;color:#fff;border-radius:12px;padding:3px 12px;pointer-events:none;z-index:60;display:none;font-family:inherit}
.jz-combo{position:fixed;top:30%;right:14px;font-weight:900;color:#ff6a2a;text-shadow:0 3px 0 #333,0 0 6px #fff;font-size:28px;pointer-events:none;opacity:0;transform-origin:100% 50%;transition:transform .12s,opacity .3s;z-index:60;font-family:inherit}
.jz-combo b{font-size:54px}
.jz-banner{position:fixed;top:36%;left:0;right:0;text-align:center;pointer-events:none;opacity:0;z-index:60;font-family:inherit}
.jz-banner div{display:inline-block;font-weight:900;font-size:clamp(38px,8vw,70px);color:#ffe14d;text-shadow:0 4px 0 #3a3ad0,0 0 14px #fff}
.jz-banner p{margin:0;font-weight:900;font-size:22px;color:#fff;text-shadow:0 2px 0 #333}
.jz-bar{position:relative;overflow:hidden}.jz-bar>i{position:absolute;left:0;top:0;bottom:0;font-style:normal}`;
document.head.appendChild(st);
function el(cls,html){const e=document.createElement('div');e.className=cls;if(html)e.innerHTML=html;document.body.appendChild(e);return e}
J.init=o=>{scene=o.scene||scene;camera=o.camera||camera};
// ---- time: hit stop (01) and slow motion (14) ----
J.time=dt=>{if(flashA>0){flashA=Math.max(0,flashA-dt*3);flashEl.style.opacity=flashA}
 if(comboT>0){comboT-=dt;if(comboT<=0&&comboEl)comboEl.style.opacity=0}
 for(const b of BARS)b.tick(dt);
 if(hs>0){hs-=dt;return 0}
 if(slowT>0){slowT-=dt;if(slowT<=0&&slowEl)slowEl.style.display='none';return dt*slowK}return dt};
J.hitStop=(s=0.1)=>{hs=Math.max(hs,s)};
J.slow=(s=0.8,k=0.3,label=true)=>{slowT=s;slowK=k;if(label){if(!slowEl)slowEl=el('jz-slow');slowEl.textContent='スロー ×'+k;slowEl.style.display='block'}};
J.isSlow=()=>slowT>0;
// ---- screen shake (02) ----
J.shake=a=>{shakeA=Math.max(shakeA,a)};
J.applyShake=(cam,dt=1/60)=>{cam=cam||camera;if(shakeA>0&&cam){shakeA=Math.max(0,shakeA-dt*1.8);cam.position.x+=(Math.random()-.5)*shakeA;cam.position.y+=(Math.random()-.5)*shakeA}};
// ---- full-screen flash (07) ----
J.flash=(a=0.7,color='#fff')=>{if(!flashEl)flashEl=el('jz-flash');flashEl.style.background=color;flashA=a;flashEl.style.opacity=a};
// ---- popups (05), coin suck (09), combo (06), banner (15) ----
const _v=window.THREE?new THREE.Vector3():null;
function scr(p){if(Array.isArray(p))return p;if(!camera||!_v)return[innerWidth/2,innerHeight/2];_v.copy(p).project(camera);if(_v.z>1)return null;return[(_v.x*0.5+0.5)*innerWidth,(-_v.y*0.5+0.5)*innerHeight]}
J.screen=scr;
J.pop=(p,text,o={})=>{const sp=scr(p);if(!sp)return;const[x,y]=sp;const e=el('jz-pop');e.textContent=text;e.style.left=x+'px';e.style.top=y+'px';e.style.color=o.color||'#ffe14d';e.style.fontSize=(o.size||28)+'px';const t0=performance.now(),D=o.dur||800;
 (function an(){const k=(performance.now()-t0)/D;if(k>=1){e.remove();return}const b=k<0.25?Math.sin(k/0.25*Math.PI)*0.4:0;e.style.transform=`translate(-50%,-50%) translateY(${-k*60-b*40}px) scale(${1+b})`;e.style.opacity=k>0.7?(1-k)/0.3:1;requestAnimationFrame(an)})()};
J.suck=(p,target,emoji='⭐',done)=>{const sp=scr(p);if(!sp){if(done)done();return}const[x,y]=sp;const e=el('jz-fly');e.textContent=emoji;e.style.left=x+'px';e.style.top=y+'px';const t=typeof target==='string'?document.querySelector(target):target;const r=t?t.getBoundingClientRect():{left:20,top:20,width:0,height:0};
 requestAnimationFrame(()=>requestAnimationFrame(()=>{e.style.left=(r.left+r.width/2)+'px';e.style.top=(r.top+r.height/2)+'px';e.style.transform='translate(-50%,-50%) scale(0.5)'}));
 setTimeout(()=>{e.remove();if(t){t.style.transition='transform .09s';t.style.transform='scale(1.3)';setTimeout(()=>t.style.transform='',90)}if(done)done()},560)};
J.combo=(n,label='コンボ！',hold=2)=>{if(n<2)return;if(!comboEl)comboEl=el('jz-combo');comboEl.innerHTML='<b>'+n+'</b> '+label;comboEl.style.opacity=1;comboEl.style.transform='scale(1.5)';setTimeout(()=>comboEl.style.transform='scale(1)',80);comboT=hold};
J.comboEnd=()=>{comboT=0;if(comboEl)comboEl.style.opacity=0};
J.banner=(text,sub='',o={})=>{if(!bannerEl)bannerEl=el('jz-banner','<div></div><p></p>');bannerEl.firstChild.textContent=text;bannerEl.lastChild.textContent=sub;bannerEl.firstChild.style.color=o.color||'#ffe14d';const e=bannerEl;e.style.transition='none';e.style.opacity=1;e.style.transform='scale(0.3)';
 requestAnimationFrame(()=>{e.style.transition='transform .35s cubic-bezier(.3,1.8,.5,1), opacity .4s';e.style.transform='scale(1)'});clearTimeout(J.banner.t);J.banner.t=setTimeout(()=>{e.style.opacity=0},o.dur||1500)};
// ---- delayed bar (12): J.lagBar(container, color) -> {set(0..1)} ----
const BARS=[];J.lagBar=(box,color='#ff5a6a',shadow='#fff3a0')=>{box.classList.add('jz-bar');const s=document.createElement('i'),f=document.createElement('i');s.style.background=shadow;f.style.background=color;box.prepend(f);box.prepend(s);
 const b={v:1,sv:1,wait:0,set(v){v=Math.max(0,Math.min(1,v));if(v<b.v)b.wait=0.45;else b.sv=Math.max(b.sv,v);b.v=v;f.style.width=v*100+'%';s.style.width=b.sv*100+'%'},tick(dt){if(b.wait>0){b.wait-=dt;return}if(b.sv>b.v){b.sv=Math.max(b.v,b.sv-dt*0.4);s.style.width=b.sv*100+'%'}}};BARS.push(b);b.set(1);return b};
// ---- 3D particles (04), dust (13), white hit flash sprite (07) ----
const PP=[],FL=[];let pGeo=null,dGeo=null,fTex=null;
function pget(geo){let o=null;for(const q of PP)if(!q.on&&q.geo===geo){o=q;break}if(!o){if(PP.length>240||!scene)return null;o={geo,m:new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true}))};o.m.userData.noFade=true;scene.add(o.m);PP.push(o)}o.on=1;o.m.visible=true;return o}
J.burst=(p,n=16,cols=[0xffe14d,0xffffff,0xff7a5a],o={})=>{if(!window.THREE||!scene)return;pGeo=pGeo||new THREE.OctahedronGeometry(0.12,0);const spd=o.speed||5,up=o.up||4,life=o.life||0.9,sz=o.size||1,gr=o.gravity==null?12:o.gravity,floor=o.floor==null?-1e9:o.floor;
 for(let i=0;i<n;i++){const q=pget(pGeo);if(!q)break;q.m.material.color.setHex(cols[(Math.random()*cols.length)|0]);q.m.material.opacity=1;q.m.position.copy(p);q.v=new THREE.Vector3((Math.random()*2-1)*spd,Math.random()*up+up*0.5,(Math.random()*2-1)*spd);q.g=gr;q.t=q.T=life*(0.6+Math.random()*0.4);q.m.scale.setScalar((0.6+Math.random())*sz);q.spin=8+Math.random()*12;q.fade=false;q.floor=floor}};
J.dust=(p,n=6,col=0xe8d8b0,o={})=>{if(!window.THREE||!scene)return;dGeo=dGeo||new THREE.SphereGeometry(0.2,6,5);const sz=o.size||1,spd=o.speed||1.6;
 for(let i=0;i<n;i++){const q=pget(dGeo);if(!q)break;q.m.material.color.setHex(col);q.m.material.opacity=0.7;q.m.position.set(p.x+(Math.random()-.5)*0.6*sz,p.y+0.05,p.z+(Math.random()-.5)*0.6*sz);q.v=new THREE.Vector3((Math.random()*2-1)*spd,0.3+Math.random(),(Math.random()*2-1)*spd);q.g=-0.5;q.t=q.T=0.4+Math.random()*0.4;q.m.scale.setScalar((0.5+Math.random()*0.5)*sz);q.spin=0;q.fade=true;q.floor=-1e9}};
J.spark=(p,size=2)=>{if(!window.THREE||!scene)return;if(!fTex){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.4,'rgba(255,255,220,.8)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);fTex=new THREE.CanvasTexture(c)}
 let f=null;for(const x of FL)if(!x.on){f=x;break}if(!f){f={s:new THREE.Sprite(new THREE.SpriteMaterial({map:fTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}))};f.s.userData.noFade=true;scene.add(f.s);FL.push(f)}f.on=1;f.s.visible=true;f.s.position.copy(p);f.t=0.18;f.size=size};
// ---- squash & stretch (03), blink (11), afterimage (10) ----
const SQ=[],BL=[],AI=[];
J.squash=(obj,amt=0.3,dur=0.25)=>{let s=SQ.find(q=>q.o===obj);if(!s){s={o:obj,base:obj.scale.clone()};SQ.push(s)}s.t=dur;s.T=dur;s.a=amt;s.stretch=false};
J.stretch=(obj,amt=0.2,dur=0.3)=>{J.squash(obj,amt,dur);SQ.find(q=>q.o===obj).stretch=true};
J.blink=(obj,sec=1.5)=>{let b=BL.find(q=>q.o===obj);if(!b){b={o:obj};BL.push(b)}b.t=sec};
J.blinking=obj=>{const b=BL.find(q=>q.o===obj);return!!(b&&b.t>0)};
J.afterimage=(obj,on,o={})=>{let a=AI.find(q=>q.o===obj);if(!a){if(!on)return;a={o,obj,ghosts:[],hist:[],n:o.n||4,gap:o.gap||0.05,acc:0};a.o=obj;for(let i=0;i<a.n;i++){const m=new THREE.MeshBasicMaterial({color:o.color||0x8ad0ff,transparent:true,opacity:0.34-i*0.07,depthWrite:false});const c=obj.clone(true);c.traverse(x=>{if(x.isMesh)x.material=m});c.visible=false;c.matrixAutoUpdate=false;scene.add(c);a.ghosts.push(c)}AI.push(a)}if(on&&!a.on){a.hist.length=0;a.acc=0}a.on=on;if(!on)a.ghosts.forEach(g=>g.visible=false)};
J.update=dt=>{for(const q of PP){if(!q.on)continue;q.t-=dt;q.v.y-=q.g*dt;q.m.position.addScaledVector(q.v,dt);if(q.spin){q.m.rotation.x+=q.spin*dt;q.m.rotation.y+=q.spin*dt}if(q.fade){q.m.material.opacity=0.7*(q.t/q.T);q.m.scale.multiplyScalar(1+1.8*dt)}else if(q.t<q.T*0.3)q.m.material.opacity=q.t/(q.T*0.3);
  if(q.m.position.y<q.floor){q.m.position.y=q.floor;q.v.y*=-0.4;q.v.x*=0.7;q.v.z*=0.7}if(q.t<=0){q.on=0;q.m.visible=false}}
 for(const f of FL){if(!f.on)continue;f.t-=dt;const k=Math.max(0,f.t/0.18);f.s.scale.setScalar(f.size*(1.4-k*0.4));f.s.material.opacity=k;if(f.t<=0){f.on=0;f.s.visible=false}}
 for(const s of SQ){if(s.t<=0)continue;s.t=Math.max(0,s.t-dt);const q=Math.sin((s.t/s.T)*Math.PI)*s.a;const sy=s.stretch?1+q:1-q,sx=s.stretch?1-q*0.6:1+q*0.8;s.o.scale.set(s.base.x*sx,s.base.y*sy,s.base.z*sx)}
 for(const b of BL){if(b.t<=0)continue;b.t-=dt;b.o.visible=b.t<=0||Math.floor(b.t*12)%2===0}
 for(const a of AI){if(!a.on)continue;a.acc+=dt;if(a.acc>=a.gap){a.acc=0;a.o.updateMatrixWorld(true);a.hist.unshift(a.o.matrixWorld.clone());if(a.hist.length>a.n)a.hist.pop()}a.ghosts.forEach((g,i)=>{const m=a.hist[i+1];if(m){g.matrix.copy(m);g.visible=true}})}};
window.JUICE=J;
})();
