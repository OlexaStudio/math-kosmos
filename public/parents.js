/* Батьківський розділ. Уся розмітка — через el() і текстові вузли: прізвиська вводять чужі діти. */
const T={
he:{title:'להורים',game:'למשחק',out:'יציאה',
  login:'כניסת הורים',pass:'סיסמה',enter:'כניסה',first:'כניסה ראשונה או שכחתם סיסמה? צריך קישור חד־פעמי ממי שמנהל את האתר.',
  setup:'בחירת סיסמת הורים',setupN:'לפחות 10 תווים. כדאי משפט קצר שהילד לא ינחש. אל תשמרו אותה בדפדפן שבו הילד משחק.',again:'שוב אותה סיסמה',save:'שמירה וכניסה',
  add:'הזמנת ילדים',addN:'כל קישור מתאים לילד אחד ותקף 30 יום. הילד פותח אותו, בוחר דמות, כינוי וקוד מתמונות.',many:'כמה קישורים',make:'יצירת קישורים',
  free:n=>`קישורים שעדיין לא נוצלו: ${n}`,once:'העתיקו עכשיו: אחרי שתצאו מהדף הקישורים לא יוצגו שוב.',copy:'העתקה',copyAll:'העתקת כולם',copied:'הועתק ✓',share:'שיתוף',
  msg:'קישור אישי למשחק החשבון "מסע המספרים":',msgR:n=>`${n}, קישור לבחירת קוד חדש במשחק "מסע המספרים":`,
  list:'השחקנים',none:'עדיין אין שחקנים. צרו קישור ושלחו אותו.',stars:n=>`★ ${n}`,last:d=>`שיחק/ה לאחרונה: ${d}`,never:'עוד לא שיחק/ה',today:'היום',yest:'אתמול',
  reset:'שכח/ה את הקוד',resetN:n=>`קישור לקוד חדש עבור ${n}. תקף 7 ימים, הכוכבים נשארים. הקוד הישן עובד עד שנבחר חדש.`,
  del:'מחיקה',ask:n=>`למחוק את ${n}? הכוכבים וההתקדמות יימחקו לתמיד.`,yes:'כן, למחוק',no:'ביטול',
  er:{wrong:'הסיסמה לא נכונה',locked:n=>`יותר מדי ניסיונות. נסו שוב בעוד ${n} דק׳`,weak:'הסיסמה חלשה: צריך לפחות 10 תווים, מהם 5 שונים',diff:'הסיסמאות לא זהות',setup:'הקישור כבר נוצל או שפג תוקפו',login:'עבר זמן, צריך להיכנס שוב',gone:'השחקן כבר לא קיים',net:'אין חיבור לשרת. נסו שוב',copy:'לא הצלחנו להעתיק. סמנו את הקישור והעתיקו ידנית'}},
uk:{title:'Для батьків',game:'До гри',out:'Вийти',
  login:'Вхід для батьків',pass:'Пароль',enter:'Увійти',first:'Перший вхід або забули пароль? Потрібне одноразове посилання від того, хто керує сайтом.',
  setup:'Придумайте батьківський пароль',setupN:'Щонайменше 10 символів. Краще коротка фраза, яку дитина не вгадає. Не зберігайте його в браузері, де грає дитина.',again:'Ще раз той самий пароль',save:'Зберегти й увійти',
  add:'Запросити дітей',addN:'Одне посилання — на одну дитину, діє 30 днів. Дитина відкриває його, обирає героя, прізвисько й код із картинок.',many:'Скільки посилань',make:'Створити посилання',
  free:n=>`Ще не використано посилань: ${n}`,once:'Скопіюйте зараз: коли закриєте сторінку, посилання більше не покажуться.',copy:'Копіювати',copyAll:'Копіювати всі',copied:'Скопійовано ✓',share:'Поділитися',
  msg:'Особисте посилання в математичну гру «Подорож числами»:',msgR:n=>`${n}, посилання на новий код у математичній грі:`,
  list:'Гравці',none:'Гравців ще немає. Створіть посилання й надішліть його.',stars:n=>`★ ${n}`,last:d=>`Останній раз: ${d}`,never:'Ще не грали',today:'сьогодні',yest:'вчора',
  reset:'Забули код',resetN:n=>`Посилання на новий код для «${n}». Діє 7 днів, зірки залишаться. Старий код працює, доки не створено новий.`,
  del:'Видалити',ask:n=>`Видалити «${n}»? Зірки й прогрес зникнуть назавжди.`,yes:'Так, видалити',no:'Скасувати',
  er:{wrong:'Пароль неправильний',locked:n=>`Забагато спроб. Спробуйте через ${n} хв`,weak:'Пароль слабкий: треба щонайменше 10 символів, серед них 5 різних',diff:'Паролі не збігаються',setup:'Посилання вже використане або застаріло',login:'Минув час, увійдіть ще раз',gone:'Такого гравця вже немає',net:'Немає зв’язку із сервером. Спробуйте ще раз',copy:'Не вдалося скопіювати. Виділіть посилання й скопіюйте вручну'}}};
const HERO={chita:'🐆',panth:'🐈‍⬛',badg:'🦡',yeti:'❄️',robot:'🤖',dragon:'🐉',octo:'🐙',fox:'🦊'},KEY='mathkosmos.parent.lang',app=document.getElementById('app');
let lang=null;try{lang=localStorage.getItem(KEY)}catch(e){}
if(!T[lang])lang=/^(uk|ru)/i.test(navigator.language||'')?'uk':'he';
let L=T[lang],view=null,setup=null,data=null,made=[],reset=null,ask=null,err='',busy=false,idle=null;

function el(tag,at,...kids){const e=document.createElement(tag);
  for(const k in at||{}){const v=at[k];if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(v===true)e.setAttribute(k,'');else if(v!==false&&v!=null)e.setAttribute(k,v)}
  e.append(...kids.filter(x=>x!=null&&x!==false));return e}
const btn=(text,fn,c='',at={})=>el('button',{type:'button',class:'b '+c,onclick:fn,...at},text);
const say=(e,min)=>{const m=L.er[e]||L.er.net;return typeof m=='function'?m(min):m};
const errP=()=>el('p',{class:'err',role:'alert'},err);

async function api(p,b={}){try{const x=await fetch('/api/parent/'+p,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)});
    if(!(x.headers.get('content-type')||'').includes('json')||x.status>=500)return{e:'net'};return await x.json()}catch(e){return{e:'net'}}}
/* тиша 30 хв — сервер уже закрив вхід, тож і список з екрана прибираємо */
function alive(){clearTimeout(idle);idle=setTimeout(()=>lock('login'),30*60000)}
function lock(e){clearTimeout(idle);data=null;made=[];reset=ask=null;err=e?say(e):'';show(loginV)}
/* одна дія за раз; повертає відповідь або null, коли помилку вже показано */
async function act(p,b){if(busy)return null;busy=true;err='';const x=await api(p,b);busy=false;
  if(x.e=='login'){lock('login');return null}
  if(x.e){err=say(x.e,x.min);view();return null}
  alive();return x}
async function refresh(){const x=await act('list');if(x){data=x;show(home)}}

function show(v){view=v;v()}
function frame(){document.documentElement.lang=lang;document.documentElement.dir=lang=='he'?'rtl':'ltr';document.title=L.title+' – '+(lang=='he'?'מסע המספרים':'Подорож числами');
  document.getElementById('h1').textContent=L.title;document.getElementById('game').textContent=L.game;
  const o=document.getElementById('out');o.textContent=L.out;o.hidden=view!==home;
  document.querySelectorAll('[data-l]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l==lang))}
const field=(id,label,ac)=>[el('label',{for:id},label),el('input',{id,type:'password',autocomplete:ac,maxlength:100,required:true,dir:'auto'})];
const val=id=>document.getElementById(id).value;

function loginV(){frame();
  app.replaceChildren(el('form',{class:'card narrow',onsubmit:async e=>{e.preventDefault();if(await act('login',{pass:val('p1')}))refresh()}},
    el('h2',null,L.login),...field('p1',L.pass,'current-password'),errP(),el('button',{class:'b go'},L.enter),el('p',{class:'mute',style:'margin:16px 0 0'},L.first)));
  document.getElementById('p1').focus()}
function setupV(){frame();
  app.replaceChildren(el('form',{class:'card narrow',onsubmit:async e=>{e.preventDefault();const p=val('p1');
      if(p!==val('p2')){err=say('diff');return setupV()}
      if(await act('setup',{code:setup,pass:p})){setup=null;refresh()}}},
    el('h2',null,L.setup),el('p',{class:'mute'},L.setupN),...field('p1',L.pass,'new-password'),...field('p2',L.again,'new-password'),errP(),el('button',{class:'b go'},L.save)));
  document.getElementById('p1').focus()}

const url=c=>location.origin+'/#i='+c;
async function copy(text,b){const t=b.textContent;try{await navigator.clipboard.writeText(text);b.textContent=L.copied;setTimeout(()=>b.textContent=t,1600)}catch(e){err=say('copy');view()}}
const link=(c,msg)=>el('div',{class:'lk'},el('code',null,url(c)),el('div',{class:'acts'},btn(L.copy,e=>copy(url(c),e.currentTarget)),
  navigator.share?btn(L.share,()=>navigator.share({text:msg+'\n'+url(c)}).catch(()=>{})):null));
function when(p){if(p.updated==p.created&&!p.stars)return L.never;
  const d=new Date(p.updated),n=new Date(),y=new Date(n);y.setDate(n.getDate()-1);const loc=lang=='he'?'he-IL':'uk-UA',h=d.toLocaleTimeString(loc,{hour:'2-digit',minute:'2-digit'});
  return L.last(d.toDateString()==n.toDateString()?`${L.today}, ${h}`:d.toDateString()==y.toDateString()?`${L.yest}, ${h}`:d.toLocaleDateString(loc,{day:'numeric',month:'long',year:'numeric'}))}

function home(){const n0=document.getElementById('n'),n=n0?n0.value:'1';frame();
  const sel=el('select',{id:'n'},...Array.from({length:10},(_,i)=>el('option',{value:i+1},String(i+1))));sel.value=n;
  app.replaceChildren(
    err?el('div',{class:'card'},el('p',{class:'err',role:'alert',style:'margin:0'},err)):'',
    el('section',{class:'card'},el('h2',null,L.add),el('p',{class:'mute'},L.addN),
      el('div',{class:'row'},el('div',null,el('label',{for:'n'},L.many),sel),btn(L.make,async()=>{const x=await act('invite',{n:+document.getElementById('n').value});if(x){made=[...x.codes,...made];data.free+=x.codes.length;home()}},'go')),
      data.free?el('p',{class:'mute',style:'margin:12px 0 0'},L.free(data.free)):null,
      made.length?el('p',{style:'margin:12px 0 0',role:'status'},L.once):null,
      made.length>1?el('div',{class:'acts',style:'margin-top:10px'},btn(L.copyAll,e=>copy(made.map(url).join('\n'),e.currentTarget))):null,
      ...made.map(c=>link(c,L.msg))),
    el('section',{class:'card'},el('h2',null,`${L.list}${data.players.length?' · '+data.players.length:''}`),
      data.players.length?null:el('p',{class:'mute',style:'margin:0'},L.none),
      ...data.players.map(p=>el('div',{class:'pl'},
        el('div',{class:'hd'},el('span',{'aria-hidden':'true'},HERO[p.hero]||HERO.robot),el('div',null,el('b',null,el('bdi',null,p.nick)),el('span',{class:'mute'},when(p))),el('span',{class:'st'},L.stars(p.stars))),
        ask==p.id?el('div',{class:'ask',role:'alertdialog','aria-label':L.del},el('p',null,L.ask(p.nick)),el('div',{class:'acts'},
            btn(L.yes,async()=>{const x=await act('delete',{id:p.id});if(x){ask=null;if(reset&&reset.id==p.id)reset=null;refresh()}},'kill'),btn(L.no,()=>{ask=null;home()},'',{id:'no'})))
          :el('div',{class:'acts'},btn(L.reset,async()=>{const x=await act('reset',{id:p.id});if(x){reset={id:p.id,code:x.codes[0]};home()}}),btn(L.del,()=>{ask=p.id;err='';home();document.getElementById('no').focus()},'red')),
        reset&&reset.id==p.id?el('div',null,el('p',{class:'mute',style:'margin:12px 0 0',role:'status'},L.resetN(p.nick)),link(reset.code,L.msgR(p.nick))):null))))}

document.getElementById('out').addEventListener('click',async()=>{await api('logout');lock()});
document.querySelectorAll('[data-l]').forEach(b=>b.addEventListener('click',()=>{lang=b.dataset.l;L=T[lang];err='';try{localStorage.setItem(KEY,lang)}catch(e){}if(view)view()}));
/* сторінка, повернута кнопкою «Назад», не показує старий список */
addEventListener('pageshow',e=>{if(e.persisted&&view===home)refresh()});
addEventListener('hashchange',()=>location.reload());

(async()=>{const m=location.hash.match(/^#s=([\w-]{10,40})$/);
  if(m){setup=m[1];history.replaceState(null,'',location.pathname);return show(setupV)}
  const x=await api('list');if(x.e){err=x.e=='login'?'':say(x.e);return show(loginV)}data=x;alive();show(home)})();
