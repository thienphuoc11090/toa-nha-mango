/* Mô phỏng: hai văn phòng, nhân viên, khách, hồ sơ số. Không vẽ gì ở đây. */
const LEN=150, COST={sop:35}, WORK=5.2, WALK=3.3;
/* Mặt bằng: tâm chỗ ngồi (x,z), bề rộng w, độ cao sàn y, địa điểm s (B: Buôn Ma Thuột, N: Nha Trang, H: TP.HCM). Trục z hướng về người xem. */
const F1=2.6, LAY={tr:{x:-5.2,z:-11.6,w:6,y:0,s:'B'},vs:{x:5.2,z:-11.6,w:6,y:0,s:'H'},
 gd:{x:-6.6,z:-.6,w:4.4,y:F1,s:'N'},tg:{x:-2.2,z:-.6,w:4.4,y:F1,s:'N'},dh:{x:2.2,z:-.6,w:4.4,y:F1,s:'N'},kt:{x:6.6,z:-.6,w:4.4,y:F1,s:'N'},
 nt:{x:-5.5,z:4.9,w:6.6,y:0,s:'N'},tt:{x:0,z:4.9,w:4.4,y:0,s:'N'},ev:{x:5.5,z:4.9,w:6.6,y:0,s:'N'}};
const KEYS=Object.keys(LAY), BASE={tr:2,nt:2,ev:2,vs:2,kt:2}, base=k=>BASE[k]||1;
const PLACE={B:'Buôn Ma Thuột',N:'Nha Trang',H:'TP.HCM'}, placeOf=k=>PLACE[LAY[k].s]+(LAY[k].s=='N'?LAY[k].y?', tầng 1':', tầng trệt':'');
const SITE={B:{x:-5.2,door:[-5.2,-6.4],hall:-9.25},H:{x:5.2,door:[5.2,-6.4],hall:-9.25},N:{x:0,door:[0,13],hall:8.5}}, CLOUD=[0,3.4,-9.6];
/* quầy cà phê: [x quầy, z quầy, x đứng, z đứng] theo từng sàn */
const CUP={B:[-7.4,-9,-7.4,-9.7],H:[7.4,-9,7.4,-9.7],N0:[7.7,8.9,7.7,8.1],N1:[7.8,2.45,7.8,1.7]}, floorOf=k=>LAY[k].s=='N'?'N'+(LAY[k].y?1:0):LAY[k].s;
/* nhà vệ sinh (tầng 1 Nha Trang không có): [tâm x, mép sau z, phía bồn rửa (-1 trái, 1 phải), z lối vào]; bồn rửa ở WCZ sau mép sau */
const WC={B:[-9.4,-12.2,-1,-9.7],H:[9.4,-12.2,1,-9.7],N0:[-10.25,4.2,-1,7.25]}, WCZ=2.9;
const wide=k=>LAY[k].w>5, gap=k=>LAY[k].x+(wide(k)?0:-.3), hall=z=>z+2.35;
const seat=(k,i)=>[LAY[k].x+(wide(k)?(i?1.3:-1.3):(i?.52:-1.12)),LAY[k].z-.62];
const slot=(s,n)=>[SITE[s].x+(s=='N'?1.5:-1.2)+(n%4)*1.1,SITE[s].hall];
const lane=(z0,z1)=>Math.abs(z0-z1)<.3?[]:[[z1<z0?.42:-.42,z0],[z1<z0?.42:-.42,z1]];
const toRoom=(k,o=0)=>{const r=LAY[k],x=gap(k)+o;return[[x,hall(r.z)],[x,r.z+1.05]]};
const fromSeat=(k,i)=>{const[x,z]=seat(k,i),r=LAY[k];return[[x,z],[gap(k),z],[gap(k),hall(r.z)]]};
const link=(a,b)=>[...a,...lane(a[a.length-1][1],b[0][1]),...b];
const size=p=>{let n=0;for(let i=1;i<p.length;i++)n+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return n};
/* vị trí và hướng tại đoạn đường u (0..1) */
function along(p,u){let n=size(p)*Math.max(0,Math.min(1,u));for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l&&(n<=l||i==p.length-1)){const t=Math.min(1,n/l);return{x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,y:(a[2]||0)+((b[2]||0)-(a[2]||0))*t,r:Math.atan2(b[0]-a[0],b[1]-a[1])}}n-=l}const e=p[p.length-1];return{x:e[0],z:e[1],y:e[2]||0,r:0}}

let S, emit=()=>{};
const fresh=()=>({v:5,year:1,q:0,t:0,on:false,auto:true,pause:false,sp:1,cash:60,rep:70,id:0,docs:[],cl:[],plan:[],sel:0,ok:0,bad:0,ok0:0,bad0:0,done:0,lost:0,earn:0,miss:{},hist:[],note:null,tut:false,
 rooms:Object.fromEntries(KEYS.map(k=>[k,{man:base(k),sop:false,wait:0,all:0,w:[]}]))});
const doc=i=>S.docs.find(d=>d.id==i), acc=()=>S.ok+S.bad?Math.round(100*S.ok/(S.ok+S.bad)):100;
const fmt=n=>(Math.round(n)||0).toLocaleString('vi-VN')+' tr';
const cost=()=>Math.round(Q[S.q].c*(1+.2*(S.year-1)));
/* ở Buôn Ma Thuột, người quản lý ký và duyệt, nhân viên lo phần còn lại */
const can=(k,i,d)=>k!='tr'||/^(Ký|Duyệt)/.test(d.s[d.i][2])==(i==0);
const jam=f=>KEYS.reduce((a,k)=>S.rooms[k][f]>S.rooms[a][f]?k:a,'kt');

/* khách lẻ, khách đoàn, du học ghé văn phòng; còn lại gửi yêu cầu trực tuyến */
const VISIT={fit:1,doan:1,vdh:1,dl:1};
function spawn([t,...a]){const x=T[t](...a),n=x.s.length,p=x.p||66+n*11,id=++S.id,s=LAY[x.s[0][0]].s;
 const d={id,t:x.t,v:x.v,rep:x.rep||2,s:x.s,i:0,at:null,to:null,wi:0,st:'come',p,pm:p,t0:0,T:1.2,age:0,try:0,walk:!!VISIT[t]};S.docs.push(d);
 if(d.walk){const used=S.cl.filter(c=>c.s==s&&(c.st=='in'||c.st=='wait')).map(c=>c.n);let n0=0;while(used.includes(n0))n0++;
  const g=SITE[s],pts=[g.door,[g.x+.42,g.hall],slot(s,n0)];d.T=size(pts)/WALK;S.cl.push({id,d:id,s,n:n0,st:'in',t:0,T:d.T,pts})}}
const leave=(c,pts)=>Object.assign(c,{st:'out',t:0,T:size(pts)/WALK,pts});
/* gửi hồ sơ: bay qua hệ thống; khách tại sảnh thì tự đi vào phòng */
function order(d,k){const c=d.at?null:S.cl.find(c=>c.d==d.id);d.to=k;d.try=0;d.age=0;d.st='move';d.t0=0;d.far=!!d.at&&LAY[d.at].s!=LAY[k].s;d.T=d.far?1.9:1.1;
 if(c&&LAY[k].s==c.s){const pts=link([slot(c.s,c.n),[SITE[c.s].x+.42,SITE[c.s].hall]],toRoom(k,c.id%2?.35:-.35));Object.assign(c,{st:'go',t:0,T:size(pts)/WALK,pts});d.T=c.T}}
function done(d){S.done++;S.cash+=d.v;S.earn+=d.v;S.rep=Math.min(100,S.rep+d.rep);S.docs=S.docs.filter(x=>x!=d);emit('done',d)}
/* rời bàn ra quầy minibar hoặc đi rửa tay; mỗi sàn một người mỗi lượt */
const free=k=>!KEYS.some(q=>floorOf(q)==floorOf(k)&&S.rooms[q].w.some(v=>v.st=='cup'));
function stroll(k,i,w){const wc=!!WC[floorOf(k)]&&Math.random()<.4,c=CUP[floorOf(k)],b=WC[floorOf(k)],pts=[...fromSeat(k,i),...(wc?[[gap(k),b[3]],[b[0]-b[2]*.75,b[3]],[b[0]+b[2]*.2,b[1]+WCZ]]:[[c[2],hall(LAY[k].z)],[c[2],c[3]]])];Object.assign(w,{st:'cup',wc,t:0,T:size(pts)/WALK,pts})}
/* người và hồ sơ chuyển động, chạy cả lúc nghỉ giữa quý */
function move(dt){
 for(const d of S.docs){if(d.st=='come'){d.t0+=dt;if(d.t0>=d.T)d.st='wait'}else if(d.st=='move'){d.t0+=dt;if(d.t0>=d.T){d.at=d.to;d.st='queue'}}}
 for(const c of [...S.cl]){const g=SITE[c.s];c.t+=dt;
  if(c.st=='in'&&c.t>=c.T)c.st='wait';
  else if(c.st=='wait'&&!doc(c.d))leave(c,[slot(c.s,c.n),[g.x-.42,g.hall],g.door]);
  else if(c.st=='go'&&c.t>=c.T){c.st='talk';c.t=0;c.T=WORK}
  else if(c.st=='talk'&&c.t>=c.T)leave(c,link([...c.pts].slice(-2).reverse(),[[g.x-.42,g.hall],g.door]));
  else if(c.st=='out'&&c.t>=c.T)S.cl=S.cl.filter(x=>x!=c)}
 for(const k of KEYS){const r=S.rooms[k];while(r.w.length<r.man)r.w.push({st:'sit',t:Math.random()*8});
  const que=S.docs.filter(d=>d.at==k&&d.st=='queue');
  r.w.forEach((w,i)=>{w.t+=dt;
   if(S.real&&shift(k,i,w))return;
   if(w.st=='cup'){if(w.t>=w.T*2+3){w.st='sit';w.t=0}}
   else if(w.st=='work'){const d=doc(w.d);if(!d){w.st='sit';w.t=0}else if(S.real){if(w.t>=w.T||d.at!=k){w.st='sit';w.t=-2-Math.random()*4;if(d.st=='work'){d.st='queue';S.docs.push(S.docs.splice(S.docs.indexOf(d),1)[0])}}}else if(w.t>=w.T){w.st='sit';w.t=0;d.i++;d.age=0;d.wi=i;if(d.i>=d.s.length)done(d);else if(r.sop)order(d,d.s[d.i][0]);else d.st='wait'}}
   if(w.st=='sit'&&!(S.real&&w.t<0)){const at=que.findIndex(d=>can(k,i,d));if(at>=0){const d=que.splice(at,1)[0];d.st='work';d.wi=i;Object.assign(w,{st:'work',d:d.id,t:0,T:WORK*(r.sop?.7:1)});emit('work',{k,d})}
    else if(w.t>9&&Math.random()<dt*.028&&free(k))stroll(k,i,w)}});
  const n=que.length;r.wait+=n*dt;r.all+=n*dt}
 if(S.auto)for(const d of S.docs)if(d.st=='wait'){d.age+=dt;if(d.age>.9){S.ok++;order(d,d.s[d.i][0])}}}
function tick(dt){S.t+=dt;
 while(S.plan.length&&S.t>=S.plan[0][0])spawn(S.plan.shift()[1]);
 move(dt);
 for(const d of [...S.docs])if(d.st=='wait'||d.st=='queue'){d.p-=dt;if(d.p<=0){S.docs=S.docs.filter(x=>x!=d);S.lost++;S.rep=Math.max(0,S.rep-8);emit('lost',d)}}
 if(S.t>=LEN||(S.t>20&&!S.plan.length&&!S.docs.length))emit('close')}
function openQ(){let l=[...Q[S.q].l];for(let i=1;i<S.year&&i<6;i++)l.push(l[(i*3+S.year)%Q[S.q].l.length]);if(S.q&&S.rep>=80)l.push(['fit',...(S.q%2?N:B)]);if(S.rep<40)l.pop();
 const g=Math.min(15,108/l.length);S.plan=l.map((x,i)=>[i?5+i*g:.2,x]);
 Object.assign(S,{t:0,on:true,ok0:S.ok,bad0:S.bad,done:0,lost:0});for(const k of KEYS)S.rooms[k].wait=0}
function closeQ(){S.on=false;const c=cost(),j=jam('wait'),jw=Math.round(S.rooms[j].wait),r={e:S.earn,c,d:S.done,l:S.lost,ok:S.ok-S.ok0,bad:S.bad-S.bad0,left:S.docs.length,j:jw>3?j:'',jw,q:S.q,y:S.year};
 S.cash-=c;S.earn=0;S.hist.push(r);return r}
function nextQ(){for(const d of S.docs)d.p=Math.max(d.p,30);S.q++;if(S.q>3){S.q=0;S.year++}}
/* tự đầu tư: chỉ chuẩn hóa quy trình; số người giữ đúng thực tế. Ưu tiên phòng tắc nhất, luôn giữ đủ chi phí quý sau */
function invest(){const got=[],next=Math.round(Q[(S.q+1)%4].c*(1+.2*(S.year-1+(S.q>2))))+60,by=[...KEYS].sort((a,b)=>S.rooms[b].wait-S.rooms[a].wait);
 for(let n=0;n<2;n++){const p=by.find(k=>!S.rooms[k].sop);if(!p||S.cash-COST.sop<next)break;S.cash-=COST.sop;S.rooms[p].sop=true;got.push(`chuẩn hóa ${R[p].n}`)}
 return got}
