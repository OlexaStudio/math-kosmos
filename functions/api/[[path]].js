/* Гравці: вхід за одноразовим запрошенням, код із 4 картинок, прогрес у D1.
   Код слабкий (12⁴), тому його тримають блокування після 5 помилок і PIN_KEY поза базою. */
const COOKIE='__Host-mk',YEAR=31536000,MIN=60000;
const enc=new TextEncoder();
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const rnd=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
const sha=async s=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)));
const pinHash=async(env,salt,pin)=>{
  const k=await crypto.subtle.importKey('raw',enc.encode(env.PIN_KEY),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return hex(await crypto.subtle.sign('HMAC',k,enc.encode(salt+':'+pin)))};
const same=(a,b)=>{let d=a.length^b.length;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0};
const json=(o,status=200,h={})=>new Response(JSON.stringify(o),{status,headers:{'content-type':'application/json','cache-control':'no-store',...h}});
const no=(e,status=400,x={})=>json({e,...x},status);

const nickOf=v=>{const s=typeof v=='string'?v.normalize('NFC').trim().replace(/\s+/g,' '):'';return/^[\p{L}\p{N}][\p{L}\p{N}\p{M} _-]{0,12}[\p{L}\p{N}\p{M}]$/u.test(s)?s:null};
const pinOk=v=>typeof v=='string'&&/^[0-9ab]{4}$/.test(v);
const stateOf=v=>{if(!v||typeof v!='object'||Array.isArray(v))return null;const s=JSON.stringify(v);return s.length<=30000?s:null};
const token=(req,name=COOKIE)=>(req.headers.get('cookie')||'').split(/;\s*/).map(c=>c.split('=')).find(c=>c[0]==name)?.[1]||'';
const out=p=>({id:p.id,nick:p.nick,rev:p.rev,state:JSON.parse(p.state)});

async function me(db,req){const t=token(req);if(!t)return null;
  return db.prepare('SELECT p.* FROM sessions s JOIN profiles p ON p.id=s.profile_id WHERE s.token=? AND s.created>?').bind(await sha(t),Date.now()-YEAR*1000).first()}
async function login(db,p){const t=rnd(32);
  await db.prepare('INSERT INTO sessions(token,profile_id,created) VALUES(?,?,?)').bind(await sha(t),p.id,Date.now()).run();
  return json({me:out(p)},200,{'set-cookie':`${COOKIE}=${t}; Path=/; Max-Age=${YEAR}; HttpOnly; Secure; SameSite=Strict`})}
const invite=async(db,code)=>typeof code=='string'&&code.length<40?db.prepare('SELECT * FROM invites WHERE code=? AND used IS NULL AND expires>?').bind(await sha(code),Date.now()).first():null;
const useInvite=(db,inv)=>db.prepare('UPDATE invites SET used=? WHERE code=? AND used IS NULL RETURNING code').bind(Date.now(),inv.code).first();

const POST={
  async invite(db,b){const i=await invite(db,b.code);if(!i)return no('invite',404);
    const p=i.profile_id&&await db.prepare('SELECT nick FROM profiles WHERE id=?').bind(i.profile_id).first();
    return i.profile_id&&!p?no('invite',404):json({nick:p?p.nick:null})},

  async join(db,b,req,env){const inv=await invite(db,b.code);if(!inv)return no('invite',404);
    if(!pinOk(b.pin))return no('pin');
    const salt=rnd(16),pin=await pinHash(env,salt,b.pin),now=Date.now();
    if(inv.profile_id){/* новий код замість забутого: старі входи закриваються */
      if(!await useInvite(db,inv))return no('invite',404);
      await db.batch([db.prepare('UPDATE profiles SET salt=?,pin=?,fails=0,locked=0 WHERE id=?').bind(salt,pin,inv.profile_id),db.prepare('DELETE FROM sessions WHERE profile_id=?').bind(inv.profile_id)]);
      const p=await db.prepare('SELECT * FROM profiles WHERE id=?').bind(inv.profile_id).first();
      return p?login(db,p):no('invite',404)}
    const nick=nickOf(b.nick),state=stateOf(b.state);if(!nick)return no('nick');if(!state)return no('state');
    const key=nick.toLowerCase();
    if(await db.prepare('SELECT 1 FROM profiles WHERE nick_key=?').bind(key).first())return no('taken',409);
    if(!await useInvite(db,inv))return no('invite',404);
    const id=rnd(8);
    try{await db.prepare('INSERT INTO profiles(id,nick,nick_key,salt,pin,state,created,updated) VALUES(?,?,?,?,?,?,?,?)').bind(id,nick,key,salt,pin,state,now,now).run()}
    catch(e){await db.prepare('UPDATE invites SET used=NULL WHERE code=?').bind(inv.code).run();
      if(/UNIQUE/i.test(String(e)))return no('taken',409);throw e}
    return login(db,{id,nick,state,rev:1})},

  async login(db,b,req,env){const nick=nickOf(b.nick);if(!nick||!pinOk(b.pin))return no('wrong',403);
    const key=nick.toLowerCase(),now=Date.now();
    /* спроба рахується й блокує ДО перевірки, інакше паралельні запити обходять ліміт;
       п'ята помилка — 15 хв, кожна наступна — удвічі довше, до доби */
    const p=await db.prepare('UPDATE profiles SET fails=fails+1,locked=CASE WHEN fails>=4 THEN ?1+60000*MIN(1440,15*(1<<MIN(fails-4,7))) ELSE 0 END WHERE nick_key=?2 AND locked<=?1 RETURNING *').bind(now,key).first();
    const l=p||await db.prepare('SELECT locked FROM profiles WHERE nick_key=?').bind(key).first();
    if(p&&same(await pinHash(env,p.salt,b.pin),p.pin)){
      await db.prepare('UPDATE profiles SET fails=0,locked=0 WHERE id=?').bind(p.id).run();return login(db,p)}
    return l&&l.locked>now?no('locked',429,{min:Math.ceil((l.locked-now)/MIN)}):no('wrong',403)},

  async logout(db,b,req){await db.prepare('DELETE FROM sessions WHERE token=?').bind(await sha(token(req))).run();
    return json({},200,{'set-cookie':`${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`})},

  /* id у запиті — щоб прогрес попереднього гравця не ліг у профіль того, хто зайшов після нього */
  async state(db,b,req){const p=await me(db,req);if(!p||p.id!==b.id)return no('login',401);
    const s=stateOf(b.state);if(!s)return no('state');
    const u=await db.prepare('UPDATE profiles SET state=?,rev=rev+1,updated=? WHERE id=? AND rev=? RETURNING rev').bind(s,Date.now(),p.id,Number(b.rev)||0).first();
    if(u)return json({rev:u.rev});
    const c=await db.prepare('SELECT * FROM profiles WHERE id=?').bind(p.id).first();return no('rev',409,{me:out(c)})}
};

/* Батьківський розділ (/parents). Вхід окремий від дитячого: інша кука, інша таблиця, і кожна дія
   перевіряє його тут, а не на сторінці. Вхід гасне через 30 хв тиші — за тим самим комп'ютером грає дитина. */
const PCOOKIE='__Host-mkp',IDLE=30*MIN,PMAX=12*60*MIN;
const passOk=v=>typeof v=='string'&&v.length>=10&&v.length<=100&&new Set(v).size>=5;
const code9=()=>btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(9)))).replace(/\+/g,'-').replace(/\//g,'_');
async function parent(db,req){const t=token(req,PCOOKIE),now=Date.now();if(!t)return null;
  return db.prepare('UPDATE parent_sessions SET seen=?1 WHERE token=?2 AND seen>?3 AND created>?4 RETURNING token').bind(now,await sha(t),now-IDLE,now-PMAX).first()}
async function parentIn(db){const t=rnd(32),now=Date.now();
  await db.batch([db.prepare('DELETE FROM parent_sessions WHERE seen<? OR created<?').bind(now-IDLE,now-PMAX),
    db.prepare('INSERT INTO parent_sessions(token,created,seen) VALUES(?,?,?)').bind(await sha(t),now,now)]);
  return json({ok:1},200,{'set-cookie':`${PCOOKIE}=${t}; Path=/; HttpOnly; Secure; SameSite=Strict`})}

Object.assign(POST,{
  async 'parent/setup'(db,b,req,env){if(typeof b.code!='string'||b.code.length>40)return no('setup',404);
    if(!passOk(b.pass))return no('weak');
    const salt=rnd(16),h=await pinHash(env,salt,b.pass);
    const u=await db.prepare('UPDATE parent SET salt=?,pass=?,fails=0,locked=0,setup=NULL WHERE id=1 AND setup=? AND setup_till>? RETURNING id').bind(salt,h,await sha(b.code),Date.now()).first();
    if(!u)return no('setup',404);
    await db.prepare('DELETE FROM parent_sessions').run();return parentIn(db)},

  /* як у дітей: спроба рахується ДО перевірки. Блок не довший за 15 хв, щоб чужа дитина не замкнула батьків на добу */
  async 'parent/login'(db,b,req,env){const now=Date.now();if(typeof b.pass!='string'||!b.pass||b.pass.length>100)return no('wrong',403);
    const p=await db.prepare('UPDATE parent SET fails=fails+1,locked=CASE WHEN fails>=4 THEN ?1+60000*MIN(15,1<<MIN(fails-4,4)) ELSE 0 END WHERE id=1 AND pass IS NOT NULL AND locked<=?1 RETURNING *').bind(now).first();
    if(p&&same(await pinHash(env,p.salt,b.pass),p.pass)){await db.prepare('UPDATE parent SET fails=0,locked=0 WHERE id=1').run();return parentIn(db)}
    const l=p||await db.prepare('SELECT locked FROM parent WHERE id=1').first();
    return l&&l.locked>now?no('locked',429,{min:Math.ceil((l.locked-now)/MIN)}):no('wrong',403)},

  async 'parent/logout'(db,b,req){await db.prepare('DELETE FROM parent_sessions WHERE token=?').bind(await sha(token(req,PCOOKIE))).run();
    return json({},200,{'set-cookie':`${PCOOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`})},

  async 'parent/list'(db,b,req){if(!await parent(db,req))return no('login',401);
    const [p,i]=await db.batch([db.prepare("SELECT id,nick,created,updated,json_extract(state,'$.stars') AS stars,json_extract(state,'$.hero') AS hero FROM profiles ORDER BY updated DESC"),
      db.prepare('SELECT COUNT(*) AS n FROM invites WHERE used IS NULL AND profile_id IS NULL AND expires>?').bind(Date.now())]);
    /* зірки й герой приходять із пристрою дитини — беремо лише число й відоме слово */
    return json({free:i.results[0].n,players:p.results.map(x=>({...x,stars:Math.max(0,Math.floor(Number(x.stars))||0),hero:['chita','panth','badg','yeti','dragon','octo','fox'].includes(x.hero)?x.hero:'robot'}))})},

  async 'parent/invite'(db,b,req){if(!await parent(db,req))return no('login',401);
    const n=b.n;if(!Number.isInteger(n)||n<1||n>10)return no('n');
    const codes=Array.from({length:n},code9),till=Date.now()+30*864e5;
    await db.batch(await Promise.all(codes.map(async c=>db.prepare('INSERT INTO invites(code,profile_id,expires) VALUES(?,NULL,?)').bind(await sha(c),till))));
    return json({codes})},

  /* старий код діє, доки дитина не створить новий; попередні посилання для неї згорають */
  async 'parent/reset'(db,b,req){if(!await parent(db,req))return no('login',401);
    const p=typeof b.id=='string'&&await db.prepare('SELECT id FROM profiles WHERE id=?').bind(b.id).first();if(!p)return no('gone',404);
    const c=code9();
    await db.batch([db.prepare('DELETE FROM invites WHERE profile_id=? AND used IS NULL').bind(p.id),
      db.prepare('INSERT INTO invites(code,profile_id,expires) VALUES(?,?,?)').bind(await sha(c),p.id,Date.now()+7*864e5)]);
    return json({codes:[c]})},

  async 'parent/delete'(db,b,req){if(!await parent(db,req))return no('login',401);if(typeof b.id!='string')return no('gone',404);
    const r=await db.batch([db.prepare('DELETE FROM sessions WHERE profile_id=?').bind(b.id),db.prepare('DELETE FROM invites WHERE profile_id=?').bind(b.id),
      db.prepare('DELETE FROM profiles WHERE id=? RETURNING id').bind(b.id)]);
    return r[2].results.length?json({ok:1}):no('gone',404)}
});

export async function onRequest({request:req,env,params}){
  const name=(params.path||[]).join('/');
  try{
    if(req.method=='GET'&&name=='me'){const p=await me(env.DB,req);return json({me:p?out(p):null})}
    if(req.method!='POST'||!Object.hasOwn(POST,name))return no('path',404);
    const o=req.headers.get('origin');if(o&&o!==new URL(req.url).origin)return no('origin',403);
    if(!(req.headers.get('content-type')||'').startsWith('application/json'))return no('type',415);
    const t=await req.text();if(t.length>40000)return no('big',413);
    let b;try{b=JSON.parse(t)}catch(e){return no('json')}
    if(!b||typeof b!='object')return no('json');
    return await POST[name](env.DB,b,req,env)
  }catch(e){console.error(name,e&&e.stack);return no('server',500)}}
