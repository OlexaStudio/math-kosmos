/* Запасний шлях до /parents. parent — одноразове посилання, щоб задати чи змінити батьківський пароль. Посилання пишуться в INVITES.txt — він поза git.
   node scripts/admin.js invite 5 | reset <ім'я> | list | delete <ім'я> | parent     (+ --local для тестової бази) */
const{execFileSync}=require('child_process'),c=require('crypto'),fs=require('fs'),path=require('path');
const local=process.argv.includes('--local'),[cmd,arg]=process.argv.slice(2).filter(a=>!a.startsWith('--'));
const root=path.join(__dirname,'..'),SITE=process.env.SITE||'https://math-kosmos.pages.dev';
const sql=q=>{const o=execFileSync('npx',['--yes','wrangler','d1','execute','math-kosmos',local?'--local':'--remote',...(process.env.PERSIST?['--persist-to',process.env.PERSIST]:[]),'--json','--command',q],{cwd:root,encoding:'utf8',env:{...process.env,WRANGLER_HIDE_BANNER:'true'}});return JSON.parse(o.slice(o.indexOf('[')))[0].results};
const nick=()=>{const n=(arg||'').normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase();if(!/^[\p{L}\p{N}\p{M} _-]{2,14}$/u.test(n)){console.error('Потрібне ім’я гравця');process.exit(1)}return n};
const make=(id,note,n=1)=>{const codes=Array.from({length:n},()=>c.randomBytes(9).toString('base64url')),till=Date.now()+30*864e5;
  sql('INSERT INTO invites(code,profile_id,expires) VALUES'+codes.map(x=>`('${c.createHash('sha256').update(x).digest('hex')}',${id?`'${id}'`:'NULL'},${till})`).join(','));
  fs.appendFileSync(path.join(root,'INVITES.txt'),codes.map(x=>`${new Date().toISOString().slice(0,10)}  ${note}  ${SITE}/#i=${x}\n`).join(''))};
if(cmd=='invite'){const n=Math.min(20,Math.max(1,+arg||1));make(null,'новий гравець',n);console.log(`${n} посилань дописано в INVITES.txt (кожне на одну дитину, 30 днів)`)}
else if(cmd=='reset'){const p=sql(`SELECT id FROM profiles WHERE nick_key='${nick()}'`)[0];if(!p){console.error('Немає такого гравця');process.exit(1)}make(p.id,`новий код для «${arg}»`);console.log('Посилання дописано в INVITES.txt')}
else if(cmd=='list')console.table(sql("SELECT nick,json_extract(state,'$.stars') AS stars,datetime(updated/1000,'unixepoch') AS last FROM profiles ORDER BY updated DESC"));
else if(cmd=='delete'){const k=nick();sql(`DELETE FROM sessions WHERE profile_id IN (SELECT id FROM profiles WHERE nick_key='${k}')`);sql(`DELETE FROM invites WHERE profile_id IN (SELECT id FROM profiles WHERE nick_key='${k}')`);console.log(sql(`DELETE FROM profiles WHERE nick_key='${k}' RETURNING nick`).length?'Видалено':'Немає такого гравця')}
else if(cmd=='parent'){const x=c.randomBytes(18).toString('base64url'),h=c.createHash('sha256').update(x).digest('hex'),till=Date.now()+7*864e5;
  sql(`INSERT INTO parent(id,setup,setup_till) VALUES(1,'${h}',${till}) ON CONFLICT(id) DO UPDATE SET setup='${h}',setup_till=${till}`);
  fs.appendFileSync(path.join(root,'INVITES.txt'),`${new Date().toISOString().slice(0,10)}  БАТЬКІВСЬКИЙ ПАРОЛЬ (нікому не давати, 7 днів)  ${SITE}/parents#s=${x}\n`);console.log('Посилання дописано в INVITES.txt')}
else console.log('invite [кількість] | reset <ім’я> | list | delete <ім’я> | parent');
