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
 let k,i;
 if(st=='mất')return{key:g(20)||'d'+n,end:'lost',ask,sign,rev};
 if(st=='hoàn tất')return{key:g(20)||'d'+n,end:'done',ask,sign,rev};
 if(st=='đã cọc'){k=ev?'ev':'dh';i=1;
  if(back!=null&&back<now)warn.push('Tour đã về, chưa đổi trạng thái');
  else if(owe>0&&go!=null&&go-now>=0&&go-now<=7)warn.push(`${go==now?'Đi hôm nay':`Còn ${go-now} ngày là đi`}, còn phải thu ${vnd(owe)}`)}
 else if(st=='đã đi tour'){k='kt';i=2;if(owe>0&&due==null&&back!=null&&now-back>7)warn.push(`Tour về ${now-back} ngày, còn phải thu ${vnd(owe)}`)}
 else{k=home;i=0;const w=ask==null?null:now-ask;
  if(!PEND.includes(st))warn.push('Chưa ghi trạng thái');
  if(w>7)warn.push(`Chờ ${w} ngày chưa chốt`);
  if(go!=null&&go<now)warn.push('Đã qua ngày đi mà chưa chốt');else if(go!=null&&go-now<14)warn.push(`Còn ${go-now} ngày là đi mà chưa chốt`)}
 if(i&&owe>0&&due!=null&&due<now)warn.push(`Quá hạn thu ${now-due} ngày, ${vnd(owe)}`);
 return{key:g(20)||'d'+n,name:name||'Chưa ghi tên khách',k,i,home,ev,warn,rev,owe,ask,go,back,sign,sale:g(1),kind:g(3),tour:g(4),pax:g(7),note:g(19),code:g(20),st:g(11)||'Chưa ghi trạng thái',wait:ask==null?null:now-ask}}
/* một dòng MG Event: A mã, B doanh nghiệp, C phụ trách, E liên hệ, F gặp, G phối cảnh, H ghi chú */
function mgRow(r,n,now){const g=i=>String(r[i]??'').trim(),name=g(1);if(!name)return null;const a=dnum(g(4)),b=dnum(g(5)),c=dnum(g(6)),warn=[];
 if(c==null&&b!=null&&now-b>14)warn.push(`Gặp ${now-b} ngày, chưa gửi phối cảnh`);else if(b==null&&c==null&&a!=null&&now-a>14)warn.push(`Liên hệ ${now-a} ngày, chưa gặp`);
 return{key:'mg'+(g(0)||n),name,k:'ev',i:c!=null?2:b!=null?1:0,mg:true,ev:true,warn,rev:null,sale:g(2),note:g(7),code:g(0),st:c!=null?'Đã gửi phối cảnh':b!=null?'Đã gặp, khảo sát':'Đã liên hệ',ask:a,wait:a==null?null:now-a}}
function readJobs(rows,mg,now=today()){const all=(rows||[]).map((r,n)=>deal(r,n,now)).filter(Boolean),open=all.filter(j=>!j.end),taken=new Set(all.filter(j=>j.ev).map(j=>norm(j.name)));
 for(const j of(mg||[]).map((r,n)=>mgRow(r,n,now)))if(j&&!taken.has(norm(j.name)))open.push(j);
 const m=n=>n==null?'':new Date(n*DAY).toISOString().slice(0,7),mm=m(now),signed=all.filter(j=>(j.end=='done'||j.i>0)&&m(j.sign??j.ask)==mm);
 const seen={};for(const j of open){const c=seen[j.key]=(seen[j.key]||0)+1;if(c>1)j.key+='#'+c}
 open.sort((a,b)=>(b.warn.length>0)-(a.warn.length>0)||(b.wait||0)-(a.wait||0));return{open,signed:signed.length,signedRev:signed.reduce((a,j)=>a+(j.rev||0),0),total:all.length}}

/* trạng thái riêng cho việc thật; khớp cấu trúc S để phần 3D vẽ được */
const freshReal=()=>Object.assign(fresh(),{real:true,on:false,auto:true});
const jobSteps=j=>j.mg?[['ev','','Liên hệ'],['ev','','Gặp, khảo sát'],['ev','','Gửi phối cảnh']]:[[j.home,'','Chốt khách'],[j.ev?'ev':'dh','','Chuẩn bị'],['kt','','Quyết toán']];
/* cập nhật hồ sơ trên bàn: việc mới bay vào, việc đổi trạng thái bay sang phòng khác, việc xong thì biến mất */
function syncJobs(open){const old=new Map(S.docs.map(d=>[d.key,d]));let n=0;
 S.docs=open.map(j=>{let d=old.get(j.key);const s=jobSteps(j);
  if(!d){const late=n++>=10;d={id:++S.id,key:j.key,s,i:j.i,at:late?j.k:null,to:null,wi:0,st:late?'queue':'come',p:100,pm:100,t0:0,T:.4+n*.22,age:0,try:0,walk:false}}
  else if(d.at&&d.at!=j.k){d.st='move';d.to=j.k;d.t0=0;d.far=LAY[d.at].s!=LAY[j.k].s;d.T=1.9}
  else if(d.to&&d.to!=j.k&&!d.at)d.to=j.k;
  return Object.assign(d,{s,i:j.i,t:j.name,v:0,job:j})})}
