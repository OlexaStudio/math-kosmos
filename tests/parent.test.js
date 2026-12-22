/* Батьківський API. Задає новий пароль, тому на живій базі — лише до видачі посилання власнику.
   BASE=http://localhost:8792 SETUP=<код після #s=> node tests/parent.test.js */
const BASE=process.env.BASE||'http://localhost:8792',SETUP=process.env.SETUP||'';let bad=0,n=0;
const t=(name,ok,x)=>{n++;if(!ok){bad++;console.log('FAIL',name,JSON.stringify(x))}};
const call=async(p,b={},ck,h={})=>{const r=await fetch(BASE+'/api/'+p,{method:'POST',headers:{'content-type':'application/json',...(ck?{cookie:ck}:{}),...h},body:JSON.stringify(b)});
  return{s:r.status,b:await r.json(),raw:r.headers.get('set-cookie')||'',ck:(r.headers.get('set-cookie')||'').split(';')[0]}};
(async()=>{const u=Date.now().toString(36).slice(-6),P='pw-'+crypto.randomUUID(),A='Тест '+u;let x;
  const acts=[['parent/list',{}],['parent/invite',{n:1}],['parent/reset',{id:'x'}],['parent/delete',{id:'x'}]];
  for(const[p,b]of acts){x=await call(p,b);t(p+' без входу',x.s==401,x);x=await call(p,b,'__Host-mkp='+'0'.repeat(64));t(p+' з вигаданою кукою',x.s==401,x)}
  x=await call('parent/setup',{code:'nope-nope-nope',pass:P});t('чуже посилання',x.s==404,x);
  x=await call('parent/setup',{code:SETUP,pass:'1234'});t('короткий пароль',x.b.e=='weak',x);
  x=await call('parent/setup',{code:SETUP,pass:'1111111111'});t('однакові символи',x.b.e=='weak',x);
  const race=await Promise.all([1,2,3].map(()=>call('parent/setup',{code:SETUP,pass:P})));
  const own=race.filter(r=>r.s==200);t('посилання одноразове навіть паралельно',own.length==1,race.map(r=>r.s));
  t('кука закрита й сесійна',/HttpOnly; Secure; SameSite=Strict/.test(own[0].raw)&&!/Max-Age/.test(own[0].raw),own[0].raw);
  x=await call('parent/login',{pass:P+'x'});t('неправильний пароль',x.s==403,x);
  const p=await call('parent/login',{pass:P});t('вхід',p.s==200,p);const ck=p.ck;
  for(const k of[0,11,-1,1.5,'2',null]){x=await call('parent/invite',{n:k},ck);t('кількість '+k,x.s==400,x)}
  x=await call('parent/invite',{n:3},ck,{origin:'https://evil.example'});t('чужий сайт',x.s==403,x);
  const f0=(await call('parent/list',{},ck)).b.free,inv=await call('parent/invite',{n:2},ck);t('два різні посилання',inv.s==200&&new Set(inv.b.codes).size==2,inv.s);
  x=await call('parent/list',{},ck);t('лічильник невикористаних',x.b.free==f0+2,x.b.free);
  const kid=await call('join',{code:inv.b.codes[0],nick:A,pin:'0123',state:{stars:'<img src=x>',hero:'"><b>'}});t('дитина зайшла за посиланням',kid.s==200,kid);const id=kid.b.me.id;
  const val=kid.ck.split('=')[1];
  for(const[q,b]of acts){x=await call(q,{...b,id},kid.ck);t('дитячий вхід: '+q,x.s==401,x);x=await call(q,{...b,id},'__Host-mkp='+val);t('дитячий ключ у батьківській куці: '+q,x.s==401,x)}
  x=await call('parent/list',{},ck);const row=x.b.players.find(r=>r.id==id);t('у списку, підроблені зірки й герой очищені',row&&row.nick==A&&row.stars===0&&row.hero=='robot',row);
  t('у списку немає коду й солі',!/pin|salt|token|"code/.test(JSON.stringify(x.b)),Object.keys(row||{}));
  await call('state',{id,rev:1,state:{stars:42,hero:'fox'}},kid.ck);
  x=await call('parent/list',{},ck);t('зірки оновились',x.b.players.find(r=>r.id==id).stars===42,x.s);
  const r1=await call('parent/reset',{id},ck),r2=await call('parent/reset',{id},ck);
  x=await call('invite',{code:r1.b.codes[0]});t('старе посилання на код згоріло',x.s==404,x);x=await call('invite',{code:r2.b.codes[0]});t('нове знає гравця',x.b.nick==A,x);
  x=await call('login',{nick:A,pin:'0123'});t('старий код працює, доки немає нового',x.s==200,x);
  x=await call('join',{code:r2.b.codes[0],pin:'4567'});t('новий код, зірки лишились',x.s==200&&x.b.me.state.stars==42,x);
  x=await call('login',{nick:A,pin:'0123'});t('старий код більше не діє',x.s==403,x);
  x=await call('parent/delete',{id},ck);t('видалено',x.s==200,x);x=await call('parent/delete',{id},ck);t('вдруге — немає',x.s==404,x);
  x=await call('login',{nick:A,pin:'4567'});t('видалений не заходить',x.s==403,x);
  x=await call('parent/list',{},ck);t('у списку немає',!x.b.players.some(r=>r.id==id),x.s);
  await call('parent/logout',{},ck);x=await call('parent/list',{},ck);t('після виходу закрито',x.s==401,x);
  const br=await Promise.all(Array.from({length:12},(_,i)=>call('parent/login',{pass:'guess-guess-'+i})));t('перебір: не більше 5 перевірок',br.filter(r=>r.s==403).length<=4&&br.filter(r=>r.s==429).length>=8,br.map(r=>r.s));
  x=await call('parent/login',{pass:P});t('під час блоку не пускає',x.s==429&&x.b.min<=15,x);
  x=await call('parent/list',{},own[0].ck);t('відкритий вхід від чужих спроб не страждає',x.s==200,x.s);
  /* запрошення другої дитини прибираємо: реєструємо й видаляємо */
  const k2=await call('join',{code:inv.b.codes[1],nick:A+'2',pin:'0000',state:{}});await call('parent/delete',{id:k2.b.me.id},own[0].ck);
  console.log(`ПЕРЕВІРОК: ${n}  ПОМИЛОК: ${bad}`);process.exit(bad?1:0)})();
