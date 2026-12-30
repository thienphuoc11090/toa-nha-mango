/* Việc thật: đọc giao dịch từ sheet báo cáo, xếp vào phòng, tìm việc cần thúc. Chỉ đọc, không ghi. */
const DAY=864e5, pad=n=>String(n).padStart(2,'0');
/* ngày dạng dd/mm/yyyy thành số ngày; trống hoặc sai dạng thì null */
function dnum(s){const m=/^\s*(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/.exec(s||'');if(!m)return null;const t=Date.UTC(+m[3],m[2]-1,+m[1]),d=new Date(t);return d.getUTCDate()==+m[1]&&d.getUTCMonth()==m[2]-1?t/DAY:null}
const dshow=n=>{if(n==null)return'chưa ghi';const d=new Date(n*DAY);return pad(d.getUTCDate())+'/'+pad(d.getUTCMonth()+1)};
const today=()=>{const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh'}).format(new Date()).split('-');return Date.UTC(+p[0],p[1]-1,+p[2])/DAY};
/* tiền kiểu Việt Nam: 12.500.000 hoặc 12.500.000,5 đ */
function money(s){s=String(s??'').replace(/[^\d.,-]/g,'');if(!s)return null;if(/^-?\d+\.\d{1,2}$/.test(s))return+s;s=s.replace(/,\d{1,2}$/,'').replace(/[.,]/g,'');return s&&!isNaN(s)?+s:null}
const vnd=n=>n==null?'':n>=1e9?(n/1e9).toLocaleString('vi-VN',{maximumFractionDigits:2})+' tỷ':n>=1e6?(n/1e6).toLocaleString('vi-VN',{maximumFractionDigits:1})+' tr':n.toLocaleString('vi-VN')+' đ';
const norm=s=>String(s||'').normalize('NFC').trim().toLowerCase();
const PEND=['đã báo giá','đang thương lượng'];

/* một dòng giao dịch: A ngày báo giá, B sale, C khách, D loại, E chương trình, F đi, G về, H số khách, I doanh thu, L trạng thái, O còn thu, P hạn thu, T ghi chú, U mã, X ngày ký */
function deal(r,n,now){const g=i=>String(r[i]??'').trim(),st=norm(g(11)),name=g(2);if(!name&&!g(4)&&!g(20))return null;
 const ask=dnum(g(0)),go=dnum(g(5)),back=dnum(g(6))??go,rev=money(g(8)),owe=money(g(14)),due=dnum(g(15)),sign=dnum(g(23)),ev=norm(g(3))=='sự kiện',home=ev?'ev':(ROOM_OF[norm(g(1))]||'nt'),warn=[];
 let k,i,miss=[];const done=st=='hoàn tất';
 if(st=='mất')return{key:g(20)||'d'+n,end:'lost',ask,sign,rev};
 /* hoàn tất: nằm ở Kế toán tới 7 ngày sau ngày về (hoặc ngày ký), còn phải thu thì ở lại tới khi thu đủ */
 if(done&&!(owe>0)&&now-Math.max(sign??ask??0,back??0)>7)return{key:g(20)||'d'+n,end:'done',ask,sign,rev};
 if(st=='đã cọc'){k='dh';i=1;if(!g(4))miss.push('chương trình');if(go==null)miss.push('ngày đi');if(!g(6))miss.push('ngày về');if(rev==null)miss.push('doanh thu');else if(owe!=null&&owe>=rev)miss.push('số tiền cọc đã thu');
  if(back!=null&&back<now)warn.push('Tour đã về, chưa đổi trạng thái');
  else if(owe>0&&go!=null&&go-now>=0&&go-now<=7)warn.push(`${go==now?'Đi hôm nay':`Còn ${go-now} ngày là đi`}, còn phải thu ${vnd(owe)}`)}
 else if(st=='đã đi tour'||done){k='kt';i=2;if(rev==null)miss.push('doanh thu');if(owe==null)miss.push('số còn phải thu');else if(owe>0&&due==null)miss.push('hạn thu');if(owe>0&&due==null&&back!=null&&now-back>7)warn.push(`Tour về ${now-back} ngày, còn phải thu ${vnd(owe)}`)}
 else{k=home;i=0;const w=ask==null?null:now-ask;
  if(!PEND.includes(st))warn.push('Chưa ghi trạng thái');
  if(w>7)warn.push(`Chờ ${w} ngày chưa chốt`);
  if(go!=null&&go<now)warn.push('Đã qua ngày đi mà chưa chốt');else if(go!=null&&go-now<14)warn.push(`Còn ${go-now} ngày là đi mà chưa chốt`)}
 if(i&&owe>0&&due!=null&&due<now)warn.push(`Quá hạn thu ${now-due} ngày, ${vnd(owe)}`);
 return{key:g(20)||'d'+n,name:name||'Chưa ghi tên khách',k,i,home,ev,warn,miss,done,due,rev,owe,ask,go,back,sign,sale:g(1),kind:g(3),tour:g(4),pax:g(7),note:g(19),code:g(20),st:g(11)||'Chưa ghi trạng thái',wait:ask==null?null:now-ask}}
/* một dòng MG Event: A mã, B doanh nghiệp, C phụ trách, E liên hệ, F gặp, G phối cảnh, H ghi chú */
function mgRow(r,n,now){const g=i=>String(r[i]??'').trim(),name=g(1);if(!name)return null;const a=dnum(g(4)),b=dnum(g(5)),c=dnum(g(6)),warn=[];
 if(c==null&&b!=null&&now-b>14)warn.push(`Gặp ${now-b} ngày, chưa gửi phối cảnh`);else if(b==null&&c==null&&a!=null&&now-a>14)warn.push(`Liên hệ ${now-a} ngày, chưa gặp`);
 return{key:'mg'+(g(0)||n),name,k:'ev',i:c!=null?2:b!=null?1:0,mg:true,ev:true,warn,rev:null,sale:g(2),note:g(7),code:g(0),st:c!=null?'Đã gửi phối cảnh':b!=null?'Đã gặp, khảo sát':'Đã liên hệ',ask:a,wait:a==null?null:now-a}}
/* bảng khởi hành: sheet chép từ CRM. Ô B1 là lúc cập nhật, dòng 2 là tiêu đề, từ dòng 3: ngày đi, ngày về, loại, tên tour, số khách (chỉ lưu, không hiện) */
function readTours(rows,now=today()){if(!rows||!rows.length)return null;return{at:String(rows[0][1]||''),old:dnum(rows[0][1]),list:rows.slice(2).map(r=>{const go=dnum(r[0]),back=dnum(r[1])??go,n=go-now;return go==null?null:{go,back:Math.max(go,back),kind:r[2]||'',tour:r[3]||r[2]||'Chưa ghi tên tour',pax:+r[4]>0?r[4]:'',in:n,st:n<0?'Đang đi':n==0?'Hôm nay':n==1?'Ngày mai':'Sắp đi'}}).filter(t=>t&&t.back>=now).sort((a,b)=>a.go-b.go)}}
function readJobs(rows,mg,now=today()){const all=(rows||[]).map((r,n)=>deal(r,n,now)).filter(Boolean),open=all.filter(j=>!j.end),taken=new Set(all.filter(j=>j.ev).map(j=>norm(j.name)));
 for(const j of(mg||[]).map((r,n)=>mgRow(r,n,now)))if(j&&!taken.has(norm(j.name)))open.push(j);
 const m=n=>n==null?'':new Date(n*DAY).toISOString().slice(0,7),mm=m(now),signed=all.filter(j=>(j.end=='done'||!j.mg&&j.i>0)&&m(j.sign??j.ask)==mm);
 const seen={};for(const j of open){const c=seen[j.key]=(seen[j.key]||0)+1;if(c>1)j.key+='#'+c}
 open.sort((a,b)=>(b.warn.length>0)-(a.warn.length>0)||!!a.done-!!b.done||(b.wait||0)-(a.wait||0));return{open,signed:signed.length,signedRev:signed.reduce((a,j)=>a+(j.rev||0),0),total:all.length}}

/* trạng thái riêng cho việc thật; khớp cấu trúc S để phần 3D vẽ được */
const freshReal=()=>Object.assign(fresh(),{real:true,on:false,auto:true});
const jobSteps=j=>j.mg?[['ev','','Liên hệ'],['ev','','Gặp, khảo sát'],['ev','','Gửi phối cảnh']]:[[j.home,'','Chốt khách'],['dh','','Chuẩn bị'],['kt','','Quyết toán']];
/* cập nhật hồ sơ trên bàn: việc mới bay vào, việc đổi trạng thái bay sang phòng khác, việc xong thì biến mất.
   Nhớ phòng của từng hồ sơ lần xem trước, để lần sau mở lại vẫn thấy hồ sơ chuyển phòng. Trả về các hồ sơ vừa chuyển. */
const SEAT='mango-cho-ngoi';
function syncJobs(open){const old=new Map(S.docs.map(d=>[d.key,d])),moved=[];let n=0,was={};try{was=JSON.parse(localStorage.getItem(SEAT))||{}}catch{}
 S.docs=open.map(j=>{let d=old.get(j.key);const s=jobSteps(j);
  if(!d&&LAY[was[j.key]]&&was[j.key]!=j.k){n++;moved.push(j);d={id:++S.id,key:j.key,at:was[j.key],to:j.k,wi:0,st:'move',p:100,pm:100,t0:0,far:LAY[was[j.key]].s!=LAY[j.k].s,T:2.2,age:0,try:0,walk:false}}
  else if(!d){const late=n++>=10;d={id:++S.id,key:j.key,s,i:j.i,at:late?j.k:null,to:null,wi:0,st:late?'queue':'come',p:100,pm:100,t0:0,T:.4+n*.22,age:0,try:0,walk:false}}
  else if(d.at&&d.at!=j.k&&!(d.st=='move'&&d.to==j.k)){moved.push(j);d.st='move';d.to=j.k;d.t0=0;d.far=LAY[d.at].s!=LAY[j.k].s;d.T=1.9}
  else if(d.to&&d.to!=j.k&&!d.at)d.to=j.k;
  return Object.assign(d,{s,i:j.i,t:j.name,v:0,job:j})});
 if(open.length)try{localStorage.setItem(SEAT,JSON.stringify(Object.fromEntries(open.map(j=>[j.key,j.k]))))}catch{}
 return moved}

/* ---------- giờ làm thật, theo giờ Việt Nam (phút tính từ 0 giờ) ---------- */
const HRS={am:450,noon:720,rest:750,pm:810,end:1020};
const vnMin=()=>(Date.now()/6e4+420)%1440;
/* nghỉ lễ năm 2027 theo lịch nhà nước: Tết và Quốc khánh theo Thông báo 11483/TB-BNV ngày 9/10/2026,
   các ngày khác theo Điều 112 Bộ luật Lao động (sửa đổi 21/11/2026, thêm 27/7 và 24/11). Mỗi năm thêm lịch mới vào đây. */
const HOL=[['2027-01-01','2027-01-01','Tết Dương lịch'],['2027-02-04','2027-02-10','Tết Nguyên đán'],['2027-04-16','2027-04-16','Giỗ Tổ Hùng Vương'],['2027-04-30','2027-05-03','lễ 30/4 và 1/5'],['2027-07-27','2027-07-27','Ngày Thương binh, Liệt sĩ'],['2027-09-02','2027-09-05','lễ Quốc khánh'],['2027-11-24','2027-11-24','Ngày Văn hóa Việt Nam']].map(([a,b,n])=>[Date.parse(a)/DAY,Date.parse(b)/DAY,n]);
/* tên dịp nghỉ của ngày thứ d; ngày đi làm thì trống */
const dow=d=>(d+4)%7, offName=d=>(HOL.find(h=>d>=h[0]&&d<=h[1])||[])[2]||(dow(d)%6?'':'cuối tuần');
const openDay=d=>{do d++;while(offName(d));return d};
const dayName=d=>['Chủ nhật','thứ Hai','thứ Ba','thứ Tư','thứ Năm','thứ Sáu','thứ Bảy'][dow(d)]+', '+dshow(d);
const weekend=()=>!!offName(today());
const phase=(m=vnMin())=>weekend()?'off':m<HRS.am?'pre':m<HRS.noon?'am':m<HRS.pm?'lunch':m<HRS.end?'pm':'post';
const PHASE={pre:'Chưa tới giờ',am:'Ca sáng',lunch:'Nghỉ trưa',pm:'Ca chiều',post:'Hết giờ làm',off:'Nghỉ'}
const phaseName=ph=>ph=='off'?'Nghỉ '+offName(today()):PHASE[ph];;
/* mỗi người đến sớm và về trễ lệch nhau vài phút cho tự nhiên */
const lag=(k,i)=>(KEYS.indexOf(k)*7+i*5)%11;
function duty(k,i,m=vnMin()){if(weekend()||m<HRS.am-lag(k,i)||m>=HRS.end+lag(k,i)*.7)return'gone';if(m<HRS.am||m>=HRS.end)return'idle';return m<HRS.noon||m>=HRS.pm?'work':m<HRS.rest?'eat':'rest'}
/* đường từ bàn ra cửa; tầng 1 đi cầu thang bên phải xuống sảnh */
function wayOut(k,i){const p=fromSeat(k,i),r=LAY[k];if(r.s!='N')return[...p,SITE[r.s].door];if(!r.y)return[...p,[0,hall(r.z)],[0,13]];
 return[...p,[8.75,1.75],[9.5,2.45],[9.95,3.2],[9.95,6.4,-F1],[9.95,7.6,-F1],[0,7.6,-F1],[0,13,-F1]]}
/* trả về true khi giờ giấc đã quyết định thay cho việc trên bàn */
function shift(k,i,w){const q=w.act=duty(k,i),go=(st,pts)=>Object.assign(w,{st,t:0,T:size(pts)/WALK,pts});
 if(!w.live){w.live=true;if(q=='gone')w.st='gone'}
 if(w.st=='in'||w.st=='out'){if(w.t>=w.T){w.st=w.st=='in'?'sit':'gone';w.t=0}return true}
 if(w.st=='gone'){if(q!='gone')go('in',wayOut(k,i).reverse());return true}
 if(q!='work'&&w.st=='work'){const d=doc(w.d);if(d&&d.st=='work')d.st='queue';w.st='sit';w.t=0}
 if(q=='work'||w.st=='cup')return false;
 if(q=='gone')go('out',wayOut(k,i));else if(q=='rest'&&w.t>25&&Math.random()<.0006&&free(k))stroll(k,i,w);
 return true}
