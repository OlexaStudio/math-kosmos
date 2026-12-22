const fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'../public/index.html'),'utf8');
let js=html.split('<script>\n')[1].split('</script>')[0];
js=js.replace('applyLang();boot();','globalThis.__t={put1,used,left,piece,EMPTY,plan,here,canBig,snake,merge,clean,gifts,offer,PALL,HEROES,D,TP,W,ord,S,T,kindOf,setLang:l=>{S.lang=l;L=T[l]}};');
const el=()=>({set innerHTML(v){},textContent:'',setAttribute(){},classList:{toggle(){},add(){},remove(){}},querySelector(){return null}});
globalThis.document={getElementById:el,querySelectorAll:()=>[],documentElement:el(),addEventListener(){}};
globalThis.localStorage={getItem:()=>null,setItem(){}};
globalThis.navigator={language:'he'};globalThis.addEventListener=()=>{};
eval(js);
const {D,TP,ord,setLang,kindOf}=globalThis.__t;
const errs=[];const stat={};
/* призи: 5 зірок = один, без повторів, чужі дані відкидаються, злиття двох пристроїв нічого не губить */
{const {S,clean,gifts,offer,PALL,merge,T}=globalThis.__t,bad=(m,x)=>errs.push('prizes '+m+' '+JSON.stringify(x));
  S.stars=4;clean();if(gifts()!==0)bad('рано',gifts());
  S.stars=5000;clean();let k=0;while(gifts()&&k<99){const o=offer();if(!o.length||new Set(o).size!=o.length||o.some(x=>S.got.includes(x)))bad('пропозиція',o);if(k==0&&new Set(o.map(x=>x[0])).size!=3)bad('три різні полиці',o);S.got.push(o[k++%o.length])}
  if(k!=24||new Set(S.got).size!=PALL.length||offer().length)bad('усі 24',k);
  Object.assign(S,{stars:0,got:['h0','h0','zz','__proto__',7,null],wear:{h:'h1',t:'h0',p:'<b>'}});clean();if(JSON.stringify([S.got,S.wear])!='[["h0"],{}]'||gifts()!==0)bad('чистка',[S.got,S.wear]);
  S.got='x';S.wear=null;clean();if(S.got.length||gifts()!==0)bad('чистка2',S.got);
  const m=merge({stars:9,got:['h0'],wear:{h:'h0'},facts:{}},{stars:11,got:['t0'],wear:{t:'t0'},facts:{}});if(m.got.length!=2||m.wear.h!='h0'||m.wear.t!='t0')bad('злиття',m);
  if(merge({stars:9,facts:{}},{stars:5,facts:{}}).got.length)bad('старий стан',0);
  for(const l of['he','uk'])for(const q of'htp')if(new Set(T[l].prize[q]).size!=8)bad('назви',l+q)}
/* будівництво: деталь за відповідь, зняте повертається, понад запас не поставити, сміття не проходить, злиття не губить */
{const {S,T,clean,merge,put1,used,left,piece,EMPTY}=globalThis.__t,bad=(m,x)=>errs.push('build '+m+' '+JSON.stringify(x));
  S.stars=20;S.blk=null;S.bld=null;clean();if(S.blk!=70||S.bld.length!=4||left()!=70)bad('старт',[S.blk,S.bld.length]);
  S.blk=2;S.bld=[];clean();if(!put1(0,'a0')||!put1(79,'l5')||put1(5,'b1')||left()!=0)bad('запас',left());
  if(!put1(0,'c2')||left()!=0||S.bld[0].slice(0,2)!='c2')bad('перефарбувати',S.bld[0]);if(!put1(0,'c2')||left()!=1||!put1(79,'..')||left()!=2||S.bld[0]!=EMPTY)bad('зняти',left());
  put1(3,'..');if(left()!=2)bad('гумка по порожньому',left());
  S.bld=['<b>','z9'.repeat(80),EMPTY+'a0','a0'+EMPTY.slice(2),7];S.blk=0;clean();if(S.bld.length!=4||used(S.bld)!=1||S.blk!=1)bad('чистка',[S.bld,S.blk]);
  const a='a0a0'+EMPTY.slice(4),b='b1'+EMPTY.slice(2),m=merge({stars:1,facts:{},blk:5,bld:[a,EMPTY]},{stars:1,facts:{},blk:9,bld:[b,b]});if(m.blk!=9||m.bld[0]!=a||m.bld[1]!=b)bad('злиття',m.bld);
  merge({stars:1,facts:{}},{stars:1,facts:{}});for(const l of['he','uk'])if(T[l].parts.length!=12||T[l].cols.length!=6)bad('назви',l);
  for(let i=0;i<12;i++)if(/undefined|NaN/.test(piece(String.fromCharCode(97+i)+'3')))bad('малюнок',i);
  S.stars=0;S.blk=null;S.bld=[];clean()}
/* подорож: де стоїть герой, коли відкрито випробування, з чого воно складене, чи суцільна стежка */
{const {S,clean,plan,here,canBig,snake,merge,TP}=globalThis.__t,bad=(m,x)=>errs.push('journey '+m+' '+JSON.stringify(x));
  S.done={mult:1,zz:1,__proto__:{div:0}};S.best={div:1,divr:2};S.grid='x';clean();if(JSON.stringify(S.done)!='{"mult":1}'||S.grid!==1)bad('чистка',S.done);
  if(here()!='div'||canBig('div')||!canBig('divr')||!canBig('mult'))bad('поточна/замок',here());
  S.done={};if(plan('add').some(t=>t!='add')||plan('add').length!=10)bad('перша станція',0);
  S.done={mult:1,div:1,time:1};for(let i=0;i<500;i++){const a=plan('add'),c=t=>a.filter(x=>x==t).length;if(a.length!=10||c('add')!=5||!c('mult')||!c('div')||!c('time')||c('add')+c('mult')+c('div')+c('time')!=10){bad('склад',a);break}}
  S.done=Object.fromEntries(TP.map(t=>[t,1]));if(here()!==undefined)bad('кінець',here());
  for(const n of[3,4]){const c=[];for(let i=0;i<=TP.length;i++)c.push(snake(i,n));if(new Set(c.map(x=>x.c+','+x.r)).size!=12)bad('клітинки',n);
    for(let i=0;i<TP.length;i++){const a=c[i],b=c[i+1],d=b.r>a.r?(b.c==a.c?'d':'?'):b.c-a.c==1?'f':a.c-b.c==1?'b':'?';if(d!=a.d)bad('стежка '+n,i)}}
  const m=merge({stars:1,done:{mult:1},facts:{}},{stars:1,done:{div:1},facts:{}});if(!m.done.mult||!m.done.div)bad('злиття',m.done);
  S.done='x';S.best={};S.grid=0;clean();if(Object.keys(S.done).length)bad('чистка2',S.done)}
for(const lang of ['he','uk']){setLang(lang);
for(const t of TP)for(let l=1;l<=3;l++)for(let i=0;i<3000;i++){
  const d=D[t],p=d.gen(l),a=d.ans(p),k=kindOf(d,p);const key=t+l;
  const bad=m=>{if(errs.length<30)errs.push(`${lang} ${t} L${l} ${m} ${JSON.stringify(p)} ans=${JSON.stringify(a)}`)};
  let txt,e;try{txt=d.text(p);e=d.exp(p)}catch(x){bad('THROW '+x.message);continue}
  if(/undefined|NaN|null/.test(txt))bad('text has undefined/NaN: '+txt.slice(0,120));
  if(e.st.some(s=>/undefined|NaN/.test(s))||(e.r&&/undefined/.test(e.r)))bad('exp undefined');
  const vals=Array.isArray(a)?a:[a];
  if(k!=='choice')for(const v of vals){if(!Number.isInteger(v)||v<0)bad('non-int/neg answer');if(v>10000)bad('>10000')}
  // explanation's final number must equal the answer
  if(k==='num'&&!(t=='num'&&p.k==1)){const ok=e.st.some(x=>{const m=x.replace(/[\u00a0\u202f,\s]/g,'').match(/=(\d+)\)?$/);return m&&+m[1]===a});if(!ok)bad('no step = answer: '+e.st.join(' ; '))}
  if(t=='divr'){const n=p.d*p.q+p.r;if(n>99)bad('divr >99');if(p.r>=p.d||p.r<1)bad('rem range');if(p.d>9)bad('divisor >9')}
  if(t=='add'&&(p.a>1000||p.b>1000||(p.o=='+'&&p.a+p.b>1000)))bad('add >1000');
  if(t=='time'&&p.k==4){
    // незалежно: години читаємо з намальованих стрілок, крок рахуємо з перших двох
    const h=[...txt.matchAll(/x2="([-\d.e]+)" y2="([-\d.e]+)"[^>]*linecap="round"/g)].map(m=>(Math.atan2(m[1]-100,100-m[2])*180/Math.PI+360)%360);if(h.length!==6)bad('hands '+h.length);
    const q=[0,1,2].map(i=>Math.round(h[2*i]*2)%720),st=(q[1]-q[0]+720)%720;if((q[2]-q[1]+720)%720!==st)bad('uneven series');
    if((a[0]*60+a[1])%720!==(q[2]+st)%720)bad('series answer');[0,1,2].forEach(i=>{if(Math.round(h[2*i+1]/6)%60!==q[i]%60)bad('minute hand')})}
  if(t=='time'&&(p.k==0||p.k>=3)){if(a[0]<1||a[0]>12||a[1]<0||a[1]>59)bad('bad time')}
  if(t=='tri'){const c=d.choices(p).map(x=>x[0]);if(!c.includes(a))bad('answer not in choices');if(/undefined|NaN/.test(d.label(a,p)))bad('label');
    // незалежно від генератора: найбільший кут і сторони — з намальованих точок
    const V=[0,1,2].map(i=>[p.pts[2*i],p.pts[2*i+1]]),A=V.map((v,i)=>{const[x,y]=[V[(i+1)%3],V[(i+2)%3]].map(o=>Math.atan2(o[1]-v[1],o[0]-v[0]));let z=Math.abs(x-y)*180/Math.PI;return z>180?360-z:z}),mx=Math.max(...A);
    const real=Math.abs(mx-90)<2?0:mx<90?1:2;
    if(p.m!=1&&real!==p.t)bad('drawn angle '+mx);if(p.m==2&&a!=='r'+(real?1:0))bad('yes/no');
    if(p.pts.some((z,i)=>z<0||z>(i%2?190:260)))bad('out of viewBox');
    if(/<path(?! class="ra")/.test(txt))bad('right-angle mark visible before answer')}
  if(t=='frac'&&p.w%p.d)bad('frac not whole');
  if(t=='num'&&p.k==1){const s=String(p.a);if(+s[s.length-1-p.pos]!==a)bad('digit')}
  if(t=='order'&&ord(p).v<0)bad('order neg');
  stat[key]=stat[key]||{min:1e9,max:-1};for(const v of vals)if(typeof v=='number'){stat[key].min=Math.min(stat[key].min,v);stat[key].max=Math.max(stat[key].max,v)}
}}
// злиття прогресу з двох пристроїв і переклади світів
{const{merge,HEROES,T}=globalThis.__t,a={stars:5,best:{add:3},lvl:{add:2},facts:{'2x3':{s:4,e:0}},miss:[{t:'add',p:{a:1}}],race:3,day:'2026-12-22',streak:4},b={stars:8,best:{add:1,tri:2},lvl:{},facts:{'2x3':{s:1,e:1},'2x4':{s:1,e:0}},miss:[{t:'add',p:{a:1}}],race:9,day:'2026-12-9',streak:1},m=merge(a,b);
 if(m.stars!=8||m.race!=9||m.best.add!=3||m.best.tri!=2||m.facts['2x3'].s!=4||!m.facts['2x4']||m.miss.length!=1||m.day!='2026-12-22'||m.streak!=4)errs.push('merge '+JSON.stringify(m));
 for(const l of ['he','uk'])for(const h of HEROES){const x=T[l].hero[h];if(!x||x.ranks.length!=6||!x.hi||!x.done||!x.home||!x.n)errs.push('hero text '+l+h)}
 const kh=Object.keys(T.he).sort()+'',ku=Object.keys(T.uk).sort()+'';if(kh!=ku)errs.push('мови мають різні ключі')}
console.log('ERRORS:',errs.length);errs.forEach(x=>console.log(x));
console.log(Object.entries(stat).map(([k,v])=>`${k}:${v.min}-${v.max}`).join('  '));
// samples for eyeballing
setLang('he');const strip=s=>s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
for(const t of TP){const p=D[t].gen(2);console.log(t,'|',strip(D[t].text(p)),'| ans',JSON.stringify(D[t].ans(p)),'|',D[t].exp(p).st.join(' ; '))}
setLang('uk');for(const i of [0,2,5,9]){const p={k:i,n:globalThis.__t.W[i].g(2)};console.log('uk word|',strip(D.word.text(p)),'| ans',D.word.ans(p))}

if(errs.length)process.exit(1);
