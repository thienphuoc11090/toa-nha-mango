/* Giao diện: thanh số liệu, nhãn phòng, thẻ hồ sơ, hộp thoại, vòng lặp */
{
const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const NOTE=9,KEY='mango-toa-nha';let W3=null,hold=false,opening=6,drag=false;
const store={get(){try{return JSON.parse(localStorage.getItem(KEY))}catch{return null}},set(v){try{v?localStorage.setItem(KEY,JSON.stringify(v)):localStorage.removeItem(KEY)}catch{}}};
/* nhận cả ván lưu từ bản trước */
const load=o=>{const s=fresh();if(!o||!o.rooms)return s;for(const k of['year','q','cash','rep','ok','bad','hist','miss'])if(o[k]!=null)s[k]=o[k];for(const k of KEYS)if(o.rooms[k])Object.assign(s.rooms[k],{man:base(k),sop:!!o.rooms[k].sop,all:o.rooms[k].all||0});if(s.cash<0)return fresh();return s};

/* ---------- nhãn phòng ---------- */
const el={};$('#tags').innerHTML=KEYS.map(k=>`<button class="tag ${LAY[k].w>5?'wide':''}" id="r-${k}"><span>${R[k].tag||R[k].n}</span><b></b><i></i></button>`).join('');
$('#tags').insertAdjacentHTML('beforeend','<button class="tag wide" id="dep"><span>Khởi hành</span><b></b></button>');$('#dep').onclick=()=>depart();
for(const k of KEYS){el[k]=$('#r-'+k);el[k].onclick=()=>tap(k)}
const log=[];const say=(h,bad)=>{const s=$('#say');if(h&&log[0]!=h){log.unshift(h);log.length=Math.min(log.length,8);$('#log').innerHTML=log.slice(1).map(x=>`<li>${x}</li>`).join('')}s.innerHTML=h;s.className=bad?'bad':''};
function pop(k,t){if(!W3)return;const r=LAY[k],[x,y]=W3.view(r.x-1,2.6+r.y,r.z-.6),e=document.createElement('div');e.className='cash';e.textContent=t;e.style.left=x+'px';e.style.top=y+'px';$('#scene').append(e);e.animate([{opacity:1,marginTop:'0'},{opacity:1,marginTop:'-34px',offset:.75},{opacity:0,marginTop:'-46px'}],{duration:1700}).onfinish=()=>e.remove()}
emit=(t,x)=>{if(S.real)return;
 if(t=='done'){W3?.cheer(x.at);pop(x.at,x.v?'+'+fmt(x.v):'Uy tín +'+x.rep);if(S.auto)say(`<b>Hoàn tất:</b> ${x.t}${x.v?', thu '+fmt(x.v):', uy tín +'+x.rep}.`)}
 if(t=='work'&&S.auto&&x.d.id==S.sel)say(`<b>${R[x.k].n}:</b> ${x.d.s[x.d.i][2]}.`);
 if(t=='lost')say(`<b>${x.t}:</b> khách chờ quá lâu và đã bỏ đi. Uy tín giảm 8.`,1);
 if(t=='close')endQuarter()};

/* ---------- tự chơi: chạm phòng ---------- */
function tap(k){if(S.real){roomJobs(k);return}if(S.auto||!S.on){info(k);return}const d=doc(S.sel);if(!d||d.st!='wait'){info(k);return}
 const st=d.s[d.i];if(st[0]==k){S.ok++;order(d,k);S.sel=0;say(`<b>${R[k].n}:</b> ${st[2]}.`)}
 else{S.bad++;d.try++;d.p-=5;S.rep=Math.max(0,S.rep-2);const key=d.t+'|'+d.i;S.miss[key]=S.miss[key]||{t:d.t,a:st[2],k:st[0],n:0};S.miss[key].n++;let m=R[k].no;
  if(k=='kt'&&/duyệt/i.test(st[2]))m='Chưa tới bước của Kế toán. Chương trình cần được xem lại trước.';
  if(k=='gd'&&/^Ký/.test(st[2]))m='Việc này văn phòng phụ trách lo được, không cần qua tôi.';
  if((k=='tr'||k=='tg')&&st[0]==(k=='tr'?'tg':'tr'))m=`Hồ sơ này thuộc nhánh của ${R[st[0]].n}.`;
  say(`<b>${R[k].n}:</b> ${m}${d.try>1?' Phòng đúng đang sáng vàng.':''}`,1)}view()}

/* ---------- hiển thị ---------- */
const memo={},put=(k,h,f)=>{if(memo[k]!==h){memo[k]=h;f(h)}};
const low=t=>t[0].toLowerCase()+t.slice(1);
const state=d=>{const n=d.s[d.i]&&R[d.s[d.i][0]].n;return d.st=='come'?(d.walk?'Khách đang tới văn phòng.':'Khách gửi yêu cầu trực tuyến.'):d.st=='move'?`Hệ thống đang gửi tới ${R[d.to].n}.`:d.st=='queue'?`Xếp hàng ở ${R[d.at].n}.`:d.st=='work'?`${n}: ${low(d.s[d.i][2])}.`:`Bước tiếp: ${low(d.s[d.i][2])}.`};
function view(){if(S.real)return viewReal();let L=S.docs;
 if(S.auto){if(!doc(S.sel)){const l=L[L.length-1];S.sel=l?l.id:0}}
 else{L=L.filter(d=>d.st=='wait');const c=doc(S.sel);if(!c||c.st!='wait'){const f=[...L].sort((a,b)=>a.p-b.p)[0];S.sel=f?f.id:0}}
 const d=doc(S.sel),man=!S.auto&&d;
 put('q',S.year+'.'+S.q,()=>{$('#qn').textContent='Quý '+(S.q+1);$('#yr').hidden=S.year<2;$('#yr b').textContent=S.year;$('#app').dataset.q=S.q+1;W3?.season(S.q)});
 $('#clock i').style.width=Math.min(100,100*S.t/LEN)+'%';
 put('k1',S.cash,()=>$('#k1').textContent=fmt(S.cash));put('k2',Math.round(S.rep),v=>$('#k2').textContent=v);put('k3',S.hist.reduce((a,h)=>a+h.d,0)+(S.on?S.done:0),v=>$('#k3').textContent=v);
 put('tray',S.auto+L.map(x=>x.id+(x.id==S.sel?'*':'')+(x.p<18)).join(),()=>{$('#tray').innerHTML=L.length?L.map(x=>`<button data-i="${x.id}" aria-pressed="${x.id==S.sel}" class="${x.p<18?'hurry':''}">${x.t}<i></i></button>`).join(''):`<p>${S.docs.length?'Các phòng đang xử lý, chưa có hồ sơ chờ bạn.':'Đang chờ khách mới…'}</p>`;const a=$('#tray [aria-pressed=true]');if(a)$('#tray').scrollLeft=a.offsetLeft-12});
 for(const b of $('#tray').querySelectorAll('button')){const x=doc(b.dataset.i);if(x)b.lastChild.style.width=Math.max(0,100*x.p/x.pm)+'%'}
 put('card',d?[d.id,d.i,S.auto?d.st:'',S.auto].join():'0',()=>{$('#card').innerHTML=d?`<h2>${d.t}<span>${d.v?'+'+fmt(d.v):'Uy tín +'+d.rep}</span></h2><p>${S.auto?state(d):d.s[d.i][1]}</p><div id="steps">${d.s.map((s,i)=>i<d.i?`<span class="d">${R[s[0]].n}</span>`:i==d.i?`<span class="n">${S.auto?R[s[0]].n:'Bước '+(i+1)+': chạm vào phòng nào?'}</span>`:S.auto?`<span>${R[s[0]].n}</span>`:'').join('')}</div>`:`<h2>Chưa có hồ sơ</h2><p>Chạm vào một phòng để xem nhiệm vụ của phòng đó.</p>`});
 const aim=man&&(S.tut&&S.id==1||d.try>1)?d.s[d.i][0]:null;
 for(const k of KEYS){const r=S.rooms[k],n=S.docs.filter(x=>x.at==k&&x.st=='queue').length,w=r.w.find(w=>w.st=='work');
  put('t'+k,n+'.'+r.sop,()=>{el[k].querySelector('b').innerHTML=n?`<em>${n} chờ</em>`:'';el[k].classList.toggle('sop',r.sop)});el[k].lastChild.style.width=w?100*w.t/w.T+'%':0;put('a'+k,aim==k,v=>el[k].classList.toggle('aim',v))}
 put('sp',S.sp,v=>$('#speed').textContent=v+'×');put('pa',S.pause,v=>$('#pause').setAttribute('aria-pressed',v));put('au',S.auto,v=>$('#auto').setAttribute('aria-pressed',v));
 return aim}
function tags(){for(const k of KEYS){const r=LAY[k],[x,y]=W3.view(r.x,r.y+(W3.O.mode=='doc'?1.75:1.35),r.z-1.6);el[k].style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`}
 const d=doc(S.sel),near=W3.O.mode=='doc',h=d&&W3.where(d),b=$('#bub'),mv=h&&(h[3]||!d.at);b.hidden=!h||!!S.note||!near;b.className='';
 for(const k of KEYS)put('n'+k,!!d&&!near&&d.at==k&&d.st!='move',v=>el[k].classList.toggle('now',v));
 if(!b.hidden){const t=d.st=='come'||d.st=='wait'&&!d.at?d.t:d.st=='move'?'Gửi tới '+R[d.to].n:d.st=='work'?d.s[d.i][2]:S.real?d.job.warn[0]||d.job.st:d.st=='queue'?'Đang chờ tới lượt':S.auto?'Xong, gửi bước tiếp':'Xong. Gửi cho ai?';put('bub',t,v=>b.textContent=v);const[x,y]=W3.view(h[0],h[1],h[2]),w=b.offsetWidth/2,W=$('#scene').clientWidth;b.style.transform=`translate(${Math.max(w+6,Math.min(W-w-6,x)).toFixed(1)}px,${(Math.max(b.offsetHeight+14,y)-9).toFixed(1)}px) translate(-50%,-100%)`}
 {const[x,y]=W3.boardAt();$('#dep').style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`}
 {const[x,y]=W3.view(CLOUD[0],CLOUD[1]-.5,CLOUD[2]);const s=$('#sys'),w=s.offsetWidth/2+5;s.style.transform=`translate(${Math.max(w,Math.min($('#scene').clientWidth-w,x)).toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,0)`}
 put('mode',W3.O.mode,v=>{$('#scene').classList.toggle('near',v=='doc');$('#sys').hidden=v!='all'&&v!='doc';$('#dep').hidden=v!='all'&&v!='N';for(const k of KEYS)el[k].hidden=v!='all'&&v!='doc'&&LAY[k].s!=v;for(const q of $('#cam').children)q.setAttribute('aria-pressed',q.dataset.m==v)})}
$('#tray').onclick=e=>{const b=e.target.closest('button');if(b){S.sel=+b.dataset.i;if(S.real&&W3&&W3.O.mode!='all'){W3.O.mode='doc'}view()}};
$('#pause').onclick=()=>{if(S.real)return;S.pause=!S.pause;view()};
$('#speed').onclick=()=>{S.sp=S.sp==1?2:S.sp==2?4:1;view()};
$('#cam').onclick=e=>{const q=e.target.closest('button');if(!q||!W3)return;opening=0;W3.O.mode=q.dataset.m;W3.O.zoom=1;W3.O.spin=0};
$('#auto').onclick=()=>{S.auto=!S.auto;S.sel=0;S.tut=!S.auto;say(S.auto?'Công ty tự vận hành theo đúng quy trình.':'Giờ bạn điều hành: đọc tình huống rồi chạm vào phòng phụ trách bước tiếp theo.');if(!S.auto){opening=0;W3&&(W3.O.mode='all')}view()};

/* ---------- xoay, phóng to ---------- */
{const pt=new Map();let sx=0,sy=0,far=0,pin=0;const c=$('#cv');
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size==1){sx=e.clientX;sy=e.clientY;far=0}pin=0};
 c.onpointermove=e=>{const p=pt.get(e.pointerId);if(!p||!W3)return;const O=W3.O;if(pt.size==1){const dx=e.clientX-p[0];far=Math.max(far,Math.hypot(e.clientX-sx,e.clientY-sy));if(far>8)O.spin=Math.max(-1.1,Math.min(1.1,(O.spin||0)-dx*.006))}
  pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size==2){const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pin)O.zoom=Math.max(.8,Math.min(3,O.zoom*d/pin));pin=d;far=99}};
 c.onpointerup=c.onpointercancel=e=>{const one=pt.size==1;pt.delete(e.pointerId);pin=0;if(one&&far<9&&e.type=='pointerup'&&W3){const b=c.getBoundingClientRect(),X=e.clientX-b.left,Y=e.clientY-b.top;if((W3.O.mode=='all'||W3.O.mode=='N')&&W3.onBoard(X,Y)){depart();return}const k=W3.pick(X,Y);if(k)tap(k)}};
 c.addEventListener('wheel',e=>{e.preventDefault();if(W3)W3.O.zoom=Math.max(.8,Math.min(3,W3.O.zoom*Math.exp(-e.deltaY*.0012)))},{passive:false})}

/* ---------- cuối quý ---------- */
function endQuarter(){const r=closeQ();
 if(S.cash<0&&S.auto){S.cash=0}
 if(!S.auto){manualEnd(r);return}
 const got=invest(),yr=r.q==3,net=r.e-r.c,ys=S.hist.filter(h=>h.y==r.y).reduce((a,h)=>a+h.e-h.c,0);S.note={t:NOTE};
 $('#note').innerHTML=`<h2>Báo cáo Quý ${r.q+1}${r.y>1||yr?', năm '+r.y:''}</h2><p>${r.d} hồ sơ xong${r.l?`, ${r.l} khách bỏ đi`:''}. Lãi gộp ${fmt(r.e)}, chi phí ${fmt(r.c)}, <b>lãi ròng ${fmt(net)}</b>.${yr?` Cả năm lãi ròng <b>${fmt(ys)}</b>.`:''}</p>${r.j?`<p>Phòng tắc nhất: <b>${R[r.j].n}</b>, hồ sơ xếp hàng ${r.jw} giây.</p>`:''}<p>${got.length?'Công ty đầu tư: '+got.join(', ')+'.':'Quý này công ty giữ tiền, chưa đầu tư thêm.'}</p><button id="nx">Sang quý sau</button><i></i>`;$('#note').hidden=false;$('#nx').onclick=after;view()}
function after(){if(!S.note)return;S.note=null;$('#note').hidden=true;nextQ();openQ();store.set({...S,docs:[],cl:[]});say(`<b>Quý ${S.q+1}:</b> ${Q[S.q].h}. ${Q[S.q].p}`);view()}

/* ---------- hộp thoại ---------- */
const dlg=$('#dlg');let lock=false;dlg.addEventListener('cancel',e=>{if(lock)e.preventDefault()});dlg.addEventListener('close',()=>{hold=dlg.open});
function open(h,l=true){lock=l;hold=true;dlg.firstElementChild.innerHTML=h;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
const shut=()=>dlg.close(),flow=a=>`<div class="flow">${a.map(x=>`<span>${x}</span>`).join('›')}</div>`,duties=k=>`<ul>${R[k].d.map(x=>`<li>${x}</li>`).join('')}</ul>`;
function info(k){const r=S.rooms[k];open(`<h1>${R[k].n}</h1>${duties(k)}<p><small>Trong game: ${r.man} người, ${placeOf(k)}${r.sop?', đã chuẩn hóa quy trình':''}.</small></p><button class="go" id="x">Quay lại</button>`,false);$('#x').onclick=shut}
$('#book').onclick=()=>{if(S.real){realBook();return}open(`<div class="bk"><h1>Sổ tay</h1><p><b>Tự chạy:</b> công ty tự nhận khách, hệ thống gửi hồ sơ đúng quy trình, cuối quý tự báo cáo và đầu tư. Tắt nút này để tự điều hành: chạm vào phòng phụ trách bước tiếp theo.</p><p><b>Xem:</b> kéo để xoay, chụm hai ngón để phóng to, bấm tên văn phòng hoặc “Theo hồ sơ” để nhìn gần. Thẻ sáng bay giữa các phòng là hồ sơ số truyền qua hệ thống đặt chỗ, không có giấy tờ. Nhãn phòng màu xanh là phòng đã chuẩn hóa quy trình.</p>
<h2>Nhiệm vụ từng phòng</h2>${KEYS.map(k=>`<details><summary>${R[k].n}</summary>${duties(k)}</details>`).join('')}<p><small>Quy trình trong game đã giản lược, không phải quy trình nội bộ của công ty. Khách hàng, số tiền và thời gian là số liệu giả lập, khoảng cách các văn phòng không theo tỷ lệ. Nhân vật là hình minh họa, không mô phỏng ngoại hình người thật.</small></p><button class="go" id="x">Đóng sổ tay</button><button class="alt" id="re">Chạy lại từ Quý 1, năm 1</button></div>`,false);$('#x').onclick=shut;$('#re').onclick=()=>{store.set(null);const a=S.auto;S=fresh();S.auto=a;$('#note').hidden=true;openQ();shut();view()}};
/* tự chơi: báo cáo, mua sắm, tổng kết */
function manualEnd(r){const rep=`<div class="fig"><div>Lãi gộp<b>${fmt(r.e)}</b></div><div>Chi phí<b>${fmt(r.c)}</b></div><div>Lãi ròng<b>${fmt(r.e-r.c)}</b></div><div>Quỹ còn lại<b>${fmt(S.cash)}</b></div><div>Hồ sơ xong<b>${r.d}</b></div><div>Khách bỏ đi<b>${r.l}</b></div></div><p>Chuyển đúng ${r.ok}/${r.ok+r.bad} lần.${r.left?` ${r.left} hồ sơ dở dang chuyển sang quý sau.`:''}${r.j?` Phòng tắc nhất: <b>${R[r.j].n}</b>, hồ sơ xếp hàng ${r.jw} giây.`:''}</p>`;
 S.tut=false;if(S.cash<0||r.q==3)yearEnd(rep,r);else{nextQ();shop(rep,r.j)}}
function shop(rep,j,ok){store.set({...S,docs:[],cl:[]});
 open(`<h1>Báo cáo Quý ${S.q||4}</h1>${rep}<h2>Đầu tư cho quý sau, quỹ ${fmt(S.cash)}</h2><p><b>Chuẩn hóa</b> (${COST.sop} tr): phòng làm nhanh hơn và tự chuyển hồ sơ sang bước tiếp theo. Số nhân sự giữ đúng như thực tế.</p>
 <div class="shop">${[...KEYS].sort((a,b)=>(b==j)-(a==j)).map(k=>{const r=S.rooms[k];return`<div class="${k==j?'jam':''}"><span><b>${R[k].n}</b>${k==j?'<em>Tắc nhất quý vừa rồi</em>':''}</span><button data-b="sop" data-k="${k}" ${r.sop||S.cash<COST.sop?'disabled':''}>${r.sop?'Đã chuẩn hóa':'Chuẩn hóa'}</button></div>`}).join('')}</div>
 <p><small>Giữ lại đủ quỹ: chi phí cố định Quý ${S.q+1} là ${fmt(cost())}. Quỹ âm cuối quý là thua.</small></p><p><b>Quý ${S.q+1}: ${Q[S.q].h}.</b> ${Q[S.q].p}</p><button class="go" id="x">Mở cửa Quý ${S.q+1}</button>`);
 dlg.querySelector('.shop').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const y=dlg.scrollTop,r=S.rooms[b.dataset.k];S.cash-=COST[b.dataset.b];r.sop=true;view();shop(rep,j);dlg.scrollTop=y};
 $('#x').onclick=()=>{store.set({...S,docs:[],cl:[]});openQ();say('');shut();view()}}
function yearEnd(rep,r){const a=acc(),win=S.cash>=0,net=S.hist.filter(h=>h.y==r.y).reduce((x,h)=>x+h.e-h.c,0),m=Object.values(S.miss).sort((x,y)=>y.n-x.n).slice(0,4);
 open(`<h1>${win?a>=90?'Điều hành chuẩn quy trình':'Khép lại năm '+r.y:'Hết tiền'}</h1><p>${win?`Quỹ <b>${fmt(S.cash)}</b>, lãi ròng cả năm <b>${fmt(net)}</b>, uy tín <b>${Math.round(S.rep)}</b>, đúng quy trình <b>${a}%</b>.`:`Quỹ không đủ trả chi phí cố định Quý ${r.q+1}. Lần sau hãy giữ lại tiền trước khi đầu tư.`}</p>${rep}${m.length?`<h2>Những bước hay chuyển nhầm</h2><ul>${m.map(x=>`<li>${x.t}, bước “${x.a}”: thuộc <b>${R[x.k].n}</b> (nhầm ${x.n} lần)</li>`).join('')}</ul>`:'<p>Bạn không chuyển nhầm bước nào.</p>'}${win?`<button class="go" id="x">Sang năm ${r.y+1}</button>`:''}<button class="${win?'alt':'go'}" id="re">Chơi lại từ đầu</button>`);
 if(win)$('#x').onclick=()=>{nextQ();shop(rep,r.j)};$('#re').onclick=()=>{store.set(null);S=fresh();S.auto=false;S.tut=true;openQ();shut();view()}}

/* ---------- bảng khởi hành ---------- */
const DEMO=['Nha Trang','Đà Lạt','Phú Quốc','Hội An','Hạ Long'],TC={'Đang đi':'#7fd3ff','Hôm nay':'#ffb71b','Ngày mai':'#ffb71b'};let tours=null;
function boardData(){const l=S.real?tours?tours.list:[]:null;put('bd',S.real+JSON.stringify([l,tours&&tours.at]),()=>{$('#dep b').innerHTML=l&&l.length?`<em class="ok">${l.length}</em>`:'';
 W3?.board(l?l.slice(0,5).map(t=>[dshow(t.go),t.tour,'',t.st,TC[t.st]]):DEMO.map(t=>['--/--',t,'','Minh họa','#8fa9a5']),!l?'Số giả lập':!tours?'Chưa đọc được lịch':l.length>5?`5 trong ${l.length} tour`:l.length+' tour')})}
function depart(){const l=S.real?tours?tours.list:[]:null;open(`<h1>Lịch khởi hành</h1>${!l?'<p>Đang ở chế độ giả lập nên bảng chỉ minh họa. Bấm <b>Việc thật</b> để xem lịch thật từ CRM.</p>':!tours?'<p>Chưa đọc được lịch từ CRM. Bấm Làm mới để thử lại.</p>':`<p>${l.length?l.length+' tour sắp đi hoặc đang đi.':'Không có tour nào sắp đi.'} Theo CRM, lấy lúc ${esc(tours.at.slice(11))} ngày ${esc(tours.at.slice(0,5))}.${tours.old!=null&&tours.old<today()?' <b>Số này chưa cập nhật hôm nay.</b>':''}</p><div class="dep">${l.map(t=>`<div><b>${dshow(t.go)}</b><span>${esc(t.tour)}<small>${[esc(t.kind),t.back>t.go&&'về '+dshow(t.back),t.in>1&&`còn ${t.in} ngày`].filter(Boolean).join(' · ')}</small></span><i class="${t.st=='Đang đi'?'g':t.in<2?'w':''}">${t.st}</i></div>`).join('')}</div>`}<button class="go" id="x">Quay lại</button>`,false);$('#x').onclick=shut}

/* ---------- việc thật ---------- */
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const web=/\.workers\.dev$/.test(location.hostname),MODE='mango-che-do';let sim=null,src=null,raw={},got=null,at=0,off=[],busy=false,poll=0;
const mode={get(){try{return localStorage.getItem(MODE)}catch{return null}},set(v){try{localStorage.setItem(MODE,v)}catch{}}};
const RANGE={d:"'Báo cáo tuần'!A3:X2000",m:"'MG Event'!A3:J500",k:'A1:F200'},GS='Google Sheets',GT='get_values';
const clean=()=>{for(const k in memo)delete memo[k];$('#log').innerHTML='';log.length=0;for(const k of KEYS){el[k].classList.remove('sop','aim','now','al');el[k].querySelector('b').innerHTML='';el[k].lastChild.style.width=0}};
function enterReal(){if(S.real)return;sim=S;S=freshReal();got=tours=null;raw={};at=0;opening=0;mode.set('that');$('#note').hidden=true;clean();$('#app').classList.add('real');$('#real').textContent='Giả lập';$('#sys').textContent='App báo cáo';if(W3)W3.O.mode='all';say('Đang mở sheet báo cáo giao dịch…');view();listen()}
function leaveReal(){if(!S.real)return;stop();mode.set('gia');S=sim;sim=null;clean();$('#app').classList.remove('real');$('#real').textContent='Việc thật';$('#sys').textContent='Hệ thống đặt chỗ';$('#note').hidden=!S.note;say('Đang chạy số giả lập.');view()}
function stop(){for(const f of off)f();off=[];clearInterval(poll)}
const rowsOf=p=>{if(typeof p=='string')p=JSON.parse(p);if(p&&p.values===undefined&&p.range===undefined)throw{code:'shape'};return p.values||[]};
function take(k,rows,t){if(!S.real)return;if(k=='k'){tours=readTours(rows);return}raw[k]=rows;if(k=='d')at=t||Date.now();if(!raw.d)return;got=readJobs(raw.d,raw.m);const mv=syncJobs(got.open).filter(j=>!j.mg);brief();if(mv.length){say(mv.slice(0,2).map(j=>`<b>${esc(j.name)}</b>: ${esc(low(j.st))}, đã chuyển thông tin sang ${R[j.k].n}.`).join(' ')+(mv.length>2?` Và ${mv.length-2} hồ sơ khác.`:''));turnT=setTimeout(brief,2e4)}view()}
let turnT=0;function brief(){if(!S.real||!got)return;clearTimeout(turnT);const w=got.open.filter(j=>j.warn.length);say(got.open.some(j=>!j.done)||w.length?w.length?`<b>${w.length} việc cần thúc.</b> Gấp nhất: ${esc(w[0].name)}, ${esc(low(w[0].warn[0]))}.`:'Không có việc nào quá hạn hay chờ quá lâu.':'Sheet chưa có giao dịch nào đang mở.',w.length>0);
 $('#log').innerHTML=w.slice(1,9).map(j=>`<li><b>${esc(j.name)}</b>${j.sale?' ('+esc(j.sale)+')':''}: ${esc(low(j.warn[0]))}</li>`).join('')}
const WHY={consent_required:'Claude đang chờ anh cho phép game đọc Google Sheets. Bấm Cho phép, rồi bấm Làm mới.',approval_required:'Game chưa được phép đọc Google Sheets. Bấm Làm mới để được hỏi lại.',not_granted:'Game chưa được phép đọc Google Sheets.',server_not_connected:'Tài khoản Claude này chưa nối Google Sheets.',needs_reauth:'Google Sheets cần đăng nhập lại trong phần kết nối của Claude.',rate_limited:'Google đang giới hạn lượt đọc. Chờ một phút rồi bấm Làm mới.',tool_error:'Google không cho đọc sheet này. Kiểm tra quyền xem của tài khoản.',none:'Chưa xem được việc thật ở đây.',shape:'Sheet trả về dữ liệu lạ, chưa đọc được.'};
const DENY=['consent_required','approval_required','not_granted','needs_reauth','user_changed'];
function fail(e){if(!S.real)return;const c=e&&e.code;if(DENY.includes(c)){raw={};got=tours=null;at=0;syncJobs([])}say((WHY[c]||'Chưa đọc được sheet. Bấm Làm mới để thử lại.')+(at?' Đang hiện số lúc '+clock(at)+'.':''),1);view()}
const clock=t=>new Date(t).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'});
async function listen(){stop();
 if(web){await pull();poll=setInterval(()=>{if(!document.hidden)pull()},3e5);return}
 try{src=src||await window.claude?.use?.('mcp')}catch{src=null}
 if(!S.real)return;if(!src){fail({code:'none'});return}
 for(const k of['d','m','k'])off.push(src.watchTool(GS,GT,{spreadsheetId:k=='k'?CRM_ID:SHEET_ID,range:RANGE[k]},ev=>{if(ev.type=='error'){if(k=='d')fail(ev.error);return}try{take(k,rowsOf(ev.result.payload),ev.result.cache?.storedAt)}catch(x){if(k=='d')fail(x.code?x:{code:'shape'})}},{refetchInterval:3e5,cache:{staleTime:6e4}}))}
/* bản web: máy chủ chỉ trả số khi đã nhập đúng mã */
async function pull(){try{const r=await fetch('/api/viec',{cache:'no-store'});if(r.status==401){syncJobs([]);got=tours=null;raw={};at=0;view();login();return}if(!r.ok)throw{};const j=await r.json();raw.m=j.m||[];take('k',j.k);if(j.phong)Object.assign(ROOM_OF,j.phong);take('d',j.d||[])}catch(e){fail(e)}}
function login(bad){open(`<h1>Việc thật của công ty</h1><p>Phần này chỉ dành cho người trong công ty.${bad?` <b>${bad}</b>`:''}</p><form id="lf"><label for="ma">Mã vào</label><input id="ma" type="password" autocomplete="current-password" required><button class="go">Vào xem</button></form><button class="alt" id="x">Quay lại số giả lập</button>`,false);
 $('#x').onclick=()=>{shut();leaveReal()};$('#lf').onsubmit=async e=>{e.preventDefault();try{const r=await fetch('/api/vao',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({ma:$('#ma').value})});if(r.ok){shut();pull()}else login(r.status==429?'Nhập sai nhiều lần, chờ một phút rồi thử lại.':'Mã chưa đúng.')}catch{login('Mất mạng, thử lại sau.')}}}
$('#rf').onclick=async()=>{if(busy)return;busy=true;say('Đang đọc lại sheet…');try{if(web)await pull();else if(src&&at)await src.invalidate(GS,GT);else await listen()}catch(e){fail(e)}busy=false};
$('#real').onclick=()=>S.real?leaveReal():enterReal();
const jobLine=j=>[j.sale,j.tour||j.kind,j.pax&&j.pax+' khách',j.go!=null&&'đi '+dshow(j.go)].filter(Boolean).map(esc).join(' · ');
/* thông tin bàn giao sang Điều hành, Kế toán */
const handoff=j=>{if(j.mg||!j.i)return'';const a=(j.i==1?[j.back!=null&&'Về '+dshow(j.back),j.owe>0&&'Còn phải thu '+vnd(j.owe),j.due!=null&&'Hạn thu '+dshow(j.due)]:[j.owe>0?'Còn phải thu '+vnd(j.owe):j.owe===0&&'Đã thu đủ',j.owe>0&&j.due!=null&&'Hạn thu '+dshow(j.due),j.back!=null&&'Về '+dshow(j.back)]).filter(Boolean);
 return`<p class="sm"><b>${j.i==1?'Bàn giao Điều hành':'Bàn giao Kế toán'}:</b> ${esc(a.join(' · ')||'chưa có thông tin')}</p>${j.miss.length?`<p class="sm">Còn thiếu: ${esc(j.miss.join(', '))}. ${j.sale?esc(j.sale)+' bổ sung':'Sale bổ sung'} giúp.</p>`:''}`};
let was='';const TURN={pre:'Văn phòng mở cửa lúc 7:30.',am:'Mọi người bắt đầu làm việc.',lunch:'Ăn cơm và nghỉ ngơi tới 13:30.',pm:'Mọi người làm việc lại, tới 17:00.',post:'Mọi người ra về. Hồ sơ còn lại chờ sáng mai.'};
const turnText=ph=>{const d=today(),n=openDay(d);return ph=='off'?`Văn phòng mở lại 7:30 ${dayName(n)}.`:ph=='post'&&n>d+1?`Mọi người ra về. Văn phòng mở lại 7:30 ${dayName(n)}.`:TURN[ph]};
function viewReal(){const J=[...S.docs].sort((a,b)=>(b.job.warn.length>0)-(a.job.warn.length>0)||(b.job.wait||0)-(a.job.wait||0)||a.id-b.id);if(!doc(S.sel))S.sel=J.length?J[0].id:0;const d=doc(S.sel),j=d&&d.job,w=J.filter(x=>x.job.warn.length).length;
 const now=vnMin(),ph=phase(now),pn=phaseName(ph),hm=pad(Math.floor(now/60))+':'+pad(Math.floor(now%60));put('q','real',()=>{$('#app').dataset.q=1;was=pn});put('hm',hm,()=>{$('#qn').textContent=hm;W3?.daylight(now)});
 if(was!=pn){was=pn;const s=$('#say');s.innerHTML=`<b>${hm}, ${low(pn)}.</b> ${turnText(ph)}`;s.className='';clearTimeout(turnT);turnT=setTimeout(brief,2e4)}
 put('fr',at+pn,()=>$('#fresh').innerHTML=`<b>${pn}</b><br>${at?'Số lúc '+clock(at):'Chưa có số'}`);
 put('k4',J.filter(x=>!x.job.done).length,v=>$('#k4').textContent=v);put('k5',w,v=>$('#k5').textContent=v);put('k6',got?got.signed:'',v=>$('#k6').textContent=v===''?'–':v);
 put('tray',J.map(x=>x.id+x.t+(x.id==S.sel?'*':'')+x.job.warn.length).join('|')+at,()=>{$('#tray').innerHTML=J.length?J.map(x=>`<button data-i="${x.id}" aria-pressed="${x.id==S.sel}" class="${x.job.warn.length?'hurry':''}">${esc(x.t)}<i style="width:100%"></i></button>`).join(''):`<p>${at?'Không có việc nào đang mở.':'Chưa có dữ liệu.'}</p>`;const a=$('#tray [aria-pressed=true]');if(a)$('#tray').scrollLeft=a.offsetLeft-12});
 put('card',d?JSON.stringify([d.id,j]):'0'+at,()=>{$('#card').innerHTML=d?`<h2><u>${esc(j.name)}</u><span>${esc(vnd(j.rev))}</span></h2>${j.warn.map(x=>`<p class="al">${esc(x)}</p>`).join('')}<p>${esc(j.st)}${j.wait!=null&&!j.i?`, ${j.wait?j.wait+' ngày':'hôm nay'}`:''}. ${R[j.k].n} đang giữ.</p><div id="steps">${d.s.map((s,i)=>`<span class="${i<j.i?'d':i==j.i?'n':''}">${s[2]}</span>`).join('')}</div><p class="sm">${jobLine(j)}</p>${handoff(j)}${j.note?`<p class="sm">Ghi chú: ${esc(j.note)}</p>`:''}`:`<h2>${at?'Bàn đang trống':'Chưa có số'}</h2><p>${at?'Sale nhập giao dịch vào app báo cáo thì hồ sơ sẽ hiện ở đây.':'Bấm Làm mới để đọc sheet báo cáo giao dịch.'}</p>`});
 for(const k of KEYS){const l=J.filter(x=>(x.to||x.at||x.s[x.i][0])==k),a=l.filter(x=>x.job.warn.length).length;put('t'+k,l.length+'.'+a,()=>{el[k].querySelector('b').innerHTML=l.length?`<em class="${a?'':'ok'}">${l.length}</em>`:''})}
 put('sp',1,()=>{});return null}
const NODATA={tr:'VP Buôn Ma Thuột chưa nhập giao dịch vào app báo cáo.',vs:'ME Visa chưa có mục riêng trong app báo cáo giao dịch.',tt:'Truyền thông chưa có số liệu trong app báo cáo giao dịch.'};
function roomJobs(k){const l=S.docs.filter(d=>d.job.k==k);open(`<h1>${R[k].n}</h1>${l.length?`<p>${l.length} hồ sơ ở phòng này.</p><div class="jobs">${l.map(d=>`<button data-i="${d.id}" class="${d.job.warn.length?'al':''}"><b>${esc(d.t)}</b><span>${esc(d.job.warn[0]||d.job.st)}</span><small>${jobLine(d.job)}${d.job.miss&&d.job.miss.length?'<br>Còn thiếu: '+esc(d.job.miss.join(', ')):''}</small></button>`).join('')}</div>`:`<p>${at?NODATA[k]||'Không có việc nào đang mở.':'Chưa đọc được sheet.'}</p>`}<details><summary>Nhiệm vụ của phòng</summary>${duties(k)}</details><button class="go" id="x">Quay lại</button>`,false);
 $('#x').onclick=shut;const b=dlg.querySelector('.jobs');if(b)b.onclick=e=>{const q=e.target.closest('button');if(q){S.sel=+q.dataset.i;shut();view()}}}
function realBook(){open(`<div class="bk"><h1>Cách đọc việc thật</h1><p>Mỗi hồ sơ trên bàn là một dòng đang mở trong sheet báo cáo giao dịch. Game chỉ đọc, không sửa sheet. Số tự cập nhật mỗi 5 phút khi đang mở trang.</p><h2>Giờ làm việc</h2><p>Đồng hồ góc trên là giờ Việt Nam.</p><ul><li><b>7:30 đến 12:00:</b> ca sáng. Mọi người tới từ khoảng 7:20.</li><li><b>12:00 đến 13:30:</b> ăn cơm, rồi nghỉ ngơi.</li><li><b>13:30 đến 17:00:</b> ca chiều, sau đó ra về.</li><li><b>Thứ 7, Chủ nhật:</b> nghỉ.</li></ul><h2>Nghỉ lễ năm 2027</h2><ul>${HOL.map(h=>`<li><b>${dshow(h[0])}${h[1]>h[0]?' đến '+dshow(h[1]):''}:</b> ${h[2]}</li>`).join('')}</ul><p><small>Theo lịch nhà nước. Lịch năm 2028 sẽ thêm khi có thông báo.</small></p><p><small>Nhân vật đi lại theo giờ quy định, không phải chấm công từng người.</small></p><h2>Hồ sơ nằm ở đâu</h2><ul><li><b>Đã báo giá, đang thương lượng:</b> phòng của sale phụ trách.</li><li><b>Đã cọc:</b> thông tin chuyển sang Điều hành, kể cả sự kiện.</li><li><b>Đã đi tour, hoàn tất:</b> chuyển sang Kế toán. Hồ sơ hoàn tất rời bàn 7 ngày sau ngày về, còn phải thu thì ở lại tới khi thu đủ.</li><li><b>Mất:</b> rời khỏi bàn.</li></ul><h2>Bảng Khởi hành</h2><p>Lấy từ CRM, mục Điều hành, Lịch khởi hành: Tour GIT, Tour FIT và LandTour/Combo chưa về. Không lấy vé máy bay, phòng khách sạn, visa và đơn lẻ. Giao dịch chưa chốt nằm ở hồ sơ trên bàn, không lên bảng này. Bảng ghi rõ lúc lấy số gần nhất.</p><h2>Khi nào báo đỏ</h2><ul><li>Báo giá quá 7 ngày chưa chốt, hoặc còn dưới 14 ngày là đi mà chưa chốt.</li><li>Tour đi trong 7 ngày tới mà khách còn nợ, hoặc đã quá hạn thu.</li><li>Tour đã về mà chưa đổi trạng thái, hoặc đã qua ngày đi mà chưa chốt.</li><li>MG Event liên hệ hoặc gặp quá 14 ngày mà chưa sang bước tiếp.</li></ul><p><small>Số giao dịch ký tháng này tính theo Ngày ký. Dòng nào trống Ngày ký thì tạm tính theo ngày báo giá.</small></p><button class="go" id="x">Đóng</button></div>`,false);$('#x').onclick=shut}
async function startReal(){if(web){let on=false;try{on=(await(await fetch('/api/san-sang')).json()).on}catch{}if(!on)return;$('#real').hidden=false;if(mode.get()=='that')enterReal()}else if(window.claude?.use){$('#real').hidden=false;if(mode.get()!='gia')enterReal()}}

/* ---------- vòng lặp ---------- */
let last=0;
function step(real){const dt=S.pause||hold?0:real*S.sp;
 if(dt){let n=dt;while(n>1e-6){const h=Math.min(.05,n);n-=h;if(S.on)tick(h);else move(h)}
  if(S.note){S.note.t-=real*S.sp;const b=$('#note>i');if(b)b.style.width=100*(1-S.note.t/NOTE)+'%';if(S.note.t<=0)after()}
  if(opening>0){opening-=real;if(opening<=0&&W3)W3.O.mode='all'}}
 const aim=view();boardData();if(W3){W3.frame(real,dt,aim,doc(S.sel));tags()}}
function loop(n){const r=Math.min(.1,(n-last)/1000||0);last=n;if(!window.mango.stop)step(r);requestAnimationFrame(loop)}
function boot(d){S=d&&d.v==5?d:load(store.get());
 try{if(!window.THREE)throw 0;W3=World($('#cv'),calm)}catch(e){W3=null;console.error(e)}
 if(!(d&&d.v==5)){openQ();if(calm)S.pause=true}else if(S.note)after();
 if(W3){if(!calm&&!(d&&d.v==5))W3.O.mode='doc';else opening=0;say(calm?'Đang tạm dừng vì máy bật chế độ giảm chuyển động. Bấm nút dừng để chạy.':`<b>Quý ${S.q+1}:</b> ${Q[S.q].h}. Công ty đang tự chạy.`)}
 else{$('#cam').hidden=true;$('#tags').hidden=true;say('Thiết bị này không mở được hình 3D. Công ty vẫn chạy, xem tiến độ ở thẻ hồ sơ.',1)}
 view();requestAnimationFrame(loop);startReal()}
window.mango={get S(){return S},step,enterReal,leaveReal,take,get W(){return W3}};
const hot=window.claude?.hot;hot?.snapshot?.(()=>S);if(hot?.ready)hot.ready(boot);else boot(hot?.data);
}
