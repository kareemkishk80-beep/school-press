const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9);
/* the four fixed sections. t = has a story: its two headlines are required, the text is optional. min, max = the required photos, from the editorial guidelines. lib/core.mjs checks the same thing */
const SEC=[
{ic:'star',s:tr("التميز"),ar:'نافذة على التميز',en:'A Glimpse of Excellence',t:1,min:2,max:2,hint:tr("مبادرة، مشروع، إنجاز أو قصة تميز مدرسية")},
{ic:'face',s:tr("وجه ملهم"),ar:'وجه ملهم',en:'Face of Inspiration',t:1,min:1,max:1,hint:tr("شخصية مميزة من الطلاب أو المعلمين أو الموظفين أو القيادات")},
{ic:'award',s:tr("الشرف"),ar:'قاعة الشرف',en:'Hall of Honor',t:1,min:2,max:4,hint:tr("جوائز، تكريمات، بطولات، شهادات أو إنجازات مميزة")},
{ic:'pic',s:tr("لحظات من مدارسنا"),ar:'لحظات من مدارسنا',en:'Highlights from Our Campuses',t:0,min:6,max:6,hint:tr("صور فقط، دون نصوص")}];
/* the first issue made here is number 4, February 2027. Each month after it adds one */
const DUE=10,FIRST={m:'2027-02',n:4};
const isAr=t=>/[\u0600-\u06FF]/.test(t),words=t=>String(t||'').split(/\s+/).filter(x=>/[\p{L}\p{N}]/u.test(x)).length;
/* a month's issue is due by the end of its 10th day. After the 20th everyone is working on the next month */
const addM=(m,n)=>{const[y,a]=m.split('-').map(Number),d=new Date(y,a-1+n,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
const nowM=()=>{const d=new Date(),m=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'),w=addM(m,d.getDate()>20?2:1);return w<FIRST.m?FIRST.m:w};
const issueNo=m=>{const k=x=>+x.slice(0,4)*12+ +x.slice(5);return String(FIRST.n+k(m)-k(FIRST.m))};
const ORD=['','الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر'],iname=(n,l=UI)=>l=='en'?'Issue '+n:'العدد '+(ORD[n]||n);
/* an issue is handed in by the 10th of the month before it: February's by 10 January */
const dueAt=m=>{const[y,a]=addM(m,-1).split('-').map(Number);return Date.UTC(y,a-1,DUE+1)-108e5};
const secs=(o=[])=>SEC.map((q,i)=>{const s=o[i]||{};return{arT:s.arT||'',ar:s.ar||'',enT:s.enT||'',en:s.en||'',photos:(s.photos||[]).map(p=>({img:p.img,cap:p.cap||''}))}});
const empty=()=>({v:2,name:'جريدة المدرسة',nameEn:'School Newspaper',school:BR.school,branch:BR.sub,issue:issueNo(nowM()),month:nowM(),logo:'br',accent:BR.a,accent2:BR.b,sec:secs()});
let BR=B('Britus Education','','edu'),FLOW=null,ME=null,S=null,hist=[],last='',step=0,ID='',REV='',RO=false;const pics={};
const loadPic=(id,url)=>new Promise(r=>{const i=new Image;i.onload=()=>{pics[id]=i;r()};i.onerror=r;i.src=url});
const used=o=>[...o.sec.flatMap(s=>s.photos.map(p=>p.img))].filter(Boolean);
function say(t){$('msg').textContent=t;$('msg').hidden=false;clearTimeout(say.t);say.t=setTimeout(()=>$('msg').hidden=true,5000)}
async function api(m,p,b){const raw=b instanceof Blob,r=await fetch('/api/'+p,{method:m,headers:{'x-press':'1',...(b&&!raw?{'content-type':'application/json'}:{})},body:b?raw?b:JSON.stringify(b):undefined});let j={};try{j=await r.json()}catch{}if(!r.ok)throw Object.assign(new Error(j.error||'net'),{status:r.status});return j}

/* saving: one write at a time, newest state wins */
let sent={},busy=null,dirty=false,wt;const mark=t=>$('saved').textContent=t;
function later2(){dirty=true;mark(tr("جارٍ الحفظ…"));clearTimeout(wt);wt=setTimeout(flush,900)}
async function flush(){clearTimeout(wt);if(busy){await busy;return dirty?flush():undefined}if(!dirty||RO||!ID)return;dirty=false;busy=(async()=>{const V={...S,seen},j=JSON.stringify(V);if(sent.j!==j)sent={j,next:uid()};try{const thumb=canv(best(),0,.32).toDataURL('image/jpeg',.8);REV=(await api('PUT','issue/'+ID,{s:V,rev:REV,next:sent.next,thumb})).rev;if(!dirty)mark(tr("تم الحفظ"))}catch(e){dirty=true;
 if(e.status==409){RO=true;mark(tr("لم يتم الحفظ"));dlg(tr("<div><h2>تم تعديل العدد من جهاز آخر</h2><p>افتح أحدث نسخة للمتابعة.</p><button class=\"go\" id=\"re\">فتح أحدث نسخة</button></div>"));$('re').onclick=()=>{dirty=false;$('dlg').close();route()}}
 else if(e.status==423){dirty=false;mark('');route()}else if(e.status==401){mark(tr("لم يتم الحفظ"));say(tr("سجّل الدخول مرة أخرى من صفحة جديدة، ثم عد إلى هنا وسيُستكمل الحفظ."));wt=setTimeout(flush,8000)}else{mark(tr("لا يوجد اتصال، ستُعاد المحاولة"));wt=setTimeout(flush,5000)}}})();await busy;busy=null}
addEventListener('beforeunload',e=>{if(dirty||busy){flush();e.preventDefault()}});

/* form */
const IC={school:'<path d="M3 21h18M5 21V10l7-5 7 5v11M10 21v-5h4v5M12 5V2l4 1.2L12 4.5"/>',face:'<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.8-4.200 3.700-6 7.500-6s6.700 1.800 7.500 6"/>',award:'<circle cx="12" cy="9" r="5.500"/><path d="m8.500 13.500-1.500 7.500 5-2.800 5 2.800-1.500-7.500"/>',pic:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.500" cy="10" r="1.700"/><path d="m4 18 5.500-5 3.500 3 3-2.500 5 4.500"/>',star:'<path d="m12 3 2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z"/>',down:'<path d="M12 4v11m-4.500-4.500L12 15l4.500-4.500M5 20h14"/>',plus:'<path d="M12 5v14M5 12h14"/>',x:'<path d="m6 6 12 12M18 6 6 18"/>',bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 21h4"/>',cal:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',say:'<path d="M4 5h16v11H11l-4 4v-4H4z"/>',ad:'<path d="M4 10v4h3l8 4V6l-8 4zM18 9.500a4 4 0 0 1 0 5"/>',ok:'<path d="m5 12.500 4.500 4.500L19 7.500"/>',
grid:'<rect x="3" y="5" width="18" height="14" rx="1.500"/><path d="M3 10h18M3 14.500h18M12 5v14"/>',send:'<path d="M20 4 3.500 10.500l6.500 3 3 6.500zM10 13.500 20 4"/>',mv:'<path d="M12 19V5M6 11l6-6 6 6"/>',pt:'<rect x="4" y="4" width="16" height="8" rx="1"/><path d="M4 16h16M4 20h10"/>',pb:'<rect x="4" y="12" width="16" height="8" rx="1"/><path d="M4 4h16M4 8h10"/>',pr:'<rect x="12" y="4" width="8" height="10" rx="1"/><path d="M4 5h5M4 9h5M4 13h5M4 18h16"/>',pl:'<rect x="4" y="4" width="8" height="10" rx="1"/><path d="M15 5h5M15 9h5M15 13h5M4 18h16"/>',hand:'<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',cover:'<rect x="5" y="3" width="14" height="18" rx="1.500"/><path d="M9 7h6M8 16h8"/>',one:'<rect x="4" y="4" width="16" height="16" rx="1.500"/><path d="M8 9h8M8 13h8"/>',two:'<rect x="4" y="4" width="16" height="16" rx="1.500"/><path d="M12 4v16M15 9h2M7 9h2M15 13h2M7 13h2"/>',mos:'<rect x="4" y="4" width="10" height="16" rx="1"/><path d="M17 4h3v7h-3zM17 14h3v6h-3z"/>',four:'<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>'};
const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const STEPS=[...SEC.map(q=>[q.ic,q.s]),['send',tr("التسليم")]],END=4;
const get=p=>p.split('.').reduce((o,k)=>o[k],S),set=(p,v)=>{const k=p.split('.'),l=k.pop();k.reduce((o,k)=>o[k],S)[l]=v};
const url=id=>{const p=pics[id];return p?p.src||(p._u=p._u||p.toDataURL('image/jpeg',.7)):''};

/* what each section still needs */
const has1=s=>(s.arT+s.ar+s.enT+s.en).trim();
/* every story has an Arabic half and an English half. All the fixed words, on the site and on the newspaper, are in the language of the site */
const LG=()=>UI,ORDER=()=>UI=='en'?['en','ar']:['ar','en'],inL=(l,k)=>l=='ar'?k=='T'?tr("العنوان باللغة العربية"):tr("النص باللغة العربية"):k=='T'?tr("العنوان باللغة الإنجليزية"):tr("النص باللغة الإنجليزية");
const needs=i=>{const q=SEC[i],s=S.sec[i],n=s.photos.length;return[...(n<q.min?[`${tr("أضف الصور المطلوبة")} (${n} / ${q.min})`]:[]),...(q.t?ORDER().filter(l=>!s[l+'T'].trim()).map(l=>l=='ar'?tr("اكتب العنوان باللغة العربية"):tr("اكتب العنوان باللغة الإنجليزية")):[])]};
/* a step opens only when every step before it is done */
const reach=()=>{const n=SEC.findIndex((q,i)=>needs(i).length);return n<0?END:n};
const checks=()=>`<div class="req">${SEC.map((q,i)=>{const N=needs(i);return`<button data-z="s-${i}" class="${N.length?'':'yes'}">${ic(N.length?q.ic:'ok')}<span><b>${UI=='en'?q.en:q.ar}</b>${N.map(x=>`<small>${x}</small>`).join('')}</span></button>`}).join('')}</div>`;
// Deadline notice for the school: days left in a ring, wording gets firmer as the 10th comes closer
const dueCard=(m,h='h1')=>{const d=Math.ceil((dueAt(m)-Date.now())/864e5),en=UI=='en',M=new Intl.DateTimeFormat(LOC(UI),{month:'long'}).format(new Date(+m.slice(0,4),+m.slice(5)-1,15)),day=`${DUE} ${new Intl.DateTimeFormat(LOC(UI),{month:'long'}).format(new Date(+m.slice(0,4),+m.slice(5)-2,15))}`;
 const t=d<1?(en?`The ${M} deadline has passed`:`انتهى موعد جريدة ${M}`):d==1?(en?'Today is the last day':'اليوم آخر موعد للتسليم'):d<8?(en?'Time is almost up':'الوقت أوشك على الانتهاء'):d<21?(en?`The ${M} deadline is close`:`اقترب موعد جريدة ${M}`):(en?`Time to prepare the ${M} issue`:`حان وقت تجهيز جريدة ${M}`);
 const s=d<1?(en?'Hand it in as soon as you can.':'يُرجى تسليمها في أقرب وقت.'):d==1?(en?'Hand in the newspaper before midnight.':'يُرجى تسليم الجريدة قبل منتصف الليل.'):(en?`Hand it in by the end of ${day}.`:`يُرجى تسليمها قبل نهاية يوم ${day}.`);
 const u=en?(d==1?'day':'days'):d>10?'يومًا':d>2?'أيام':d==2?'يومان':'يوم';
 return`<div class="dl${d<8?' hot':''}"><div class="ring" style="--p:${Math.max(0,Math.min(100,d/30*100))}%"><span>${d<1?ic('send'):`<b>${d}</b><small>${u}</small>`}</span></div><div><${h}>${t}</${h}><p>${s}</p></div></div>`};
const dueLine=m=>{const d=Math.ceil((dueAt(m)-Date.now())/864e5);return`${tr("آخر موعد للتسليم")}: ${new Intl.DateTimeFormat(LOC(UI),{day:'numeric',month:'long',year:'numeric'}).format(new Date(+m.slice(0,4),+m.slice(5)-2,DUE))} · ${d>0?`${tr("الأيام الباقية")}: ${d}`:tr("انتهى الموعد")}`};
const secForm=i=>{const s=S.sec[i],q=SEC[i],P=s.photos,b='sec.'+i;
 return`<div class="sh"><h2>${UI=='en'?q.en:q.ar}</h2><p>${q.hint}</p></div>`
 +`<div class="lab"><span>${tr("الصور")} <em>${tr("إجباري")}</em> · <bdi dir="ltr">${P.length} / ${q.min<q.max?q.min+'–':''}${q.max}</bdi></span>${P.length<q.max?`<div class="pick low">${ic('pic')}${q.max>1?tr("أضف صور"):tr("أضف صورة")}<input type="file" accept="image/*" ${q.max>1?'multiple':''} id="u-${b}" data-u="${b}" aria-label="${tr("أضف صور")}"></div>`:''}<div class="grid">${P.map((p,j)=>`<div class="has"><img src="${url(p.img)}" alt=""><button class="x" data-a="delP" data-i="${j}" aria-label="${tr("حذف الصورة")}">${ic('x')}</button>${j?`<button class="x mv" data-a="upP" data-i="${j}" aria-label="${tr("تقديم الصورة")}" title="${tr("تقديم الصورة")}">${ic('mv')}</button>`:''}<input id="f-${b}.photos.${j}.cap" data-p="${b}.photos.${j}.cap" type="text" dir="auto" value="${esc(p.cap)}" placeholder="${tr("وصف")}" aria-label="${tr("وصف الصورة")}"></div>`).join('')}</div></div>`
 +(q.t?ORDER().map(l=>`<label><span>${inL(l,'T')} <em>${tr("إجباري")}</em></span><input type="text" id="f-${b}.${l}T" data-p="${b}.${l}T" dir="${l=='ar'?'rtl':'ltr'}" lang="${l}" required value="${esc(s[l+'T'])}"></label><label>${inL(l,'')}<textarea class="big" id="f-${b}.${l}" data-p="${b}.${l}" dir="${l=='ar'?'rtl':'ltr'}" lang="${l}">${esc(s[l])}</textarea></label>`).join(''):'')};
const PG=n=>n<END?secForm(n)
 :`<div class="sh"><h2>${tr("التسليم")}</h2><p>${dueLine(S.month)}</p></div>`+checks()+`<label>${FLOW.status=='returned'?tr("ما التعديلات التي أُجريت؟"):tr("رسالة إلى الإدارة")}<textarea id="reply" placeholder="${tr("اختياري")}"></textarea></label><div class="end"><button class="go" data-z="send" ${ready()?'':'disabled'}>${ic('send')}${FLOW.status=='returned'?tr("تسليم النسخة المعدّلة"):tr("تسليم الجريدة")}</button>${ready()?'':`<p>${tr("يُرجى استكمال العناصر الناقصة أعلاه لتتمكن من التسليم.")}</p>`}</div>`;
const ready=()=>SEC.every((q,i)=>!needs(i).length);
const curS=()=>step<END?S.sec[step]:null;
function navs(){const m=Math.min(reach(),seen);$('nav').innerHTML=STEPS.map(([k,t],i)=>{const ok=i<END&&i<=Math.max(step,seen)&&!needs(i).length;return`<button data-n="${i}" class="${ok?'done':''}" ${i>m?'aria-disabled="true"':''} ${i==step?'aria-current="step"':''}>${ic(ok?'ok':k)}${t}</button>`}).join('')}
function form(){$('edit').dataset.s=RO?'end':step==END?'end':step;$('edit').classList.toggle('ro',RO);$('nav').hidden=RO;document.querySelector('.foot').hidden=RO;$('note').hidden=RO||FLOW.status!='returned';if(RO)return panel();
 const nt=FLOW.notes.filter(n=>n.act=='return').at(-1);if(nt)$('note').innerHTML=`<b>${tr("ملاحظات الإدارة")}</b><p>${esc(nt.text)}</p>`;
 navs();$('f').innerHTML=PG(step);$('prev').disabled=!step;$('next').hidden=step==END}
$('f').addEventListener('click',e=>{const z=e.target.closest('[data-z]')?.dataset.z;if(z=='send')send();else if(z)go(+z.slice(2))});
function dark(c){let v=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));const L=()=>v.map(x=>(x/=255)<=.03928?x/12.92:((x+.055)/1.055)**2.4).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);while(L()>.17)v=v.map(x=>x*.94);return'#'+v.map(x=>Math.round(x).toString(16).padStart(2,'0')).join('')}

function commit(re){const j=JSON.stringify(S);if(j!==last){hist.push(last);if(hist.length>80)hist.shift();last=j;later2()}$('undo').disabled=!hist.length;if(re){const f=document.activeElement?.closest?.('#f [data-z]')?.dataset.z;form();if(f)$('f').querySelector(`[data-z="${f}"]`)?.focus({preventScroll:true})}later()}
let ct,lt;const later=()=>{clearTimeout(lt);lt=setTimeout(draw,120)};
/* the furthest step opened so far. Only the Next button opens a new one */
let seen=0;
const go=(n,next)=>{const r=reach(),m=next?r:Math.min(r,seen);if(n>m){if(r>seen||r==END)return say(tr("اضغط «التالي» للمتابعة."));if(step!=r)go(r);say(needs(r).join(UI=='en'?', ':'، ')+'.');(S.sec[r].photos.length<SEC[r].min?$('u-sec.'+r):[...$('f').querySelectorAll('[required]')].find(x=>!x.value.trim()))?.focus();return}step=Math.max(0,Math.min(END,n));if(step>seen){seen=step;later2()}form();scrollTo(0,0);$('side').scrollTop=0;later()};
$('nav').onclick=e=>{const b=e.target.closest('button');if(b)go(+b.dataset.n)};$('prev').onclick=()=>go(step-1);$('next').onclick=()=>go(step+1,1);
$('f').addEventListener('input',e=>{const p=e.target.dataset.p;if(!p)return;set(p,e.target.value);later();clearTimeout(ct);ct=setTimeout(()=>{commit();if(!RO&&!$('edit').hidden)navs()},500)});
$('f').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!b.dataset.a)return;const{a}=b.dataset,i=+b.dataset.i;
 if(a=='word')return saveWord([[ID,location.hash.match(/branch\d+$/)[0]]],b);if(a=='pdf'||a=='png')return save(a,b);
 const P=curS()?.photos;if(a=='upP')P.splice(i-1,0,...P.splice(i,1));if(a=='delP'){P.splice(i,1);say(tr("تم الحذف. يمكن استعادته بالضغط على «تراجع»."))}commit(1)});
$('f').addEventListener('change',async e=>{const t=e.target,p=t.dataset.u;if(!p)return;const n=+p.slice(4),s=S.sec[n],room=SEC[n].max-s.photos.length,fs=[...t.files].slice(0,room),extra=t.files.length>room,ids=[];let bad=0;say(tr("جارٍ رفع الصورة…"));const at=ID;
 for(const f of fs){try{const u=URL.createObjectURL(f),i=new Image;i.src=u;await i.decode();const nw=i.naturalWidth||600,nh=i.naturalHeight||600;
  const k=Math.min(1,2400/Math.max(nw,nh)),c=document.createElement('canvas');c.width=nw*k;c.height=nh*k;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);const id=uid(),b=await new Promise(r=>c.toBlob(r,'image/jpeg',.88));
  try{await api('PUT','img/'+id,b)}catch{bad++;say(tr("تعذّر رفع الصورة. يُرجى المحاولة مرة أخرى."));continue}await loadPic(id,URL.createObjectURL(b));ids.push(id)}catch{bad++;say(tr("تعذّر فتح الصورة. يُرجى استخدام صيغة JPG أو PNG."))}}
 t.value='';if(at!==ID)return;if(!ids.length)return;if(!bad){if(extra)say(tr("الحد الأقصى للصور في هذا القسم:")+' '+SEC[n].max+'.');else $('msg').hidden=true}ids.forEach(img=>s.photos.push({img,cap:''}));commit(1)});
$('undo').onclick=()=>{clearTimeout(ct);if(JSON.stringify(S)!==last)commit();if(!hist.length)return;last=hist.pop();S=JSON.parse(last);later2();$('undo').disabled=!hist.length;form();later()};

/* page engine: 1240 x 1754 is A4 at 150 dpi. one language on a page: Arabic reads from the right, English from the left */
const W=1240,H=1754,M=70,CW=W-2*M,BOT=H-92;
const mc=document.createElement('canvas').getContext('2d');let wc=new Map;
const mw=(t,f)=>{const k=f+'|'+t;let v=wc.get(k);if(v==null){mc.font=f;v=mc.measureText(t).width;wc.set(k,v)}return v};
const FB='"IBM Plex Sans Arabic",sans-serif',FH='"Markazi Text",serif',FE='"PT Serif",serif',INK='#26262b',MUT='#6d6a65',GOLD='#b8a27a',PALE='#b9b4a9';
const A=()=>dark(S.accent),Z=()=>dark(S.accent2||S.accent),hair=(g,x,y,w)=>{g.fillStyle='#dfdad0';g.fillRect(x,y,w,1.5)};
function T(g,t,x,y,f,c=INK,al='right'){g.font=f;g.fillStyle=c;g.direction=isAr(t)?'rtl':'ltr';g.textAlign=al;g.fillText(t,x,y)}
/* lines of words, with room given by at(i) = [left, right] or null for a line that has no room */
function run(P,st,n,f,at){const out=[],sp=mw(' ',f);for(let i=0;i<n&&st.a<P.length;i++){const B=at(i);if(!B)continue;const w=B[1]-B[0];let t='',tw=0;while(st.b<P[st.a].length){const k=P[st.a][st.b],z=mw(k,f);if(t&&tw+sp+z>w)break;if(!t&&z>w){let c=k.length;while(c>1&&mw(k.slice(0,c),f)>w)c--;t=k.slice(0,c);tw=mw(t,f);if(c<k.length)P[st.a][st.b]=k.slice(c);else st.b++;break}t+=(t?' ':'')+k;tw+=(tw?sp:0)+z;st.b++}
 const end=st.b>=P[st.a].length;out.push({t,w:tw,end,i,l:B[0],r:B[1]});if(end){st.a++;st.b=0}}return out}
const paras=t=>String(t).split(/\n+/).map(s=>s.trim()).filter(Boolean).map(p=>p.split(/\s+/));
const wrap=(t,f,w)=>run(paras(t),{a:0,b:0},999,f,()=>[0,w]);
/* a headline never leaves one short word alone on its last line */
function balW(t,f,w){let L=wrap(t,f,w),q=w;if(L.length<2)return w;for(let k=w*.96;k>w*.55&&L.at(-1).w<k*.6;k-=w*.04){const N=wrap(t,f,k);if(N.length!==L.length)break;L=N;q=k}return q}
const bal=(t,f,w)=>wrap(t,f,balW(t,f,w));
function img(g,id,x,y,w,h,pos=.5){const p=pics[id];if(!p)return;const pw=p.naturalWidth||p.width,ph=p.naturalHeight||p.height,k=Math.max(w/pw,h/ph),sw=w/k,sh=h/k;g.drawImage(p,(pw-sw)/2,(ph-sh)*pos,sw,sh,x,y,w,h)}
const asp=id=>{const p=pics[id];return p?(p.naturalHeight||p.height)/(p.naturalWidth||p.width):.66};
/* the four-point star comes from the Britus mark */
const orn=(g,x,y,r)=>{g.fillStyle=GOLD;g.beginPath();g.moveTo(x,y-r);g.arc(x+r,y-r,r,Math.PI,Math.PI/2,true);g.arc(x+r,y+r,r,-Math.PI/2,Math.PI,true);g.arc(x-r,y+r,r,0,-Math.PI/2,true);g.arc(x-r,y-r,r,Math.PI/2,0,true);g.fill()};
const rule=(g,x,y,w)=>{const c=x+w/2;hair(g,x,y,w/2-26);hair(g,c+26,y,w/2-26);orn(g,c,y+.75,11)};

const HG=46,HW=(CW-HG*2)/2;
const put=(L,y,lh,f,c,fs,ar,just)=>L.map(l=>{const n=l.t.split(' ').length-1,w=l.r-l.l;return{t:l.t,x:ar?l.r:l.l,y:y+l.i*lh+lh*.74,f,c,ar,ws:just&&ar&&!l.end&&n>0&&w>fs*12?(w-l.w)/n:0}});
/* body text from y down, going around the photos in R, then on to as many pages as it needs. The last page has even columns */
function flow(P,st,fs,lh,f,y,ar,two,bot){const X=M+CW,out=[];
 while(st.a<P.length&&out.length<200){const C=!two?[[M,X]]:ar?[[X-HW,X],[M,M+HW]]:[[M,M+HW],[X-HW,X]],max=Math.max(0,Math.floor((bot-y)/lh));
  const fill=n=>{const Q=P.map(p=>p.slice()),s={...st};return{Q,s,L:C.map(c=>run(Q,s,n,f,()=>c))}};let v=fill(max);
  if(v.s.a>=P.length&&C.length>1)for(let n=Math.max(1,Math.ceil(v.L.flat().length/2));n<max;n++){const u=fill(n);if(u.s.a>=P.length){v=u;break}}
  P=v.Q;st=v.s;const L=v.L.flat();out.push({L:put(L,y,lh,f,INK,fs,ar,1),end:L.length?y+(Math.max(...L.map(l=>l.i))+1)*lh:y,bar:v.L[1]?.length?y:0});y=TOP}
 return out}
/* a story: Arabic on the right half, English on the left, each with its headline. The longer one goes on to the next page.
   An older story that has only one language takes the whole width */
function tell(s,fs,y,bot){const X=M+CW,lh=Math.round(fs*1.76),full=['ar','en'].filter(l=>(s[l+'T']+s[l]).trim()),use=full.length==1&&RO?full:['ar','en'],one=use.length<2,out=[];
 const V=use.map(l=>{const ar=l=='ar',no=!s[l+'T'].trim(),t=no?RO?'':inL(l,'T'):s[l+'T'],ts=fs*(ar?2.1:1.8),tl=ts*1.1,tf=`600 ${ts}px ${FH}`,w=one?CW:HW,c=ar?[X-w,X]:[M,M+w],q=balW(t,tf,w),TL=run(paras(t),{a:0,b:0},60,tf,()=>ar?[X-q,X]:[M,M+q]);
  return{ar,c,f:`400 ${ar?fs:fs*.96}px ${FB}`,P:paras(s[l]),st:{a:0,b:0},n:words(s[l]),T:put(TL,y,tl,tf,no?PALE:A(),ts,ar),h:TL.length?(TL.at(-1).i+1)*tl+fs*.6:0}});
 const ty=y+Math.max(...V.map(v=>v.h));
 if(one){const v=V[0],G=flow(v.P,v.st,fs,lh,v.f,ty,v.ar,v.n>70,bot);if(!G.length)G.push({L:[],end:ty});G[0].L.unshift(...v.T);return G}
 out.push({L:V.flatMap(v=>v.T),end:ty,bar:y});let at=ty,left=V.filter(v=>v.st.a<v.P.length);
 while(left.length&&out.length<200){if(out.length>1||at==TOP){if(left.length==1){const v=left[0];out.push(...flow(v.P,v.st,fs,lh,v.f,TOP,v.ar,1,bot));break}out.push({L:[],end:TOP,bar:TOP})}
  const G=out.at(-1);for(const v of left){const L=run(v.P,v.st,Math.max(0,Math.floor((bot-at)/lh)),v.f,()=>v.c);G.L.push(...put(L,at,lh,v.f,INK,fs,v.ar,1));if(L.length)G.end=Math.max(G.end,at+(L.at(-1).i+1)*lh)}
  at=TOP;left=left.filter(v=>v.st.a<v.P.length)}
 return out}
/* empty frames for a section that has nothing yet */
function boxes(n,x,y,w,h){const g=16,r=(a,b,c,d)=>({x:x+a,y:y+b,w:c,h:d}),v=(w-g)/2;if(n<2)return[r(0,0,w,h)];if(n==2)return[r(v+g,0,v,h),r(0,0,v,h)];const u=(h-g)/2;if(n==3){const b=w*.62,s=w-b-g;return[r(s+g,0,b,h),r(0,0,s,u),r(0,u+g,s,u)]}if(n==4)return[r(v+g,0,v,u),r(0,0,v,u),r(v+g,u+g,v,u),r(0,u+g,v,u)];
 const a=h*.56,l=h-a-g,c=n-3,t=(w-(c-1)*g)/c;return[...boxes(3,x,y,w,a),...Array.from({length:c},(_,k)=>r((c-1-k)*(t+g),a+g,t,l))]}
/* whole photos, never cut: rows that keep every photo's own shape. Photos stand side by side, never one alone above or below the others: two or three share one row, more make rows of two or more, and the largest, most even way wins */
function fit(P,y,max,ar){const g=16,n=P.length,A=P.map(p=>asp(p.img));let best={s:-1};
 for(let b=0;b<1<<(n-1);b++){const rows=[[0]];for(let i=1;i<n;i++)b>>(i-1)&1?rows.push([i]):rows.at(-1).push(i);
  if(n>1&&rows.some(q=>q.length<2))continue;
  const hs=rows.map(q=>(CW-g*(q.length-1))/q.reduce((t,i)=>t+1/A[i],0)),sum=hs.reduce((t,h)=>t+h,0),gaps=g*(rows.length-1),k=Math.min(1,(max-gaps)/sum),ar1=rows.flatMap((q,j)=>q.map(i=>(hs[j]*k)**2/A[i])),all=ar1.reduce((t,v)=>t+v,0),s=all*(Math.min(...ar1)/(all/n))**.35;if(s>best.s)best={s,rows,hs,k,h:sum*k+gaps}}
 const R=[];let t=y;best.rows.forEach((q,j)=>{const h=best.hs[j]*best.k,w=q.map(i=>h/A[i]),tw=w.reduce((a,v)=>a+v,0)+g*(q.length-1);let x=M+(CW-tw)/2;(ar?[...q].reverse():q).forEach(i=>{R[i]={x,y:t,w:h/A[i],h};x+=h/A[i]+g});t+=h+g});return{R,h:best.h}}
const wall=(P,ar)=>fit(P,TOP,BOT-8-TOP,ar).R;
const TOP=268,share=(P,m)=>{const k=Math.ceil(P.length/m),o=[];for(let i=0,j=0;j<k;j++){const n=Math.ceil((P.length-i)/(k-j));o.push(P.slice(i,i+n));i+=n}return o};
/* one section: a page of its own, with more pages only when the text or the photos need them */
function band(g,t,l){const c=W/2,y=150,f=l=='ar'?`600 76px ${FH}`:`600 60px ${FH}`,h=mw(t,f)/2+34;T(g,t,c,y+62,f,Z(),'center');hair(g,M,y+42,CW/2-h);hair(g,c+h,y+42,CW/2-h);orn(g,c-h,y+42.75,9);orn(g,c+h,y+42.75,9)}
function secPages(i,edit){const q=SEC[i],s=S.sec[i],l=LG(),P=s.photos,Y1=BOT-8,AH=Y1-TOP,pos=i==1?.2:.5,blank=edit&&!P.length&&!has1(s),out=[];
 const add=(X,R,ps,fs)=>out.push({sec:i,R,ps,fs,end:X?X.end:Math.max(...R.map(r=>r.y+r.h)),draw(g){const c=W/2;band(g,q[l],l);
  R.forEach((r,j)=>{if(ps[j])return shot(g,ps[j],r,pos);g.fillStyle='#f6f4ef';g.fillRect(r.x,r.y,r.w,r.h);g.strokeStyle='#ddd7ca';g.lineWidth=2;g.setLineDash([10,9]);g.strokeRect(r.x+1,r.y+1,r.w-2,r.h-2);g.setLineDash([]);T(g,l=='ar'?'صورة':'Photo',r.x+r.w/2,r.y+r.h/2+8,`400 24px ${FB}`,PALE,'center')});
  if(X){if(X.bar){g.fillStyle='#e6e1d7';g.fillRect(c-.75,X.bar+8,1.5,X.end-X.bar-8)}for(const k of X.L){if(k.ws&&'wordSpacing'in g)g.wordSpacing=k.ws.toFixed(2)+'px';T(g,k.t,k.x,k.y,k.f,k.c,k.ar?'right':'left');if('wordSpacing'in g)g.wordSpacing='0px'}}}});
 if(!q.t){if(P.length)share(P,6).forEach(v=>add(null,wall(v,l=='ar'),v));else if(blank)add(null,boxes(6,M,TOP,CW,AH),[]);return out}
 const now=P.slice(0,6),n=blank?2:now.length;let G=null,R=[],FS=0;
 {const max=n<3?760:860,best=now.length?fit(now,TOP,max).h:n?480:0,size=fs=>{const v=tell(s,fs,0,1e7)[0];return v.end};let fs=0,ph=0;
  if(size(20)<=AH-(n?best*.45+34:0)){let top=-1;for(let v=34;v>=20;v--){const h=AH-size(v)-34;if(h<(n?best*.45:-34))continue;/* the best balance of photo size and letter size */const m=n?Math.min(1,h/best)**.6*Math.min(1,v/28)**1.3:v;if(m>top){top=m;fs=v;ph=h}}}else{fs=22;ph=best*.75}
  if(n){ph=Math.min(best,ph);if(now.length){const v=fit(now,TOP,ph,l=='ar');R=v.R;ph=v.h}else R=boxes(n,M,TOP,CW,ph)}G=tell(s,fs,TOP+(n?ph+34:0),Y1);FS=fs}
 G.forEach((X,k)=>add(X,k?[]:R,k?[]:now,FS));if(P.length>6)share(P.slice(6),6).forEach(v=>add(null,wall(v,l=='ar'),v));return out}
function shot(g,p,{x,y,w,h},pos){img(g,p.img,x,y,w,h,pos);if(!p.cap)return;const cf=`600 19px ${FB}`;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();const q=g.createLinearGradient(0,y+h-84,0,y+h);q.addColorStop(0,'#0000');q.addColorStop(1,'#000b');g.fillStyle=q;g.fillRect(x,y+h-84,w,84);const l=wrap(p.cap,cf,w-36),t=l[0].t+(l.length>1?'…':'');T(g,t,isAr(t)?x+w-18:x+18,y+h-16,cf,'#fff',isAr(t)?'right':'left');g.restore()}

const mon=(m,l)=>new Intl.DateTimeFormat(LOC(l),{month:'long',year:'numeric'}).format(new Date(+m.slice(0,4),+m.slice(5)-1,15)),mlab=m=>/^\d{4}-\d\d$/.test(m)?mon(m,UI):'';
const logo=(g,cx,cy,s)=>{const l=pics[S.logo];if(!l)return 0;const k=Math.min(s/(l.naturalWidth||l.width),s/(l.naturalHeight||l.height)),w=(l.naturalWidth||l.width)*k,h=(l.naturalHeight||l.height)*k;g.drawImage(l,cx-w/2,cy-h/2,w,h);return s};
/* the whole newspaper. While it is being filled every section keeps its page; the finished one leaves out an empty photo page */
function best(){if(wc.size>60000)wc=new Map;const edit=!RO&&!$('edit').hidden;return{pages:SEC.flatMap((q,i)=>secPages(i,edit)),l:LG()}}
function masthead(g,l){const ar=l=='ar',X=W-M;
 const w=logo(g,ar?X-30:M+30,62,60)?74:0,no=iname(S.issue,l)+(mlab(S.month)?' · '+mon(S.month,l):'');
 if(ar){T(g,S.name,X-w,76,`600 42px ${FH}`,A());T(g,no,M,74,`500 32px ${FH}`,Z(),'left')}else{T(g,S.nameEn,M+w,74,`600 38px ${FH}`,A(),'left');T(g,no,X,74,`500 30px ${FH}`,Z())}rule(g,M,110,CW)}
function paint(g,P,n){const l=P.l,ar=l=='ar',X=W-M;g.textBaseline='alphabetic';g.fillStyle='#fff';g.fillRect(0,0,W,H);
 masthead(g,l);P.pages[n].draw(g);rule(g,M,H-68,CW);const f=`400 19px ${FB}`,a=ar?'right':'left',z=ar?'left':'right';T(g,[S.school,S.branch].filter(Boolean).join(' · '),ar?X:M,H-32,f,MUT,a);T(g,`${n+1}`,ar?M:X,H-32,f,MUT,z)}
const canv=(P,n,k,c=document.createElement('canvas'))=>{c.width=Math.round(W*k);c.height=Math.round(H*k);const g=c.getContext('2d');g.scale(k,k);paint(g,P,n);return c};
const px=()=>Math.min(2,Math.min(760,$('out').clientWidth)*(devicePixelRatio||1)/W);
/* beside the form: only the page of the step being filled. The whole newspaper shows at hand in */
function draw(){const o=$('out');if(!o.clientWidth||!S)return;const P=best(),V=P.pages.map((p,n)=>n).filter(n=>RO||step==END||P.pages[n].sec==step),C=o.getElementsByTagName('canvas');while(C.length>V.length)C[C.length-1].remove();while(C.length<V.length)o.append(document.createElement('canvas'));
 [...C].forEach((c,k)=>{c.setAttribute('role','img');c.setAttribute('aria-label',tr("صفحة")+' '+(V[k]+1));canv(P,V[k],px(),c)})}
let ow=0;const ro=new ResizeObserver(()=>{const w=$('out').clientWidth;if(w&&w!==ow){ow=w;later()}});ro.observe($('out'));

const fonts=()=>Promise.race([new Promise(r=>setTimeout(r,8000)),Promise.allSettled([`400 20px ${FB}`,`600 20px ${FB}`,`500 20px ${FH}`,`600 20px ${FH}`,`700 20px ${FH}`,`400 20px ${FE}`].flatMap(f=>[document.fonts.load(f,'جريدة'),document.fonts.load(f,'Ab1')]))]);
const safe=t=>t.replace(/[\\/:*?"<>|]/g,' '),dl=(blob,n)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)};
/* an issue as a Word file with the design of the PDF: the page engine gives the sizes, word.js writes them */
const bytes=async b=>new Uint8Array(await b.arrayBuffer()),part=async(w,h,f)=>{const c=document.createElement('canvas');c.width=w*3;c.height=h*3;const g=c.getContext('2d');g.scale(3,3);g.fillStyle='#fff';g.fillRect(0,0,w,h);f(g);return{png:1,w,h,b:await bytes(await new Promise(r=>c.toBlob(r,'image/png')))}};
let WF=null;
async function toWord(id,u){const q='?branch='+u,s=(await api('GET','issue/'+id+q)).s,sec=secs(s.sec),B0=BRANDS[u],raw={},had=new Set(Object.keys(pics)),get=async p=>{const f=await fetch(p);if(!f.ok)throw Error(p);return f.blob()};
 WF=WF||await Promise.all([['Markazi Text SemiBold','markazi','Times New Roman'],['IBM Plex Sans Arabic','plex','Arial']].map(async([name,f,alt])=>({name,alt,b:await bytes(await get(`fonts/word/${f}.ttf`))}))).catch(e=>{WF=null;throw e});await fonts();
 await Promise.all([...new Set(used({sec}))].map(async i=>{const b=await get('/api/img/'+encodeURIComponent(i)+q),o=URL.createObjectURL(b);raw[i]=await bytes(b);await loadPic(i,o);if(!pics[i])throw Error('img')}));
 const em=await get(B0.em),eo=URL.createObjectURL(em);await loadPic('wl',eo);
 /* the layout of this issue, worked out without a pause so that the open screen never sees it */
 const keep=[S,BR,RO];let L,a,head,bands;try{BR=B0;RO=true;S={...empty(),logo:'wl',issue:s.issue,month:s.month,sec};a=A();L=SEC.map((_,i)=>secPages(i,false));
  head=part(CW,92,g=>{g.translate(-M,-30);masthead(g,LG())});bands=SEC.map(q=>part(CW,137,g=>{g.translate(-M,-125);band(g,q[LG()],LG())}))}finally{[S,BR,RO]=keep}
 const ar=LG()=='ar',hex=c=>{const g=document.createElement('canvas').getContext('2d');g.fillStyle=c;return g.fillStyle.slice(1).toUpperCase()},out=[];
 for(const[i,G]of L.entries()){if(!G.length)continue;const p=G[0],x=sec[i],R=p.R,ph=R.length?Math.max(...R.map(r=>r.y+r.h))-TOP:0,cap=p.ps.some(x=>x.cap)?34*new Set(R.map(r=>Math.round(r.y))).size:0,rows=new Map;let k=1,fs=p.fs;
  /* room to spare, so that a wider font on another computer still ends on the same page: slightly smaller letters first, then smaller photos */
  if(SEC[i].t&&G.length==1){const need=(p.end-TOP-ph)*1.13+20,room=BOT-TOP-cap;const f=t=>Math.min(1,Math.sqrt(Math.max(0,room-ph*t)/need));if(ph)k=Math.min(1,Math.max(.7,(room-need*.88**2)/ph));fs=Math.max(17,Math.floor(2*fs*f(k))/2)}else if(ph)k=Math.min(1,(BOT-TOP-cap-20)/ph);
  R.forEach((r,j)=>{const y=Math.round(r.y);rows.set(y,[...rows.get(y)||[],{x:r.x,w:r.w*k,h:r.h*k,b:raw[p.ps[j].img],cap:p.ps[j].cap.trim()}])});const end=l=>{const ts=fs*(l=='ar'?2.1:1.8);return Math.max(0,HW-balW(x[l+'T'],`600 ${ts}px ${FH}`,HW)*1.1)};
  out.push({band:await bands[i],rows:[...rows.values()].map(v=>v.sort((m,n)=>m.x-n.x)),story:SEC[i].t?{fs,ar:{t:x.arT,b:x.ar,end:end('ar')},en:{t:x.enT,b:x.en,end:end('en')}}:null})}
 if(!out.length)throw Error('empty');for(const i in pics)if(!had.has(i)){URL.revokeObjectURL(pics[i].src);delete pics[i]}
 const no=iname(s.issue);return{blob:WORD.word({ar,a:hex(a),foot:[B0.school,B0.sub].filter(Boolean).join(' · '),head:await head,rule:await part(CW,24,g=>rule(g,0,11,CW)),fonts:WF,secs:out}),name:safe(`${full(u)} - ${no} - ${mlab(s.month)}.docx`)}}
async function saveWord(list,b){b.disabled=true;say(tr("جارٍ تجهيز ملف Word…"));try{const F=[];for(const[id,u]of list)F.push(await toWord(id,u));
 if(F.length==1)dl(F[0].blob,F[0].name);else{const Z=[];for(const f of F)Z.push([f.name,new Uint8Array(await f.blob.arrayBuffer())]);dl(WORD.zip(Z),safe(`${tr("الإصدارات المعتمدة")} - ${mlab(M0)}.zip`))}say(tr("الملف جاهز."))}catch(e){console.error(e);say(tr("لم يكتمل التنزيل. يُرجى المحاولة مرة أخرى."))}b.disabled=false}
async function save(kind,b){b.disabled=true;say(tr("جارٍ تجهيز الجريدة…"));const fn=[LG()=='en'?S.nameEn:S.name,iname(S.issue,LG()),[S.school,S.branch].filter(Boolean).join(' '),mon(S.month,LG())].filter(Boolean).join(' - ').replace(/[\\/:*?"<>|]/g,' ');
 try{await fonts();const P=best();if(kind=='pdf'){const D=new jspdf.jsPDF({unit:'mm',format:'a4'});for(let n=0;n<P.pages.length;n++){if(n)D.addPage();D.addImage(canv(P,n,2).toDataURL('image/jpeg',.93),'JPEG',0,0,210,297)}dl(D.output('blob'),fn+'.pdf')}
 else for(let n=0;n<P.pages.length;n++){dl(await new Promise(r=>canv(P,n,2).toBlob(r,'image/png')),`${fn} - ${tr("صفحة")} ${n+1}.png`);await new Promise(r=>setTimeout(r,400))}say(tr("الجريدة جاهزة."))}catch(e){console.error(e);say(tr("لم يكتمل التنزيل. يُرجى المحاولة مرة أخرى."))}b.disabled=false}

/* screens */
const dlg=h=>{$('dlg').innerHTML=h;if(!$('dlg').open)$('dlg').showModal()};
const go2=h=>{if(location.hash==h)route();else location.hash=h};
const VIEWS=['home','edit','done'];
const show=v=>{$('home').classList.toggle('adm2',!!ME?.admin);$('login').hidden=v!='login';$('app').hidden=v=='login';VIEWS.forEach(x=>$(x).hidden=v!=x);$('back').hidden=v=='home';$('undo').hidden=v!='edit'||RO;$('pw').hidden=v!='home';if(v!='edit')mark('')};
const ST={draft:tr("قيد الإعداد"),submitted:tr("لدى الإدارة"),returned:tr("يحتاج إلى تعديل"),approved:tr("معتمد")},stat=i=>ME.admin&&i.status=='submitted'?i.n>1?tr("وصلت النسخة المعدّلة"):tr("بانتظار المراجعة"):ME.admin&&i.status=='returned'?tr("لدى الفرع للتعديل"):ST[i.status]||ST.draft;
const chip=i=>`<span class="chip ${esc(i.status)}">${stat(i)}</span>`;
/* each school's own emblem and colours */
async function brand(u){const b=BRANDS[u];BR=b||B('Britus Education','','edu');const R=document.documentElement.style;R.setProperty('--red',BR.b||BR.a);if(b)await loadPic('br',b.em);$('hl').src=b?b.em:'brand/em-sheff.png'}
/* the group's mark, shown while real work happens and long enough to finish its opening */
async function loader(t,work,min=2300){const L=$('load');L.innerHTML=`<div class="lg" role="img" aria-label="Britus Education">${'<i></i>'.repeat(9)}</div><hr>${t?`<p role="status">${esc(t)}</p>`:''}`;L.className='';L.hidden=false;try{const[r]=await Promise.all([work(),new Promise(r=>setTimeout(r,min))]);return r}finally{L.className='bye';setTimeout(()=>{if(L.className=='bye')L.hidden=true},560)}}

let turn=0;
async function route(){const t=++turn;await flush();const h=location.hash.slice(1);if(!ME)return login(h.match(/^in-(branch\d+|admin)$/)?.[1]);scrollTo(0,0);$('who').textContent=ME.admin?tr("الإدارة"):full(ME.u);
 try{const e=h.match(/^([ed])-([a-z0-9]+)(?:-(branch\d+))?$/);if(e)return await openIssue(e[2],ME.admin?e[3]:'',e[1]=='d');ID='';await brand(ME.u);if(ME.admin)return h=='users'?await users():await board(h.match(/^m-(\d{4}-\d\d)$/)?.[1]);await issues()}
 catch(x){if(t!==turn)return;console.error(x);if(x.status==401){ME=null;route()}else{show('home');$('home').innerHTML=tr("<div class=\"head\"><h1>تعذّر فتح الصفحة</h1><button class=\"go\" id=\"again\">إعادة المحاولة</button></div>");$('again').onclick=route}}}

/* sign in: pick the school, then its own page with its own link */
async function login(u){show('login');await brand(u);const L=$('login');L.className=u?'one':'';
 if(!u){L.innerHTML=langBtn('corner')+`<div class="pickb"><img class="edu" src="brand/edu.png" alt="Britus Education"><h1>${tr("اختر مدرستك")}</h1><div class="schools">${Object.keys(BRANDS).map(k=>`<a href="#in-${k}"><img src="${BRANDS[k].lock}" alt="${esc(full(k))}"></a>`).join('')}</div><a class="adm" href="#in-admin">${tr("دخول الإدارة")}</a></div>`;return}
 const b=BRANDS[u];L.innerHTML=langBtn('corner')+`<form>${b?`<img class="lock" src="${b.lock}" alt="${esc(full(u))}">`:`<img class="edu" src="brand/edu.png" alt="Britus Education">`+tr("<h1>الإدارة</h1>")}<label>${tr("اسم المستخدم")}<input id="u" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" dir="ltr" required value="${u}"></label><label>${tr("كلمة المرور")}<input id="p" name="password" type="password" autocomplete="current-password" dir="ltr" required></label><button class="go" id="lb">${tr("تسجيل الدخول")}</button><p class="err" id="le" role="alert"></p><a class="adm" href="#">${tr("العودة إلى قائمة المدارس")}</a></form>`;
 $('p').focus({preventScroll:true});L.querySelector('form').onsubmit=async e=>{e.preventDefault();$('lb').disabled=true;$('le').textContent='';try{const m=await api('POST','login',{u:$('u').value,p:$('p').value});ME=m;await brand(m.u);history.replaceState(null,'','#');await loader(tr("أهلا بك"),route)}catch(x){if($('lb')){$('le').textContent=x.status==401?tr("اسم المستخدم أو كلمة المرور غير صحيحة."):x.status==429?tr("محاولات كثيرة. يُرجى المحاولة بعد 10 دقائق."):tr("لا يوجد اتصال. يُرجى المحاولة مرة أخرى.");$('lb').disabled=false}}}}

const cover=(i,b)=>`<img class="cv" src="/api/thumb/${esc(i.id)}?${b?'branch='+b+'&':''}t=${+i.at||0}" alt="">`;
/* the first month from now on that has no issue yet */
const nextM=L=>{let m=nowM();while(L.some(i=>i.month==m))m=addM(m,1);return m};
async function issues(){const L=await api('GET','issues');show('home');const H=$('home');
 if(!L.length){H.innerHTML=`<div class="first"><div><img class="lock" src="${BR.lock}" alt="${esc(full(ME.u))}">${dueCard(nowM())}<button class="go" id="mk">${iname(issueNo(nowM()))} · ${mlab(nowM())}</button></div></div>`}
 else H.innerHTML=`<div class="head"><div><h1>${tr("أعدادي")}</h1></div><button class="go" id="mk">${tr("عدد جديد")}</button></div>${dueCard(L.filter(i=>!['submitted','approved'].includes(i.status)&&/^\d{4}-\d\d$/.test(i.month)).map(i=>i.month).sort()[0]||nextM(L),'h2')}<div class="list">${L.map(i=>`<div class="iss"><button data-id="${esc(i.id)}" data-s="${esc(i.status)}">${cover(i)}<strong>${esc(iname(i.issue))}</strong><span>${esc(mlab(i.month))}</span></button><div class="under">${chip(i)}${['submitted','approved'].includes(i.status)?'':`<button class="txt del" data-del="${esc(i.id)}">${tr("حذف")}</button>`}</div></div>`).join('')}</div>`;
 H.onclick=async e=>{const x=e.target.closest('button');if(!x)return;if(x.dataset.id)return go2((['submitted','approved'].includes(x.dataset.s)?'#d-':'#e-')+x.dataset.id);
  if(x.dataset.del){if(!x.dataset.sure){x.dataset.sure=1;x.textContent=tr("تأكيد الحذف");x.classList.add('warn');setTimeout(()=>{if(x.isConnected){delete x.dataset.sure;x.textContent=tr("حذف");x.classList.remove('warn')}},4000);return}x.disabled=true;try{await api('DELETE','issue/'+x.dataset.del);route()}catch{x.disabled=false;say(tr("تعذّر الحذف. يُرجى المحاولة مرة أخرى."))}}
  if(x.id=='mk'){x.disabled=true;const n=empty();try{n.month=nextM(L);n.issue=issueNo(n.month);const id=uid();await api('PUT','issue/'+id,{s:n});go2('#e-'+id)}catch{x.disabled=false;say(tr("تعذّر إنشاء العدد. يُرجى المحاولة مرة أخرى."))}}}}

async function openIssue(id,b,done){const q=b?'?branch='+b:'',r=await api('GET','issue/'+id+q);await brand(b||ME.u);const e=empty();FLOW=r.flow;ID=id;REV=r.rev;RO=!!ME.admin;S={...e,issue:r.s.issue,month:r.s.month,sec:secs(r.s.sec)};
 await Promise.all(used(S).filter(i=>!pics[i]).map(i=>loadPic(i,'/api/img/'+encodeURIComponent(i)+q)));last=JSON.stringify(S);hist=[];dirty=false;$('undo').disabled=true;wc.clear();$('back').textContent=RO?tr("رجوع"):tr("أعدادي");
 $('back').onclick=()=>{clearTimeout(ct);if(!RO&&!$('edit').hidden&&JSON.stringify(S)!==last)commit();go2(RO?'#m-'+S.month:'#')};if(!RO&&(done||['submitted','approved'].includes(FLOW.status)))return finished();
 step=0;seen=RO||(r.flow?.status||'draft')!='draft'?END:r.s.seen??S.sec.reduce((m,s,i)=>s.photos.length||has1(s)?i:m,0);scrollTo(0,0);show('edit');if(!RO)mark(tr("تم الحفظ"));form();draw()}

/* hand in, then the school's own download page */
async function send(){clearTimeout(ct);if(JSON.stringify(S)!==last)commit();if(!ready())return go(END);const text=$('reply')?.value||'';
 try{await loader(tr("جارٍ تصميم جريدتكم…"),async()=>{await flush();if(dirty)throw Error('unsaved');FLOW=(await api('POST','issue/'+ID+'/submit',{text})).flow;await fonts();history.replaceState(null,'','#d-'+ID);finished()},4200)}catch{say(tr("لم يكتمل التسليم. يُرجى التحقق من الاتصال بالإنترنت والمحاولة مرة أخرى."))}}
function thread(){const N=FLOW.notes.filter(n=>n.text||n.act!='submit');return N.length?`<div class="thread">${N.map(n=>`<div class="${n.by=='admin'?'ad':''}"><b>${n.by=='admin'?n.act=='approve'?tr("الإدارة: معتمد"):tr("الإدارة"):tr("الفرع")}</b><time>${esc(new Intl.DateTimeFormat(LOC(UI),{day:'numeric',month:'long',hour:'numeric',minute:'2-digit'}).format(new Date(n.at)))}</time>${n.text?`<p>${esc(n.text)}</p>`:''}</div>`).join('')}</div>`:''}
function finished(){show('done');const P=best(),D=$('done'),a=FLOW.status=='approved';D.innerHTML=`<div class="stage"><div class="fan n${Math.min(3,P.pages.length)}"></div></div><div class="get"><img class="edu" src="brand/edu.png" alt="Britus Education"><img class="lock" src="${BR.lock}" alt="${esc(full(ME.u))}"><h1>${a?`${esc(iname(S.issue))} ${tr("معتمد")}`:`${esc(iname(S.issue))} ${tr("جاهز")}`}</h1><p>${esc(mlab(S.month))}</p><div>${chip(FLOW)}</div><div class="end"><button class="go" data-a="pdf">${ic('down')}${tr("تنزيل")} PDF</button><button data-a="png">${ic('pic')}${tr("تنزيل صور")}</button></div>${a?'':tr("<button class=\"txt\" id=\"recall\">سحب العدد للتعديل</button>")}${thread()}</div>`;
 for(let n=Math.min(3,P.pages.length)-1;n>=0;n--)D.querySelector('.fan').append(canv(P,n,1));D.onclick=async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.a)return save(b.dataset.a,b);if(b.id=='recall'){b.disabled=true;try{await api('POST','issue/'+ID+'/recall',{});go2('#e-'+ID)}catch(x){b.disabled=false;x.status==409?route():say(tr("تعذّر الفتح. يُرجى المحاولة مرة أخرى."))}}}}

/* main office: one month, ten schools */
let FIL='';const isLate=i=>(i?.month||M0)>=FIRST.m&&(i?.first||Date.now())>dueAt(i?.month||M0),late=i=>isLate(i)?`<span class="chip late">${tr("متأخر")}</span>`:'';let M0='';
async function board(d){M0=d||nowM();const w=await api('GET','admin/month?d='+M0),st=b=>b.items[0]?.status||'none',G=[['',tr("جميع المدارس"),()=>true],['submitted',tr("بانتظار المراجعة"),k=>k=='submitted'],['returned',tr("لدى الفرع للتعديل"),k=>k=='returned'],['approved',tr("معتمد"),k=>k=='approved'],['none',tr("لم يُسلَّم بعد"),k=>k=='none'||k=='draft']],OKS=w.branches.flatMap(b=>b.items.filter(i=>i.status=='approved').slice(0,1).map(i=>i.id+'-'+b.u));show('home');
 $('home').innerHTML=`<div class="head"><div><h1>${tr("إصدارات شهر")} ${esc(mlab(M0))}</h1><p>${dueLine(M0)}</p></div><div class="bar"><button data-w="${addM(M0,-1)}">${tr("الشهر السابق")}</button>${M0==nowM()?'':`<button data-w="${nowM()}">${tr("الشهر الحالي")}</button>`}<button data-w="${addM(M0,1)}">${tr("الشهر التالي")}</button><button data-users>${tr("بيانات دخول الفروع")}</button></div></div>
 <div class="sum">${G.map(([k,n,f])=>`<button data-f="${k}" class="s-${k}" aria-pressed="${FIL==k}"><b>${w.branches.filter(b=>f(st(b))).length}</b><span>${n}</span></button>`).join('')}</div>
 ${OKS.length>1?`<div class="bar" id="all"><button class="go" data-word="${OKS.map(x=>esc(x)).join(' ')}">${ic('down')}${tr("تنزيل جميع الإصدارات المعتمدة")} (Word)</button></div>`:''}
 <div class="ten">${w.branches.map(b=>{const B=BRANDS[b.u],[i,...more]=b.items;return`<article class="sch" data-st="${st(b)}"><div class="top"><img class="lock" src="${B.lock}" alt="${esc(full(b.u))}"></div>${i?`<button class="shot" data-o="${esc(i.id)}-${b.u}" aria-label="${tr("فتح الجريدة")} ${esc(full(b.u))}">${cover(i,b.u)}</button><div class="t"><strong>${esc(iname(i.issue))}</strong></div><div class="chips">${chip(i)}${late(i)}</div><button class="${i.status=='submitted'?'go':''}" data-o="${esc(i.id)}-${b.u}">${i.status=='submitted'?tr("مراجعة الجريدة"):tr("فتح الجريدة")}</button>${i.status=='approved'?`<button class="go" data-word="${esc(i.id)}-${b.u}">${ic('down')}${tr("تنزيل")} Word</button>`:''}${more.map(m=>`<button class="txt" data-o="${esc(m.id)}-${b.u}">${esc(iname(m.issue))}</button>`).join('')}`:`<div class="none"><img src="${B.em}" alt=""><span>${tr("لم يبدأ بعد")}</span>${late(null)}</div>`}</article>`}).join('')}</div><p id="nof" hidden>${tr("لا توجد مدارس في هذه الفئة لهذا الشهر.")}</p>`;
 const fil=()=>{const f=G.find(g=>g[0]==FIL)[2];let n=0;for(const c of $('home').querySelectorAll('.sch'))n+=!(c.hidden=!f(c.dataset.st));$('nof').hidden=n>0;if($('all'))$('all').hidden=FIL!='approved';for(const b of $('home').querySelectorAll('[data-f]'))b.ariaPressed=b.dataset.f==FIL};fil();
 $('home').onclick=e=>{const t=e.target.closest('button'),x=t?.dataset;if(!x)return;if(x.word)return saveWord(x.word.split(' ').map(k=>k.split('-')),t);if('f'in x){FIL=x.f;return fil()}if(x.w)go2('#m-'+x.w);if(x.o)go2('#e-'+x.o);if('users'in x)go2('#users')}}
document.addEventListener('click',async e=>{if(!e.target.closest('[data-lang]'))return;clearTimeout(ct);if(ID&&!RO&&!$('edit').hidden&&JSON.stringify(S)!==last)commit();await flush();if(dirty&&!RO)return say(tr("يُرجى الانتظار حتى يتم حفظ العدد."));try{localStorage.lang=UI=='en'?'ar':'en'}catch{}location.reload()});
$('lg').textContent=UI=='en'?'عربي':'English';
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ME?.admin&&!$('home').hidden&&!$('dlg').open)route()});
function panel(){const s=FLOW.status,can=s=='submitted';$('f').innerHTML=`<img class="lock" src="${BR.lock}" alt="${esc(BR.school+' '+BR.sub)}"><div><h2>${esc(iname(S.issue))}</h2><p>${esc(mlab(S.month))}</p></div><div class="chips">${chip(FLOW)}${FLOW.first?late({first:FLOW.first,month:S.month}):''}</div><div class="req sm">${SEC.map((q,i)=>{const N=needs(i),s=S.sec[i];return`<div class="${N.length?'':'yes'}">${ic(N.length?q.ic:'ok')}<span><b>${UI=='en'?q.en:q.ar}</b>${N.length?N.map(x=>`<small>${x}</small>`).join(''):`<small>${q.t?`${words(s.ar)} ${tr("كلمة عربية")} · ${words(s.en)} ${tr("كلمة إنجليزية")} · `:''}${s.photos.length} ${tr("صور")}</small>`}</span></div>`}).join('')}</div>${thread()}${can||s=='approved'?`<label>${tr("ملاحظات إلى الفرع")}<textarea id="nt" class="big" maxlength="4000"></textarea></label><div class="end">${can?`<button class="go" data-v="approve">${ic('ok')}${tr("اعتماد")}</button>`:''}<button class="warn" data-v="return">${ic('send')}${tr("إعادة إلى الفرع مع الملاحظات")}</button></div>`:`<p>${s=='returned'?tr("بانتظار تعديلات الفرع."):tr("العدد قيد الإعداد لدى الفرع.")}</p>`}${s=='approved'?`<button class="go" data-a="word">${ic('down')}${tr("تنزيل")} Word</button>`:''}<div class="bar"><button class="txt" data-a="pdf">${tr("تنزيل")} PDF</button><button class="txt" data-a="png">${tr("تنزيل صور")}</button></div>`;
 $('f').onclick=async e=>{const b=e.target.closest('[data-v]');if(!b||!RO)return;const act=b.dataset.v,text=$('nt').value.trim();if(act=='return'&&!text){$('nt').focus();return say(tr("يُرجى كتابة الملاحظات أولًا."))}b.disabled=true;try{FLOW=(await api('POST','admin/review',{u:location.hash.match(/branch\d+$/)[0],id:ID,act,text})).flow;form();say(act=='approve'?tr("تم اعتماد العدد."):tr("تم إرسال الملاحظات إلى الفرع."))}catch(x){b.disabled=false;x.status==409?(say(tr("غيّر الفرع حالة العدد. هذه أحدث حالة.")),route()):say(tr("تعذّر الإرسال. يُرجى المحاولة مرة أخرى."))}}}
async function users(){show('home');$('home').innerHTML=`<div class="head"><h1>${tr("بيانات دخول الفروع")}</h1><button data-back>${tr("الإصدارات")}</button></div><div class="acc">${Object.keys(BRANDS).map(u=>`<div class="br"><img src="${BRANDS[u].lock}" alt="${esc(full(u))}"><code>${u}</code><a class="b" href="#in-${u}" data-link="${u}">${tr("نسخ رابط الدخول")}</a><button data-r="${u}">${tr("كلمة مرور جديدة")}</button></div>`).join('')}</div>`;
 $('home').onclick=async e=>{const l=e.target.closest('[data-link]');if(l){e.preventDefault();const t=location.origin+'/#in-'+l.dataset.link;try{await navigator.clipboard.writeText(t);say(tr("تم نسخ الرابط."))}catch{say(t)}return}const d=e.target.closest('button')?.dataset;if(!d)return;if('back'in d)return go2('#');
  if(d.r){dlg(`<div><h2>${tr("كلمة مرور جديدة")}</h2><p>${esc(full(d.r))}</p><p>${tr("ستتوقف كلمة المرور الحالية، وسيتم تسجيل خروج الفرع من جميع الأجهزة.")}</p><div class="bar"><button class="go" id="yes">${tr("إنشاء كلمة مرور جديدة")}</button><button class="txt" data-x>${tr("إلغاء")}</button></div></div>`);$('yes').onclick=async()=>{$('yes').disabled=true;try{const r=await api('POST','admin/reset',{u:d.r});dlg(`<div><h2>${tr("كلمة المرور الجديدة")}</h2><p>${tr("يُرجى تدوينها الآن، فلن تظهر مرة أخرى.")}</p><output>${esc(r.password)}</output><button class="go" data-x>${tr("تم")}</button></div>`)}catch{$('yes').disabled=false;say(tr("تعذّر تغيير كلمة المرور. يُرجى المحاولة مرة أخرى."))}}}}}
$('home').addEventListener('error',e=>{const i=e.target;if(i.matches?.('.cv')&&!i.dataset.b){i.dataset.b=1;const u=i.closest('[data-o]')?.dataset.o.match(/branch\d+$/)[0]||ME.u;i.src=BRANDS[u].em;i.style.cssText='object-fit:contain;object-position:center;padding:30%;opacity:.3'}},true);
$('dlg').addEventListener('click',e=>{if(e.target.closest('[data-x]'))$('dlg').close()});
$('pw').onclick=()=>{dlg(tr("<form><h2>كلمة المرور</h2><label>الحالية<input id=\"p0\" type=\"password\" autocomplete=\"current-password\" dir=\"ltr\" required></label><label>الجديدة (8 أحرف على الأقل)<input id=\"p1\" type=\"password\" autocomplete=\"new-password\" minlength=\"8\" dir=\"ltr\" required></label><p class=\"err\" id=\"pe\" role=\"alert\"></p><div class=\"bar\"><button class=\"go\">حفظ</button><button type=\"button\" class=\"txt\" data-x>إلغاء</button></div></form>"));$('dlg').querySelector('form').onsubmit=async e=>{e.preventDefault();try{await api('POST','password',{old:$('p0').value,now:$('p1').value});$('dlg').close();say(tr("تم تغيير كلمة المرور."))}catch(x){$('pe').textContent=x.message=='old'?tr("كلمة المرور الحالية غير صحيحة."):x.message=='short'?tr("يجب ألا تقل عن 8 أحرف."):tr("تعذّر الحفظ. يُرجى المحاولة مرة أخرى.")}}};
$('outb').onclick=async()=>{clearTimeout(ct);if(ID&&!RO&&!$('edit').hidden&&JSON.stringify(S)!==last)commit();await flush();if(dirty&&!RO)return say(tr("يُرجى الانتظار حتى يتم حفظ العدد."));try{await api('POST','logout',{})}catch{return say(tr("لا يوجد اتصال. يُرجى المحاولة مرة أخرى."))}const u=ME.u;ME=null;S=null;ID='';hist=[];for(const k in pics)delete pics[k];$('home').innerHTML=$('f').innerHTML=$('out').innerHTML=$('done').innerHTML='';history.replaceState(null,'','#in-'+u);route()};
addEventListener('hashchange',route);
(async()=>{document.addEventListener('error',()=>{},true);const f=fonts();try{ME=await api('GET','me')}catch{}if(ME)await brand(ME.u);await loader('',async()=>{await f;await route()},2400)})();
