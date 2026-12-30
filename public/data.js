/* Phòng ban và hồ sơ trong game. Quy trình đã giản lược, chỉ để minh họa. */
const R={
gd:{n:'Giám đốc',w:'#ffd98a',d:['Quyết định chiến lược và mục tiêu từng năm','Giữ quan hệ với đối tác lớn','Theo sát mảng visa và truyền thông'],no:'Tôi chỉ nhận hợp đồng lớn. Việc này đã có người phụ trách.'},
tr:{n:'PGĐ BMT',tag:'PGĐ, VP BMT',w:'#f9c7a0',d:['Quản lý VP Buôn Ma Thuột và Save Trip','Kinh doanh tour khu vực Đắk Lắk','Save Trip: gói vé máy bay và khách sạn, hỗ trợ đổi, hủy'],no:'Tôi lo khách Đắk Lắk và gói Save Trip. Bước này chưa tới tôi.'},
tg:{n:'PGĐ Nha Trang',w:'#b9dfc0',d:['Quản lý VP Nha Trang và MG Event','Theo sát chất lượng tour và sự kiện'],no:'Tôi lo VP Nha Trang và MG Event. Bước này chưa tới tôi.'},
nt:{n:'VP Nha Trang',w:'#a9dcd8',d:['Tư vấn tour tại khu vực Khánh Hòa','Chăm sóc khách đoàn, khách lẻ, đại lý','Bàn giao thông tin tour cho Điều hành'],no:'Văn phòng tôi tư vấn, báo giá cho khách khu vực Khánh Hòa.'},
ev:{n:'MG Event',w:'#d9b8dd',d:['Tổ chức sự kiện, team building, gala','Lên ý tưởng, viết kịch bản','Điều phối chương trình tại chỗ'],no:'MG Event chỉ lo sự kiện, team building và gala.'},
vs:{n:'ME Visa',w:'#c8d3f0',d:['Tư vấn và làm hồ sơ visa du lịch, du học','Cập nhật quy định visa từng nước','Theo dõi tiến độ, bảo mật hồ sơ khách'],no:'ME Visa chỉ nhận hồ sơ visa du lịch và du học.'},
tt:{n:'Truyền thông',w:'#ffc9c2',d:['Xây dựng thương hiệu','Quản lý website, mạng xã hội','Chuyển khách hỏi về đúng văn phòng'],no:'Truyền thông chỉ tiếp nhận khách hỏi từ website, mạng xã hội rồi chuyển đi.'},
dh:{n:'Điều hành',w:'#f4dc8c',d:['Đặt xe, khách sạn, nhà hàng, vé, hướng dẫn viên','Theo dõi tour đang chạy','Xử lý sự cố trên đường'],no:'Điều hành chỉ vào việc khi đã chốt với khách, hoặc khi tour gặp sự cố.'},
kt:{n:'Kế toán',w:'#c4dcae',d:['Quyết toán từng tour, sự kiện','Xuất hóa đơn cho khách'],no:'Kế toán chỉ vào việc khi tour đã xong hoặc khách cần hóa đơn.'}};

/* Hồ sơ: [phòng, tình huống, việc làm] */
const BOOK=['dh','Đã chốt với khách. Cần đặt xe, khách sạn và hướng dẫn viên.','Đặt dịch vụ cho đoàn'];
const PAY=['kt','Chuyến đi đã xong. Ai quyết toán và gửi hóa đơn cho khách?','Quyết toán, gửi hóa đơn'];
const OK=p=>[p,'Dịch vụ đã đặt xong. Ai xem lại chương trình trước ngày đi?','Duyệt chương trình'];
const SIGN=p=>[p,'Khách đồng ý giá. Ai ký hợp đồng dịch vụ?','Ký hợp đồng dịch vụ'];
const area={tr:'Đắk Lắk',nt:'Khánh Hòa'};
const T={
fit:(v,p)=>({t:'Khách lẻ đặt tour',v:18,s:[[v,`Một gia đình ở ${area[v]} hỏi tour cuối tuần. Ai tư vấn?`,'Tư vấn, chốt đơn, thu cọc'],BOOK,OK(p),PAY]}),
doan:(v,p)=>({t:'Khách đoàn công ty',v:45,s:[[v,`Một công ty ở ${area[v]} muốn đưa 60 nhân viên đi nghỉ. Ai tư vấn, báo giá?`,'Tư vấn, báo giá'],SIGN(p),BOOK,OK(p),PAY]}),
dl:v=>({t:'Đại lý mới',v:16,s:[[v,`Một đại lý ở ${area[v]} muốn bán tour của mình. Ai làm việc với họ?`,'Ký hợp tác, gửi chương trình'],['kt','Đại lý đã bán được tour đầu tiên. Ai gửi hóa đơn?','Gửi hóa đơn cho đại lý']]}),
fe:()=>({t:'Gói Free & Easy',v:16,s:[['tr','Cặp đôi muốn mua vé máy bay kèm khách sạn, tự đi. Ai nhận?','Tư vấn, đặt gói'],['dh','Khách đã chốt gói. Ai xác nhận vé và phòng trên hệ thống đặt chỗ?','Xác nhận vé và phòng'],OK('tr'),PAY]}),
lead:()=>({t:'Tin nhắn fanpage',v:20,s:[['tt','Có khách nhắn fanpage hỏi giá, chưa rõ cần gì. Ai tiếp nhận?','Tiếp nhận, phân loại khách'],['tr','Khách cần vé máy bay và khách sạn, không cần hướng dẫn viên. Chuyển cho ai?','Tư vấn, đặt gói'],['dh','Khách đã chốt gói. Ai xác nhận vé và phòng trên hệ thống đặt chỗ?','Xác nhận vé và phòng'],OK('tr'),PAY]}),
ev:()=>({t:'Gala và team building',v:75,s:[['ev','Một doanh nghiệp cần tổ chức team building và gala. Ai làm đề xuất?','Lên ý tưởng, báo giá'],['tg','Phương án sự kiện đã xong. Cần duyệt và ký hợp đồng.','Duyệt phương án, ký hợp đồng'],['ev','Hợp đồng đã ký. Cần viết kịch bản và dẫn đội thực hiện.','Thực hiện chương trình'],['kt','Sự kiện đã xong. Ai quyết toán và gửi hóa đơn cho khách?','Quyết toán, gửi hóa đơn']]}),
vdl:()=>({t:'Visa du lịch',v:14,s:[['vs','Khách cần visa đi châu Âu. Ai làm hồ sơ?','Kiểm tra hồ sơ, đặt lịch hẹn'],['kt','Hồ sơ đã nộp. Ai gửi hóa đơn cho khách?','Gửi hóa đơn']]}),
vdh:()=>({t:'Hồ sơ du học',v:30,s:[['vs','Phụ huynh muốn cho con du học. Ai tư vấn trường và visa?','Tư vấn trường, làm hồ sơ'],['kt','Hồ sơ đã nộp. Ai gửi hóa đơn cho phụ huynh?','Gửi hóa đơn']]}),
lon:()=>({t:'Hợp đồng lớn 500 khách',v:115,s:[['nt','Tập đoàn muốn đưa 500 khách tới Khánh Hòa. Ai tư vấn, báo giá?','Tư vấn, báo giá'],['gd','Khách đồng ý. Đây là hợp đồng lớn, ai duyệt?','Duyệt hợp đồng lớn'],BOOK,OK('tg'),PAY]}),
gala:()=>({t:'Đoàn Đắk Lắk kèm gala',v:85,s:[['tr','Công ty ở Đắk Lắk đặt tour, muốn có thêm đêm gala. Ai tư vấn trước?','Tư vấn, báo giá tour'],['ev','Phần tour đã xong giá. Phần gala cần ai phối hợp?','Lên phương án gala'],SIGN('tr'),BOOK,OK('tr'),PAY]}),
sc:()=>({t:'Sự cố: xe đón đoàn hỏng',v:0,rep:6,p:42,s:[['dh','Xe chở khách hỏng giữa đường, khách đang chờ. Gọi ai ngay?','Điều xe thay thế']]}),
doi:()=>({t:'Khách đổi ngày bay',v:0,rep:4,p:50,s:[['tr','Khách mua gói Free & Easy muốn đổi ngày bay. Ai xử lý?','Đổi vé, báo khách']]}),
hd:()=>({t:'Khách xin hóa đơn',v:0,rep:4,p:54,s:[['kt','Khách đoàn cần hóa đơn để quyết toán. Ai xuất?','Xuất hóa đơn']]})};
const B=['tr','tr'],N=['nt','tg'];
const Q=[
{h:'Khởi động đầu năm',p:'Ít hồ sơ, đủ để làm quen. Bạn là người chuyển từng hồ sơ đến đúng phòng.',c:75,l:[['fit',...B],['vdl'],['doan',...B],['sc'],['fe'],['hd'],['fit',...N]]},
{h:'Cao điểm hè',p:'VP Nha Trang và Save Trip đông khách. PGĐ Nha Trang bắt đầu bận rộn.',c:120,l:[['fit',...N],['fe'],['doan',...N],['lead'],['doan',...N],['doi'],['dl','nt'],['fit',...B],['ev'],['fe']]},
{h:'Mùa du học, hợp đồng lớn',p:'ME Visa tăng hồ sơ, có khách đoàn 500 người. Giám đốc cũng vào việc.',c:190,l:[['vdh'],['lon'],['ev'],['vdl'],['fit',...N],['hd'],['vdh'],['gala'],['doan',...N],['fe'],['sc']]},
{h:'Mùa tiệc cuối năm',p:'MG Event vào mùa. Hãy canh phòng sự kiện và Kế toán.',c:270,l:[['ev'],['gala'],['doan',...B],['ev'],['vdl'],['hd'],['ev'],['lon'],['fe'],['doan',...N],['vdh'],['ev']]}];
/* sale nào ngồi phòng nào khi xem việc thật; không có tên ở đây thì thuộc VP Nha Trang */
const ROOM_OF={};
const SHEET_ID='';
const CRM_ID='';
