/* Văn phòng 3D và nhân vật hình người. Đọc trạng thái S từ sim.js rồi vẽ. */
function World(canvas,calm){
const V=THREE,col=h=>new V.Color(h),PI=Math.PI;
const gl=new V.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
gl.setPixelRatio(Math.min(devicePixelRatio||1,2));gl.shadowMap.enabled=true;gl.shadowMap.type=V.PCFSoftShadowMap;gl.toneMapping=V.NoToneMapping;
const scene=new V.Scene(),cam=new V.PerspectiveCamera(22,1,1,220);
const hemi=new V.HemisphereLight('#ffffff','#d9b98a',1.75);scene.add(hemi);
const sun=new V.DirectionalLight('#fff1d6',2.1);sun.position.set(-13,26,13);sun.target.position.set(0,0,-2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;
Object.assign(sun.shadow.camera,{left:-19,right:19,top:23,bottom:-23,near:2,far:70});scene.add(sun,sun.target);
const mat=new V.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:0});

/* ---------- ghép khối: nhiều hình nhỏ thành một lưới có màu ---------- */
function bake(parts){let n=0;const L=parts.map(([g,c,m])=>{g=g.index?g.toNonIndexed():g;if(m)g.applyMatrix4(m);n+=g.attributes.position.count;return[g,col(c)]});
 const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let o=0;
 for(const[g,c]of L){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);const k=g.attributes.position.count;for(let i=0;i<k;i++){C[(o+i)*3]=c.r;C[(o+i)*3+1]=c.g;C[(o+i)*3+2]=c.b}o+=k}
 const b=new V.BufferGeometry();b.setAttribute('position',new V.BufferAttribute(P,3));b.setAttribute('normal',new V.BufferAttribute(N,3));b.setAttribute('color',new V.BufferAttribute(C,3));return b}
const M=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new V.Matrix4().compose(new V.Vector3(x,y,z),new V.Quaternion().setFromEuler(new V.Euler(rx,ry,rz)),new V.Vector3(sx,sy,sz));
const box=(w,h,d)=>new V.BoxGeometry(w,h,d),sph=(r=1,a=16,b=12)=>new V.SphereGeometry(r,a,b),cyl=(a,b,h,n=16)=>new V.CylinderGeometry(a,b,h,n),cap=(r,l)=>new V.CapsuleGeometry(r,l,5,12),tor=(r,t,a=PI*2)=>new V.TorusGeometry(r,t,7,18,a);
const mesh=(p,cast=true,recv=true)=>{const m=new V.Mesh(bake(p),mat);m.castShadow=cast;m.receiveShadow=recv;return m};

/* vali kéo: k là cỡ */
const bagP=(c,k=1,x=0,y=0,z=0,ry=0)=>{const B=M(x,y,z,0,ry,0,k),m=(...a)=>B.clone().multiply(M(...a));return[[box(.44,.62,.24),c,m(0,.4,0)],...[-.13,0,.13].map(q=>[box(.03,.56,.26),'#fff4d8',m(q,.4,0)]),[box(.46,.03,.26),'#26443a',m(0,.4,0)],...[-.12,.12].map(q=>[box(.02,.26,.02),'#8b9799',m(q,.83,-.06)]),[box(.28,.035,.035),'#26443a',m(0,.96,-.06)],...[-.16,.16].map(q=>[sph(.045,8,6),'#26231f',m(q,.05,0)])]};

/* ---------- con người ---------- */
/* o: da, tóc, kiểu tóc, áo, quần, kiểu (polo|vest|somi), nữ, kính, tai nghe, cà vạt, dây đeo thẻ */
const cache={},W0='#fff4d8';
function parts(key,o){if(cache[key])return cache[key];
 const sk=o.skin,hr=o.hair,T=[],H=[],f=o.f;
 // thân
 const prof=f?[[.001,-.02],[.158,0],[.137,.14],[.162,.31],[.156,.4],[.115,.475],[.05,.505]]:[[.001,-.02],[.15,0],[.155,.1],[.176,.28],[.184,.39],[.14,.475],[.06,.51]];
 T.push([new V.LatheGeometry(prof.map(p=>new V.Vector2(p[0],p[1])),20),o.top,M(0,0,0,0,0,0,1.1,1,.7)]);
 T.push([sph(1,14,10),o.bot,M(0,-.01,0,0,0,0,.166,.1,.118)]);
 if(o.skirt)T.push([cyl(.15,.205,.3,18),o.bot,M(0,-.13,0,0,0,0,1.05,1,.8)]);
 T.push([cyl(.052,.058,.1,12),sk,M(0,.54,0)]);
 if(o.k=='vest'){T.push([cyl(.172,.19,.16,20),o.top,M(0,-.05,0,0,0,0,1.06,1,.72)]);
  T.push([box(.1,.24,.02),'#ffffff',M(0,.385,.112,-.12)]);
  T.push([box(.05,.27,.016),o.top,M(-.062,.375,.12,-.12,0,-.26)],[box(.05,.27,.016),o.top,M(.062,.375,.12,-.12,0,.26)]);
  T.push([box(.016,.2,.012),'#ffffff',M(-.09,.12,.126)]);
  if(o.tie)T.push([box(.036,.2,.014),o.tie,M(0,.37,.127,-.12)],[box(.044,.036,.02),o.tie,M(0,.475,.106)]);
 }else{T.push([tor(.062,.02),o.k=='polo'?'#ffffff':o.top,M(0,.5,.004,PI/2-.25)]);T.push([box(.014,.12,.012),'#ffffff',M(0,.42,.118,-.15)])}
 if(o.card){const cw=o.card==AM||o.card==GR?'#ffffff':o.card;T.push([box(.016,.25,.008),cw,M(-.036,.36,.126,-.13,0,.16)],[box(.016,.25,.008),cw,M(.036,.36,.126,-.13,0,-.16)],[box(.084,.108,.012),cw=='#ffffff'?'#4caf50':'#ffffff',M(0,.195,.134)],[box(.056,.07,.014),cw=='#ffffff'?'#ffffff':o.card,M(0,.195,.135)])}
 if(o.bag)T.push([box(.25,.3,.13),o.bag,M(0,.28,-.17)],[box(.18,.13,.05),W0,M(0,.2,-.25)],[cap(.045,.2),'#2b9db3',M(0,.46,-.18,0,0,PI/2)]);
 // đầu
 H.push([sph(.18,22,18),sk,M(0,.2,0,0,0,0,.95,1.08,.95)]);
 H.push([sph(.034,8,6),sk,M(-.172,.19,0)],[sph(.034,8,6),sk,M(.172,.19,0)],[sph(.023,8,6),o.nose||sk,M(0,.17,.172)]);
 for(const s of[-1,1]){H.push([sph(1,12,8),'#ffffff',M(s*.064,.212,.148,0,s*.3,0,.036,.042,.024)],[sph(1,10,8),'#2a1710',M(s*.062,.21,.165,0,s*.3,0,.021,.029,.014)],[sph(.0075,6,5),'#ffffff',M(s*.062+.008,.222,.18)]);
  H.push([cap(.0085,.045),hr,M(s*.066,.284,.154,0,s*.35,PI/2-s*.2)]);H.push([sph(1,8,6),o.blush||'#e58f74',M(s*.1,.15,.139,0,s*.6,0,.026,.014,.006)]);
  if(f)H.push([box(.05,.008,.01),'#2a1710',M(s*.067,.246,.168,0,s*.35,s*.12)])}
 H.push([new V.TorusGeometry(.042,.0085,6,12,PI*.8),f?'#c2403a':'#9b4a3a',M(0,.143,.16,.1,0,PI*1.1)]);
 // tóc
 const cp=(r,th,rx,y)=>H.push([new V.SphereGeometry(r,22,14,0,PI*2,0,th),hr,M(0,y,-.006,rx,0,0,.99,1.08,1)]);
 if(!f){cp(.194,1.5,-.42,.212);
  if(o.hs=='quiff')H.push([sph(1,12,8),hr,M(-.03,.372,.09,.35,0,.15,.12,.055,.075)],[sph(1,12,8),hr,M(.06,.365,.085,.3,0,-.2,.085,.05,.07)]);
  else if(o.hs=='part')H.push([sph(1,12,8),hr,M(.045,.335,.115,.55,0,-.35,.125,.045,.06)],[sph(1,10,8),hr,M(-.1,.33,.09,.5,0,.5,.06,.04,.06)]);
  else H.push([sph(1,12,8),hr,M(0,.345,.105,.6,0,0,.14,.045,.055)]);
  H.push([box(.02,.07,.05),hr,M(-.17,.225,.05)],[box(.02,.07,.05),hr,M(.17,.225,.05)]);
 }else{cp(.197,1.6,-.36,.212);
  H.push([sph(1,12,8),hr,M(-.075,.318,.122,.6,0,.55,.105,.045,.05)],[sph(1,12,8),hr,M(.085,.312,.118,.6,0,-.6,.09,.045,.05)]);
  if(o.hs=='bob')H.push([cap(.05,.15),hr,M(-.162,.16,.01,0,0,-.08)],[cap(.05,.15),hr,M(.162,.16,.01,0,0,.08)],[sph(1,14,10),hr,M(0,.13,-.075,0,0,0,.185,.17,.115)]);
  else if(o.hs=='pony')H.push([sph(1,12,10),hr,M(0,.13,-.215,.35,0,0,.06,.16,.06)],[sph(.04,8,6),'#e3452c',M(0,.27,-.19)]);
  else if(o.hs=='bun')H.push([sph(.085,12,10),hr,M(0,.4,-.09)]);
  else H.push([cap(.12,.2),hr,M(0,.05,-.1,.06,0,0,1.25,1,.62)],[cap(.05,.34),hr,M(-.165,.03,.06,-.12,0,-.05)],[cap(.05,.34),hr,M(.165,.03,.06,-.12,0,.05)])}
 if(o.glass)H.push([tor(.047,.0075),'#1d1d1f',M(-.066,.21,.172,0,-.15)],[tor(.047,.0075),'#1d1d1f',M(.066,.21,.172,0,.15)],[box(.04,.008,.008),'#1d1d1f',M(0,.215,.182)]);
 if(o.phone)H.push([tor(.2,.012,PI),'#26443a',M(0,.21,0)],[cyl(.045,.045,.03,12),'#26443a',M(-.19,.2,0,0,0,PI/2)],[cyl(.045,.045,.03,12),'#26443a',M(.19,.2,0,0,0,PI/2)],[box(.012,.012,.13),'#26443a',M(.17,.14,.09,0,-.5)]);
 if(o.hat)H.push([cyl(.185,.215,.12,20),o.hat,M(0,.405,-.01,-.08)],[cyl(.33,.33,.018,24),o.hat,M(0,.345,0,-.08)]);
 const long=o.k!='polo',lg=o.skirt?sk:o.bot,shoe=o.shoe||'#2b2320';
 const up=[[cap(.05,.15),long?o.top:sk,M(0,-.115,0)],[cap(.063,.07),o.top,M(0,-.05,0)]];
 const fo=[[cap(.042,.14),long?o.top:sk,M(0,-.1,0)],[sph(1,10,8),sk,M(0,-.215,0,0,0,0,.044,.056,.04)]];
 const th=[[cap(o.skirt?.066:.08,.24),lg,M(0,-.18,0)]],sh=[[cap(o.skirt?.05:.062,.24),lg,M(0,-.17,0)],[sph(1,12,8),shoe,M(0,-.352,.035,0,0,0,.062,.045,.115)]];
 return cache[key]={T:bake(T),H:bake(H),up:bake(up),fo:bake(fo),th:bake(th),sh:bake(sh)}}
const phoneG=bake([[box(.1,.19,.016),'#1b2b27'],[box(.085,.165,.018),'#7fe3ee',M(0,0,-.002)]]),mugG=bake([[cyl(.05,.045,.1,12),'#ffffff'],[tor(.03,.009),'#ffffff',M(.055,0,0)],[cyl(.042,.042,.01,12),'#4a2a17',M(0,.048,0)]]);
const bowlG=bake([[cyl(.085,.045,.075,16),'#ffffff'],[cyl(.087,.087,.014,16),'#2b6fae',M(0,.024,0)],[sph(1,12,8),'#fffdf2',M(0,.035,0,0,0,0,.074,.035,.074)],[sph(.022,8,6),'#e3452c',M(.03,.06,.01)],[sph(.022,8,6),'#2f8a4e',M(-.03,.058,.02)],[sph(.02,8,6),'#ffb71b',M(0,.062,-.03)]]),stickG=bake([[cyl(.006,.004,.26,6),'#8a4b2a',M(-.012,0,0,0,0,.05)],[cyl(.006,.004,.26,6),'#8a4b2a',M(.012,0,0,0,0,-.05)]]);
const caseG=c=>cache['v'+c]||(cache['v'+c]=bake(bagP(c,.72)));
function human(key,o){const p=parts(key,o),g=new V.Group(),mk=(geo,par,x,y,z)=>{const m=new V.Mesh(geo,mat);m.castShadow=true;m.position.set(x,y,z);par.add(m);return m};
 const hip=new V.Group();g.add(hip);const T=mk(p.T,hip,0,0,0),H=mk(p.H,T,0,.52,0),j={T,H};
 for(const[n,s]of[['l',-1],['r',1]]){j['a'+n]=mk(p.up,T,s*(o.f?.19:.212),.425,0);j['e'+n]=mk(p.fo,j['a'+n],0,-.23,0);j['h'+n]=mk(p.th,hip,s*.085,0,0);j['k'+n]=mk(p.sh,j['h'+n],0,-.37,0)}
 const f=mk(phoneG,j.er,0,-.24,.05),m=mk(mugG,j.el,0,-.24,.06);f.rotation.x=1.15;m.rotation.x=1.35;m.visible=false;if(o.bag){const v=mk(caseG(o.top),g,-.4,0,-.12);v.rotation.y=.12}const b=mk(bowlG,j.el,0,-.25,.06),c=mk(stickG,j.er,0,-.27,.08);b.rotation.x=2.15;c.rotation.x=-.9;b.visible=c.visible=false;const sc=1.36*(o.f?.95:1)*(o.tall||1);g.scale.setScalar(sc);scene.add(g);
 return{g,hip,j,f,m,b,c,ph:Math.random()*9,sc,cheer:0,seed:Math.random()*9}}
/* tư thế: góc khớp đích, nội suy mỗi khung hình */
function pose(h,p,dt,carry,t){const j=h.j,a={T:0,Hx:0,Hy:0,al:0,ar:0,bl:0,br:0,el:-.12,er:-.12,hl:0,hr:0,kl:0,kr:0};let y=.79,s=h.seed+t;
 if(p=='walk'){h.ph+=dt*7.6;const q=h.ph,w=Math.sin(q);a.hl=w*.52;a.hr=-w*.52;a.kl=Math.max(0,Math.cos(q))*.8+.06;a.kr=Math.max(0,-Math.cos(q))*.8+.06;a.al=-w*.42;a.ar=w*.42;a.el=a.er=-.32;a.T=.04;y=.765+Math.abs(Math.cos(q))*.035}
 else if(p=='type'){a.hl=a.hr=-1.5;a.kl=a.kr=1.5;y=.47;a.al=-.72+Math.sin(s*17)*.05;a.ar=-.72+Math.sin(s*15+2)*.05;a.el=-.85+Math.sin(s*19)*.1;a.er=-.85+Math.sin(s*21)*.1;a.bl=.12;a.br=-.12;a.T=.1;a.Hx=.16+Math.sin(s*2)*.04}
 else if(p=='sit'){a.hl=a.hr=-1.5;a.kl=a.kr=1.5;y=.47;a.al=a.ar=-.5;a.el=a.er=-1.0;a.Hy=Math.sin(s*.6)*.45;a.Hx=-.04+Math.sin(s*.9)*.05;a.T=Math.sin(s*1.7)*.012}
 else{a.Hy=Math.sin(s*.7)*.5;a.al=Math.sin(s*1.3)*.05;a.ar=-a.al;a.T=Math.sin(s*1.8)*.012;a.bl=-.08;a.br=.08}
 if(carry=='phone'){a.ar=-.62;a.er=-1.25;a.br=-.12;a.Hx=.2;a.Hy=-.12}
 if(carry=='mug'){a.al=-.5;a.el=-1.15+(p=='stand'?-.55*Math.max(0,Math.sin(s*1.1)):0);a.bl=.1}
 if(carry=='wash'){a.al=-.85+Math.sin(s*9)*.08;a.ar=-.85-Math.sin(s*9)*.08;a.el=a.er=-.7;a.bl=.22;a.br=-.22;a.Hx=.22;a.Hy=0}
 if(carry=='bowl'){const q=Math.max(0,Math.sin(s*2.1));a.al=-.8;a.el=-1.35;a.bl=.2;a.ar=-.75-.3*q;a.er=-1.25-.5*q;a.br=-.22;a.Hx=.2;a.Hy=0;a.T=.03}
 if(carry=='nap'){a.T=-.2+Math.sin(s*1.1)*.012;a.Hx=.42;a.Hy=0;a.al=a.ar=-.3;a.el=a.er=-1.45;a.bl=.4;a.br=-.4}
 if(h.cheer>0){h.cheer-=dt;a.al=a.ar=-2.75+Math.sin(t*14)*.18;a.el=a.er=-.2;a.bl=-.25;a.br=.25;a.Hx=-.15}
 const k=1-Math.exp(-dt*(p=='walk'?30:9)),L=(o,x,v)=>o.rotation[x]+=(v-o.rotation[x])*k;
 L(j.T,'x',a.T);L(j.H,'x',a.Hx);L(j.H,'y',a.Hy);for(const s of'lr'){L(j['a'+s],'x',a['a'+s]);L(j['a'+s],'z',a['b'+s]);L(j['e'+s],'x',a['e'+s]);L(j['h'+s],'x',a['h'+s]);L(j['k'+s],'x',a['k'+s])}
 h.hip.position.y+=(y-h.hip.position.y)*k;h.f.visible=carry=='phone';h.b.visible=h.c.visible=carry=='bowl';h.m.visible=carry=='mug'}
const SK=['#f8d3b2','#f1c49c','#e3ac80','#fbdcc2'],DK='#1d1512',BR='#3b231a',GR='#0f4a38',AM='#f5a800',XD='#14532d';/* XD: áo thun xanh đậm của sale */
const LOOK={
 gd0:{skin:SK[1],hair:DK,hs:'part',top:'#15463a',bot:'#15302a',k:'vest',tie:AM,tall:1.04},gd1:{f:1,skin:SK[0],hair:BR,hs:'bun',top:'#ffffff',bot:'#15302a',k:'somi',skirt:1,glass:1},
 tr0:{f:1,skin:SK[3],hair:DK,hs:'bob',top:'#e5603f',bot:'#3a2a2c',k:'vest',skirt:1,shoe:'#7a2a1c'},tr1:{skin:SK[1],hair:DK,hs:'quiff',top:XD,bot:'#33424a',k:'polo',card:AM},
 tg0:{skin:SK[2],hair:DK,hs:'quiff',top:'#2f5f9e',bot:'#22304a',k:'vest',tie:'#e3452c',tall:1.05},tg1:{f:1,skin:SK[0],hair:DK,hs:'pony',top:AM,bot:'#2f3f46',k:'polo',card:GR},
 nt0:{f:1,skin:SK[3],hair:BR,hs:'long',top:XD,bot:'#33424a',k:'polo',card:AM},nt1:{skin:SK[2],hair:DK,hs:'part',top:XD,bot:'#33424a',k:'polo',card:AM},
 ev0:{skin:SK[1],hair:DK,hs:'x',top:XD,bot:'#3d3a44',k:'polo',card:AM},ev1:{f:1,skin:SK[0],hair:'#5a2f22',hs:'bob',top:'#2b2230',bot:'#3d3a44',k:'polo',phone:1,card:'#c04bb0'},
 vs0:{f:1,skin:SK[3],hair:DK,hs:'bun',top:'#ffffff',bot:'#2a3a6b',k:'somi',skirt:1,card:'#8c1f3a'},vs1:{skin:SK[1],hair:DK,hs:'part',top:'#ffffff',bot:'#2a3a6b',k:'somi',glass:1,card:'#8c1f3a'},
 tt0:{f:1,skin:SK[0],hair:'#6a3322',hs:'pony',top:'#e8517a',bot:'#4a6080',k:'polo',shoe:'#ffffff'},tt1:{f:1,skin:SK[1],hair:'#6a3322',hs:'long',top:'#e8517a',bot:'#4a6080',k:'polo',shoe:'#ffffff'},
 dh0:{f:1,skin:SK[3],hair:BR,hs:'long',top:'#ef7f6b',bot:'#3a2f45',k:'somi',skirt:1,phone:1,card:GR,shoe:'#c23b4e'},dh1:{f:1,skin:SK[1],hair:DK,hs:'pony',top:'#2f8a4e',bot:'#3c4147',k:'polo',phone:1,card:AM},
 kt0:{f:1,skin:SK[0],hair:DK,hs:'bun',top:'#b9d3ee',bot:'#2f3a52',k:'somi',glass:1,skirt:1},kt1:{f:1,skin:SK[3],hair:BR,hs:'bob',top:'#b9d3ee',bot:'#2f3a52',k:'somi',skirt:1},
 c0:{bag:'#e3452c',skin:SK[1],hair:DK,hs:'part',top:'#7b5ea7',bot:'#4b4038',k:'polo',shoe:'#ffffff'},c1:{bag:'#2b9db3',f:1,skin:SK[0],hair:BR,hs:'long',top:'#ff8fa3',bot:'#f4f0e6',k:'polo',hat:'#f3dca0',shoe:'#ffffff'},
 c2:{bag:'#ffb71b',skin:SK[3],hair:'#8a8a86',hs:'x',top:'#6b7f8c',bot:'#39424a',k:'vest',tie:'#2b9db3'},c3:{bag:'#7b5ea7',f:1,skin:SK[2],hair:DK,hs:'bob',top:'#3aa394',bot:'#2c3a4b',k:'somi'},
 c4:{bag:'#2f8a4e',skin:SK[2],hair:BR,hs:'quiff',top:'#e07b39',bot:'#5b6e4c',k:'polo',hat:'#c9a36a'},c5:{bag:'#e8517a',f:1,skin:SK[3],hair:'#5a2f22',hs:'pony',top:'#5b7fd6',bot:'#33363c',k:'polo',shoe:'#ffffff'}};

/* máy bay, mũi hướng +x, sải cánh khoảng 2.6 */
const planeP=c=>[[cap(.24,1.7),'#ffffff',M(0,0,0,0,0,PI/2)],[box(1.9,.07,.485),c,M(0,-.03,0)],[box(.55,.05,2.6),'#eef2f1',M(.05,-.08,0)],[box(.3,.055,.4),c,M(.05,-.08,1.15)],[box(.3,.055,.4),c,M(.05,-.08,-1.15)],[box(.3,.05,1),'#eef2f1',M(-.95,.08,0)],[box(.36,.55,.06),c,M(-.98,.36,0,0,0,.3)],[box(.16,.13,.36),'#4a7f92',M(.88,.12,0)],...[-.62,.62].map(z=>[cyl(.11,.09,.4,12),c,M(.2,-.2,z,0,0,PI/2)]),...[0,1,2,3,4,5].map(i=>[box(.1,.09,.49),'#4a7f92',M(-.6+i*.22,.09,0)])];

/* ---------- ba địa điểm, đồ đạc ---------- */
const A=[],add=(g,c,...m)=>A.push([g,c,M(...m)]),W='#fff4d8',WD='#b9783f',WD2='#8a5631',INK='#26443a';
const D=3.3,wallH=1.3,FL=k=>LAY[k].y;
/* theo ảnh thật: tường trắng, sàn gỗ nâu đỏ, bàn gỗ sáng chân sắt đen, ghế lưới đen */
const WN='#f8f7f2',TR='#dcd9d0',OAK='#e0b67f',BLK='#1f2426',GATE='#3a8468',SO=[],woodC=['#a4573a','#96492f','#b0623f','#9e5135'];
const planks=(x0,x1,z0,z1,y)=>{SO.push([box(x1-x0,.012,z1-z0),'#6f3421',M((x0+x1)/2,y-.008,(z0+z1)/2)]);const h=.44,L=2.3;let r=0;for(let z=z0;z<z1-.05;z+=h,r++){const d=Math.min(h,z1-z);let n=r*3;for(let a=x0-(r*.77%1)*L;a<x1;a+=L,n++){const p=Math.max(a,x0),q=Math.min(a+L,x1);if(q-p>.08)SO.push([box(q-p-.025,.012,d-.022),woodC[(n*7+r)%4],M((p+q)/2,y,z+d/2)])}}};
const G=[],gd=(g,c,...m)=>G.push([g,c,M(...m)]);
gd(box(60,.4,44),'#6fae58',-30,-.44,-27.3);gd(box(60,.4,44),'#a9b7a4',30,-.44,-27.3);gd(box(70,.4,60),'#86bf62',-25,-.42,24.6);gd(box(5,.4,60),'#f1d79b',12.5,-.43,24.6);gd(box(80,.4,60),'#3fb0c9',53.5,-.44,24.6);gd(box(1.4,.4,60),'#d9f3f0',14.7,-.425,24.6);
for(const x of[-5.2,5.2]){gd(box(7.6,.3,5.9),'#e9d6ac',x,-.2,-11);gd(box(7,.12,5.2),'#f7e5bd',x,-.01,-11);gd(box(6.2,.02,1),'#efcf94',x,.06,-9.35);gd(box(1.8,.3,2),'#e9d6ac',x,-.21,-7.6)}
gd(box(19.2,.3,13.6),'#e9d6ac',0,-.2,3.4);gd(box(18.4,.12,7),'#f7e5bd',0,-.01,6.2);planks(-9.15,9.15,3.14,10.02,.055);gd(box(3.6,.3,.38),'#b0512f',0,-.12,10.36);gd(box(3.9,.22,.4),'#a54a2b',0,-.17,10.74);for(let i=0;i<9;i++){gd(box(.02,.302,.385),'#d8a58c',-1.6+i*.4,-.118,10.362);gd(box(.02,.222,.405),'#d8a58c',-1.6+i*.4,-.168,10.742)}gd(box(3,.32,4.2),'#cdc6ba',0,-.21,13);
const road=new V.CatmullRomCurve3([[-34,-9],[-13,-6.6],[-5,-6.2],[4,-6.4],[12,-6.2],[20,-7.5],[36,-13]].map(a=>new V.Vector3(a[0],-.17,a[1])));
{const n=90,w=.8,P=[],I=[];for(let i=0;i<=n;i++){const p=road.getPoint(i/n),t=road.getTangent(i/n),l=Math.hypot(t.x,t.z);P.push(p.x-t.z/l*w,-.15,p.z+t.x/l*w,p.x+t.z/l*w,-.15,p.z-t.x/l*w);if(i<n){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}}
 const g=new V.BufferGeometry();g.setAttribute('position',new V.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){g.setIndex(I.map((_,i)=>I[i-i%3+2-i%3]));g.computeVertexNormals()}gd(g,'#6d6a63');for(let i=2;i<n;i+=3){const p=road.getPoint(i/n),t=road.getTangent(i/n);gd(box(.7,.02,.09),W,p.x,-.13,p.z,0,-Math.atan2(t.z,t.x))}}
scene.add(mesh(G,false,true));
// toà nhà Nha Trang: tầng 1 nằm lùi phía sau, sát trên tầng trệt
add(box(18.4,F1-.12,5.4),WN,0,F1/2-.06,.42);add(box(18.7,.16,5.75),TR,0,F1-.06,.42);add(box(18.2,.06,5.4),'#6f3421',0,F1+.02,.42);planks(-9.1,9.1,-2.24,3.1,F1+.056);
add(box(18.2,1.5,.12),WN,0,F1+.75,-2.3);add(box(18.4,.08,.2),TR,0,F1+1.52,-2.3);for(const s of[-9.05,9.05]){const l=s<0?5.3:4.1,c=s<0?.4:-.2;/* vách phải chừa lối ra cầu thang */add(box(.12,.75,l),WN,s,F1+.37,c);add(box(.16,.07,l+.05),TR,s,F1+.77,c);add(box(.12,1.5,3.6),WN,s,.75,5);add(box(.16,.07,3.6),TR,s,1.53,5)}
for(let i=0;i<=12;i++)add(cyl(.035,.035,.5,6),GATE,-8.9+i*1.483,F1+.32,3.12);add(box(17.9,.05,.07),GATE,0,F1+.58,3.12);
for(let i=0;i<9;i++)add(box(1.1,.29*(i+1)-.02,.36),i%2?'#e9cf9c':'#dcbf88',9.95,.145*(i+1),6.2-i*.36);add(box(1.1,F1,1.2),'#f3dfb2',9.95,F1/2,2.5);
/* pc: máy bàn, 2 là màn hình lớn cho lãnh đạo; không thì laptop (Truyền thông và PGĐ ở Buôn Ma Thuột) */
function station(P,x,z,big,y=0,pc=true,nt=false){const a=(g,c,X,Y,Z,...m)=>P.push([g,c,M(X,Y+y,Z,...m)]),dc=big?'#8a4b2a':nt?OAK:WD,ch=big?'#7a3b22':nt?'#2a3033':'#3f8f7c';
 a(box(1.36,.08,.72),dc,x,.92,z+.12);if(big)a(box(1.26,.8,.06),'#733c20',x,.5,z+.42);for(const s of[-.58,.58])a(box(.07,.86,.6),nt&&!big?BLK:WD2,x+s,.48,z+.12);
 if(pc){const L=pc==2,sx=L?1.72:1,sy=L?1.4:1,Y=L?1.4:1.3;a(box(.68*sx,.42*sy,.045),'#20292b',x,Y,z+.27,.06);a(box(.68*sx-.05,.42*sy-.06,.01),'#8fdcea',x,Y+.003,z+.243,.06);a(box(.3*sx,.2*sy,.03),'#3a4649',x,Y-.03,z+.3,.06);if(L)a(box(1.0,.018,.012),'#ffb71b',x,Y-.23,z+.296,.06);a(box(.07*sx,.24,.04),'#8b9799',x,1.09,z+.32);a(box(.27*sx,.02,.18),'#8b9799',x,.97,z+.3);
  a(box(.44,.025,.14),'#eef2f1',x-.02,.975,z-.08);a(box(.4,.012,.1),'#c3cdcc',x-.02,.99,z-.08);a(sph(1,8,6),'#eef2f1',x+.29,.975,z-.08,0,0,0,.035,.022,.05);
  const X=L?x-.84:x-.52,B=L?.36:1.16,k=L?1.4:1;/* thùng máy: lãnh đạo để dưới sàn cho rộng bàn */
  a(box(.17*k,.4*k,.4*k),'#2b3538',X,B,z+.16);a(box(.13*k,.34*k,.01),'#465357',X,B,z+.16+.205*k);a(box(.09*k,.02,.012),L?'#ffb71b':'#19c8e6',X,B+.13*k,z+.16+.208*k);a(cyl(.045*k,.045*k,.012,12),L?'#ffb71b':'#19c8e6',X,B-.06*k,z+.16+.208*k,PI/2)}
 else{a(box(.5,.03,.32),'#4b5d56',x-.02,.975,z+.12);a(box(.5,.32,.025),'#4b5d56',x-.02,1.12,z+.3,.22);a(cyl(.03,.03,.006),'#9fe0d0',x-.02,1.13,z+.318,PI/2+.22)}
 a(box(.1,.012,.19),'#1b2b27',x+.42,.968,z+.16,0,.2);a(box(.085,.014,.165),'#7fe3ee',x+.42,.969,z+.16,0,.2);
 a(box(.62,.09,.56),ch,x,.52,z-.66);a(box(.62,big?.95:.62,.09),ch,x,big?1.05:.9,z-.97,-.08);a(cyl(.04,.04,.4,8),INK,x,.3,z-.66);a(cyl(.26,.28,.05,12),INK,x,.12,z-.66)}
const boss=k=>k=='gd'||k=='tr'||k=='tg';
for(const k of KEYS){const r=LAY[k],{x,z,w,y}=r,c=R[k].w,g=gap(k),own=r.s!='N';
 if(own)add(box(w,.03,D-.1),c,x,y+.075,z);
 const wl=k=='tr'?WN:W,wt=k=='tr'?TR:WD;if(own){add(box(w,wallH,.12),wl,x,wallH/2,z-D/2);add(box(w,.36,.02),c,x,.2,z-D/2+.07);add(box(w+.12,.07,.18),wt,x,wallH+.03,z-D/2);for(const s of[x-w/2,x+w/2]){add(box(.1,.6,D),wl,s,.3,z);add(box(.14,.06,D+.06),wt,s,.62,z)}}
 if(own){add(box(2.5,.012,1.1),'#ffffff',g,y+.095,z+.98);add(box(2.32,.014,.92),c,g,y+.096,z+.98)}else{/* thảm màu của phòng trên sàn gỗ */add(box(w-.55,.02,2.75),'#fffdf6',x,y+.07,z+.12);add(box(w-.7,.024,2.6),c,x,y+.071,z+.12)}
 station(A,seat(k,0)[0],z,boss(k),y,k=='gd'||k=='tg'?2:k!='tt'&&k!='tr',!own);if(base(k)>1)station(A,seat(k,1)[0],z,false,y,k!='tt',!own)}
const plant=(x,z,s=1,y=0)=>{add(cyl(.2*s,.15*s,.34*s,12),'#e3452c',x,y+.24*s,z);for(let i=0;i<7;i++){const a=i*.9;add(sph(1,8,6),i%2?'#2f8a4e':'#3fa35f',x+Math.sin(a)*.16*s,y+(.75+i%3*.13)*s,z+Math.cos(a)*.16*s,Math.cos(a)*.5,0,-Math.sin(a)*.5,.09*s,.3*s,.06*s)}};
const talk=(X,Z,c)=>{add(cyl(.5,.5,.06,20),'#ffffff',X,.62,Z);add(cyl(.05,.05,.55,8),INK,X,.34,Z);for(const s of[-.8,.8])add(cyl(.23,.23,.4,14),c,X+s,.28,Z)};
const screen=(x,y,z,w,h)=>{add(box(w+.12,h+.12,.08),INK,x,y,z);add(box(w,h,.09),'#bfe9ef',x,y,z+.006)},bars=(x,y,z,n)=>{for(let i=0;i<n;i++)add(box(.14,.12+i*.1,.02),['#e3452c','#ffb71b','#2f8a4e','#2b9db3','#e3452c'][i],x+i*.22,y+(.12+i*.1)/2,z)};
{// tầng 1: Giám đốc, PGĐ, Điều hành, Kế toán ngồi chung
 const y=F1,b=-2.2;let x=LAY.gd.x;plant(x-1.95,-1.8,.95,y);add(box(.95,1.3,.36),WD2,x+1.65,y+.7,b+.25);for(const h of[.55,.95,1.35])add(box(.85,.04,.38),'#d59a5c',x+1.65,y+h,b+.27);for(const[i,h]of[[-.22,1.02],[.18,1.02],[0,.62]]){add(cyl(.08,.035,.13,10),'#ffc62e',x+1.65+i,y+h+.08,b+.32);add(box(.09,.05,.09),WD2,x+1.65+i,y+h,b+.32)}
 x=LAY.tg.x;screen(x+.9,y+.95,b+.02,1.4,.72);bars(x+.45,y+.66,b+.08,5);plant(x+1.95,-1.85,.85,y);
 x=LAY.dh.x;screen(x+.75,y+1,b+.02,1.8,.8);for(const[a,h,c]of[[.1,.82,'#2f8a4e'],[.55,1.2,'#ffb71b'],[1,.92,'#e3452c'],[1.4,1.24,'#e3452c']])add(sph(.06,8,6),c,x+a,y+h,b+.1);
 x=LAY.kt.x;add(box(.62,.78,.46),'#5f7a70',x+1.8,y+.48,b+.35);add(box(.52,.64,.04),'#7d9a8f',x+1.8,y+.48,b+.6);add(tor(.1,.02),'#ffc62e',x+1.8,y+.5,b+.64);screen(x-.3,y+.95,b+.02,1.1,.56);bars(x-.62,y+.74,b+.08,4)}
{// tầng trệt: VP Nha Trang, Truyền thông, MG Event ngồi chung
 const z=4.9;let x=LAY.nt.x;
 x=0;add(tor(.3,.045),'#ffffff',x+1.75,1.45,z-1.15);for(let i=0;i<3;i++)add(cyl(.02,.02,1.1,6),INK,x+1.75+Math.sin(i*2.1)*.13,.62,z-1.15+Math.cos(i*2.1)*.13,Math.cos(i*2.1)*-.22,0,Math.sin(i*2.1)*.22);add(box(.26,.2,.34),INK,x+1.55,1.05,z+.95,0,2.6);for(let i=0;i<3;i++)add(cyl(.02,.02,.95,6),INK,x+1.55+Math.sin(i*2.1)*.14,.5,z+.95+Math.cos(i*2.1)*.14,Math.cos(i*2.1)*-.28,0,Math.sin(i*2.1)*.28);
 x=LAY.ev.x;for(const a of[-2.85,2.95]){add(box(.42,.95,.36),'#2b2230',x+a,.56,z-1.2);add(cyl(.14,.14,.04,14),'#8d8696',x+a,.42,z-1.01,PI/2);add(cyl(.08,.08,.04,12),'#8d8696',x+a,.78,z-1.01,PI/2)}
 add(box(6.2,.08,.08),'#5a4f66',x,2.15,z-1.45);['#ffb71b','#e8517a','#2bc4d9','#ffb71b','#e8517a'].forEach((c,i)=>{const a=-2.4+i*1.2;add(cyl(.08,.13,.22,12),'#2b2230',x+a,2,z-1.4,-.5);add(cyl(.11,.11,.02,12),c,x+a,1.9,z-1.34,-.5)});
 // bàn dài gỗ sáng chân sắt đen và ghế xếp trắng
 for(const X of[3.35,5.05]){add(box(1.66,.06,.62),OAK,X,.74,9.3);for(const a of[-.76,.76])for(const b of[-.25,.25])add(box(.055,.68,.055),BLK,X+a,.38,9.3+b);add(box(1.5,.05,.05),BLK,X,.62,9.3)}
 for(const X of[2.9,3.75,4.7,5.5]){for(let i=0;i<4;i++)add(box(.42,.028,.075),'#ffffff',X,.47,8.66+i*.09);for(let i=0;i<4;i++)add(box(.42,.075,.025),'#ffffff',X,.62+i*.1,8.6-i*.02);for(const a of[-.19,.19]){add(box(.025,.62,.025),BLK,X+a,.28,8.8,.5);add(box(.025,.98,.025),BLK,X+a,.46,8.72,-.35)}}
 add(cyl(.05,.05,.2,12),'#2f5f8f',5.4,.87,9.25);add(box(.4,.12,.3),'#ffffff',4.75,.83,9.35);add(tor(.1,.02),'#a83a2a',3.1,.79,9.3,PI/2)
 add(cyl(.85,.95,.26,24),'#ffffff',-5.6,.19,8.9);const g=new V.SphereGeometry(1,22,18),p=g.attributes.position;for(let i=0;i<p.count;i++){const h=p.getY(i);p.setX(i,p.getX(i)*(1-h*.14)+h*h*.12)}g.computeVertexNormals();add(g,'#ffb71b',-5.6,1.02,8.9,0,.3,-.12,.56,.74,.5);add(cyl(.05,.07,.24,8),WD2,-5.47,1.82,8.9,0,0,-.2);add(sph(1,12,8),'#2f8a4e',-5.18,1.86,8.9,0,0,.25,.3,.045,.13);plant(-8.3,8.8,1.05)}
{// Buôn Ma Thuột: PGĐ và một nhân viên, mảng tour và Save Trip
 let x=LAY.tr.x,z=LAY.tr.z;for(const[a,b]of[[-2.6,-1.1],[-2.2,-1.25],[-2.45,-.7]]){add(sph(1,12,10),'#b98a55',x+a,.36,z+b,0,0,0,.24,.32,.22);add(sph(1,12,6),'#4a2a17',x+a,.62,z+b,0,0,0,.17,.07,.16)}
 add(box(.4,.62,.24),'#e3452c',x+2.6,.44,z-1.1);add(box(.32,.45,.22),'#ffb71b',x+2.18,.35,z-1.15);add(cap(.1,.65),'#ffffff',x+2.4,1.5,z-1.35,0,0,PI/2-.2);add(box(.22,.03,.9),'#2b9db3',x+2.38,1.48,z-1.25,0,.15,-.2);add(box(.14,.26,.03),'#e3452c',x+1.98,1.55,z-1.35,0,0,.2);add(cyl(.02,.02,.7,6),INK,x+2.4,1.1,z-1.35);talk(x+2.1,z+1.0,'#e5603f');
 // TP.HCM: ME Visa
 x=LAY.vs.x;z=LAY.vs.z;add(sph(.3,18,14),'#2b9db3',x+2.45,.98,z-1.1);add(sph(1,10,8),'#3fa35f',x+2.35,1.08,z-.87,0,0,.4,.14,.1,.06);add(cyl(.05,.2,.6,12),WD2,x+2.45,.38,z-1.1);for(const[a,c]of[[-.45,'#8c1f3a'],[0,'#1d5fa8'],[.45,'#2f7d4f']]){add(box(.32,.42,.05),c,x+a,.82,z-1.55);add(tor(.07,.014),'#ffd98a',x+a,.86,z-1.51)}plant(x-2.6,z-1.15,1)}
/* tủ hồ sơ: ba ngăn bìa màu phía trên, hai hộc kéo phía dưới */
const cab=(x,y,z,ry,l,n)=>{const B=M(x,y,z,0,ry),a=(g,c,...m)=>A.push([g,c,B.clone().multiply(M(...m))]),q=['#2f8a4e','#e3452c','#ffb71b','#2b6fae','#ffffff'];
 a(box(l,1.5,.05),WD2,0,.85,-.2);for(const s of[-1,1])a(box(.05,1.5,.44),WD2,s*(l/2-.025),.85,0);for(const h of[.12,.62,1.0,1.58])a(box(l,.05,.46),h>1.5?WD:WD2,0,h,0);
 a(box(l-.1,.46,.38),'#d9a566',0,.37,0);for(const s of[-1,1]){a(box(l/2-.09,.4,.03),'#c98f4f',s*(l/4-.015),.37,.2);a(box(.16,.035,.03),'#ffd98a',s*(l/4-.015),.42,.225)}
 for(const h of[.645,1.025])for(let i=0;i<n;i++){const t=(l-.16)/n,k=(i*3+(h>1?2:0))%5,g=.3+(i*7%3)*.03;a(box(t*.82,g+(h>1?.08:0),.28),q[k],-l/2+.08+t*(i+.5),h+(g+(h>1?.08:0))/2,.03);a(box(t*.5,.08,.01),k==4?'#2b6fae':'#ffffff',-l/2+.08+t*(i+.5),h+.2,.175)}};
for(const z of[.75,1.7,2.65])cab(-8.72,F1+.02,z,PI/2,.88,6);cab(CUP.N1[0]-1.16,F1+.02,CUP.N1[1],0,.72,5);
for(const f in CUP){const[x,z]=CUP[f],y=f=='N1'?F1:0;add(box(1.4,.95,.46),WD2,x,y+.5,z);add(box(1.5,.06,.56),f[0]=='N'?OAK:'#ffffff',x,y+1,z);if(f=='N0'){add(box(.3,.42,.32),'#f2f3f1',x-.35,y+1.24,z);add(box(.26,.07,.1),'#c9cfce',x-.35,y+1.36,z+.19);add(cyl(.04,.04,.02,12),BLK,x-.25,y+1.4,z+.165,PI/2)}else add(box(.34,.46,.34),INK,x-.35,y+1.26,z);for(let i=0;i<3;i++)add(cyl(.055,.05,.11,10),['#ffffff','#ffb71b','#e3452c'][i],x+.12+i*.17,y+1.09,z);
 // tủ lạnh hai cánh cạnh quầy, trừ tầng 1 Nha Trang
 if(f=='N1')continue;const X=x+(f=='B'?1.12:-1.12),gr=f=='N0',q=gr?'#8f9695':'#8fd0cf',q2=gr?'#a3aaa8':'#a9dedb',e='#f4f7f6';add(box(.62,1.5,.54),q,X,y+.85,z);add(box(.58,.42,.05),q2,X,y+1.36,z+.28);add(box(.58,.94,.05),q2,X,y+.64,z+.28);add(box(.045,.26,.05),e,X-.21,y+1.33,z+.33);add(box(.045,.42,.05),e,X-.21,y+.82,z+.33);for(const s of[-.22,.22])add(box(.08,.1,.4),INK,X+s,y+.07,z);
 add(box(.12,.15,.02),'#ffffff',X+.13,y+.86,z+.31,0,0,.08);add(sph(.035,8,6),'#e3452c',X+.13,y+.95,z+.32);add(sph(.035,8,6),'#ffb71b',X+.02,y+.7,z+.32);if(gr){add(box(.58,.2,.46),BLK,X,y+1.7,z);add(box(.4,.03,.1),'#4b5356',X,y+1.78,z+.2);add(cap(.13,.24),'#c9a57a',X,y+1.93,z,0,0,PI/2);add(sph(.13,12,10),'#d3b088',X+.24,y+1.98,z+.03);add(sph(.05,8,6),'#a98256',X+.36,y+1.95,z+.05);for(const a of[-.07,.07])add(sph(.03,6,5),'#a98256',X+.2,y+2.1,z+a)}else{add(box(.3,.16,.26),'#ffb71b',X,y+1.69,z);add(box(.31,.05,.27),'#e3452c',X,y+1.69,z)}}
// nhà vệ sinh từng sàn: phòng nam, phòng nữ, khu rửa tay chung
const WCs=[];for(const f in WC){const[cx,z0,s]=WC[f],y=0,z1=z0+1.95,z2=z0+3.85,zm=z0+WCZ,w=2.2,a=(g,c,X,Y,Z,...m)=>add(g,c,cx+X,y+Y,Z,...m),TL='#7fc4c6',o=s*1.1;
 a(box(2.7,.3,4.3),'#e9d6ac',0,-.2,z0+1.92);
 a(box(2.3,.1,3.95),'#e4eeee',0,.02,z0+1.92);for(let i=0;i<4;i++)for(let j=0;j<7;j++)if((i+j)%2)a(box(.55,.012,.55),'#b7d9dc',-.825+i*.55,.075,z0+.275+j*.55);
 a(box(w+.1,1.3,.1),TL,0,.65,z0);a(box(w+.2,.07,.16),WD,0,1.33,z0);a(box(.1,1.3,3.9),TL,o,.65,z0+1.93);a(box(.16,.07,3.95),WD,o,1.33,z0+1.93);a(box(.08,.95,1.95),TL,-o,.48,z0+.98);a(box(.12,.06,1.98),WD,-o,.97,z0+.98);a(box(w+.1,.42,.1),W,0,.21,z2);a(box(w+.2,.06,.16),WD,0,.44,z2);a(box(.07,.98,1.95),'#ffffff',0,.56,z0+.98);
 for(const[n,c]of[[-.55,'#2b6fae'],[.55,'#e0527c']]){// 0: nam, bên trái; nữ, bên phải
  for(const q of[-.44,.44])a(box(.2,.95,.07),'#ffffff',n+q,.56,z1);a(box(.7,.8,.06),c,n,.55,z1);a(sph(.03,8,6),'#ffd98a',n+.27,.52,z1+.05);
  a(sph(.065,10,8),'#ffffff',n,.8,z1+.035,0,0,0,1,1,.3);if(n<0)a(box(.17,.2,.02),'#ffffff',n,.62,z1+.035);else a(cyl(.045,.15,.22,4),'#ffffff',n,.61,z1+.035,0,PI/4,0,1,1,.18);for(const q of[-.045,.045])a(box(.05,.16,.02),'#ffffff',n+q,.44,z1+.035);
  a(box(.44,.4,.19),'#ffffff',n,.66,z0+.17);a(box(.48,.05,.23),'#f1f5f4',n,.88,z0+.17);a(cyl(.035,.035,.03,10),'#9aa9a8',n,.91,z0+.17);a(cyl(.2,.13,.36,16),'#ffffff',n,.27,z0+.54,0,0,0,1,1,1.25);a(tor(.155,.045),'#f1f5f4',n,.46,z0+.54,PI/2,0,0,1,1.25,1);a(cyl(.13,.13,.02,14),'#6fb9cc',n,.445,z0+.54,0,0,0,1,1,1.25);a(box(.34,.38,.04),'#f1f5f4',n,.68,z0+.31,-.1);
  a(cyl(.07,.07,.12,12),'#ffffff',n+(n<0?.46:-.46),.62,z0+.75,0,0,PI/2);a(cyl(.1,.08,.24,12),c,n+(n<0?.34:-.34),.2,z0+1.1)}
 a(box(.16,.56,.34),'#ffffff',-.98,.66,z0+1.15);a(box(.05,.3,.22),'#c9dcdc',-.9,.62,z0+1.15);a(cyl(.02,.02,.14,6),'#9aa9a8',-.96,1.0,z0+1.15);
 // khu rửa tay
 const X=s*.82;a(box(.46,.08,1.35),'#ffffff',X,.8,zm);a(box(.4,.68,1.25),WD2,X,.42,zm);a(box(.05,.62,1.25),'#ffffff',s*1.03,1.24,zm);a(box(.06,.52,1.15),'#c9eef5',s*1.02,1.24,zm);
 for(const q of[-.34,.34]){a(cyl(.17,.12,.1,16),'#f4f9f9',X,.88,zm+q);a(cyl(.135,.135,.02,16),'#7fc9da',X,.925,zm+q);a(cyl(.02,.02,.2,8),'#8c9b9a',X+s*.17,.94,zm+q);a(box(.14,.03,.03),'#8c9b9a',X+s*.11,1.04,zm+q)}
 a(cyl(.04,.045,.14,10),'#ffb71b',X-s*.05,.91,zm);a(cyl(.015,.015,.06,6),INK,X-s*.05,1.0,zm);a(box(.2,.24,.1),'#e9efee',0,.78,z1+.08);a(box(.12,.04,.06),INK,0,.68,z1+.12);
 a(cyl(.13,.1,.34,12),'#5f7a70',-s*.86,.26,z2-.24);WCs.push([cx,y+1.72,z0])}
{const tree=(x,z,s)=>{add(cyl(.1*s,.15*s,1.1*s,8),WD2,x,.5*s,z);add(sph(.75*s,12,10),'#3f9a56',x,1.5*s,z);add(sph(.52*s,10,8),'#55b069',x+.35*s,1.95*s,z+.2*s)};
 for(const[x,z,s]of[[-13.3,-1.8,1.2],[-16.2,1.2,1.3],[-15.6,8.6,1.4],[-14,-3.2,1.1],[-10.9,11.5,1.1],[-8.6,-15.8,1.2],[-1.6,-14.6,.9],[1.7,-14.4,.8]])tree(x,z,s);
 for(let i=0;i<5;i++)for(let n=0;n<4;n++){const x=-11.5-n*1.5,z=-16.6+i*1.75;add(sph(.5,10,8),'#2f7a45',x,.28,z,0,0,0,1,.8,1);for(let q=0;q<4;q++)add(sph(.08,6,5),'#d9362b',x+Math.sin(q*1.7+i)*.42,.45,z+Math.cos(q*1.7+i)*.42)}
 for(const[x,z,w,h,c]of[[-14,-32,12,8,'#4f8f58'],[-4,-36,11,8.5,'#5c9c63'],[-27,-35,13,9,'#5c9c63']])add(sph(1,20,12),c,x,-.6,z,0,0,0,w,h,6);
 // phố cao tầng TP.HCM
 const cs=['#8fb7c9','#d9e3e6','#7f9fb5','#efe0c4','#a9c6cf'];[[2.6,-17,1.6,4.6],[4.6,-18.4,1.9,7.4],[6.9,-17.2,1.7,5.6],[9.1,-18.6,2,8.6],[11.3,-16.8,1.8,5],[13.6,-18.2,2.1,6.6],[15.2,-12.8,1.6,3.6],[13,-13.9,1.7,4.6],[11.7,-10.4,1.4,2.6],[13.6,-10.6,1.6,3.4],[16.2,-15,2,5.4]].forEach(([x,z,w,h],i)=>{add(box(w,h,w),cs[i%5],x,h/2-.2,z);add(box(w*.6,.3,w*.6),'#6f8794',x,h-.05,z);const n=Math.floor(h/.62);for(let r=0;r<n;r++)add(box(w*.82,.2,.04),i%5==2?'#ffe08a':'#3f6a7f',x,.45+r*.6,z+w/2+.01)});
 const palm=(x,z,s)=>{for(let i=0;i<6;i++)add(cyl(.09*s,.12*s,.62*s,8),i%2?'#a77a4b':'#94683d',x+i*i*.02*s,.3*s+i*.56*s,z,0,0,-.04*i);const X=x+.55*s,Y=3.45*s;for(let i=0;i<8;i++){const a=i*PI/4;add(sph(1,10,6),i%2?'#2f8a4e':'#3fa35f',X+Math.cos(a)*.75*s,Y-.12*s,z-Math.sin(a)*.75*s,0,a,-.35,.85*s,.05*s,.2*s)}add(sph(.13*s,8,6),'#7a4b28',X+.1,Y-.2*s,z+.12)};
 palm(11.6,-1,1.05);palm(12.3,3.6,1.1);palm(12.4,12.2,1);
 for(const[x,z]of[[13,1.4],[13.4,8.8]]){add(cyl(.04,.04,1.8,8),'#ffffff',x,.8,z);add(new V.ConeGeometry(1,.5,12),'#ffb71b',x,1.8,z);add(box(1.5,.12,.5),'#ffffff',x+.2,.1,z+.9)}
 add(box(2.6,.4,1),'#ffffff',18.4,0,3,0,.4);add(box(.08,2.4,.08),WD2,18.4,1.3,3);add(new V.ConeGeometry(.9,2,3),'#e3452c',18.7,1.4,3,0,.4,0,1,1,.1);
 for(const s of[-2.15,2.15]){add(box(.45,.7,.45),'#0f4a38',s,.12,10.75);add(sph(.38,12,10),'#3fa35f',s,.72,10.75)}}
{/* ---------- chất du lịch ---------- */
 const y=F1,put=(P)=>A.push(...P);
 // hành lý ở sảnh: xe đẩy chất vali
 {const X=-3.55,Z=9.05;add(box(1.15,.07,.62),'#ffc62e',X,.22,Z);for(const a of[-.5,.5]){add(cyl(.025,.025,1.25,8),'#ffc62e',X+a,.85,Z);for(const b of[-.22,.22])add(cyl(.07,.07,.05,12),INK,X+a*.85,.12,Z+b,PI/2)}add(tor(.5,.025,PI),'#ffc62e',X,1.47,Z);
  put(bagP('#e3452c',1,X-.24,.25,Z+.05,.1));put(bagP('#2b9db3',.86,X+.25,.25,Z+.02,-.12));add(cap(.13,.42),'#2f8a4e',X-.2,1.36,Z,0,0,PI/2)}
 // cột chỉ đường
 {const X=-1.95,Z=9.35;add(cyl(.05,.06,2.5,10),WD2,X,1.3,Z);add(sph(.1,10,8),'#ffb71b',X,2.6,Z);add(cyl(.3,.34,.1,16),'#d9a566',X,.12,Z)}
 // hoa gió la bàn trên sàn sảnh
 add(cyl(.86,.86,.02,36),'#0f4a38',0,.066,8.95);add(cyl(.79,.79,.022,36),'#fff4d8',0,.068,8.95);for(let i=0;i<8;i++){const a=i*PI/4,l=i%2?.44:.74;add(new V.ConeGeometry(.13,l,4),i%2?'#2b9db3':i?'#0f4a38':'#e3452c',-Math.sin(a)*l/2,.08,8.95-Math.cos(a)*l/2,-PI/2,0,a,1,1,.05)}
 // mô hình máy bay và quả địa cầu nhỏ trên bàn
 const jet=(X,Y,Z,k,c,r)=>{const B=M(X,Y,Z,0,r,.16,k);for(const[g,q,m]of planeP(c))A.push([g,q,B.clone().multiply(m)])},globe=(X,Y,Z)=>{add(cyl(.03,.07,.08,10),WD2,X,Y+.04,Z);add(sph(.105,14,10),'#2b9db3',X,Y+.19,Z);add(sph(1,8,6),'#5cbf74',X-.03,Y+.21,Z-.06,0,0,.4,.07,.06,.05);add(sph(1,8,6),'#5cbf74',X+.04,Y+.18,Z+.07,0,0,.4,.06,.07,.045);add(tor(.125,.01,PI*1.2),'#ffc62e',X,Y+.19,Z,0,0,-1.2)};
 for(const k of['gd','tg']){const[X]=seat(k,0),Z=LAY[k].z;add(cyl(.07,.09,.03,12),INK,X+.5,y+.975,Z-.05);add(cyl(.01,.01,.2,6),'#8b9799',X+.5,y+1.08,Z-.05);jet(X+.5,y+1.22,Z-.05,.17,k=='gd'?'#ffb71b':'#2f8a4e',-.4)}
 for(const[k,i]of[['nt',0],['nt',1],['dh',0],['vs',0],['vs',1]]){const[X]=seat(k,i);globe(X+.5,FL(k)+.96,LAY[k].z+.36)}
 // vali và ba lô rải trong các phòng
 put(bagP('#2f8a4e',.8,3.0,.1,-12.95,.2));put(bagP('#8c1f3a',.7,3.45,.1,-12.9,-.15));put(bagP('#2b6fae',.85,3.75,y+.1,-1.9,-.2));
 // ván lướt sóng, thúng chai, bóng, lâu đài cát trên bãi biển
 add(box(1.9,.08,.1),WD,10.95,.95,6.9);for(const a of[-.85,.85])add(cyl(.05,.05,1.3,8),WD2,10.95+a,.45,6.9);['#e3452c','#ffb71b','#2b9db3','#ffffff'].forEach((c,i)=>{const X=10.3+i*.44;add(sph(1,16,10),c,X,.95,7.02,-.16,0,0,.2,1.05,.045);add(sph(1,12,8),i==3?'#e8517a':'#ffffff',X,.98,7.055,-.16,0,0,.045,.92,.035)});
 for(const[X,Z,r]of[[14.1,6,.3],[13.7,-1.3,-.2]]){add(new V.SphereGeometry(.8,20,8,0,PI*2,PI/2,PI/2),'#a8743c',X,.36,Z,0,0,r*.4,1,.75,1);add(tor(.8,.07),'#7a4b28',X,.36,Z,PI/2,r*.4);add(cyl(.74,.74,.02,20),'#c9955a',X,.24,Z,0,0,r*.4);add(box(.09,.04,1.5),WD2,X,.46,Z,.1,.7)}
 add(sph(.22,14,10),'#ffffff',12.5,.06,11.6);add(sph(.225,8,4),'#e3452c',12.5,.07,11.6,.5,0,.5,1,.45,1);
 // tháp Chăm gạch đỏ bên bãi cỏ
 const cham=(X,Z,k)=>{const a=(g,c,...m)=>A.push([g,c,M(X,-.22,Z,0,.12,0,k).multiply(M(...m))]),b='#b5583a',d='#8f4029',l='#cf7450';a(box(2.6,.25,2.6),'#d9b98a',0,.12,0);a(box(1.7,1.6,1.7),b,0,1.05,0);for(const q of[-.6,-.2,.2,.6])a(box(.12,1.35,1.78),l,q,1.05,0);a(box(1.95,.16,1.95),d,0,1.9,0);a(box(1.3,.6,1.3),b,0,2.25,0);a(box(1.5,.12,1.5),d,0,2.58,0);a(box(.95,.5,.95),b,0,2.85,0);a(box(1.1,.1,1.1),d,0,3.12,0);a(new V.ConeGeometry(.55,.85,4),b,0,3.55,0,0,PI/4);
  for(const h of[2.0,2.66])for(const p of[-1,1])for(const q of[-1,1])a(new V.ConeGeometry(.11,.36,4),l,p*(h>2.5?.62:.84),h+.18,q*(h>2.5?.62:.84),0,PI/4);a(box(.7,1.15,.3),l,0,.82,.92);a(new V.ConeGeometry(.5,.55,4),d,0,1.65,.92,0,PI/4,0,1,1,.45);a(box(.36,.82,.05),'#3a1a10',0,.66,1.08);for(let i=0;i<3;i++)a(box(.9+i*.2,.1,.2),'#d9b98a',0,.28-i*.09,1.25+i*.16)};
 cham(-13.5,2.6,1.05);cham(-13.1,6.6,.68);
 // voi Tây Nguyên cạnh vườn cà phê
 {const a=(g,c,...m)=>A.push([g,c,M(-11.7,-.24,-8,0,.5,0,1.0).multiply(M(...m))]),e='#8d99a0',d='#75828a';a(sph(1,16,12),e,0,1.05,0,0,0,0,.52,.55,.78);a(sph(1,14,12),e,0,1.35,.85,0,0,0,.36,.4,.36);for(const q of[-1,1]){a(sph(1,12,8),d,q*.42,1.38,.72,0,q*.5,0,.3,.36,.06);for(const r of[-.42,.42])a(cyl(.17,.18,.75,12),d,q*.27,.4,r);a(new V.ConeGeometry(.05,.4,8),'#fff4d8',q*.17,1.02,1.2,-2.2,0,0);a(sph(.035,8,6),'#1d1512',q*.2,1.46,1.15)}
  for(let i=0;i<6;i++)a(cyl(.125-i*.012,.135-i*.012,.2,10),e,0,1.2-i*.16,1.18+Math.sin(i*.55)*.12,.25-i*.1);a(box(.9,.1,.8),'#e3452c',0,1.6,-.05);a(box(1.06,.4,.62),'#e3452c',0,1.38,-.05);a(box(1.08,.07,.64),'#ffb71b',0,1.24,-.05);a(box(.62,.3,.5),WD2,0,1.78,-.05);a(box(.72,.05,.6),WD,0,1.94,-.05)}
 // cồng chiêng ở Buôn Ma Thuột
 [[-7.55,.17],[-7.1,.21]].forEach(([X,r])=>{add(cyl(r,r*.9,.05,20),'#c98a1e',X,.95,-13.13,PI/2);add(sph(r*.32,10,8),'#ffc62e',X,.95,-13.1)})}
{/* ---------- theo ảnh thật hai văn phòng ---------- */
 const flag=(X,Y,Z,k=1)=>{add(cyl(.05*k,.06*k,.03,10),INK,X,Y+.015,Z);add(cyl(.009,.009,.52*k,6),'#d9b04a',X,Y+.27*k,Z);add(box(.3*k,.2*k,.012),'#d8232a',X+.155*k,Y+.42*k,Z);const p=new V.Shape();for(let i=0;i<10;i++){const a=i*PI/5,r=i%2?.028:.07;p[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}add(new V.ExtrudeGeometry(p,{depth:.02,bevelEnabled:false}),'#ffdd2e',X+.155*k,Y+.42*k,Z,0,0,0,k)};
 for(const[k,i]of[['nt',0],['nt',1],['gd',0]]){const[X]=seat(k,i);flag(X-(k=='gd'?.62:.3),FL(k)+.96,LAY[k].z+.4)}
 // bản đồ Việt Nam bằng gỗ, có Hoàng Sa, Trường Sa
 {const L='102.15 22.4 102.5 22.75 103.3 22.7 103.9 22.55 104.35 22.75 104.8 22.95 105.35 23.35 105.9 23 106.6 22.95 106.7 22.4 106.6 22 107 21.9 107.9 21.55 107.4 21.2 107 20.9 106.7 20.6 106.5 20.2 106 19.9 105.8 19.3 105.65 18.9 105.9 18.5 106.4 18 106.5 17.7 107.1 17.1 107.7 16.6 108.2 16.2 108.4 15.9 108.9 15.3 109.1 14.6 109.25 13.8 109.3 13.2 109.45 12.7 109.2 12.2 109.2 11.7 108.9 11.3 108.2 10.9 107.5 10.5 107 10.35 106.75 10.2 106.6 9.8 106.3 9.4 105.6 9.1 105.1 8.6 104.75 8.6 104.85 9.3 105.05 9.9 104.6 10.2 104.45 10.42 105.1 10.95 105.8 11 106.2 11 105.9 11.6 106.4 11.7 106.4 12 107.1 12.3 107.5 12.4 107.6 13.4 107.4 14.4 107.6 15.1 107.2 15.9 106.6 16.6 106.3 17.2 105.6 17.9 105.2 18.4 104.5 18.7 103.9 19.3 104.5 19.6 104.9 20 104.4 20.4 103.9 20.7 103.3 20.8 102.9 21.2 102.8 21.7'.split(' ').map(Number),K=.125,ox=-8.42,oy=.42,at=(a,b)=>[ox+(a-102.1)*K,oy+(b-8.5)*K];
  const p=new V.Shape();for(let i=0;i<L.length;i+=2)p[i?'lineTo':'moveTo'](...at(L[i],L[i+1]));for(const[c,d,k]of[['#8a5631',0,.05],['#c98b4f',.05,.02]])add(new V.ExtrudeGeometry(p,{depth:k,bevelEnabled:false}),c,0,0,3.13+d);
  for(const[a,b,r]of[[103.97,10.2,.035],[106.6,8.7,.018],[107.05,20.75,.025],[111.3,16.4,.024],[111.75,16.95,.02],[112.3,16.8,.026],[112.7,16.1,.018],[111.8,15.8,.016],[111.9,8.7,.018],[113,10.2,.022],[114.2,10.4,.026],[114.4,11.4,.02],[115.3,9.6,.018],[114,8.8,.02],[112.9,8.1,.016]]){const[X,Y]=at(a,b);add(cyl(r,r,.05,8),'#c98b4f',X,Y,3.16,PI/2)}
  const[hx,hy]=at(109.19,12.24);add(sph(.045,10,8),'#e3452c',hx,hy,3.23)}
 // lưới treo ảnh, ảnh chuyến đi, đĩa gỗ
 {const X=-3.2,Y=1.62,w=1.25,h=1.3,Z=3.17;for(let i=0;i<=9;i++)add(box(.014,h,.014),'#9a97a8',X-w/2+i*w/9,Y,Z);for(let i=0;i<=9;i++)add(box(w,.014,.014),'#9a97a8',X,Y-h/2+i*h/9,Z);
  for(const[a,b,W1,H1,c,r]of[[-.42,.42,.24,.17,'#59c3d6',.15],[.12,.46,.2,.26,'#7ecb8f',-.2],[.45,.2,.2,.15,'#ffb71b',.1],[-.45,0,.17,.22,'#3fa35f',-.12],[-.4,-.42,.24,.17,'#f08a6c',.18],[.42,-.42,.2,.2,'#59c3d6',-.1]]){add(box(W1+.05,H1+.05,.012),'#ffffff',X+a,Y+b,Z+.02,0,0,r);add(box(W1,H1,.016),c,X+a,Y+b,Z+.022,0,0,r)}
  add(box(.42,.34,.02),'#c8a24a',X,Y-.08,Z+.02);add(box(.35,.27,.026),'#8fd0b0',X,Y-.08,Z+.02);add(sph(1,10,6),'#7bd23f',X,Y-.13,Z+.035,0,0,0,.13,.04,.012);for(const a of[-.05,.05])add(sph(.03,8,6),'#ffffff',X+a,Y-.07,Z+.04);
  add(cyl(.15,.15,.05,20),'#6b3f22',X+.86,Y-.35,Z,PI/2);add(tor(.12,.014),'#a8743c',X+.86,Y-.35,Z+.03)}
 // ti vi, cụm khung ảnh nhỏ, máy lạnh, đèn tuýp
 add(box(1.25,.76,.08),'#121516',-1.12,1.8,3.18,.08);add(box(1.13,.64,.01),'#2c3a40',-1.12,1.8,3.226,.08);
 [[.1,2.0,.15,.24],[.36,1.82,.17,.32],[.64,2.0,.15,.24],[.12,1.6,.15,.22],[.62,1.6,.15,.22],[.36,1.42,.13,.2]].forEach(([X,Y,w,h],i)=>{add(box(w+.04,h+.04,.03),'#2f6fae',X,Y,3.14);add(box(w,h,.034),['#59c3d6','#f2b36b','#8fd0f0','#4aa3c9','#f08a6c','#6fc3a5'][i],X,Y,3.142)});
 const ac=(X,Y,Z)=>{add(box(1.05,.3,.22),'#ffffff',X,Y,Z+.11);add(box(.95,.05,.02),'#c9d0ce',X,Y-.1,Z+.22)},tube=(X,Y,Z)=>{add(box(1.3,.05,.06),'#dfe3e2',X,Y,Z);add(cyl(.028,.028,1.25,8),'#ffffff',X,Y-.02,Z+.05,0,0,PI/2)};ac(1.35,2.25,3.12);ac(3.62,F1+1.33,-2.24);tube(-5.5,2.33,3.16);tube(-5.5,F1+1.4,-2.2);
 // đồng hồ hoa mai
 {const X=.35,Y=F1+.98,Z=-2.2;add(cyl(.3,.3,.03,24),'#7a3b22',X,Y,Z,PI/2);for(let i=0;i<6;i++){const a=i*PI/3;add(sph(1,12,8),'#fbeee0',X+Math.sin(a)*.19,Y+Math.cos(a)*.19,Z+.03,0,0,-a,.12,.19,.025)}add(sph(.05,10,8),'#d9a066',X,Y,Z+.05);add(box(.018,.2,.012),INK,X+.05,Y+.07,Z+.075,0,0,-.6);add(box(.018,.15,.012),INK,X-.05,Y+.04,Z+.075,0,0,.9)}
 // mặt tiền Nha Trang: khung cửa kính, cửa xếp xanh, tấm Vé máy bay và Tour, trụ vàng hai bên
 for(const s of[-1,1]){add(box(6.85,.06,.07),'#d3d9d7',s*5.47,1.32,10.06);add(box(6.85,.07,.09),'#d3d9d7',s*5.47,.1,10.06);for(let i=0;i<5;i++)add(box(.05,1.25,.06),'#d3d9d7',s*(2.05+i*1.7),.7,10.06);
  for(let i=0;i<6;i++)add(box(.12,1.4,.03),i%2?GATE:'#2f6f57',s*(2.12+i*.075),.76,9.9,0,i%2?.9:-.9);
  add(box(.62,1.62,.42),'#ffc21f',s*9.28,.75,10);add(box(.66,.07,.46),'#e39a00',s*9.28,1.58,10)}
 add(cyl(.025,.025,1.9,6),BLK,-2.5,.95,10.12);add(cyl(.3,.3,.1,24),'#d8232a',-2.5,1.98,10.12,PI/2);
 // mặt tiền Buôn Ma Thuột: trụ trắng, cửa kính trượt, thềm gạch, cục nóng, chậu cây, xe máy
 {const Z=-8.22;for(const X of[-7.9,-1.72]){add(box(.36,1.62,.36),WN,X,.78,Z);add(box(.4,.06,.4),TR,X,1.61,Z)}for(const[a,b]of[[-7.72,-5.98],[-4.42,-1.9]]){const m=(a+b)/2,l=b-a;add(box(l,.06,.06),'#d3d9d7',m,1.3,Z);add(box(l,.07,.08),'#d3d9d7',m,.1,Z);for(const X of[a+.03,m,b-.03])add(box(.05,1.22,.06),'#e6eae9',X,.7,Z)}
  add(box(6.5,.24,1),'#8d4a3c',-4.8,-.17,-7.62);for(let i=0;i<16;i++)for(let j=0;j<3;j++)add(box(.37,.02,.29),(i+j)%2?'#b8705f':'#a65c4c',-7.82+i*.402,-.04,-7.94+j*.32);
  add(box(.5,.42,.24),'#eef0ee',-1.72,1.05,Z-.34);add(cyl(.15,.15,.02,18),'#9aa5a3',-1.72,1.05,Z-.21,PI/2);
  add(cyl(.02,.02,.4,6),BLK,-1.4,1.5,Z,0,0,PI/2);add(cyl(.24,.24,.09,22),'#d8232a',-1.05,1.5,Z,PI/2);
  for(const[X,q,k]of[[-1.62,-7.55,1],[-1.12,-7.75,.8]]){add(cyl(.24*k,.16*k,.26*k,14),'#8c4a34',X,.04,q);add(cyl(.03,.045,.6*k,6),WD2,X,.4*k,q);for(let i=0;i<6;i++){const a=i*1.05;add(sph(.2*k,10,8),i%2?'#4f9a4a':'#6fb356',X+Math.sin(a)*.2*k,(.75+i%3*.16)*k,q+Math.cos(a)*.2*k)}for(let i=0;i<5;i++)add(sph(.045,6,5),'#e8517a',X+Math.sin(i*1.3)*.32*k,(.72+i%3*.2)*k,q+Math.cos(i*1.3)*.32*k)}
  {const a=(g,c,...m)=>A.push([g,c,M(-2.85,-.05,-7.5,0,-.5,0,.8).multiply(M(...m))]);for(const x of[-.52,.52]){a(tor(.2,.055),BLK,x,.24,0);a(cyl(.07,.07,.06,10),'#c3cbca',x,.24,0,PI/2)}a(box(.6,.16,.2),'#c23b2f',-.12,.42,0);a(box(.62,.1,.22),'#6b4a35',-.14,.56,0);a(box(.12,.46,.24),'#c23b2f',.36,.5,0,0,0,.25);a(box(.05,.05,.52),BLK,.32,.82,0);a(sph(.08,10,8),'#fff4d8',.42,.74,0);a(box(.28,.05,.2),'#2b3032',.12,.26,0)}}
 // cây theo mùa cạnh cửa: tháng 12 cây thông, trước Tết cây mai
 {const d=today(),i=q=>Date.parse(q)/DAY,mm=new Date(d*DAY).getUTCMonth(),dd=new Date(d*DAY).getUTCDate(),X=2.55,Z=9.62;
  if(mm==11||mm==0&&dd<7){add(cyl(.16,.13,.2,12),'#7a3b22',X,.16,Z);for(let k=0;k<4;k++)add(new V.ConeGeometry(.46-k*.09,.46,14),k%2?'#2f8a4e':'#23703d',X,.48+k*.27,Z);for(let k=0;k<16;k++){const a=k*2.4,h=k/16,r=.43*(1-h*.8);add(sph(.036,8,6),['#e3452c','#ffc62e','#ffffff'][k%3],X+Math.sin(a)*r,.36+h*.98,Z+Math.cos(a)*r)}add(sph(.07,8,6),'#ffd52e',X,1.6,Z);
   for(let k=0;k<=64;k++){const u=k/64*4.7,x=u<1.2?-1.33:u>3.5?1.33:-1.33*Math.cos((u-1.2)/2.3*PI),y=u<1.2?.12+u:u>3.5?.12+4.7-u:1.32+.42*Math.sin((u-1.2)/2.3*PI);add(sph(k%6==3?.07:.06,7,5),k%6==3?'#e3452c':k%2?'#e6eeec':'#b7c9c4',x,y,10.06)}}
  else if(d>=i('2027-01-16')&&d<=i('2027-02-20')){add(cyl(.26,.2,.3,14),'#a83a2a',X,.2,Z);add(cyl(.03,.06,.7,7),'#5a3a26',X,.6,Z);for(let k=0;k<34;k++){const a=k*2.4,h=(k%9)/9,r=.42-h*.18;add(sph(.055,7,5),k%5==4?'#6fb356':'#ffd52e',X+Math.sin(a)*r,.72+h*.75,Z+Math.cos(a)*r)}}}}
scene.add(mesh(A),mesh(SO,false,true));
// biển hiệu và logo
const tex=c=>{const t=new V.CanvasTexture(c);t.colorSpace=V.SRGBColorSpace;t.anisotropy=8;return t};
function sign(txt,w,h,x,y,z,bg,fg,post,logo,own){const c=document.createElement('canvas');c.width=own?2048:1024;c.height=Math.round(c.width*h/w);const m=new V.Mesh(new V.PlaneGeometry(w,h),new V.MeshBasicMaterial());m.position.set(0,0,.07);const g=new V.Group();g.position.set(x,y,z);g.add(m,mesh([[box(w+.18,h+.18,.12),own?'#d5d8d4':logo?'#2e9b4b':bg],...[-1,1].map(s=>[box(.13,post,.1),WD2,M(s*w*.42,-h/2-post/2,0)])]));scene.add(g);let im=null;
 const paint=()=>{const q=c.getContext('2d'),W=c.width,H=c.height;q.fillStyle=bg;q.fillRect(0,0,W,H);if(own){own(q,W,H,im);m.material.map=tex(c);m.material.needsUpdate=true;return}let l=0;if(im){const k=Math.min(H*.98/im.height,W*.58/im.width);q.drawImage(im,W*.01,(H-im.height*k)/2,im.width*k,im.height*k);l=im.width*k+W*.01}
  if(txt){q.fillStyle=fg;let f=H*(im?.42:.74);q.textAlign='center';q.textBaseline='middle';do{q.font=`800 ${f}px "Baloo 2","Be Vietnam Pro",sans-serif`;f-=3}while(q.measureText(txt).width>(W-l)*.92&&f>16);q.fillText(txt,l+(W-l)/2,H*.55)}m.material.map=tex(c);m.material.needsUpdate=true};
 paint();document.fonts?.load?.('800 40px "Baloo 2"').then(paint,()=>{});if(logo){const a=new Image();a.onload=()=>{im=a;paint()};a.src=logo}return g}
/* ---------- tranh du lịch vẽ tay trên một tấm ảnh chung, bản đồ thế giới, đồng hồ các nước ---------- */
const FT='"Baloo 2","Be Vietnam Pro",sans-serif',mkC=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* chữ trên biển hiệu thật của hai văn phòng */
const TX=(q,t,x,y,f,c,al='left',mw)=>{q.fillStyle=c;q.textAlign=al;q.textBaseline='middle';do{q.font=`800 ${f}px ${FT}`;f-=2}while(mw&&q.measureText(t).width>mw);q.fillText(t,x,y)};
const logoIn=(q,im,cx,cy,w)=>{if(im)q.drawImage(im,cx-w/2,cy-w*im.height/im.width/2,w,w*im.height/im.width)},dotC=(q,x,y,r,c)=>{q.fillStyle=c;q.beginPath();q.arc(x,y,r,0,7);q.fill()};
function facadeN(q,W,H,im){logoIn(q,im,W*.5,H*.36,W*.47);const t='#14808a';TX(q,'94 Nguyễn Thiện Thuật, Nha Trang',W*.035,H*.71,40,'#14808a','left',W*.4);TX(q,'Giấy phép kinh doanh lữ hành quốc tế',W*.035,H*.83,30,t);q.fillStyle=t;q.beginPath();q.roundRect(W*.032,H*.875,W*.27,H*.1,8);q.fill();TX(q,'Số 56-310/2024/TCDL-GPLHQT',W*.167,H*.931,32,'#ffffff','center',W*.25);
 for(const[y,s]of[[.74,'mangotrip.com.vn'],[.9,'sales@mangotrip.com.vn']]){dotC(q,W*.625,H*y,24,'#f0604d');dotC(q,W*.625,H*y,10,'#ffffff');TX(q,s,W*.648,H*y+4,54,t,'left',W*.33)}}
function facadeB(q,W,H,im){logoIn(q,im,W*.5,H*.46,W*.6);TX(q,'Công Ty TNHH Dịch Vụ Du Lịch',W*.05,H*.12,62,'#b3202c');dotC(q,W*.052,H*.86,20,'#1d4fa0');dotC(q,W*.052,H*.86,8,'#ffffff');TX(q,'24B Nguyễn Chánh, Buôn Ma Thuột',W*.072,H*.87,52,'#1d4fa0','left',W*.48);dotC(q,W*.63,H*.79,28,'#c0202c');TX(q,'0262.3567.668',W*.652,H*.8,88,'#c0202c','left',W*.32);TX(q,'SALES@MANGOTRIP.COM.VN',W*.652,H*.935,42,'#c0202c','left',W*.32)}
/* nhãn phẳng: vẽ chữ lên tấm mỏng; trong là nền trong suốt */
function label(w,h,x,y,z,draw,trong){const c=mkC(Math.round(512*Math.min(1,w/h)),Math.round(512*Math.min(1,h/w))),t=tex(c),m=new V.Mesh(new V.PlaneGeometry(w,h),new V.MeshBasicMaterial({map:t,transparent:!!trong,depthWrite:!trong})),p=()=>{const q=c.getContext('2d');q.clearRect(0,0,c.width,c.height);draw(q,c.width,c.height);t.needsUpdate=true};p();document.fonts?.load?.('800 40px "Baloo 2"').then(p,()=>{});m.position.set(x,y,z);scene.add(m);return m}
const PO=['NHA TRANG','ĐÀ LẠT','HẠ LONG','HỘI AN','PHÚ QUỐC','BẢN ĐÔN','SA PA','MŨI NÉ','NHẬT BẢN','PARIS','HÀN QUỐC','THÁI LAN'],PW=480,PH=640,atlas=mkC(PW*4,PH*3);
function paintPosters(){const q=atlas.getContext('2d'),W=PW,H=PH;PO.forEach((n,i)=>{q.save();q.translate(i%4*W,Math.floor(i/4)*H);q.beginPath();q.rect(0,0,W,H);q.clip();
  const sky=(a,b)=>{const g=q.createLinearGradient(0,0,0,H*.8);g.addColorStop(0,a);g.addColorStop(1,b);q.fillStyle=g;q.fillRect(0,0,W,H)},P=(c,...p)=>{q.fillStyle=c;q.beginPath();for(let k=0;k<p.length;k+=2)q.lineTo(p[k],p[k+1]);q.fill()},C=(c,x,y,r,s=1)=>{q.fillStyle=c;q.beginPath();q.ellipse(x,y,r,r*s,0,0,7);q.fill()},B=(c,x,y,w,h)=>{q.fillStyle=c;q.fillRect(x,y,w,h)},hill=(c,y,a,f,o)=>{q.fillStyle=c;q.beginPath();q.moveTo(0,H);for(let x=0;x<=W;x+=8)q.lineTo(x,y-Math.sin(x*f+o)*a);q.lineTo(W,H);q.fill()};
  const palm=(x,y,s)=>{q.lineWidth=12*s;q.strokeStyle='#6b3f22';q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+10*s,y-90*s,x+45*s,y-170*s);q.stroke();for(let k=0;k<7;k++){const a=-PI*(.02+k*.16);q.save();q.translate(x+45*s,y-170*s);q.rotate(a);C('#1f7a45',48*s,10*s,52*s,.2);q.restore()}};
  if(i==0){sky('#36b7d6','#ffe3a1');C('#fff3c4',350,120,52);hill('#5aa08d',330,26,.02,1);B('#1c93b5',0,340,W,300);hill('#f6d68c',470,18,.012,2);for(const[x,s]of[[120,1],[215,.72]]){P('#b5583a',x-50*s,430,x-44*s,300,x-30*s,300,x-26*s,262,x-14*s,262,x,215,x+14*s,262,x+26*s,262,x+30*s,300,x+44*s,300,x+50*s,430);B('#5d2415',x-12*s,430-60*s,24*s,60*s)}palm(370,500,1)}
  if(i==1){sky('#8fc7e8','#ffe9d0');hill('#8fa9c9',250,40,.014,0);hill('#5b8f7c',330,30,.02,2);hill('#2f7a55',420,22,.024,4);for(const x of[50,110,390,445])for(let k=0;k<4;k++)P('#1c5a3d',x-46+k*8,440-k*46,x,350-k*46,x+46-k*8,440-k*46);P('#fff4d8',190,430,190,350,300,350,300,430);P('#c5452c',172,355,245,285,318,355);B('#7a3b22',232,385,28,45);for(let k=0;k<34;k++)C(['#e8517a','#ffb71b','#ffffff','#a45fc4'][k%4],(k*73)%W,455+(k*37)%60,11)}
  if(i==2){sky('#ffb37a','#fff0c9');C('#fff7dc',240,170,60);for(const[x,h,w,c]of[[70,250,85,'#5d8f86'],[400,270,95,'#5d8f86'],[165,180,60,'#3f7468'],[320,200,66,'#3f7468']]){q.fillStyle=c;q.beginPath();q.moveTo(x-w,400);q.quadraticCurveTo(x-w*.8,400-h,x,400-h);q.quadraticCurveTo(x+w*.9,400-h*.9,x+w,400);q.fill()}B('#2a8f94',0,395,W,245);P('#6b3f22',150,450,330,450,300,490,180,490);for(const x of[185,240,292])P('#c8472d',x-4,445,x-4,300,x+44,340,x+36,445);for(let k=0;k<9;k++)B('#8fd3cf',(k*97)%420,505+k%3*10,60,4)}
  if(i==3){sky('#2b2458','#d9688a');P('#f2b733',0,520,0,300,W,300,W,520);P('#7a3b22',-10,305,60,235,420,235,490,305);for(let k=0;k<4;k++){B('#5a2b18',40+k*112,370,60,110);B('#ffdf8e',48+k*112,378,44,60)}q.strokeStyle='#40204a';q.lineWidth=4;for(const y of[60,130]){q.beginPath();q.moveTo(0,y);q.quadraticCurveTo(240,y+70,W,y);q.stroke()}[['#e3452c',70,100],['#ffb71b',170,130],['#3fb27f',290,130],['#e8517a',400,105],['#ffb71b',110,195],['#e3452c',235,215],['#2bc4d9',360,195]].forEach(([c,x,y])=>{C(c,x,y,34,1.05);B('#5a2f22',x-12,y-40,24,8);B('#5a2f22',x-12,y+32,24,8);B('#ffd98a',x-3,y+40,6,24)})}
  if(i==4){sky('#ff7e5f','#ffd27f');C('#fff0b8',240,330,90);B('#b8476a',0,340,W,300);for(let k=0;k<8;k++)B('#ffd08a',240-110+k*10,352+k*17,220-k*20,6);hill('#54264f',345,20,.03,5);B('#b8476a',0,350,W,2);hill('#f0b06a',480,14,.012,1);palm(70,510,1.25);palm(350,520,.9);P('#54264f',300,400,390,400,372,424,316,424);P('#fff4d8',342,395,342,315,385,390)}
  if(i==5){sky('#ffcf7a','#ffeccb');hill('#8aa86a',330,34,.013,1);hill('#4f8a4a',410,20,.02,3);C('#7d8a92',230,370,100,.72);C('#7d8a92',345,335,56);for(const x of[165,215,262,300])B('#697780',x-18,400,34,90);C('#697780',318,340,34,1.3);q.lineWidth=28;q.strokeStyle='#7d8a92';q.lineCap='round';q.beginPath();q.moveTo(385,345);q.quadraticCurveTo(425,410,395,465);q.stroke();C('#1d1512',362,322,6);P('#e3452c',160,310,300,310,310,375,150,375);B('#ffb71b',152,365,156,12);B('#7a3b22',185,262,90,46);P('#4a2a17',170,265,230,225,290,265);q.lineCap='butt'}
  if(i==6){sky('#a9d4ee','#fdf1d8');P('#7793b5',0,360,130,170,230,300,330,140,480,350,480,640,0,640);P('#ffffff',130,170,100,214,130,204,160,212);P('#ffffff',330,140,296,192,330,180,362,188);for(let k=0;k<8;k++){q.fillStyle=['#e9c54a','#c9b23c','#8fb04a','#6d9c45'][k%4];q.beginPath();const y=355+k*26;q.moveTo(0,H);for(let x=0;x<=W;x+=10)q.lineTo(x,y+Math.sin(x*.014+k*.5)*22);q.lineTo(W,H);q.fill();q.strokeStyle='#fff4d8';q.lineWidth=3;q.stroke()}C('#fff',90,300,60,.25);C('#fff',400,280,70,.22)}
  if(i==7){sky('#4fb3e0','#ffe7b8');C('#fff6cf',110,120,50);P('#e08a3c',0,430,190,240,330,370,480,260,480,640,0,640);P('#f4b25c',190,240,330,370,480,420,480,640,120,640,250,430);hill('#ffd08a',490,14,.013,0);for(const[x,c]of[[140,'#e3452c'],[215,'#ffb71b'],[285,'#2f8a4e']]){q.save();q.translate(x,440-x*.12);C(c,0,0,34,1.2);P('#fff4d8',-10,38,10,38,8,54,-8,54);q.restore()}}
  if(i==8){sky('#f7b7c5','#fff1e2');C('#e3452c',350,140,58);P('#6a7fb0',40,430,205,190,275,190,440,430);P('#ffffff',160,256,205,190,275,190,320,256,290,240,262,270,236,242,206,272,184,244);hill('#5e9b6b',430,12,.02,1);B('#d63a24',120,360,240,20);P('#d63a24',95,322,385,322,372,346,108,346);B('#d63a24',148,340,20,160);B('#d63a24',312,340,20,160);for(let k=0;k<40;k++)C(k%2?'#ff9db5':'#ffc9d6',(k*61)%180+(k%3?0:310),20+(k*43)%130,14)}
  if(i==9){sky('#6fa8dc','#ffd9c2');hill('#6f9f6a',470,10,.02,0);P('#5b4a52',232,110,248,110,262,300,296,400,340,500,296,500,262,440,218,440,184,500,140,500,184,400,218,300);B('#46383f',206,296,68,14);B('#46383f',176,396,128,16);B('#46383f',237,75,6,40);C('#ffffff',90,150,52,.4);C('#ffffff',390,200,60,.36);for(const x of[40,90,400,450])C('#3f7f4e',x,465,36)}
  if(i==10){sky('#9ed3ea','#fff0ea');hill('#7fa88c',300,40,.016,2);B('#c8452f',90,390,300,90);for(let k=0;k<6;k++)B('#5a2b18',100+k*52,390,14,90);B('#2f8a6e',80,372,320,20);P('#33424a',40,375,90,300,390,300,440,375,410,362,70,362);P('#33424a',130,300,165,250,315,250,350,300);for(let k=0;k<46;k++)C(k%2?'#ff9db5':'#ffd0dc',(k*57)%W,k%4?20+(k*31)%90:470+(k*17)%40,k%4?17:9)}
  if(i==11){sky('#4bb7c6','#fff0b8');hill('#4f9a64',430,24,.02,1);for(const[x,s]of[[240,1.15],[110,.7],[370,.7]]){const y=500;P('#f0a91e',x-70*s,y,x-62*s,y-60*s,x-44*s,y-66*s,x-40*s,y-140*s,x-24*s,y-170*s,x-12*s,y-250*s,x,y-330*s,x+12*s,y-250*s,x+24*s,y-170*s,x+40*s,y-140*s,x+44*s,y-66*s,x+62*s,y-60*s,x+70*s,y);B('#c8472d',x-66*s,y-62*s,132*s,9*s);B('#c8472d',x-44*s,y-142*s,88*s,8*s)}B('#fff4d8',0,496,W,30)}
  B('#0f4a38',0,528,W,112);q.fillStyle='#ffb71b';q.fillRect(0,522,W,8);q.fillStyle='#ffffff';q.textAlign='center';q.textBaseline='middle';let f=86;do{q.font=`800 ${f}px ${FT}`;f-=3}while(q.measureText(n).width>W*.86);q.fillText(n,W/2,590);q.lineWidth=16;q.strokeStyle='#fff4d8';q.strokeRect(8,8,W-16,H-16);q.restore()})}
const posters=[];/* [ảnh, x, y, z, rộng] */
posters.push([1,-2.42,F1+.86,-2.2,.62],[4,5,F1+.86,-2.2,.55]);
[[5,-6.6],[1,-5.67],[0,-4.74],[6,-3.81]].forEach(([i,x])=>posters.push([i,x,2.07,-13.36,.84]));[[8,3.82],[9,4.74],[10,5.66],[11,6.58]].forEach(([i,x])=>posters.push([i,x,2.07,-13.36,.84]));
{const P=[],U=[],F=[];for(const[i,x,y,z,w]of posters){const h=w*PH/PW,a=x-w/2,b=x+w/2,c=y-h/2,d=y+h/2,Z=z+.045,u=i%4/4,v=1-Math.floor(i/4)/3;P.push(a,c,Z,b,c,Z,b,d,Z,a,c,Z,b,d,Z,a,d,Z);U.push(u,v-1/3,u+.25,v-1/3,u+.25,v,u,v-1/3,u+.25,v,u,v);F.push([box(w+.05,h+.05,.05),WD2,M(x,y,z)])}
 for(const x of[-5.2,5.2]){F.push([box(3.9,.07,.09),WD,M(x,2.72,-13.4)],[box(3.9,.07,.09),WD,M(x,1.42,-13.4)])}
 const g=new V.BufferGeometry();g.setAttribute('position',new V.Float32BufferAttribute(P,3));g.setAttribute('uv',new V.Float32BufferAttribute(U,2));paintPosters();const m=new V.MeshBasicMaterial({map:tex(atlas)});scene.add(new V.Mesh(g,m),mesh(F));document.fonts?.load?.('800 40px "Baloo 2"').then(()=>{paintPosters();m.map.needsUpdate=true},()=>{})}
// bản đồ thế giới chấm tròn, đường bay từ Nha Trang
const mapC=mkC(1280,560);{const q=mapC.getContext('2d'),W=1280,H=560,X=l=>(l+172)/356*W,Y=l=>(80-l)/138*H,L=['-168 66 -156 71 -125 70 -95 72 -80 68 -64 60 -55 52 -66 44 -75 38 -81 30 -81 25 -84 30 -97 27 -97 20 -90 16 -83 9 -78 8 -86 13 -105 20 -113 30 -124 40 -125 50 -140 59 -160 56 -166 62','-55 70 -70 77 -40 83 -20 80 -22 71 -43 60','-78 8 -62 10 -50 1 -35 -6 -39 -18 -48 -27 -58 -38 -66 -46 -70 -54 -75 -48 -71 -30 -70 -18 -81 -6','-16 28 -6 36 10 37 32 31 43 12 51 12 40 -4 40 -16 33 -26 26 -34 18 -34 12 -18 9 0 8 5 -8 5 -17 14','-9 37 -9 43 -1 44 -4 48 4 52 9 55 5 60 14 68 26 71 42 67 60 69 75 73 105 77 140 73 170 70 180 67 163 60 160 52 155 59 140 58 135 54 141 48 130 42 129 36 126 37 122 40 118 38 122 31 118 24 109 21 106 18 110 13 108 10 105 8 104 12 100 13 101 7 104 1 98 8 97 17 90 22 80 15 78 8 73 18 67 25 57 26 50 30 56 25 59 22 52 15 43 13 35 28 36 36 27 37 26 41 23 37 19 42 13 45 18 40 16 38 10 44 3 43 -1 37','-6 50 2 51 -1 57 -6 59 -5 54','130 31 136 33 142 36 143 45 146 43 139 38 130 34','95 6 107 -6 103 -6','109 1 117 7 118 -3 111 -4','105 -6 116 -8 108 -9','119 1 124 0 123 -5 119 -5','131 0 142 -3 151 -10 138 -9','119 18 123 14 127 7 122 7 119 13','114 -22 122 -17 131 -12 136 -12 140 -17 142 -11 146 -19 153 -26 150 -37 141 -38 131 -32 116 -35','172 -34 179 -38 167 -47 171 -41','43 -15 51 -14 48 -26 43 -25'].map(s=>s.split(' ').map(Number));
 q.fillStyle='#bfe6ee';q.fillRect(0,0,W,H);const inn=(p,x,y)=>{let r=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if((p[i+1]>y)!=(p[j+1]>y)&&x<(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i])r=!r;return r},dot=(x,y,r,c)=>{q.fillStyle=c;q.beginPath();q.arc(X(x),Y(y),r,0,7);q.fill()};
 for(let y=78;y>-56;y-=3)for(let x=-170;x<182;x+=3)if(L.some(p=>inn(p,x,y)))dot(x,y,5.6,'#1f7a45');for(const[x,y]of[[111.5,16.3],[112.8,16.8],[113.5,10.5],[114.7,9.3],[115,11],[121,24],[109.8,19]])dot(x,y,3,'#2f8a4e');
 const h=[109.2,12.2];q.lineWidth=4;q.setLineDash([11,8]);for(const[x,y]of[[139.7,35.7],[127,37.5],[2.3,48.9],[151,-33.9],[100.5,13.8],[-74,40.7],[55,25],[-122,37]]){const a=X(h[0]),b=Y(h[1]),c=X(x),d=Y(y);q.strokeStyle='#e3452c';q.beginPath();q.moveTo(a,b);q.quadraticCurveTo((a+c)/2,Math.min(b,d)-Math.abs(a-c)*.22,c,d);q.stroke()}q.setLineDash([]);
 for(const[x,y]of[[139.7,35.7],[127,37.5],[2.3,48.9],[151,-33.9],[100.5,13.8],[-74,40.7],[55,25],[-122,37]]){dot(x,y,10,'#ffffff');dot(x,y,7,'#e3452c')}dot(...h,17,'#ffffff');dot(...h,13,'#ffb71b')}
const mapM=new V.MeshBasicMaterial({map:tex(mapC)});function mapAt(x,y,z,w){const h=w*.4375,m=new V.Mesh(new V.PlaneGeometry(w,h),mapM),b=mesh([[box(w+.1,h+.1,.06),WD2]]);m.position.set(x,y,z+.04);b.position.set(x,y,z);scene.add(m,b)}
mapAt(-6.22,F1+.88,-2.2,1.62);
{// kính trong suốt hai mặt tiền
 const P=[],g=(w,h,x,y,z)=>P.push([box(w,h,.02),'#ffffff',M(x,y,z)]);for(const s of[-1,1])g(6.8,1.18,s*5.47,.71,10.06);g(1.7,1.16,-6.85,.7,-8.22);g(2.46,1.16,-3.16,.7,-8.22);
 const m=new V.Mesh(bake(P),new V.MeshBasicMaterial({color:'#bfe8ea',transparent:true,opacity:.17,depthWrite:false}));scene.add(m);
 label(.3,1.75,-8.72,1.3,3.2,(q,W,H)=>[...'VIETNAM'].forEach((l,i)=>TX(q,l,W/2,H*(i+.5+(i>3?.35:0))/7.5,Math.min(70,W*.95),'#8a5631','center')),true);
 label(2.2,.95,-3.05,.78,-8.19,(q,W,H)=>['TOUR TRONG NƯỚC','TOUR NƯỚC NGOÀI','PHÒNG KHÁCH SẠN, RESORT','VÉ MÁY BAY','VISA CÁC NƯỚC'].forEach((l,i)=>TX(q,l,W*.04,H*(i+.5)/5,38,'#1d4a5a','left',W*.94)),true);
 label(.44,.3,-1.72,1.3,-8.02,(q,W,H)=>{q.fillStyle='#1d4fa0';q.fillRect(0,0,W,H);q.strokeStyle='#fff';q.lineWidth=14;q.strokeRect(16,16,W-32,H-32);TX(q,'24B',W/2,H*.55,230,'#fff','center',W*.8)});
 label(.46,.46,9.28,1.22,10.23,(q,W,H)=>TX(q,'94',W/2,H*.55,430,'#d8232a','center',W*.95),true);
 for(const[x,y,z,r]of[[-2.5,1.98,10.18,.52],[-1.05,1.5,-8.165,.42]])label(r,r,x,y,z,(q,W,H)=>{TX(q,'Vé',W/2,H*.33,170,'#fff','center');TX(q,'máy bay',W/2,H*.64,125,'#ffd52e','center',W*.92)},true);
 const pan=(x,t,i)=>{scene.add(mesh([[box(.62,1.5,.06),'#ffffff',M(x,.82,10.12)]]));label(.56,1.44,x,.82,10.155,(q,W,H)=>{const g=q.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2bb5c9');g.addColorStop(.55,'#8fe0dc');g.addColorStop(1,'#ffd98a');q.fillStyle=g;q.fillRect(0,0,W,H);dotC(q,W*.75,H*.09,22,'#ffe14a');
   q.fillStyle='#ffd52e';q.fillRect(0,H*.27,W,H*.24);t.forEach((l,k)=>TX(q,l,W/2,H*(t.length>1?.335+k*.11:.395),t.length>1?58:92,'#17352b','center',W*.92));q.fillStyle='#fff';
   if(i){q.fillStyle='#d9703f';q.beginPath();q.roundRect(W*.25,H*.13,W*.5,H*.12,10);q.fill();q.fillRect(W*.4,H*.105,W*.2,H*.03);q.fillStyle='#fff4d8';q.fillRect(W*.33,H*.13,8,H*.12);q.fillRect(W*.62,H*.13,8,H*.12)}else{q.save();q.translate(W*.45,H*.16);q.rotate(-.35);q.fillRect(-60,-9,120,18);q.beginPath();q.moveTo(-10,0);q.lineTo(-45,60);q.lineTo(-22,60);q.lineTo(28,0);q.lineTo(-22,-60);q.lineTo(-45,-60);q.fill();q.fillRect(-60,-26,14,30);q.restore()}
   q.fillStyle='#1f7a55';for(let k=0;k<4;k++){q.beginPath();q.ellipse(W*(.1+k*.28),H*.78,W*.2,H*(.09+k%2*.05),0,0,7);q.fill()}q.fillStyle='#1c93b5';q.fillRect(0,H*.8,W,H*.2);q.fillStyle='#fff4d8';q.beginPath();q.moveTo(W*.3,H*.88);q.lineTo(W*.75,H*.88);q.lineTo(W*.66,H*.93);q.lineTo(W*.38,H*.93);q.fill();q.beginPath();q.moveTo(W*.52,H*.87);q.lineTo(W*.52,H*.72);q.lineTo(W*.72,H*.86);q.fill()})};pan(-1.72,['Vé','Máy bay'],0);pan(1.72,['Tour'],1)}
/* bảng khởi hành ngoài sân: ui.js đưa danh sách vào, mỗi dòng [ngày, chương trình, khách, tình trạng, màu] */
const BD=[-5.9,1.28,11.9,5.4,2.05],bdC=mkC(1350,512),bdT=tex(bdC);let bdR=null;
function drawBoard(){const q=bdC.getContext('2d'),W=1350,H=512,{rows,note}=bdR||{rows:[],note:''};q.fillStyle='#0c1c22';q.fillRect(0,0,W,H);q.fillStyle='#ffb71b';q.fillRect(0,0,W,92);TX(q,'KHỞI HÀNH',30,50,68,'#17352b');TX(q,note,W-30,50,40,'#17352b','right',W*.5);
 for(let i=0;i<5;i++){const y=133+i*76,r=rows[i];if(i%2==0){q.fillStyle='#132a32';q.fillRect(0,y-38,W,76)}if(!r)continue;TX(q,r[0],30,y,50,'#ffd52e');let t=r[1];q.font=`800 46px ${FT}`;const mw=r[2]?650:860;if(q.measureText(t).width>mw){while(t&&q.measureText(t+'…').width>mw)t=t.slice(0,-1);t=t.trim()+'…'}TX(q,t,190,y,46,'#ffffff');TX(q,r[2],985,y,42,'#a9dedb','right',120);TX(q,r[3],W-30,y,42,r[4]||'#7ee08a','right',310)}
 if(!rows.length)TX(q,'Chưa có chuyến nào sắp đi',W/2,285,56,'#a9dedb','center');bdT.needsUpdate=true}
{const[x,y,z,w,h]=BD,m=new V.Mesh(new V.PlaneGeometry(w,h),new V.MeshBasicMaterial({map:bdT})),g=new V.Group();m.position.z=.07;g.add(m,mesh([[box(w+.16,h+.16,.12),'#26443a'],[box(w+.3,.09,.3),'#ffb71b',M(0,h/2+.12,0)],...[-1,1].map(s=>[box(.14,1,.14),INK,M(s*w*.4,-h/2-.35,-.05)])]));g.position.set(x,y,z);g.rotation.x=-.22;scene.add(g);drawBoard();document.fonts?.load?.('800 40px "Baloo 2"').then(drawBoard,()=>{})}
const board=(rows,note)=>{bdR={rows,note};drawBoard()};
// bốn đồng hồ giờ thật của các nước
const ckC=mkC(1024,300),ckT=tex(ckC);let ckAt=-1;function clocks(){const m=Math.floor(Date.now()/6e4);if(m==ckAt)return;ckAt=m;const q=ckC.getContext('2d');q.fillStyle='#0f4a38';q.fillRect(0,0,1024,300);q.textAlign='center';q.textBaseline='middle';
 [['VIỆT NAM','Asia/Ho_Chi_Minh'],['TOKYO','Asia/Tokyo'],['PARIS','Europe/Paris'],['SYDNEY','Australia/Sydney']].forEach(([n,z],i)=>{const x=128+i*256,y=112;let H=0,I=0;try{[H,I]=new Intl.DateTimeFormat('en-GB',{timeZone:z,hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date()).split(':').map(Number)}catch(e){}
  q.fillStyle='#ffb71b';q.beginPath();q.arc(x,y,98,0,7);q.fill();q.fillStyle='#ffffff';q.beginPath();q.arc(x,y,86,0,7);q.fill();q.strokeStyle='#26443a';q.lineCap='round';const hand=(a,r,w,r0=0)=>{q.lineWidth=w;q.beginPath();q.moveTo(x+Math.sin(a)*r0,y-Math.cos(a)*r0);q.lineTo(x+Math.sin(a)*r,y-Math.cos(a)*r);q.stroke()};for(let k=0;k<12;k++)hand(k*PI/6,78,k%3?4:9,66);hand((H%12+I/60)*PI/6,44,13);hand(I*PI/30,64,8);q.fillStyle='#e3452c';q.beginPath();q.arc(x,y,9,0,7);q.fill();q.fillStyle='#ffffff';q.font=`800 46px ${FT}`;q.fillText(n,x,256)});ckT.needsUpdate=true}
{const w=2.3,h=w*300/1024,m=new V.Mesh(new V.PlaneGeometry(w,h),new V.MeshBasicMaterial({map:ckT})),b=mesh([[box(w+.08,h+.08,.07),WD2]]);m.position.set(5.9,F1+1.93,-2.24);b.position.set(5.9,F1+1.93,-2.29);scene.add(m,b);clocks()}
// các tấm chỉ đường trên cột ở sảnh
{const c=mkC(512,640),q=c.getContext('2d'),N=[['ĐÀ LẠT','#e3452c',1],['PHÚ QUỐC','#2b9db3',-1],['HỘI AN','#ffb71b',1],['HẠ LONG','#2f8a4e',-1],['TOKYO','#7b5ea7',1]],t=tex(c),pt=()=>{N.forEach(([n,k,s],i)=>{const y=i*128;q.fillStyle=k;q.fillRect(0,y,512,128);q.fillStyle=k=='#ffb71b'?'#26443a':'#ffffff';q.textAlign='center';q.textBaseline='middle';q.font=`800 88px ${FT}`;q.fillText(n,256,y+70)});t.needsUpdate=true};pt();document.fonts?.load?.('800 40px "Baloo 2"').then(()=>{pt();ckAt=-1;clocks()},()=>{});
 const P=[],U=[],F=[];N.forEach(([n,k,s],i)=>{const X=-1.95+s*.16,Y=2.32-i*.31,w=1.1,h=.26,Z=9.43,a=X-w/2,b=X+w/2,d=Y-h/2,e=Y+h/2,v=1-i/5;P.push(a,d,Z,b,d,Z,b,e,Z,a,d,Z,b,e,Z,a,e,Z);U.push(0,v-.2,1,v-.2,1,v,0,v-.2,1,v,0,v);F.push([box(w,h,.05),k,M(X,Y,Z-.03)],[new V.CylinderGeometry(.15,.15,.05,3),k,M(X+s*(w/2+.06),Y,Z-.03,PI/2,s>0?PI/2:-PI/2,0)])});
 const g=new V.BufferGeometry();g.setAttribute('position',new V.Float32BufferAttribute(P,3));g.setAttribute('uv',new V.Float32BufferAttribute(U,2));scene.add(new V.Mesh(g,new V.MeshBasicMaterial({map:t})),mesh(F))}
const LGR=321/1000,LG={mt:['logo-mangotrip.png',1000/321],st:['logo-savetrip.png',900/205],mg:['logo-mgevent.png',640/401],vs:['logo-mevisa.png',900/313]},lmat={};
const logoM=(id='mt')=>lmat[id]||(lmat[id]=new V.MeshBasicMaterial({color:'#ffffff',map:Object.assign(new V.TextureLoader().load(LG[id][0]),{colorSpace:V.SRGBColorSpace,anisotropy:8})}));
/* tấm logo: đặt trên tường hoặc mặt trước bàn */
function plate(id,x,y,z,w){const[f,a]=LG[id],h=w/a;const m=new V.Mesh(new V.PlaneGeometry(w,h),logoM(id));m.position.set(x,y,z+.035);const b=mesh([[box(w+.08,h+.08,.05),'#ffffff']]);b.position.set(x,y,z);scene.add(m,b)}
for(const k of KEYS)for(let i=0;i<base(k);i++){const[x,z]=seat(k,i),id=k=='vs'?'vs':k=='ev'?'mg':k=='tr'&&i?'st':'mt';plate(id,x,FL(k)+.52,z+1.12,id=='mg'?.78:id=='st'?1.22:1.16)}
plate('mt',LAY.nt.x+.1,1.72,3.16,2.35);plate('mg',LAY.ev.x,.95,3.36,1.35);plate('mt',LAY.tr.x-.02,1.02,LAY.tr.z-1.53,1.3);plate('st',LAY.tr.x-.02,.5,LAY.tr.z-1.53,1.3);
sign('',5.7,1.36,-5.2,3.5,-13.4,'#ffffff','',2.4,'logo-mangotrip.png',facadeB);sign('TP.HCM',4.6,.95,5.2,3.4,-13.4,'#ffffff','#1d7a3a',2.5,'logo-mevisa.png');
const signN=sign('',7.4,1.56,0,F1+3.17,-2.4,'#ffffff','',1.55,'logo-mangotrip.png',facadeN);sign('160 km',1.8,.6,-9.3,.42,-7.3,'#1d5fa8','#ffffff',.2);sign('TẦNG 1',1.7,.4,-7.95,F1+.32,3.2,'#0f4a38','#ffffff',.01);sign('TẦNG TRỆT',2.1,.4,-7.75,.42,9.62,'#0f4a38','#ffffff',.2);
for(const[x,y,z]of WCs)sign('WC',1.05,.5,x,y,z,'#1d5fa8','#ffffff',.2);
// xe khách chạy giữa hai thành phố
const bus=mesh([[box(2.1,.75,.85),'#ffffff',M(0,.62,0)],[box(2.12,.2,.87),'#ffb71b',M(0,.4,0)],[box(1.75,.28,.88),'#4a7f92',M(-.05,.78,0)],[box(.05,.34,.7),'#4a7f92',M(1.06,.76,0)],...[-.65,.65].flatMap(a=>[-.4,.4].map(b=>[cyl(.19,.19,.14,14),'#26231f',M(a,.2,b,PI/2)])),[box(1.5,.04,.7),'#8b9799',M(-.15,1.03,0)],[box(.42,.24,.5),'#e3452c',M(-.62,1.16,0)],[box(.36,.18,.42),'#2b9db3',M(-.15,1.13,.05)],[box(.3,.28,.36),'#2f8a4e',M(.27,1.18,-.05)]]);bus.scale.setScalar(1.18);scene.add(bus);
for(const s of[-1,1]){const w=.98,m=new V.Mesh(new V.PlaneGeometry(w,w*LGR),logoM());m.position.set(-.05,.6,s*.445);if(s<0)m.rotation.y=PI;const b=mesh([[box(w+.04,w*LGR+.03,.012),'#ffffff']],false);b.position.set(-.05,.6,s*.438);bus.add(b,m)}
// máy bay kéo băng rôn MangoTrip, bay ngang mỗi chừng nửa phút
const jet=new V.Group(),flag=new V.Group();{const m=mesh(planeP('#ffb71b'));jet.add(m);const w=3.4,h=w*LGR,b=mesh([[box(w+.3,h+.24,.03),'#ffffff'],[box(.05,h+.4,.06),'#e3452c',M(w/2+.17,0,0)],[box(1.1,.015,.015),INK,M(w/2+.7,0,0)]]),l=new V.Mesh(new V.PlaneGeometry(w,h),logoM());l.position.z=.025;flag.add(b,l);flag.position.set(-4.2,0,0);flag.rotation.x=-.75;jet.add(flag);jet.visible=false;scene.add(jet)}
// khinh khí cầu sọc màu
const balloon=new V.Group();{const c=['#ffb71b','#e3452c','#fff4d8','#2f8a4e'],p=[];for(let i=0;i<12;i++)p.push([new V.SphereGeometry(1.25,4,16,i*PI/6,PI/6,0,PI*.8),c[i%4],M(0,0,0,0,0,0,1,1.12,1)]);p.push([cyl(.72,.42,.5,16),'#e3452c',M(0,-1.3,0)],[box(.55,.42,.55),'#a8743c',M(0,-2.3,0)],[box(.62,.08,.62),'#7a4b28',M(0,-2.07,0)]);for(const a of[-.24,.24])for(const b of[-.24,.24])p.push([cyl(.012,.012,.62,5),INK,M(a*1.1,-1.8,b*1.1)]);p.push([sph(.1,10,8),'#f8d3b2',M(-.1,-1.9,.05)],[sph(.1,10,8),'#f8d3b2',M(.13,-1.92,.05)]);balloon.add(mesh(p,true,false));balloon.position.set(-13,5,-.6);scene.add(balloon)}
// hệ thống đặt chỗ: đám mây dữ liệu
const cloud=new V.Group();{const m=new V.Mesh(bake([[sph(.75,16,12),'#ffffff',M(-.75,0,0)],[sph(1.05,18,14),'#ffffff',M(.15,.32,0)],[sph(.7,16,12),'#ffffff',M(1.05,.02,0)],[box(2,.75,1),'#ffffff',M(.15,-.36,0)]]),new V.MeshStandardMaterial({vertexColors:true,roughness:.6,emissive:'#9fe6f2',emissiveIntensity:.28}));m.castShadow=true;cloud.add(m);cloud.position.set(...CLOUD);cloud.scale.setScalar(.7);scene.add(cloud)}
// hồ sơ số: thẻ phát sáng; bay giữa các máy và xếp hàng trên bàn
const glow=c=>new V.MeshBasicMaterial({color:c,transparent:true,opacity:.95}),cardG=new V.BoxGeometry(.62,.44,.04),lineG=new V.BoxGeometry(.4,.06,.05),dotG=new V.SphereGeometry(.12,8,6);
const packs=[],pack=()=>{const g=new V.Group(),c=new V.Mesh(cardG,glow('#ffffff')),a=new V.Mesh(lineG,glow('#19b5cf')),b=new V.Mesh(lineG,glow('#ffb71b'));a.position.set(-.04,.09,.01);b.position.set(-.09,-.06,.01);b.scale.x=.75;g.add(c,a,b);const tr=[0,1,2,3,4].map(i=>{const m=new V.Mesh(dotG,glow('#19c8e6'));m.scale.setScalar(1-i*.16);m.material.opacity=.8-i*.14;scene.add(m);return m});scene.add(g);const p={g,tr};packs.push(p);return p};
const qG=bake([[box(.42,.28,.03),'#ffffff'],[box(.3,.05,.04),'#19b5cf',M(0,.06,0)],[box(.2,.04,.04),'#ffb71b',M(-.05,-.05,0)]]),piles=new V.InstancedMesh(qG,new V.MeshBasicMaterial({vertexColors:true}),KEYS.length*5);piles.frustumCulled=false;scene.add(piles);
const ring=new V.Mesh(new V.PlaneGeometry(1,1),new V.MeshBasicMaterial({color:'#ffb71b',transparent:true,opacity:.75,depthWrite:false}));ring.rotation.x=-PI/2;ring.position.y=.115;ring.visible=false;scene.add(ring);

/* ---------- camera ---------- */
/* mode: all | B | N | H | doc */
const O={az:0,el:.9,zoom:1,mode:'all'},cur={t:new V.Vector3(0,0,-2),d:70,az:0,el:.9};let Wd=1,Hg=1,drawn=false;
const tmp=new V.Vector3(),BOX={all:[-11.5,9.4,-13.4,11.6,3.8],B:[-10.7,-1.8,-13.4,-8.4,3.8],H:[1.8,10.7,-13.4,-8.4,3.8],N:[-11.4,9.4,-2.4,12.2,5.6]},fitd={};
function place(t,d,az,el){cam.position.set(t.x+Math.sin(az)*Math.cos(el)*d,t.y+Math.sin(el)*d,t.z+Math.cos(az)*Math.cos(el)*d);cam.lookAt(t);cam.updateMatrixWorld()}
function fit(){const w=Wd/Hg>1.15;O.az=w?.26:0;O.el=w?.82:.92;for(const k in BOX){const[a,b,c,d,h]=BOX[k],el=k=='B'||k=='H'?.72:O.el,P=[[a,0,d],[b,0,d],[a,1,c],[b,1,c],[(a*3+b)/4,h,c],[(a+b*3)/4,h,c]].map(p=>new V.Vector3(...p)),m=new V.Vector3((a+b)/2,0,(c+d)/2);let ds=60;
  for(let n=0;n<4;n++){let lo=14,hi=220;for(let i=0;i<18;i++){const x=(lo+hi)/2;place(m,x,O.az,el);P.every(p=>{tmp.copy(p).project(cam);return Math.abs(tmp.x)<.975&&tmp.y<.96&&tmp.y>-.8})?hi=x:lo=x}ds=hi;place(m,ds,O.az,el);let lo2=9,hi2=-9;for(const p of P){tmp.copy(p).project(cam);lo2=Math.min(lo2,tmp.y);hi2=Math.max(hi2,tmp.y)}m.z-=((lo2+hi2)/2-.08)*Math.tan(cam.fov*PI/360)*ds/Math.sin(el)}
  fitd[k]={t:m,d:ds,el}}}
function draw(){place(cur.t,cur.d,cur.az,cur.el);gl.render(scene,cam);drawn=true}
function resize(){const b=canvas.parentElement.getBoundingClientRect();if(!b.width||!b.height)return;Wd=b.width;Hg=b.height;gl.setSize(Wd,Hg,false);cam.aspect=Wd/Hg;cam.updateProjectionMatrix();fit();if(drawn)draw()}
const view=(x,y,z)=>{tmp.set(x,y,z).project(cam);return[(tmp.x+1)/2*Wd,(1-tmp.y)/2*Hg]};
const rayc=new V.Raycaster(),plane=new V.Plane(new V.Vector3(0,1,0),-.3);
function pick(px,py){rayc.setFromCamera(new V.Vector2(px/Wd*2-1,1-py/Hg*2),cam);for(const y of[F1,0]){plane.constant=-.3-y;const p=rayc.ray.intersectPlane(plane,new V.Vector3()),k=p&&KEYS.find(k=>{const r=LAY[k];return r.y==y&&Math.abs(p.x-r.x)<r.w/2+.1&&p.z>r.z-D/2-.6&&p.z<r.z+D/2+.4});if(k)return k}return null}

/* ---------- mỗi khung hình ---------- */
const men={},person=(key,look)=>men[key]||(men[key]=human(look,LOOK[look]));let clock=0;const m4=new V.Matrix4(),q0=new V.Quaternion(),one=new V.Vector3(1,1,1),zero=new V.Vector3(0,0,0),v3=new V.Vector3();
const turn=(h,r,dt)=>{let d=(r-h.g.rotation.y+PI)%(PI*2);if(d<0)d+=PI*2;h.g.rotation.y+=(d-PI)*(1-Math.exp(-dt*9))};
const desk=(k,i)=>{const[x,z]=seat(k,i);return[x,1.35+FL(k),z+.75]};
function fly(d,u,out){const a=d.st=='come'?[CLOUD[0],9,CLOUD[2]-3]:d.at?desk(d.at,d.wi||0):CLOUD,b=d.st=='come'?CLOUD:desk(d.to,0);u=Math.max(0,Math.min(1,u));u=u*u*(3-2*u);
 if(d.st=='move'&&d.at&&d.far){const f=u<.5,p=f?a:CLOUD,q=f?CLOUD:b,t=f?u*2:u*2-1;return out.set(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t+Math.sin(t*PI)*1.2,p[2]+(q[2]-p[2])*t)}
 const h=d.st=='come'?0:.9+Math.hypot(a[0]-b[0],a[2]-b[2])*.14;return out.set(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+Math.sin(u*PI)*h,a[2]+(b[2]-a[2])*u)}
const online=d=>(d.st=='move'||d.st=='come'||d.st=='wait'&&!d.at)&&!S.cl.some(c=>c.d==d.id&&c.st!='out');
/* vị trí hồ sơ: [x, cao, z, đang bay hoặc chờ trên hệ thống] */
function where(d){if(!d)return null;const c=S.cl.find(c=>c.d==d.id&&c.st!='out');if(c&&!d.at){const h=men['c'+c.id];return h?[h.g.position.x,2.75,h.g.position.z]:null}
 if(online(d)){if(d.st=='wait')return[CLOUD[0],CLOUD[1]+1.5,CLOUD[2],1];fly(d,d.t0/d.T,tmp);return[tmp.x,tmp.y+.45,tmp.z,1]}
 if(d.at){const[x,z]=seat(d.at,d.wi||0);return[x,2.4+FL(d.at),z]}return null}
/* chữ Zzz trên đầu người ngủ trưa */
const zz=[],naps=[];let zmat=null;function drawNaps(){for(let i=0;i<Math.max(zz.length,naps.length);i++){if(!zz[i]){if(!zmat){const c=document.createElement('canvas');c.width=128;c.height=96;const q=c.getContext('2d');q.lineJoin='round';q.textBaseline='alphabetic';for(const[f,x,y]of[[34,8,88],[46,36,68],[60,72,50]]){q.font=`800 ${f}px sans-serif`;q.lineWidth=9;q.strokeStyle='#ffffff';q.strokeText('z',x,y);q.fillStyle='#1d5fa8';q.fillText('z',x,y)}zmat=new V.SpriteMaterial({map:tex(c),depthTest:false,transparent:true})}zz[i]=new V.Sprite(zmat);scene.add(zz[i])}
 const n=naps[i];zz[i].visible=!!n;if(n){zz[i].position.set(n[0]+.62,n[1]-.62+Math.sin(clock*1.3+i)*.09,n[2]);zz[i].scale.set(.8,.6,1)}}naps.length=0}
function frame(dt,sdt,aim,fd){clock+=sdt;const live=new Set();
 for(const k of KEYS){const r=S.rooms[k];
  r.w.forEach((w,i)=>{if(w.st=='gone')return;const id=k+i,h=person(id,id);live.add(id);
   if(w.st=='in'||w.st=='out'){const p=along(w.pts,w.t/w.T);h.g.position.set(p.x,.1+FL(k)+p.y,p.z);turn(h,p.r,sdt||dt);pose(h,'walk',sdt,'',clock);return}
   if(w.st=='cup'){const back=w.t>w.T+3,stay=w.t>=w.T&&!back,p=along(back?[...w.pts].reverse():w.pts,back?(w.t-w.T-3)/w.T:w.t/w.T);h.g.position.set(p.x,.1+FL(k),p.z);turn(h,stay?(w.wc&&WC[floorOf(k)]?WC[floorOf(k)][2]*PI/2:.25):p.r,sdt||dt);pose(h,stay?'stand':'walk',stay?dt:sdt,!w.wc&&w.t>=w.T+.6?'mug':w.wc&&stay?'wash':'',clock)}
   else{const[x,z]=seat(k,i);h.g.position.set(x,.1+FL(k),z);turn(h,0,dt);const a=S.real&&w.act,nap=a=='rest'&&lag(k,i)%2==0;if(nap)naps.push([x,2.75+FL(k),z]);pose(h,w.st=='work'||a=='work'&&Math.sin(clock*.23+h.seed*3)>-.5?'type':'sit',dt,a=='eat'?'bowl':nap?'nap':a=='rest'?'phone':'',clock)}})}
 for(const c of S.cl){const id='c'+c.id,h=person(id,'c'+(c.id*5%6));live.add(id);
  if(c.st=='wait'){const[x,z]=slot(c.s,c.n);h.g.position.set(x,.1,z);turn(h,-.2,dt);pose(h,'stand',dt,'phone',clock)}
  else if(c.st=='talk'){const p=along(c.pts,1);h.g.position.set(p.x,.1,p.z);turn(h,PI,dt);pose(h,'stand',dt,'',clock)}
  else{const p=along(c.pts,c.t/c.T);h.g.position.set(p.x,.1,p.z);turn(h,p.r,sdt||dt);pose(h,'walk',sdt,'',clock)}}
 for(const id in men)if(!live.has(id)){scene.remove(men[id].g);delete men[id]}
 drawNaps();
 // thẻ hồ sơ đang bay hoặc chờ trên hệ thống
 let n=0;const far=cur.d>34,big=far?1.5:1;S.docs.filter(online).forEach((d,i)=>{const p=packs[n]||pack();n++;p.g.visible=true;if(d.st=='wait')p.g.position.set(CLOUD[0]-.8+i*.8,CLOUD[1]+1.25+Math.sin(clock*2+i)*.08,CLOUD[2]+.2);else fly(d,d.t0/d.T,p.g.position);p.g.quaternion.copy(cam.quaternion);p.g.scale.setScalar(big*(fd&&fd.id==d.id?1.25:1));
  p.tr.forEach((m,j)=>{m.visible=d.st!='wait';if(m.visible)fly(d,(d.t0-(j+1)*.075)/d.T,m.position)})});for(;n<packs.length;n++){packs[n].g.visible=false;packs[n].tr.forEach(m=>m.visible=false)}
 KEYS.forEach((k,a)=>{const l=S.docs.filter(d=>d.at==k&&d.st=='queue').length,x=seat(k,0)[0];for(let i=0;i<5;i++){v3.set(x-.62,1.35+FL(k)+i*.33,LAY[k].z+.2);m4.compose(v3,q0,i<l?one:zero);piles.setMatrixAt(a*5+i,m4)}});piles.instanceMatrix.needsUpdate=true;
 {const u=(clock/26)%2,f=u<1,t=f?.2+u*.45:.65-(u-1)*.45,p=road.getPoint(t),g=road.getTangent(t);bus.position.set(p.x,-.13,p.z);bus.rotation.y=-Math.atan2(g.z,g.x)+(f?0:PI)}
 {const u=clock%34/9;jet.visible=u<1&&!calm&&cur.d>34&&O.mode!='B'&&O.mode!='H';if(u<1){jet.position.set(-23+u*48,7.2+Math.sin(u*PI)*1.2,-2.2+u*1.5);jet.rotation.z=Math.cos(u*PI)*.1;flag.rotation.z=Math.sin(clock*5)*.03}balloon.position.y=5+Math.sin(clock*.5)*.35;balloon.position.x=-13+Math.sin(clock*.23)*.4;balloon.rotation.y=clock*.08}clocks();
 signN.visible=O.mode!='B'&&O.mode!='H'&&!(cur.t.z<-5&&cur.d<45);cloud.position.y=CLOUD[1]+Math.sin(clock*1.1)*.1;
 ring.visible=!!aim;if(aim){const r=LAY[aim];ring.position.x=r.x;ring.position.z=r.z;ring.position.y=.115+r.y;ring.scale.set(r.w-.15,D-.15,1);ring.material.opacity=calm?.6:.45+.3*Math.sin(performance.now()/140)}
 const p=O.mode=='doc'?where(fd):null,e=calm?1:1-Math.exp(-dt*2.7),F=fitd[O.mode]||fitd.all;
 if(O.mode!='doc'||p){const tx=p?p[0]:F.t.x,ty=p?p[1]-1.2:0,tz=p?p[2]-.2:F.t.z,td=(p?(p[3]?19:Wd/Hg>1.15?13:14):F.d)/O.zoom,te=p?.5:F.el;cur.t.x+=(tx-cur.t.x)*e;cur.t.y+=(ty-cur.t.y)*e;cur.t.z+=(tz-cur.t.z)*e;cur.d+=(td-cur.d)*e;cur.el+=(te-cur.el)*e}
 cur.az+=((O.mode=='doc'?.24:O.az)+(O.spin||0)-cur.az)*e;draw()}
function snap(){const F=fitd.all;Object.assign(cur,{d:F.d,az:O.az,el:F.el});cur.t.copy(F.t)}
/* ánh sáng theo giờ thật: [phút, màu nắng, độ nắng, màu trời, độ trời]; nắng lên từ phía biển */
const SKY=[[0,'#9db4ea',.5,'#93a3da',.95],[290,'#9db4ea',.5,'#93a3da',.95],[345,'#ffb27d',1.1,'#c9c3ea',1.05],[430,'#ffe6c0',2,'#fffaf0',1.6],[690,'#fff7e6',2.4,'#f4fbff',1.8],[930,'#fff1d6',2.2,'#ffffff',1.7],[1035,'#ffb676',1.8,'#ffe3cf',1.3],[1085,'#e58a80',.75,'#a9a4dc',.9],[1130,'#9db4ea',.5,'#93a3da',.95],[1440,'#9db4ea',.5,'#93a3da',.95]].map(a=>[a[0],col(a[1]),a[2],col(a[3]),a[4]]);
function daylight(m){let i=1;while(SKY[i][0]<m)i++;const a=SKY[i-1],b=SKY[i],u=(m-a[0])/(b[0]-a[0]);sun.color.copy(a[1]).lerp(b[1],u);sun.intensity=a[2]+(b[2]-a[2])*u;hemi.color.copy(a[3]).lerp(b[3],u);hemi.intensity=a[4]+(b[4]-a[4])*u;
 const h=m<330||m>1110?.5:(m-330)/780;sun.position.set(13-26*h,19+8*Math.sin(h*PI),13)}
function season(q){sun.position.set(-13,26,13);const a=[['#fff1d6',2.1,'#ffffff',1.75],['#fff7e6',2.4,'#f2fbff',1.8],['#ffd9a0',2.3,'#fff0dc',1.6],['#ffcfa8',1.9,'#e4e6ff',1.55]][q];sun.color.set(a[0]);sun.intensity=a[1];hemi.color.set(a[2]);hemi.intensity=a[3]}
addEventListener('resize',resize);const ro=new ResizeObserver(resize);ro.observe(canvas.parentElement);resize();snap();season(0);
return{frame,view,pick,board,boardAt:()=>view(BD[0],BD[1]+BD[4]/2+.25,BD[2]-.3),onBoard(px,py){const[a,b]=view(BD[0]-BD[3]/2,BD[1]+BD[4]/2,BD[2]),[c,d]=view(BD[0]+BD[3]/2,BD[1]-BD[4]/2,BD[2]);return px>Math.min(a,c)&&px<Math.max(a,c)&&py>Math.min(b,d)-14&&py<Math.max(b,d)+14},season,daylight,O,snap,resize,where,cheer(k){for(const i of[0,1]){const h=men[k+i];if(h)h.cheer=1.3}},info:()=>gl.info.render}
}
