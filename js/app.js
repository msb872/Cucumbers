(()=>{'use strict';
const KEY='cucumber_incoming_shipments_v40',BACKUP_KEY='cucumber_daily_backups_v40',MASTER_KEY='cucumber_master_data_v40';
const $=id=>document.getElementById(id),rows=[...document.querySelectorAll('.receive-row')],names=['خیار ویژه','خیار ممتاز','خیار درجه ۱','خیار درجه ۲','خیار درجه ۳','خیار برگشتی'],days=['یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه'],months=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];

const PAGE_ZOOMS=[80,90,100,110,120];
let pageZoom=Number(localStorage.getItem('cucumber_page_zoom')||100);
if(!PAGE_ZOOMS.includes(pageZoom))pageZoom=100;
function applyPageZoom(){document.body.classList.remove(...PAGE_ZOOMS.map(v=>`page-zoom-${v}`));document.body.classList.add(`page-zoom-${pageZoom}`);const b=document.getElementById('zoomResetBtn');if(b)b.textContent=fa(pageZoom)+'٪';localStorage.setItem('cucumber_page_zoom',String(pageZoom))}
function changePageZoom(step){const i=PAGE_ZOOMS.indexOf(pageZoom);pageZoom=PAGE_ZOOMS[Math.max(0,Math.min(PAGE_ZOOMS.length-1,i+step))];applyPageZoom()}
const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const norm=v=>String(v??'').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g,'.').replace(/,/g,'.');
const num=v=>{const n=Number(norm(v).trim());return Number.isFinite(n)&&n>=0?n:0};
const fw=v=>{const n=Number(v)||0,s=Number.isInteger(n)?String(n):n.toFixed(2).replace(/0+$/,'').replace(/\.$/,'');return fa(s)};
const fp=v=>{if(v===null||v===undefined||!Number.isFinite(Number(v)))return'—';const n=Number(v);return `${n>0?'+':''}${n.toFixed(2)}%`.replace('-', '−').replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d])};
function jalali(gy,gm,gd){const m=[0,31,59,90,120,151,181,212,243,273,304,334];let jy;if(gy>1600){jy=979;gy-=1600}else{jy=0;gy-=621}const gy2=gm>2?gy+1:gy;let d=365*gy+Math.floor((gy2+3)/4)-Math.floor((gy2+99)/100)+Math.floor((gy2+399)/400)-80+gd+m[gm-1];jy+=33*Math.floor(d/12053);d%=12053;jy+=4*Math.floor(d/1461);d%=1461;if(d>365){jy+=Math.floor((d-1)/365);d=(d-1)%365}const jm=d<186?1+Math.floor(d/31):7+Math.floor((d-186)/30),jd=1+(d<186?d%31:(d-186)%30);return{jy,jm,jd}}
function isoToJalali(iso){const [y,m,d]=iso.split('-').map(Number);return jalali(y,m,d)}
function dateText(iso){if(!iso)return'تاریخ نامشخص';const j=isoToJalali(iso);return `${days[new Date(iso+'T12:00:00').getDay()]} ${fa(j.jd)} ${months[j.jm-1]} ${fa(j.jy)}`}
function pad(n){return String(n).padStart(2,'0')}function todayISO(){const n=new Date();return `${n.getFullYear()}-${pad(n.getMonth()+1)}-${pad(n.getDate())}`}function timeNow(){const n=new Date();return `${fa(pad(n.getHours()))}:${fa(pad(n.getMinutes()))}`}
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key)||JSON.stringify(fallback))}catch{return fallback}}
function getList(){return Array.isArray(read(KEY,[]))?read(KEY,[]):[]}function setList(v){localStorage.setItem(KEY,JSON.stringify(v))}
function getBackups(){const x=read(BACKUP_KEY,{});return x&&typeof x==='object'&&!Array.isArray(x)?x:{}}function setBackups(v){localStorage.setItem(BACKUP_KEY,JSON.stringify(v))}
function getMaster(){const x=read(MASTER_KEY,{});return{senders:Array.isArray(x.senders)?x.senders:[],drivers:Array.isArray(x.drivers)?x.drivers:[],vehicles:Array.isArray(x.vehicles)?x.vehicles:[]}}
function setMaster(x){localStorage.setItem(MASTER_KEY,JSON.stringify(x))}
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]))}
function addUnique(a,v){v=String(v||'').trim();if(!v)return;const i=a.findIndex(x=>x.toLowerCase()===v.toLowerCase());if(i>=0)a.splice(i,1);a.unshift(v);if(a.length>100)a.length=100}
function rememberMasterValues(){const m=getMaster();addUnique(m.senders,$('sender').value);addUnique(m.drivers,$('driver').value);addUnique(m.vehicles,$('vehicle').value);setMaster(m);renderMasterLists()}
function renderMasterLists(){const m=getMaster();[['senderList',m.senders],['driverList',m.drivers],['vehicleList',m.vehicles]].forEach(([id,a])=>{const e=$(id);e.innerHTML=a.map(v=>`<option value="${esc(v)}"></option>`).join('')})}
function readReceive(){const g={};rows.forEach(r=>{const grade=r.dataset.gradeRow,o=num(r.querySelector('.origin-input').value),d=num(r.querySelector('.destination-input').value);g[grade]={origin:o,destination:d,change:d-o,percent:o===0?null:(d-o)/o*100}});return g}
function normalizeGrades(d){if(!d||typeof d!=='object')return{};const g={};names.forEach(n=>{const x=d[n];if(x&&typeof x==='object')g[n]={origin:num(x.origin),destination:num(x.destination),change:num(x.destination)-num(x.origin),percent:num(x.origin)===0?null:(num(x.destination)-num(x.origin))/num(x.origin)*100};else{const v=num(x);g[n]={origin:v,destination:v,change:0,percent:v===0?null:0}}});return g}
function totals(g){return names.reduce((a,n)=>{const x=g[n]||{origin:0,destination:0};a.origin+=num(x.origin);a.destination+=num(x.destination);return a},{origin:0,destination:0})}
function overall(g){const t=totals(g);return{...t,change:t.destination-t.origin,percent:t.origin===0?null:(t.destination-t.origin)/t.origin*100}}
function updateReceive(){const g=readReceive(),t=overall(g);rows.forEach(r=>{const x=g[r.dataset.gradeRow];r.querySelector('.change-value').textContent=fw(x.change);r.querySelector('.change-percent').textContent=x.percent===null?'—':fp(x.percent)});$('originTotal').textContent=fw(t.origin);$('destinationTotal').textContent=fw(t.destination);$('changeTotal').textContent=fw(t.change);$('changePercentTotal').textContent=t.percent===null?'—':fp(t.percent)}
function formData(){const iso=$('shipmentDate').value,g=readReceive(),t=overall(g);return{id:Date.now(),savedAt:new Date().toISOString(),shipmentDate:iso,date:dateText(iso),time:timeNow(),sender:$('sender').value.trim(),driver:$('driver').value.trim(),vehicle:$('vehicle').value.trim(),grades:g,totals:t,total:t.destination}}
function validate(d){if(!d.shipmentDate)return'تاریخ محموله را انتخاب کنید.';if(!d.sender)return'نام فرستنده را وارد کنید.';if(!d.driver)return'نام راننده را وارد کنید.';if(!d.vehicle)return'شماره خودرو را وارد کنید.';for(const n of names){const x=d.grades[n];if(!x||!Number.isFinite(x.origin)||!Number.isFinite(x.destination)||x.origin<0||x.destination<0)return`مقدار ${n} صحیح نیست.`}if(d.totals.origin<=0&&d.totals.destination<=0)return'حداقل یکی از مقادیر مبدأ یا مقصد باید بیشتر از صفر باشد.';return''}
function report(d){
    const g = normalizeGrades(d.grades);
    const t = overall(g);

    const rows = names.flatMap(n => {
        const x = g[n];

        return [
            `${n}`,
            `  وزن مبدأ:  ${fw(x.origin)} kg`,
            `  وزن مقصد:  ${fw(x.destination)} kg`,
            `  اختلاف:    ${fw(x.change)} kg`,
        ];
    });

    return [
        '🥒 گزارش محموله ورودی خیار سبز',
        '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
        `تاریخ: ${d.date}`,
        `زمان ثبت: ${d.time}`,
        `فرستنده: ${d.sender}`,
        `راننده: ${d.driver}`,
        `شماره خودرو: ${d.vehicle}`,
        '',
        'مقادیر دریافتی:',
        '────────────────────────────────',
        ...rows,
        '────────────────────────────────',
        'مجموع کل',
        `  وزن مبدأ:  ${fw(t.origin)} kg`,
        `  وزن مقصد:  ${fw(t.destination)} kg`,
        `  اختلاف:    ${fw(t.change)} kg`,
    ].join('\n');
}
function clearForm(){['sender','driver','vehicle'].forEach(id=>$(id).value='');rows.forEach(r=>{r.querySelector('.origin-input').value='';r.querySelector('.destination-input').value=''});$('shipmentDate').value=todayISO();updateDate();updateReceive()}
let current=null;
function updateDate(){const iso=$('shipmentDate').value;$('selectedPersianDate').textContent=iso?dateText(iso):'تاریخ را انتخاب کنید';$('autoTime').textContent=`زمان ثبت: ${timeNow()}`}
function msg(t,error=false){const x=$('message');x.textContent=t;x.className=error?'message error':'message';clearTimeout(msg.t);msg.t=setTimeout(()=>x.textContent='',3500)}
function showReport(d){current=d;$('reportText').textContent=report(d);$('reportSection').classList.remove('hidden');$('reportSection').scrollIntoView({behavior:'smooth',block:'start'})}
function backupDay(iso){if(!iso)return;const shipments=getList().filter(x=>x.shipmentDate===iso),b=getBackups();b[iso]={date:iso,persianDate:dateText(iso),createdAt:new Date().toISOString(),shipments};setBackups(b);return b[iso]}
function dailyName(iso){const j=isoToJalali(iso);const w=days[new Date(iso+'T12:00:00').getDay()];return `${w}-${pad(j.jd)}-${pad(j.jm)}-${j.jy}`}
function exportFile(name,text,type='application/json;charset=utf-8'){const blob=new Blob(['\uFEFF'+text],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function downloadDailyBackup(iso){const x=getBackups()[iso]||backupDay(iso);exportFile(`پشتیبان_روزانه_خیار_سبز_${dailyName(iso)}.json`,JSON.stringify({app:'ثبت محموله خیار سبز',author:'مصیب خانی',backupType:'daily',date:x.date,persianDate:x.persianDate,createdAt:x.createdAt,shipments:x.shipments||[]},null,2))}
function downloadFullBackup(){exportFile('پشتیبان_کامل_خیار_سبز.json',JSON.stringify({app:'ثبت محموله خیار سبز',author:'مصیب خانی',backupType:'full',createdAt:new Date().toISOString(),shipments:getList(),dailyBackups:getBackups()},null,2))}
function renderHistory(){const all=getList(),q=norm($('searchInput').value).trim().toLowerCase(),l=q?all.filter(x=>[x.date,x.sender,x.driver,x.vehicle].some(v=>String(v).toLowerCase().includes(q))):all;const o=all.reduce((s,x)=>{const t=overall(normalizeGrades(x.grades));s.origin+=t.origin;s.destination+=t.destination;return s},{origin:0,destination:0});$('shipmentCount').textContent=fa(all.length);$('historyTotal').textContent=fw(o.destination);const box=$('historyList');box.innerHTML='';$('historyEmpty').style.display=l.length?'none':'block';$('historyEmpty').textContent=l.length?'':all.length?'موردی پیدا نشد.':'هنوز محموله‌ای ثبت نشده است.';l.forEach(x=>{const t=overall(normalizeGrades(x.grades)),a=document.createElement('article');a.className='history-item';a.innerHTML=`<div class="history-top"><b class="history-date">${esc(x.date)}</b><b class="history-total">مبدأ ${fw(t.origin)} | مقصد ${fw(t.destination)} kg</b></div><div class="history-meta">فرستنده: ${esc(x.sender)}<br>راننده: ${esc(x.driver)}<br>خودرو: ${esc(x.vehicle)}<br>اختلاف: ${fw(t.change)} kg | تغییر: ${t.percent===null?'—':fp(t.percent)}</div><div class="history-buttons"><button class="view-btn" data-a="view" data-id="${x.id}">گزارش</button><button class="edit-btn" data-a="edit" data-id="${x.id}">ویرایش</button><button class="delete-btn" data-a="delete" data-id="${x.id}">حذف</button></div>`;box.appendChild(a)})}
function renderSummary(){
const l=getList(),agg={};names.forEach(n=>agg[n]={origin:0,destination:0});
l.forEach(x=>{const g=normalizeGrades(x.grades);names.forEach(n=>{agg[n].origin+=g[n].origin;agg[n].destination+=g[n].destination})});
const t=overall(agg);
$('summaryTotal').textContent=fw(t.destination);
$('summaryOriginTotal').textContent=`مبدأ: ${fw(t.origin)} kg`;
$('gradeSummary').innerHTML=names.map(n=>{const x=agg[n];return `<div class="summary-grade"><span>${n}</span><b>مبدأ: ${fw(x.origin)} kg | مقصد: ${fw(x.destination)} kg</b></div>`}).join('')
}
function renderBackups(){const b=getBackups(),keys=Object.keys(b).sort().reverse(),box=$('dailyBackupList');box.innerHTML='';$('dailyBackupEmpty').style.display=keys.length?'none':'block';keys.forEach(k=>{const x=b[k],a=document.createElement('article');a.className='backup-item';a.innerHTML=`<div class="backup-head"><span>${esc(x.persianDate)}</span><span>${fa((x.shipments||[]).length)} محموله</span></div><div class="backup-meta">${esc(dailyName(k))}</div><div class="backup-actions"><button data-backup="${esc(k)}">خروجی پشتیبان این روز</button><button data-restore="${esc(k)}">بازگشت پشتیبان این روز</button></div>`;box.appendChild(a)})}
function tab(n){document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===n));document.querySelectorAll('.tab-content').forEach(s=>s.classList.toggle('active',s.id===n+'Tab'));if(n==='history')renderHistory();if(n==='summary'){renderSummary();renderBackups()}window.scrollTo({top:0,behavior:'smooth'})}
function allReports(){const l=getList();if(!l.length)return'';return['🥒 گزارش کامل محموله‌های ورودی خیار سبز','════════════════════════════',`تعداد محموله‌ها: ${fa(l.length)}`,'',...l.slice().reverse().flatMap((d,i)=>[`گزارش شماره ${fa(i+1)}`,report(d),'\n════════════════════════════\n'])].join('\n')}
async function share(t){if(navigator.share){await navigator.share({title:'گزارش محموله خیار سبز',text:t});return true}try{await navigator.clipboard.writeText(t)}catch{}return false}
function excelRows(){return getList().slice().sort((a,b)=>String(a.shipmentDate).localeCompare(String(b.shipmentDate))||Number(a.id)-Number(b.id)).map((d,i)=>{const g=normalizeGrades(d.grades),r={'ردیف':i+1,'تاریخ شمسی':d.date,'فرستنده':d.sender,'راننده':d.driver,'شماره خودرو':d.vehicle};names.forEach(n=>{const x=g[n];r[`${n} مبدأ (kg)`]=x.origin;r[`${n} مقصد (kg)`]=x.destination;r[`${n} اختلاف (kg)`]=x.change;r[`${n} تغییر (%)`]=x.percent===null?'':x.percent});const t=overall(g);r['مجموع مبدأ (kg)']=t.origin;r['مجموع مقصد (kg)']=t.destination;r['اختلاف کل (kg)']=t.change;r['تغییر کل (%)']=t.percent===null?'':t.percent;return r})}
function exportExcel(){const l=getList();if(!l.length)return msg('برای تهیه خروجی اکسل ابتدا محموله ثبت کنید.',true);if(!window.XLSX)return msg('کتابخانه Excel بارگذاری نشده است. اتصال اینترنت را بررسی کنید.',true);try{const X=window.XLSX,wb=X.utils.book_new(),ws=X.utils.json_to_sheet(excelRows());X.utils.book_append_sheet(wb,ws,'محموله‌ها');const agg={};names.forEach(n=>agg[n]={origin:0,destination:0});l.forEach(d=>{const g=normalizeGrades(d.grades);names.forEach(n=>{agg[n].origin+=g[n].origin;agg[n].destination+=g[n].destination})});const t=overall(agg),rows=[['عنوان','مبدأ','مقصد','اختلاف','تغییر %'],['تعداد کل محموله‌ها',l.length,l.length,0,0],...names.map(n=>{const x=agg[n],c=x.destination-x.origin;return[n,x.origin,x.destination,c,x.origin===0?'':c/x.origin*100]}),['مجموع کل',t.origin,t.destination,t.change,t.percent===null?'':t.percent]];X.utils.book_append_sheet(wb,X.utils.aoa_to_sheet(rows),'خلاصه');X.writeFile(wb,`گزارش_محموله_خیار_سبز_${todayISO()}.xlsx`);msg('فایل اکسل با موفقیت ایجاد شد.')}catch(e){console.error(e);msg('ایجاد فایل اکسل انجام نشد.',true)}}
function parseBackup(text){try{const data=JSON.parse(text);if(!data||!Array.isArray(data.shipments))return{error:'فایل پشتیبان معتبر نیست.'};for(const x of data.shipments)if(!x||!x.id||!x.shipmentDate||!x.grades)return{error:'ساختار یکی از محموله‌ها ناقص است.'};return{data,shipments:data.shipments,type:data.backupType==='daily'?'daily':'full'}}catch{return{error:'فایل JSON معتبر نیست.'}}}
let selectedBackup=null;
function loadToForm(x){const g=normalizeGrades(x.grades);$('shipmentDate').value=x.shipmentDate;$('sender').value=x.sender||'';$('driver').value=x.driver||'';$('vehicle').value=x.vehicle||'';rows.forEach(r=>{const q=g[r.dataset.gradeRow]||{origin:0,destination:0};r.querySelector('.origin-input').value=q.origin||'';r.querySelector('.destination-input').value=q.destination||''});updateDate();updateReceive()}
$('shipmentDate').value=todayISO();updateDate();setInterval(()=>{$('autoTime').textContent=`زمان ثبت: ${timeNow()}`},30000);
rows.forEach(r=>r.querySelectorAll('.weight-input').forEach(i=>i.addEventListener('input',()=>{i.value=norm(i.value);updateReceive()})));$('shipmentDate').addEventListener('change',updateDate);renderMasterLists();updateReceive();
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>tab(b.dataset.tab));
$('saveBtn').onclick=()=>{const d=formData(),e=validate(d);if(e)return msg(e,true);rememberMasterValues();const l=getList();l.unshift(d);setList(l);backupDay(d.shipmentDate);showReport(d);clearForm();renderHistory();renderSummary();renderBackups();msg('محموله با موفقیت ثبت شد.')};
$('clearBtn').onclick=()=>{if(confirm('اطلاعات واردشده پاک شود؟')){clearForm();msg('فرم پاک شد.')}};
$('historyList').onclick=e=>{const b=e.target.closest('button[data-a]');if(!b)return;const id=Number(b.dataset.id),l=getList(),i=l.findIndex(x=>Number(x.id)===id);if(i<0)return;const x=l[i];if(b.dataset.a==='view')return showReport(x);if(b.dataset.a==='delete'){if(!confirm('این محموله حذف شود؟'))return;l.splice(i,1);setList(l);backupDay(x.shipmentDate);renderHistory();renderSummary();renderBackups();return msg('محموله حذف شد.')}loadToForm(x);tab('entry');l.splice(i,1);setList(l);backupDay(x.shipmentDate);renderHistory();renderSummary();renderBackups();msg('اطلاعات برای ویرایش وارد شد؛ پس از اصلاح ثبت کنید.')};
$('searchInput').oninput=renderHistory;$('clearSearchBtn').onclick=()=>{$('searchInput').value='';renderHistory()};$('clearMasterBtn').onclick=()=>{if(!confirm('نام‌های ذخیره‌شده فرستنده، راننده و شماره خودرو پاک شوند؟'))return;localStorage.removeItem(MASTER_KEY);renderMasterLists();msg('فهرست نام‌ها و خودروهای ذخیره‌شده پاک شد.')};$('deleteAllBtn').onclick=()=>{if(!getList().length)return msg('سوابقی وجود ندارد.',true);if(!confirm('⚠️ همه سوابق محموله‌ها حذف شوند؟ این عملیات قابل بازگشت نیست.'))return;localStorage.removeItem(KEY);renderHistory();renderSummary();renderBackups();msg('همه سوابق حذف شدند.')};
$('exportAllBtn').onclick=()=>{const t=allReports();if(!t)return msg('برای تهیه خروجی ابتدا محموله ثبت کنید.',true);exportFile('گزارش_کامل_محموله_خیار_سبز.txt',t,'text/plain;charset=utf-8');msg('خروجی کل گزارشات آماده شد.')};
$('backupNowBtn').onclick=()=>{const iso=$('shipmentDate').value||todayISO();backupDay(iso);downloadDailyBackup(iso);renderBackups();msg(`پشتیبان روز ${dateText(iso)} به صورت فایل ذخیره شد.`)};
$('backupFullBtn').onclick=()=>{downloadFullBackup();msg('پشتیبان کامل همه سوابق ذخیره شد.')};$('exportExcelBtn').onclick=exportExcel;
$('dailyBackupList').onclick=e=>{const r=e.target.closest('button[data-restore]');if(r){const iso=r.dataset.restore,x=getBackups()[iso];if(!x)return msg('پشتیبان پیدا نشد.',true);if(!confirm(`پشتیبان روز ${dateText(iso)} بازیابی شود؟`))return;const others=getList().filter(v=>v.shipmentDate!==iso);setList([...(x.shipments||[]),...others].sort((a,b)=>Number(b.id)-Number(a.id)));renderHistory();renderSummary();msg('پشتیبان روز بازیابی شد.');return}const d=e.target.closest('button[data-backup]');if(d)downloadDailyBackup(d.dataset.backup)};
$('backupFileInput').onchange=async e=>{const file=e.target.files?.[0];selectedBackup=null;$('restoreSelectedBtn').disabled=true;$('backupPreview').classList.add('hidden');if(!file){$('backupFileName').textContent='هنوز فایل پشتیبانی انتخاب نشده است.';return}$('backupFileName').textContent=`فایل انتخاب‌شده: ${file.name}`;const r=parseBackup(await file.text());if(r.error){$('backupPreview').textContent=r.error;$('backupPreview').classList.remove('hidden');return msg(r.error,true)}const dates=[...new Set(r.shipments.map(x=>x.shipmentDate))],t=r.shipments.reduce((s,x)=>{const z=overall(normalizeGrades(x.grades));s.origin+=z.origin;s.destination+=z.destination;return s},{origin:0,destination:0});selectedBackup=r;$('backupPreview').innerHTML=`<b>فایل معتبر است ✓</b><br>نوع: ${r.type==='daily'?'روزانه':'کامل'}<br>تعداد محموله: ${fa(r.shipments.length)}<br>تعداد تاریخ: ${fa(dates.length)}<br>مبدأ: ${fw(t.origin)} kg<br>مقصد: ${fw(t.destination)} kg<br>اختلاف: ${fw(t.destination-t.origin)} kg<br>تغییر: ${t.origin===0?'—':fp((t.destination-t.origin)/t.origin*100)}`;$('backupPreview').classList.remove('hidden');$('restoreSelectedBtn').disabled=false;msg('فایل پشتیبان شناسایی شد.')};
$('restoreSelectedBtn').onclick=()=>{if(!selectedBackup)return;const s=selectedBackup.shipments,dates=[...new Set(s.map(x=>x.shipmentDate))];if(!confirm(selectedBackup.type==='daily'&&dates.length===1?`پشتیبان روز ${dateText(dates[0])} بازیابی شود؟`:`پشتیبان کامل شامل ${fa(s.length)} محموله جایگزین سوابق فعلی شود؟`))return;if(selectedBackup.type==='daily'&&dates.length===1){const d=dates[0];setList([...s,...getList().filter(x=>x.shipmentDate!==d)].sort((a,b)=>Number(b.id)-Number(a.id)));backupDay(d)}else{setList(s.slice().sort((a,b)=>Number(b.id)-Number(a.id)));dates.forEach(backupDay)}renderHistory();renderSummary();renderBackups();$('backupFileInput').value='';$('backupFileName').textContent='هنوز فایل پشتیبانی انتخاب نشده است.';$('backupPreview').classList.add('hidden');$('restoreSelectedBtn').disabled=true;selectedBackup=null;msg('پشتیبان با موفقیت بازیابی شد.')};
$('shareSummaryBtn').onclick=async()=>{
const l=getList();if(!l.length)return msg('برای گزارش تجمیعی محموله‌ای ثبت نشده است.',true);
const agg={};names.forEach(n=>agg[n]={origin:0,destination:0});
l.forEach(d=>{const g=normalizeGrades(d.grades);names.forEach(n=>{agg[n].origin+=g[n].origin;agg[n].destination+=g[n].destination})});
const t=overall(agg);
const text=['🥒 گزارش تجمیعی محموله‌های خیار سبز','━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',`تعداد محموله‌ها: ${fa(l.length)}`,'','درجه        وزن مبدأ        وزن مقصد','────────────────────────────────',...names.map(n=>{const x=agg[n];return `${n} | ${fw(x.origin)} kg | ${fw(x.destination)} kg`}),`مجموع       ${fw(t.origin)} kg | ${fw(t.destination)} kg`].join('\n');
try{msg(await share(text)?'گزارش ارسال شد.':'گزارش کپی شد.')}catch(e){if(e.name!=='AbortError')msg('اشتراک‌گذاری انجام نشد.',true)}};
$('shareReportBtn').onclick=async()=>{if(!current)return;try{msg(await share(report(current))?'گزارش ارسال شد.':'گزارش کپی شد.')}catch(e){if(e.name!=='AbortError')msg('اشتراک‌گذاری انجام نشد.',true)}};$('copyBtn').onclick=async()=>{try{await navigator.clipboard.writeText($('reportText').textContent);msg('گزارش کپی شد.')}catch{msg('کپی انجام نشد.',true)}};$('closeReportBtn').onclick=()=>{$('reportSection').classList.add('hidden');current=null};
document.getElementById('zoomDownBtn')?.addEventListener('click',()=>changePageZoom(-1));document.getElementById('zoomUpBtn')?.addEventListener('click',()=>changePageZoom(1));document.getElementById('zoomResetBtn')?.addEventListener('click',()=>{pageZoom=100;applyPageZoom()});applyPageZoom();
renderHistory();renderSummary();const t=todayISO();if(getList().some(x=>x.shipmentDate===t))backupDay(t);renderBackups();
})();