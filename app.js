'use strict';
/* ================= ESTADO ================= */
const STORE_KEY = 'ilhas-jornada-v1';
const $ = (s, r=document) => r.querySelector(s);
const esc = s => String(s??'').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Math.random().toString(36).slice(2,9) + Date.now().toString(36).slice(-4);
const today = () => ymd(new Date());

function seedTasks(){
  const t=(title,island,priority,repeat='daily',extra={})=>Object.assign({ id:uid(), title, island, priority, repeat, days:[], time:'', due:'', note:'', createdBy:'eu', created:Date.now() }, extra);
  return [
    t('Tomar meu remédio','saude','importante','daily',{time:'08:00'}),
    t('Beber 2 litros de água','saude','normal'),
    t('Escrever 3 linhas no diário','auto','normal'),
    t('Respirar fundo por 5 minutos','auto','leve'),
    t('Caminhar 15 minutos','movimento','normal'),
    t('Arrumar a cama','aconchego','leve'),
  ];
}
function defaultState(){
  return { v:1, updatedAt:0, name:'', stars:20, xp:0, passes:2, boxes:1, boxProgress:0,
    companion:'cinnamoroll', owned:['cinnamoroll'], island:'aconchego', tasks:seedTasks(),
    books:[], pagesRead:0, booksFinished:0,
    buddhaNotes:[], mantraCount:0, mantraDay:{},
    wardrobe:['marinheiro_hat','marinheiro_top'], equipped:{},
    completions:{}, skips:{}, moods:{}, shells:{}, letters:{}, eventClaims:{}, stickers:{},
    streak:{ last:null, count:0 }, sound:true, totalDone:0, seenIslands:['aconchego','saude'], sync:{} };
}
function migrate(s){ const d=defaultState(); s=Object.assign(d, s||{}); s.sync=s.sync||{}; s.books=s.books||[]; s.buddhaNotes=s.buddhaNotes||[]; s.mantraDay=s.mantraDay||{}; s.wardrobe=s.wardrobe||['marinheiro_hat','marinheiro_top']; s.equipped=s.equipped||{}; if(s.companion==='nuvem') s.companion='cinnamoroll'; s.owned=(s.owned||[]).map(x=>x==='nuvem'?'cinnamoroll':x); if(!s.owned.length) s.owned=['cinnamoroll']; return s; }
let S;
try{ S = JSON.parse(localStorage.getItem(STORE_KEY)); }catch(e){ S=null; }
S = migrate(S);
function save(){ S.updatedAt=Date.now(); try{ localStorage.setItem(STORE_KEY, JSON.stringify(S)); }catch(e){ console.warn(e); } Sync.schedulePush(); }

/* ================= NÍVEL ================= */
function levelInfo(xp=S.xp){ let L=1, need=40; while(xp>=need){ xp-=need; L++; need=40+(L-1)*12; } return { L, cur:xp, need }; }
function islandUnlocked(isl){ return levelInfo().L >= isl.level; }

/* ================= TAREFAS ================= */
function isDueToday(t){
  if(t.archived) return false;
  if(t.repeat==='daily') return true;
  if(t.repeat==='weekly') return (t.days||[]).includes(new Date().getDay());
  return !t.doneAt || t.doneAt===today();
}
const ckey = t => t.id + '|' + (t.repeat==='once' ? 'once' : today());
const isDone = t => !!S.completions[ckey(t)];
const isSkipped = t => !!S.skips[t.id+'|'+today()];
function todays(){
  const pr={importante:0,normal:1,leve:2};
  return S.tasks.filter(isDueToday).sort((a,b)=> (a.time||'99')<(b.time||'99')?-1:(a.time||'99')>(b.time||'99')?1:pr[a.priority]-pr[b.priority]);
}
function pendingToday(){ return todays().filter(t=>!isDone(t) && !isSkipped(t)); }
let qcIndex = 0;

function eventBonus(){ return activeEvents().some(e=>e.big) ? 5 : 0; }

function completeTask(t){
  const k=ckey(t); if(S.completions[k]) return;           // nunca paga duas vezes
  const p=PRIORITY[t.priority]||PRIORITY.normal, bonus=eventBonus();
  const before=levelInfo().L;
  S.completions[k]={ stars:p.stars+bonus, xp:p.xp, at:Date.now() };
  delete S.skips[t.id+'|'+today()];
  if(t.repeat==='once') t.doneAt=today();
  S.stars+=p.stars+bonus; S.xp+=p.xp; S.totalDone++;
  S.boxProgress++; let gotBox=false; if(S.boxProgress>=3){ S.boxProgress=0; S.boxes++; gotBox=true; }
  // sequência de dias
  const td=today(), yd=ymd(addDays(new Date(),-1));
  if(S.streak.last!==td){ S.streak.count = S.streak.last===yd ? S.streak.count+1 : 1; S.streak.last=td; if(S.streak.count%7===0){ S.boxes++; toast(`🔥 ${S.streak.count} dias seguidos! +1 caixa`); } }
  save();
  sfx('done'); confetti();
  toast(`✨ +${p.stars+bonus} ⭐ ${bonus?'(bônus de data especial!) ':''}· +${p.xp} XP`);
  if(gotBox) setTimeout(()=>toast('🎁 Você ganhou uma caixa-presente!'),700);
  const after=levelInfo().L; if(after>before) levelUp(before, after);
  if(pendingToday().length===0 && todays().length>0) setTimeout(()=>toast('🌈 Todas as missões de hoje concluídas!'),1300);
  renderAll();
}
function undoTask(t){
  const k=ckey(t), c=S.completions[k]; if(!c) return;
  S.stars=Math.max(0,S.stars-c.stars); S.xp=Math.max(0,S.xp-c.xp); S.totalDone=Math.max(0,S.totalDone-1);
  if(S.boxProgress>0) S.boxProgress--; else if(S.boxes>0){ S.boxes--; S.boxProgress=2; }
  delete S.completions[k]; if(t.repeat==='once') delete t.doneAt;
  save(); sfx('undo'); toast('↩️ Missão desmarcada (recompensa devolvida)'); renderAll();
}
function skipTask(t){
  if(S.passes<=0) return toast('Sem passes 🎫 — ganhe mais em caixas e níveis');
  S.passes--; S.skips[t.id+'|'+today()]=true; save(); sfx('skip');
  toast('🎫 Passe usado. Tudo bem descansar!'); renderAll();
}
function levelUp(from,to){
  S.passes++; S.boxes++; save(); sfx('level'); confetti(160);
  const newIsl=ISLANDS.filter(i=>i.level>from && i.level<=to);
  let html=`<div class="big-reward"><div class="em">🎉</div><h2>Nível ${to}!</h2><p>+1 🎫 passe · +1 🎁 caixa</p>`;
  newIsl.forEach(i=>{ html+=`<div class="card"><b>${i.emoji} A névoa se dissipou!</b><br><span class="muted">${esc(i.name)} foi desbloqueada.</span></div>`; });
  html+=`<button class="btn pink full" data-act="${newIsl.length?'goIsland':'closeSheet'}" data-id="${newIsl[0]?.id||''}">${newIsl.length?'Voar para lá 🪽':'Oba!'}</button></div>`;
  setTimeout(()=>openSheet('Subiu de nível!', html), 500);
}

/* ================= RENDER ================= */
function renderAll(){ renderHUD(); renderScene(); renderQuest(); renderBadges(); }

function renderHUD(){
  const isl=islandById(S.island), li=levelInfo();
  $('#hudIsland').textContent=isl.name;
  if(!$('#hudIslandEmoji').dataset.kicon) $('#hudIslandEmoji').textContent=isl.emoji;
  $('#hudStars').textContent=S.stars; $('#hudLevel').textContent=li.L;
  $('#hudBar').style.width=Math.round(li.cur/li.need*100)+'%';
  const h=Math.round(li.cur/li.need*5); $('#hudHearts').textContent='💗'.repeat(h)+'🤍'.repeat(5-h);
  document.querySelector('meta[name=theme-color]').content=isl.pal.sky1;
  const ev=activeEvents();
  if(ev.length){ $('#eventBtn').classList.remove('hidden'); $('#eventBtnEmoji').textContent=ev[0].emoji;
    $('#eventDot').classList.toggle('hidden', !ev.some(e=>!S.eventClaims[e.key])); }
  else $('#eventBtn').classList.add('hidden');
  $('#letterDot').classList.toggle('hidden', !!S.letters[today()]);
  tick();
}
function tick(){ $('#hudTime').textContent = new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}) + (activeEvents()[0] ? ' · '+activeEvents()[0].name : ''); }
setInterval(()=>{ tick(); if(lastDay!==today()){ lastDay=today(); renderAll(); } }, 30000);
let lastDay=today();

let lastSceneKey='', use3D=false;
function renderScene(){
  const isl=islandById(S.island), ev=activeEvents();
  const key=isl.id+'|'+ev.map(e=>e.id).join(',');
  if(!use3D && typeof Scene3D!=='undefined'){
    use3D = Scene3D.init($('#sceneBg'), {
      onCharTap:(id)=>{
        const c=charById(id);
        const mePos = Scene3D.screenPosFor(Scene3D.getMe());
        showFloatBubble(mePos.x, Math.min(mePos.y, 46), `${c.name}: ${PHRASES[Math.floor(Math.random()*PHRASES.length)]}`);
        SFX.speak(6);
      },
      onShellTap:(idx)=>{
        const k=today()+'|'+S.island; S.shells[k]=[...(S.shells[k]||[]), idx]; S.stars+=1; save(); sfx('coin');
        toast('+1 ⭐'); renderAll();
      },
      onGroundTap:()=>sfx('step')
    });
  }
  if(use3D){
    if(key!==lastSceneKey){ lastSceneKey=key; renderFX(ev); }
    const sh=S.shells[today()+'|'+isl.id]||[];
    Scene3D.syncState(isl, ev, S.owned, S.companion, sh, islandUnlocked(isl), S.equipped);
    const a=$('#actors'); a.innerHTML='';
    if(!islandUnlocked(isl)){
      a.innerHTML=`<div class="mist"><div><div style="font-size:54px">🌫️</div><b>${esc(isl.name)}</b><p>A névoa ainda cobre esta ilha.<br>Chegue ao <b>nível ${isl.level}</b> completando missões para desbloquear!</p><button class="btn pink" data-act="islands">Escolher outra ilha</button></div></div>`;
    }
    return;
  }
  if(key!==lastSceneKey){ $('#sceneBg').innerHTML=sceneSVG(isl, ev); lastSceneKey=key; renderFX(ev); }
  renderActors(isl);
}
function showFloatBubble(xPct, yPct, text){
  const a=$('#actors'); a.querySelectorAll('.bubble.float').forEach(b=>b.remove());
  const b=document.createElement('div'); b.className='bubble float';
  b.style.left=Math.max(20,Math.min(80,xPct))+'%';
  b.style.top=Math.max(18,Math.min(48,yPct))+'%';
  b.style.bottom='auto';
  b.textContent=text; a.appendChild(b); setTimeout(()=>b.remove(),2600);
}
function renderFX(ev){
  const fx=$('#fx'); fx.innerHTML='';
  const set=(ev.find(e=>e.fx)||{}).fx; if(!set) return;
  const chars=[...set].filter(c=>c.trim() && c!=='\uFE0F' && c.charCodeAt(0)!==0x200D);
  const emo = Array.from(new Intl.Segmenter ? new Intl.Segmenter().segment(set) : chars).map(x=>x.segment||x).filter(x=>x.trim());
  for(let i=0;i<18;i++){
    const f=document.createElement('span'); f.className='flake';
    f.textContent=emo[i%emo.length];
    f.style.left=Math.random()*100+'%'; f.style.fontSize=(12+Math.random()*14)+'px';
    f.style.animationDuration=(7+Math.random()*9)+'s'; f.style.animationDelay=(-Math.random()*14)+'s';
    fx.appendChild(f);
  }
}
const SPOTS=[[22,63],[78,66],[30,80],[72,82],[16,74],[85,76],[40,72],[62,73]];
let compPos={ x:50, y:70 };
function renderActors(isl){
  const a=$('#actors'); a.innerHTML='';
  if(!islandUnlocked(isl)){
    a.innerHTML=`<div class="mist"><div><div style="font-size:54px">🌫️</div><b>${esc(isl.name)}</b><p>A névoa ainda cobre esta ilha.<br>Chegue ao <b>nível ${isl.level}</b> completando missões para desbloquear!</p><button class="btn pink" data-act="islands">Escolher outra ilha</button></div></div>`;
    return;
  }
  // amigos da turma (até 4 na ilha)
  const friends=S.owned.filter(id=>id!==S.companion);
  const seed=isl.id.length;
  friends.slice(0,6).forEach((id,i)=>{
    const [x,y]=SPOTS[(i+seed)%SPOTS.length];
    const d=document.createElement('div'); d.className='actor small'+(x>50?' flip':''); d.style.left=x+'%'; d.style.top=y+'%';
    d.dataset.act='talk'; d.dataset.id=id; d.innerHTML=charSVG(charById(id)); a.appendChild(d);
  });
  // conchinhas do dia (coisinhas para clicar)
  const sh=S.shells[today()+'|'+isl.id]||[];
  const spots=[[14,58],[88,60],[60,90],[36,92],[50,60]];
  for(let i=0;i<3;i++){
    if(sh.includes(i)) continue;
    const [x,y]=spots[(i*2+seed)%spots.length];
    const s=document.createElement('div'); s.className='shell'; s.style.left=x+'%'; s.style.top=y+'%';
    s.textContent=['🐚','🌸','🍀','⭐','🍓'][(i+seed)%5]; s.dataset.act='shell'; s.dataset.i=i; a.appendChild(s);
  }
  const me=document.createElement('div'); me.id='me'; me.className='actor'; me.style.left=compPos.x+'%'; me.style.top=compPos.y+'%';
  me.dataset.act='talk'; me.dataset.id=S.companion; me.innerHTML=charSVG(charById(S.companion)); a.appendChild(me);
}
function say(el, text){ el.querySelectorAll('.bubble').forEach(b=>b.remove()); const b=document.createElement('div'); b.className='bubble'; b.textContent=text; el.appendChild(b); setTimeout(()=>b.remove(),2600); }

function renderQuest(){
  const all=todays(), pend=pendingToday(), done=all.filter(isDone).length;
  $('#qcCount').textContent=`${done}/${all.length}`;
  const body=$('#qcBody');
  $('#diaryDot').classList.toggle('hidden', !!S.moods[today()]);
  if(!pend.length){
    body.innerHTML = all.length
      ? `<div class="qc-empty"><b>🌈 Tudo feito por hoje!</b>Descanse, explore a ilha ou crie uma missão nova.<div style="margin-top:10px"><button class="btn mint small" data-act="newTask">+ Nova missão</button></div></div>`
      : `<div class="qc-empty"><b>Nenhuma missão hoje</b><button class="btn pink small" data-act="newTask">+ Criar minha primeira missão</button></div>`;
    return;
  }
  qcIndex=((qcIndex%pend.length)+pend.length)%pend.length;
  const t=pend[qcIndex], isl=islandById(t.island), p=PRIORITY[t.priority]||PRIORITY.normal;
  body.innerHTML=`<div class="qc-info"><small>${isl.emoji} ${esc(isl.name.replace('Ilha ','').replace(/^(da|do|dos) /,''))}${t.time?' · ⏰ '+t.time:''}</small><h3>${esc(t.title)}</h3>
    <div class="meta">${p.label} · ⭐ ${p.stars+eventBonus()}${t.due?' · 📅 até '+fmtDate(parseYmd(t.due)):''}${t.createdBy&&t.createdBy!=='eu'?' · 💌 de '+esc(t.createdBy):''}</div>
    ${pend.length>1?`<div class="qc-nav"><button data-act="qcPrev">‹</button><button data-act="qcNext">› ${qcIndex+1}/${pend.length}</button></div>`:''}</div>
    <div class="qc-actions"><button class="btn pink" data-act="done" data-id="${t.id}">✓ Consegui!</button><button class="btn mint" data-act="skip" data-id="${t.id}">🎫 Passe ${S.passes}</button></div>`;
}
function renderBadges(){
  const n=pendingToday().length; const qb=$('#navQuestBadge'); qb.textContent=n; qb.classList.toggle('hidden',!n);
  const bb=$('#navBoxBadge'); bb.textContent=S.boxes; bb.classList.toggle('hidden',!S.boxes);
}

/* ================= FOLHAS ================= */
function openSheet(title, html, mount){
  sfx('open');
  $('#sheetTitle').textContent=title; $('#sheetBody').innerHTML=html; $('#sheet').classList.remove('hidden'); $('#sheet').setAttribute('aria-hidden','false');
  $('#sheetBody').scrollTop=0; if(mount) mount($('#sheetBody'));
}
function closeSheet(){ if(!$('#sheet').classList.contains('hidden')) sfx('close'); $('#sheet').classList.add('hidden'); $('#sheet').setAttribute('aria-hidden','true'); }

function taskRow(t){
  const isl=islandById(t.island), d=isDone(t), sk=isSkipped(t), due=isDueToday(t);
  const rep = t.repeat==='daily'?'Todo dia':t.repeat==='weekly'?(t.days||[]).map(x=>WEEKDAYS[x]).join(', '):'Uma vez';
  return `<div class="task ${d?'done':''} ${sk?'skipped':''}">
    <button class="chk" data-act="${d?'undo':'done'}" data-id="${t.id}" ${!due&&!d?'disabled style="opacity:.35"':''}>${d?'✓':sk?'🎫':''}</button>
    <div class="tx"><b>${esc(t.title)}</b><small>${isl.emoji} ${PRIORITY[t.priority].label} · ${rep}${t.time?' · ⏰'+t.time:''}${t.due?' · 📅 '+fmtDate(parseYmd(t.due)):''}${t.createdBy&&t.createdBy!=='eu'?' · 💌 '+esc(t.createdBy):''}</small></div>
    <button class="ed" data-act="editTask" data-id="${t.id}">✏️</button></div>`;
}
function sheetQuests(){
  const td=todays(), others=S.tasks.filter(t=>!t.archived && !isDueToday(t) && !(t.repeat==='once' && t.doneAt));
  const doneOnce=S.tasks.filter(t=>t.repeat==='once' && t.doneAt && t.doneAt!==today());
  let h=`<div class="row" style="gap:8px"><button class="btn pink" style="flex:1" data-act="newTask">+ Nova missão</button><button class="btn blue" data-act="receive">💌 Recebi uma</button></div>`;
  h+=`<div class="sec">Hoje · ${td.filter(isDone).length}/${td.length}</div>`;
  h+= td.length ? td.map(taskRow).join('') : `<p class="muted">Nenhuma missão para hoje.</p>`;
  if(others.length) h+=`<div class="sec">Outros dias</div>`+others.map(taskRow).join('');
  if(doneOnce.length) h+=`<div class="sec">Concluídas</div>`+doneOnce.slice(-15).reverse().map(taskRow).join('');
  const ev=activeEvents().filter(e=>e.quest);
  if(ev.length){ h+=`<div class="sec">Sugestões das datas especiais</div>`+ev.map(e=>`<div class="task"><span style="font-size:26px">${e.emoji}</span><div class="tx"><b>${esc(e.quest)}</b><small>${esc(e.name)}</small></div><button class="btn mint small" data-act="addSuggestion" data-key="${e.key}">+ Add</button></div>`).join(''); }
  openSheet('📔 Diário de missões', h);
}
function sheetTaskForm(t){
  const isNew=!t; t=t||{ title:'', island:S.island, priority:'normal', repeat:'daily', days:[], time:'', due:'', note:'' };
  const h=`<form id="taskForm">
    <div class="field"><label>O que você vai fazer?</label><input class="input" name="title" maxlength="80" required value="${esc(t.title)}" placeholder="Ex.: Tomar meu remédio"></div>
    <div class="field"><label>Ilha (categoria)</label><div class="chips" data-group="island">${ISLANDS.map(i=>`<button type="button" class="chip ${t.island===i.id?'on':''}" data-v="${i.id}">${i.emoji} ${esc(i.name.replace('Ilha ','').replace(/^(da|do|dos) /,''))}</button>`).join('')}</div></div>
    <div class="field"><label>Importância</label><div class="chips" data-group="priority">${Object.entries(PRIORITY).map(([k,v])=>`<button type="button" class="chip ${t.priority===k?'on':''}" data-v="${k}">${v.label} · ⭐${v.stars}</button>`).join('')}</div></div>
    <div class="field"><label>Repetir</label><div class="chips" data-group="repeat">${[['daily','Todo dia'],['weekly','Dias da semana'],['once','Uma vez só']].map(([k,l])=>`<button type="button" class="chip ${t.repeat===k?'on':''}" data-v="${k}">${l}</button>`).join('')}</div></div>
    <div class="field" id="daysField" style="${t.repeat==='weekly'?'':'display:none'}"><label>Quais dias?</label><div class="chips" data-group="days" data-multi="1">${WEEKDAYS.map((d,i)=>`<button type="button" class="chip ${(t.days||[]).includes(i)?'on':''}" data-v="${i}">${d}</button>`).join('')}</div></div>
    <div class="row" style="gap:10px"><div class="field" style="flex:1"><label>Horário (opcional)</label><input class="input" type="time" name="time" value="${esc(t.time)}"></div>
    <div class="field" style="flex:1" id="dueField"><label>Prazo (opcional)</label><input class="input" type="date" name="due" value="${esc(t.due)}"></div></div>
    <button class="btn pink full" type="submit">${isNew?'Criar missão ✨':'Salvar'}</button>
    ${isNew?'':`<div class="row" style="margin-top:12px;gap:8px"><button type="button" class="btn ghost" style="flex:1" data-act="shareTask" data-id="${t.id}">📤 Enviar</button><button type="button" class="btn ghost" style="flex:1;color:#c0392b" data-act="delTask" data-id="${t.id}">🗑️ Apagar</button></div>`}
  </form>`;
  openSheet(isNew?'Nova missão':'Editar missão', h, body=>{
    const f=$('#taskForm', body), val={ island:t.island, priority:t.priority, repeat:t.repeat, days:[...(t.days||[])] };
    body.querySelectorAll('[data-group]').forEach(g=>g.addEventListener('click',e=>{
      const c=e.target.closest('.chip'); if(!c) return; const k=g.dataset.group;
      if(g.dataset.multi){ const v=+c.dataset.v; c.classList.toggle('on'); val.days=c.classList.contains('on')?[...val.days,v]:val.days.filter(x=>x!==v); }
      else { g.querySelectorAll('.chip').forEach(x=>x.classList.remove('on')); c.classList.add('on'); val[k]=c.dataset.v; }
      if(k==='repeat') $('#daysField',body).style.display = val.repeat==='weekly'?'':'none';
    }));
    f.addEventListener('submit',e=>{
      e.preventDefault(); const fd=new FormData(f); const title=fd.get('title').trim(); if(!title) return;
      if(val.repeat==='weekly' && !val.days.length) return toast('Escolha pelo menos um dia da semana');
      const data={ title, island:val.island, priority:val.priority, repeat:val.repeat, days:val.days.sort(), time:fd.get('time')||'', due:fd.get('due')||'' };
      if(isNew) S.tasks.push(Object.assign({ id:uid(), createdBy:'eu', created:Date.now() }, data)); else Object.assign(S.tasks.find(x=>x.id===t.id), data);
      save(); sfx(isNew?'add':'pop'); toast(isNew?'📔 Missão criada!':'Missão salva'); renderAll(); sheetQuests();
    });
  });
}

/* ---- missões enviadas por outra pessoa (por link ou código) ---- */
const enc = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const dec = s => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/')))));
function sheetGift(){
  const h=`<p class="muted">Crie uma missão para outra pessoa (ou para você mesmo em outro aparelho). Vai gerar um link/código para mandar pelo WhatsApp.</p>
  <form id="giftForm">
    <div class="field"><label>Seu nome</label><input class="input" name="from" maxlength="30" value="${esc(S.name||'')}" placeholder="Quem está enviando"></div>
    <div class="field"><label>Missão</label><input class="input" name="title" maxlength="80" required placeholder="Ex.: Ligar para a terapeuta"></div>
    <div class="field"><label>Ilha</label><select class="input" name="island">${ISLANDS.map(i=>`<option value="${i.id}">${i.emoji} ${esc(i.name)}</option>`).join('')}</select></div>
    <div class="field"><label>Repetir</label><select class="input" name="repeat"><option value="once">Uma vez só</option><option value="daily">Todo dia</option></select></div>
    <div class="field"><label>Importância</label><select class="input" name="priority"><option value="normal">Normal</option><option value="leve">Leve</option><option value="importante">Importante</option></select></div>
    <button class="btn pink full">Gerar link 💌</button></form><div id="giftOut"></div>`;
  openSheet('💌 Criar missão para alguém', h, body=>{
    $('#giftForm',body).addEventListener('submit',e=>{
      e.preventDefault(); const fd=Object.fromEntries(new FormData(e.target));
      const code=enc({ t:fd.title, i:fd.island, r:fd.repeat, p:fd.priority, f:fd.from||'alguém' });
      const link=location.origin+location.pathname+'#missao='+code;
      $('#giftOut',body).innerHTML=`<div class="sec">Mande isso</div><div class="code" id="giftLink">${esc(link)}</div>
        <div class="row" style="gap:8px;margin-top:8px"><button class="btn blue" style="flex:1" data-act="copy" data-target="giftLink">📋 Copiar</button>${navigator.share?`<button class="btn mint" style="flex:1" data-act="nativeShare" data-text="${esc(link)}">📤 Compartilhar</button>`:''}</div>
        <p class="muted">No iPhone, se o app estiver instalado na tela de início, a pessoa pode colar o link em <b>Missões → 💌 Recebi uma</b>.</p>`;
    });
  });
}
function sheetReceive(prefill=''){
  const h=`<p class="muted">Cole aqui o link ou código de missão que alguém te mandou.</p>
    <textarea class="input" id="recvCode" placeholder="Cole aqui...">${esc(prefill)}</textarea>
    <button class="btn pink full" style="margin-top:10px" data-act="acceptCode">Aceitar missão ✨</button>
    <div class="sec">Quer criar para outra pessoa?</div><button class="btn ghost full" data-act="gift">💌 Criar missão para alguém</button>`;
  openSheet('💌 Missão recebida', h);
}
function acceptCode(raw){
  try{
    const m=(raw||'').match(/missao=([A-Za-z0-9_-]+)/); const code=m?m[1]:raw.trim();
    const o=dec(code); if(!o.t) throw 0;
    S.tasks.push({ id:uid(), title:String(o.t).slice(0,80), island:islandById(o.i).id, priority:PRIORITY[o.p]?o.p:'normal', repeat:o.r==='daily'?'daily':'once', days:[], time:'', due:'', createdBy:String(o.f||'alguém').slice(0,30), created:Date.now() });
    save(); sfx('done'); toast(`💌 Missão de ${o.f||'alguém'} adicionada!`); renderAll(); closeSheet(); return true;
  }catch(e){ toast('Código inválido 😕'); return false; }
}

/* ---- caixas ---- */
function sheetBoxes(){
  const h=`<div style="text-align:center"><div class="box-big" id="bigBox" data-act="openBox">🎁</div>
    <h3 style="margin:0">Você tem ${S.boxes} caixa${S.boxes===1?'':'s'}</h3>
    <p class="muted">A cada 3 missões concluídas você ganha uma caixa. Progresso: ${'🟣'.repeat(S.boxProgress)}${'⚪'.repeat(3-S.boxProgress)}</p>
    <button class="btn pink" data-act="openBox" ${S.boxes?'':'disabled'}>Abrir caixa</button><div id="boxOut" style="margin-top:14px"></div></div>`;
  openSheet('🎁 Caixas-presente', h);
}
function openBox(){
  if(S.boxes<=0) return;
  const b=$('#bigBox'); if(b){ b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); }
  S.boxes--; const r=Math.random(); let msg;
  const unowned=ALL_PIECES.filter(p=>!S.wardrobe.includes(p.id));
  if(unowned.length && r<0.55){
    const p=unowned[Math.floor(Math.random()*unowned.length)];
    S.wardrobe.push(p.id); msg=`👗 Nova peça de roupa: <b>${esc(p.name)}</b> (${esc(p.setName)})!`;
  }
  else if(r<0.72){ S.passes++; msg='🎫 Um passe!'; }
  else if(r<0.82){ const n=40+Math.floor(Math.random()*30); S.stars+=n; msg=`🌟 Jackpot! +${n} ⭐`; }
  else { const n=10+Math.floor(Math.random()*16); S.stars+=n; msg=`+${n} ⭐`; }
  save(); sfx('box'); confetti(80);
  setTimeout(()=>{ sheetBoxes(); $('#boxOut').innerHTML=`<div class="card big-reward" style="padding:10px"><b style="font-size:20px">${msg}</b></div>`; renderAll(); }, 450);
}

/* ---- personagens ---- */
function sheetChars(){
  const ev=activeEvents();
  const regular=CHARS.filter(c=>!c.event), special=CHARS.filter(c=>c.event);
  const card=c=>{
    const own=S.owned.includes(c.id), sel=S.companion===c.id;
    let tag=own?(sel?'<span class="tag">Comigo</span>':'<span class="tag">Meu</span>'):(c.event?'<span class="tag ev">Especial</span>':`<span class="tag ev">⭐${c.price}</span>`);
    return `<button class="cc ${sel?'sel':''} ${own?'':'locked'}" data-act="charInfo" data-id="${c.id}">${tag}<span class="pic">${charSVG(c,{still:true})}</span><b>${esc(c.name)}</b></button>`;
  };
  const h=`<div class="row" style="justify-content:space-between;margin-bottom:8px"><span class="muted" style="flex:1">Junte ⭐ e desbloqueie a turma!</span><button class="btn pink small" data-act="outfits">👗 Roupas</button></div>
    <div class="sec">Turma da ilha · ${regular.filter(c=>S.owned.includes(c.id)).length}/${regular.length}</div><div class="grid">${regular.map(card).join('')}</div>
    <div class="sec">Especiais de datas · ${special.filter(c=>S.owned.includes(c.id)).length}/${special.length}</div><div class="grid">${special.map(card).join('')}</div>`;
  openSheet('🐾 Turma', h);
}
function sheetCharInfo(id){
  const c=charById(id), own=S.owned.includes(id), sel=S.companion===id;
  let action;
  if(own) action = sel ? `<button class="btn ghost full" disabled>Já está com você 💗</button>` : `<button class="btn pink full" data-act="setComp" data-id="${id}">Levar comigo na ilha</button>`;
  else if(c.event){
    const evs=eventsAround().filter(e=>e.char===id); const t=parseYmd(today());
    const next=evs.filter(e=>e.end>=t).sort((a,b)=>a.start-b.start)[0];
    const live=next && next.start<=t;
    action = live ? `<button class="btn gold full" data-act="event">🎁 Pegar no evento ${esc(next.name)}!</button>`
                  : `<div class="card"><b>${next?next.emoji:'📅'} Disponível em: ${next?esc(next.name)+' ('+fmtDate(next.start)+')':'uma data especial'}</b></div>`;
  } else action = `<button class="btn pink full" data-act="buyChar" data-id="${id}" ${S.stars<c.price?'disabled':''}>Desbloquear por ⭐ ${c.price}</button>${S.stars<c.price?`<p class="muted" style="text-align:center">Faltam ${c.price-S.stars} ⭐</p>`:''}`;
  openSheet(c.name, `<div style="width:180px;height:180px;margin:0 auto" class="${own?'':'cc locked'}">${charSVG(c)}</div><p style="text-align:center">${esc(c.desc)}</p>${action}<button class="btn ghost full" style="margin-top:10px" data-act="chars">‹ Voltar</button>`);
}

/* ---- biblioteca (leitura & recompensas) ---- */
function sheetLibrary(){
  const reading = S.books.filter(b=>!b.done);
  const finished = S.books.filter(b=>b.done);
  const badges = [
    [S.pagesRead>=50, '📖', '50 páginas'], [S.pagesRead>=200, '🕯️', '200 páginas'], [S.pagesRead>=500, '🦉', '500 páginas'],
    [S.booksFinished>=1, '🏅', '1º livro'], [S.booksFinished>=3, '🌟', '3 livros'], [S.booksFinished>=10, '👑', '10 livros'],
  ];
  let h=`<div class="grid" style="grid-template-columns:repeat(2,1fr);margin-bottom:10px">
    <div class="card" style="margin:0"><b style="font-size:24px">📚 ${S.booksFinished}</b><br><span class="muted">livros lidos</span></div>
    <div class="card" style="margin:0"><b style="font-size:24px">📄 ${S.pagesRead}</b><br><span class="muted">páginas lidas</span></div></div>
    <button class="btn pink full" data-act="newBook">+ Adicionar livro</button>`;
  h+=`<div class="sec">Lendo agora (${reading.length})</div>`;
  if(!reading.length) h+=`<p class="muted">Nenhum livro em andamento. Adicione um livro para ganhar ⭐ a cada página lida!</p>`;
  reading.forEach(b=>{
    const pct = b.total>0 ? Math.min(100, Math.round(b.cur/b.total*100)) : 0;
    h+=`<div class="card"><div class="row" style="justify-content:space-between;align-items:flex-start">${b.cover?`<img src="${esc(b.cover)}" alt="" style="width:44px;height:64px;object-fit:cover;border-radius:8px;flex:0 0 44px;box-shadow:0 2px 6px rgba(0,0,0,.15)">`:''}<div style="flex:1;min-width:0"><b>📖 ${esc(b.title)}</b>${b.author?`<br><small class="muted">${esc(b.author)}</small>`:''}</div><button class="ed" data-act="delBook" data-id="${b.id}" style="font-size:16px">🗑️</button></div>
      <div class="bar" style="width:100%;height:11px;margin:10px 0 6px"><i style="width:${pct}%"></i></div>
      <div class="row" style="justify-content:space-between"><small class="muted">${b.cur} / ${b.total} páginas (${pct}%)</small>
      <div class="row" style="gap:6px"><button class="btn mint small" data-act="logPages" data-id="${b.id}" data-n="10">+10 pág</button><button class="btn blue small" data-act="logPagesCustom" data-id="${b.id}">Atualizar</button></div></div></div>`;
  });
  if(finished.length){
    h+=`<div class="sec">Livros concluídos (${finished.length})</div>`+finished.slice().reverse().map(b=>`<div class="task done"><span style="font-size:24px">📕</span><div class="tx"><b>${esc(b.title)}</b><small>${b.author?esc(b.author)+' · ':''}${b.total} páginas · ✓ Concluído</small></div><button class="ed" data-act="delBook" data-id="${b.id}">🗑️</button></div>`).join('');
  }
  h+=`<div class="sec">Conquistas de leitura</div><div class="grid">${badges.map(([ok,em,lb])=>`<div class="sticker ${ok?'':'no'}"><span class="em">${em}</span><small>${lb}</small></div>`).join('')}</div>`;
  openSheet('📚 Minha Biblioteca', h);
}
function sheetBookForm(){
  const h=`<div class="card" style="background:#fff7ea">
    <label style="font-size:14px;font-weight:700;display:block;margin-bottom:6px">🔍 Digite o nome do livro e toque nele para adicionar</label>
    <div class="row" style="gap:8px"><input class="input" id="bookQuery" autofocus placeholder="Ex.: O Pequeno Príncipe, Dom Casmurro..." style="flex:1"><button type="button" class="btn blue" id="bookSearchBtn">Buscar</button></div>
    <div id="bookResults" style="margin-top:10px"></div>
  </div>`;
  openSheet('📖 Adicionar livro', h, body=>{
    const qEl=$('#bookQuery',body), resEl=$('#bookResults',body), btn=$('#bookSearchBtn',body);
    let found=[], deb=null, reqId=0;
    const LOCAL_BOOKS = [
      { title:'O Pequeno Príncipe', author:'Antoine de Saint-Exupéry', total:96 },
      { title:'Dom Casmurro', author:'Machado de Assis', total:256 },
      { title:'Memórias Póstumas de Brás Cubas', author:'Machado de Assis', total:240 },
      { title:'A Hora da Estrela', author:'Clarice Lispector', total:88 },
      { title:'Capitães da Areia', author:'Jorge Amado', total:280 },
      { title:'Vidas Secas', author:'Graciliano Ramos', total:176 },
      { title:'O Alquimista', author:'Paulo Coelho', total:208 },
      { title:'Siddhartha', author:'Hermann Hesse', total:152 },
      { title:'Bhagavad Gita', author:'Tradicional (Índia)', total:160 },
      { title:'O Poder do Agora', author:'Eckhart Tolle', total:224 },
      { title:'Hábitos Atômicos', author:'James Clear', total:320 },
      { title:'Harry Potter e a Pedra Filosofal', author:'J.K. Rowling', total:264 },
      { title:'O Hobbit', author:'J.R.R. Tolkien', total:336 },
      { title:'1984', author:'George Orwell', total:416 },
    ];
    async function doSearch(){
      const q=qEl.value.trim();
      if(q.length<2){ resEl.innerHTML='<p class="muted">Digite pelo menos 2 letras para buscar…</p>'; return; }
      const myId=++reqId;
      resEl.innerHTML='<p class="muted">Buscando livros…</p>';
      let list=[];
      try{
        const r=await fetch('https://www.googleapis.com/books/v1/volumes?q='+encodeURIComponent(q)+'&maxResults=6');
        if(r.ok){
          const d=await r.json();
          list=(d.items||[]).map(it=>{
            const v=it.volumeInfo||{};
            const thumb=(v.imageLinks&&(v.imageLinks.smallThumbnail||v.imageLinks.thumbnail)||'').replace(/^http:/,'https:');
            return { title:(v.title||'Sem título').slice(0,80), author:(v.authors||[]).join(', ').slice(0,50), total:Math.max(10,v.pageCount||200), cover:thumb };
          });
        }
      }catch(e){}
      if(!list.length){
        try{
          const r2=await fetch('https://openlibrary.org/search.json?q='+encodeURIComponent(q)+'&limit=6&fields=title,author_name,number_of_pages_median,cover_i');
          if(r2.ok){
            const d2=await r2.json();
            list=(d2.docs||[]).map(it=>({
              title:(it.title||'Sem título').slice(0,80),
              author:(it.author_name||[]).slice(0,2).join(', ').slice(0,50),
              total:Math.max(10,it.number_of_pages_median||200),
              cover:it.cover_i?`https://covers.openlibrary.org/b/id/${it.cover_i}-M.jpg`:''
            }));
          }
        }catch(e){}
      }
      if(!list.length){
        const nq=q.toLowerCase();
        list=LOCAL_BOOKS.filter(b=>b.title.toLowerCase().includes(nq)||b.author.toLowerCase().includes(nq)).map(b=>Object.assign({cover:''},b));
      }
      if(myId!==reqId) return;
      found=list;
      if(!found.length){ resEl.innerHTML='<p class="muted">Nenhum livro encontrado. Tente outro nome!</p>'; return; }
      resEl.innerHTML=found.map((b,i)=>`<button type="button" class="task" style="width:100%;text-align:left;margin-bottom:6px" data-pick="${i}">
        ${b.cover?`<img src="${esc(b.cover)}" alt="" style="width:38px;height:54px;object-fit:cover;border-radius:6px;flex:0 0 38px">`:`<span style="font-size:28px">📖</span>`}
        <div class="tx"><b>${esc(b.title)}</b><small>${b.author?esc(b.author)+' · ':''}${b.total} páginas</small></div>
        <span class="btn mint small">+ Add</span>
      </button>`).join('');
    }
    btn.addEventListener('click', ()=>{ sfx('tap'); doSearch(); });
    qEl.addEventListener('input', ()=>{ clearTimeout(deb); deb=setTimeout(doSearch, 350); });
    qEl.addEventListener('keydown', e=>{ if(e.key==='Enter'){ e.preventDefault(); clearTimeout(deb); doSearch(); } });
    resEl.addEventListener('click', e=>{
      const p=e.target.closest('[data-pick]'); if(!p) return;
      const b=found[+p.dataset.pick]; if(!b) return;
      S.books.push({ id:uid(), title:b.title, author:b.author, total:b.total, cur:0, done:false, cover:b.cover, added:Date.now() });
      save(); sfx('add'); toast(`📚 "${b.title}" adicionado!`); sheetLibrary();
    });
  });
}
function addPagesToBook(id, delta){
  const b=S.books.find(x=>x.id===id); if(!b || b.done) return;
  const add=Math.min(delta, b.total-b.cur); if(add<=0) return;
  b.cur+=add; S.pagesRead+=add;
  const before=levelInfo().L;
  const stars=Math.max(2, Math.round(add/5)), xp=Math.max(3, Math.round(add/4));
  S.stars+=stars; S.xp+=xp;
  let fin=false;
  if(b.cur>=b.total){ b.done=true; S.booksFinished++; S.stars+=30; S.xp+=25; S.boxes++; fin=true; }
  save(); renderAll();
  if(fin){ sfx('level'); confetti(150); toast(`🎉 Terminou "${b.title}"! +30 ⭐ +1 🎁`); }
  else { sfx('coin'); toast(`📖 +${add} páginas! +${stars} ⭐ · +${xp} XP`); }
  const after=levelInfo().L; if(after>before) levelUp(before,after); else sheetLibrary();
}

/* ---- datas especiais ---- */
function claimEvent(key){
  const e=eventsAround().find(x=>x.key===key); if(!e || S.eventClaims[key]) return;
  const t=parseYmd(today()); if(!(e.start<=t && t<=e.end)) return;
  S.eventClaims[key]=Date.now(); S.stickers[e.id]=(S.stickers[e.id]||0)+1;
  S.stars+=e.stars; if(e.boxes) S.boxes+=e.boxes; if(e.passes) S.passes+=e.passes;
  let extra='';
  if(e.char && !S.owned.includes(e.char)){ S.owned.push(e.char); extra=`<div style="width:150px;height:150px;margin:0 auto">${charSVG(charById(e.char))}</div><p><b>${esc(charById(e.char).name)}</b> entrou para a sua turma!</p>`; }
  save(); sfx('level'); confetti(200);
  openSheet(e.emoji+' '+e.name, `<div class="big-reward"><div class="em">${e.emoji}</div><h2>Presente recebido!</h2><p>+${e.stars} ⭐${e.boxes?` · +${e.boxes} 🎁`:''}${e.passes?` · +${e.passes} 🎫`:''} · adesivo ${e.emoji} no álbum</p>${extra}
    <button class="btn pink full" data-act="${e.char?'setComp':'closeSheet'}" data-id="${e.char||''}">${e.char?'Levar comigo 💗':'Oba!'}</button></div>`);
  renderAll();
}
function sheetEvent(){
  const ev=activeEvents();
  let h='';
  ev.forEach(e=>{
    const got=!!S.eventClaims[e.key];
    h+=`<div class="ev-card"><span class="ev-tag">${TAG_LABEL[e.tag]}</span><h3>${e.emoji} ${esc(e.name)}</h3><p style="margin:4px 0 6px">${esc(e.msg||'')}</p>
      ${e.info?`<p class="muted" style="margin:0 0 8px;background:rgba(255,255,255,.65);padding:8px 10px;border-radius:12px">💡 ${esc(e.info)}</p>`:''}
      <p class="muted" style="margin:0 0 10px">Até ${fmtDate(e.end)} · Presente: ⭐${e.stars}${e.boxes?` + ${e.boxes}🎁`:''}${e.char?` + personagem <b>${esc(charById(e.char).name)}</b>`:''}${e.big?' · <b>+5 ⭐ por missão</b> durante o evento':''}</p>
      ${got?`<button class="btn ghost full" disabled>✓ Presente já recebido</button>`:`<button class="btn gold full" data-act="claim" data-key="${e.key}">🎁 Pegar presente</button>`}
      ${e.quest?`<button class="btn mint full" style="margin-top:8px" data-act="addSuggestion" data-key="${e.key}">+ Missão especial: ${esc(e.quest)}</button>`:''}</div>`;
  });
  if(!ev.length) h='<p class="muted">Nenhuma data especial hoje.</p>';
  openSheet('📅 Datas especiais de hoje', h+`<button class="btn ghost full" data-act="album">Ver calendário e álbum</button>`);
}
function sheetAlbum(){
  const up=upcomingEvents(new Date(),10), act=activeEvents();
  const uniq=[...new Map(buildEvents(new Date().getFullYear()).map(e=>[e.id,e])).values()];
  let h='';
  if(act.length) h+=`<div class="sec">Acontecendo agora</div>`+act.map(e=>`<button class="task" style="width:100%;text-align:left" data-act="event"><span style="font-size:28px">${e.emoji}</span><div class="tx"><b>${esc(e.name)}</b><small>${TAG_LABEL[e.tag]} · até ${fmtDate(e.end)} ${S.eventClaims[e.key]?'· ✓ recebido':'· 🎁 presente esperando!'}</small></div></button>`).join('');
  h+=`<div class="sec">Próximas datas</div>`+up.map(e=>`<div class="task" style="align-items:flex-start"><span style="font-size:28px">${e.emoji}</span><div class="tx"><b>${esc(e.name)}</b><small>${TAG_LABEL[e.tag]} · ${fmtDate(e.start)}${e.char?' · 🐾 '+esc(charById(e.char).name):''}</small>${e.info?`<div class="muted" style="font-size:12.5px;margin-top:4px">${esc(e.info)}</div>`:''}</div></div>`).join('');
  h+=`<div class="sec">Álbum de adesivos · ${uniq.filter(e=>S.stickers[e.id]).length}/${uniq.length}</div><div class="grid">${uniq.map(e=>`<div class="sticker ${S.stickers[e.id]?'':'no'}"><span class="em">${e.emoji}</span><small>${esc(e.name)}</small></div>`).join('')}</div>
  <p class="muted" style="margin-top:12px">Datas hindus e budistas seguem o calendário lunar; as datas são aproximadas.</p>`;
  openSheet('📅 Datas & Álbum', h);
}

/* ---- diário (autoconhecimento) ---- */
function sheetDiary(){
  const td=S.moods[today()]||{};
  const past=Object.entries(S.moods).filter(([d])=>d!==today()).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,14);
  const h=`<p class="muted">Como você está se sentindo agora? Registrar 1x por dia vale ⭐5 + 8 XP.</p>
    <div class="moods" id="moodPick">${MOODS.map(m=>`<button class="mood ${td.m===m.e?'on':''}" data-v="${m.e}"><span>${m.e}</span>${m.l}</button>`).join('')}</div>
    <div class="field" style="margin-top:14px"><label>O que está passando pela sua cabeça?</label><textarea class="input" id="moodNote" placeholder="Escreva livremente...">${esc(td.note||'')}</textarea></div>
    <div class="field"><label>Uma coisa pela qual sou grato(a) hoje</label><input class="input" id="moodGrat" value="${esc(td.grat||'')}" placeholder="..."></div>
    <button class="btn pink full" data-act="saveMood">${td.m?'Atualizar registro':'Salvar no diário ✨'}</button>
    ${past.length?`<div class="sec">Dias anteriores</div>`+past.map(([d,v])=>`<div class="card"><b>${v.m||'📝'} ${parseYmd(d).toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'short'})}</b>${v.note?`<p style="margin:6px 0 0">${esc(v.note)}</p>`:''}${v.grat?`<p class="muted" style="margin:4px 0 0">🙏 ${esc(v.grat)}</p>`:''}</div>`).join(''):''}`;
  openSheet('🪞 Diário de autoconhecimento', h, body=>{
    $('#moodPick',body).addEventListener('click',e=>{ const b=e.target.closest('.mood'); if(!b) return; body.querySelectorAll('.mood').forEach(x=>x.classList.remove('on')); b.classList.add('on'); });
  });
}
function saveMood(){
  const m=$('#moodPick .mood.on')?.dataset.v; if(!m) return toast('Escolha como você está 🙂');
  const first=!S.moods[today()];
  S.moods[today()]={ m, note:$('#moodNote').value.trim(), grat:$('#moodGrat').value.trim(), at:Date.now() };
  if(first){ const before=levelInfo().L; S.stars+=5; S.xp+=8; toast('🪞 Registrado! +5 ⭐ · +8 XP'); sfx('done'); const a=levelInfo().L; if(a>before) levelUp(before,a); }
  else toast('Diário atualizado 💜');
  save(); renderAll(); if(first) sheetDiary();
}

/* ---- ilhas ---- */
function sheetIslands(){
  const L=levelInfo().L;
  const h=ISLANDS.map(i=>{ const un=L>=i.level;
    return `<button class="isl ${S.island===i.id?'cur':''} ${un?'':'lock'}" data-act="goIsland" data-id="${i.id}">
      <span class="thumb" style="background:linear-gradient(${i.pal.sky1},${i.pal.ground})">${un?i.emoji:'🌫️'}</span>
      <span><b>${esc(i.name)}</b><br><span class="muted">${un?esc(i.desc):'🔒 Desbloqueia no nível '+i.level}</span><br><small class="muted">${S.tasks.filter(t=>t.island===i.id&&isDueToday(t)).length} missões hoje</small></span></button>`; }).join('');
  openSheet('🪽 Voar para...', h);
}

/* ---- carta do dia ---- */
function sheetLetter(){
  const first=!S.letters[today()];
  const n=Math.floor(parseYmd(today())/864e5)%LETTERS.length; const c=charById(S.companion);
  if(first){ S.letters[today()]=1; S.stars+=3; save(); renderAll(); }
  const ev=activeEvents()[0];
  openSheet('💌 Carta do dia', `<div style="width:120px;height:120px;margin:0 auto">${charSVG(c)}</div>
    <div class="card" style="font-size:18px;line-height:1.45">${S.name?`Oi, ${esc(S.name)}!<br>`:''}${esc(LETTERS[n])}${ev?`<br><br>${ev.emoji} ${esc(ev.msg||'')}`:''}<br><br><span class="muted">— ${esc(c.name)}</span></div>
    ${first?'<p style="text-align:center" class="muted">+3 ⭐ por ler a carta de hoje</p>':''}`);
}

/* ---- guarda-roupa & skins (layout igual ao print!) ---- */
function sheetOutfits(activeTab='sets'){
  const comp=charById(S.companion);
  const slotBtn = sl => {
    const eqId=S.equipped[sl.id], p=eqId?pieceById(eqId):null;
    return `<button class="slot-box ${p?'on':''}" data-act="${p?'unequipSlot':'outfitsTab'}" data-slot="${sl.id}" data-tab="pieces" title="${p?'Toque para tirar':'Ver '+sl.label}">
      ${p?`<span class="swatch" style="background:${p.color};border-color:${p.trim}"></span>`:`<span>${sl.icon}</span>`}
      <small>${p?esc(p.name.split(' ')[0]):sl.label}</small>
    </button>`;
  };
  let h=`<div class="wardrobe-stage">
    <div class="stage-col">${slotBtn(SLOTS[0])}${slotBtn(SLOTS[1])}</div>
    <div class="stage-center">
      <div style="width:136px;height:136px;margin:0 auto;position:relative;z-index:2">${charSVG(comp,{eq:S.equipped})}</div>
      <div class="podium"></div>
    </div>
    <div class="stage-col">${slotBtn(SLOTS[2])}${slotBtn(SLOTS[3])}</div>
  </div>
  <div class="chips" style="margin-bottom:10px;justify-content:center">
    <button class="chip ${activeTab==='sets'?'on':''}" data-act="outfitsTab" data-tab="sets">👗 Coleções (${OUTFIT_SETS.length})</button>
    <button class="chip ${activeTab==='pieces'?'on':''}" data-act="outfitsTab" data-tab="pieces">🧩 Peças (${S.wardrobe.length}/${ALL_PIECES.length})</button>
    <button class="chip" data-act="chars">🐾 Turma</button>
  </div>`;
  if(activeTab==='sets'){
    h+=`<div class="grid">`+OUTFIT_SETS.map(s=>{
      const ids=SLOTS.map(sl=>s.id+'_'+sl.id), ownedCnt=ids.filter(id=>S.wardrobe.includes(id)).length;
      const eqAll=ids.every(id=>S.equipped[pieceById(id).slot]===id);
      return `<button class="cc ${eqAll?'sel':''}" data-act="${ownedCnt===4?'equipSet':'outfitsSetDetail'}" data-id="${s.id}">
        <span class="tag ${ownedCnt===4?'':'ev'}">${eqAll?'✓ Usando':ownedCnt===4?'✓ Meu':ownedCnt+'/4'}</span>
        <div style="font-size:36px;margin:14px 0 4px">${s.emoji}</div>
        <b>${esc(s.name)}</b>
      </button>`;
    }).join('')+`</div>`;
  } else {
    h+=SLOTS.map(sl=>{
      const items=ALL_PIECES.filter(p=>p.slot===sl.id);
      return `<div class="sec">${sl.icon} ${sl.label}</div><div class="grid">${items.map(p=>{
        const own=S.wardrobe.includes(p.id), eq=S.equipped[sl.id]===p.id;
        return `<button class="cc ${eq?'sel':''} ${own?'':'locked'}" data-act="${own?'equipPiece':'buyPiece'}" data-id="${p.id}">
          <span class="tag ${own?'':'ev'}">${eq?'✓':own?'Meu':'⭐'+p.price}</span>
          <div style="width:36px;height:36px;border-radius:50%;background:${p.color};border:3px solid ${p.trim};margin:12px auto 6px"></div>
          <b>${esc(p.name)}</b><small>${esc(p.setName)}</small>
        </button>`;
      }).join('')}</div>`;
    }).join('');
  }
  openSheet('👗 Guarda-roupa & Skins', h);
}
function sheetSetDetail(setId){
  const s=OUTFIT_SETS.find(x=>x.id===setId); if(!s) return;
  const h=`<p class="muted">${esc(s.desc)} Ganhe peças abrindo 🎁 Caixas ou desbloqueie com ⭐!</p>`+SLOTS.map(sl=>{
    const p=pieceById(s.id+'_'+sl.id), own=S.wardrobe.includes(p.id), eq=S.equipped[sl.id]===p.id;
    return `<div class="task"><div style="width:36px;height:36px;border-radius:50%;background:${p.color};border:3px solid ${p.trim};flex:0 0 36px"></div>
      <div class="tx"><b>${sl.icon} ${esc(p.name)}</b><small>${sl.label}</small></div>
      ${own?`<button class="btn ${eq?'ghost':'pink'} small" data-act="equipPiece" data-id="${p.id}">${eq?'✓ Usando':'Vestir'}</button>`
        :`<button class="btn gold small" data-act="buyPiece" data-id="${p.id}" ${S.stars<p.price?'disabled':''}>⭐ ${p.price}</button>`}
    </div>`;
  }).join('')+`<button class="btn ghost full" style="margin-top:8px" data-act="outfits">‹ Voltar</button>`;
  openSheet(s.emoji+' '+s.name, h);
}

/* ---- estudos sobre o budismo (mantras, mala & anotações) ---- */
function sheetBuddhism(tab='mantras'){
  const mToday = S.mantraDay[today()]||0;
  let h=`<div class="card" style="background:linear-gradient(135deg,#e9f6ee,#fff7e6)">
    <div class="row" style="justify-content:space-between">
      <div><b style="font-size:18px">📿 Contador de Mala</b><br><small class="muted">Hoje: ${mToday} repetições · Total: ${S.mantraCount}</small></div>
      <div class="row" style="gap:6px"><button class="btn mint small" data-act="chant" data-n="1">+1</button><button class="btn gold small" data-act="chant" data-n="9">+9</button></div>
    </div>
  </div>
  <div class="chips" style="margin-bottom:10px;justify-content:center">
    <button class="chip ${tab==='mantras'?'on':''}" data-act="buddhaTab" data-tab="mantras">🕉️ Mantras</button>
    <button class="chip ${tab==='notes'?'on':''}" data-act="buddhaTab" data-tab="notes">📝 Anotações (${S.buddhaNotes.length})</button>
    <button class="chip ${tab==='concepts'?'on':''}" data-act="buddhaTab" data-tab="concepts">☸️ Conceitos</button>
  </div>`;
  if(tab==='mantras'){
    h+=MANTRAS.map(m=>`<div class="card">
      <b style="font-size:17px;color:#3c7a57">${esc(m.title)}</b>
      <div class="muted" style="font-style:italic;margin:2px 0 6px">${esc(m.trad)}</div>
      <p style="margin:0 0 8px;font-size:14px">${esc(m.desc)}</p>
      <button class="btn mint small" data-act="chant" data-n="1" data-name="${esc(m.title)}">📿 Recitar +1</button>
    </div>`).join('');
  } else if(tab==='notes'){
    h+=`<form id="bNoteForm" class="card">
      <div class="field"><label>Tema / Sutra / Reflexão</label><input class="input" name="title" maxlength="70" required placeholder="Ex.: Estudo sobre Metta ou Impermanência"></div>
      <div class="field"><label>Suas anotações</label><textarea class="input" name="text" required placeholder="Escreva o que aprendeu ou sentiu..."></textarea></div>
      <button class="btn pink full">Salvar anotação ☸️</button>
    </form>`;
    if(!S.buddhaNotes.length) h+=`<p class="muted">Nenhuma anotação ainda. Escreva sua primeira reflexão acima!</p>`;
    h+=S.buddhaNotes.slice().reverse().map(n=>`<div class="card">
      <div class="row" style="justify-content:space-between"><b>☸️ ${esc(n.title)}</b><button class="ed" data-act="delBNote" data-id="${n.id}" style="font-size:16px">🗑️</button></div>
      <small class="muted">${new Date(n.at).toLocaleDateString('pt-BR')}</small>
      <p style="margin:6px 0 0;white-space:pre-wrap">${esc(n.text)}</p>
    </div>`).join('');
  } else {
    h+=BUDDHA_CONCEPTS.map(c=>`<div class="card"><b>☸️ ${esc(c.t)}</b><p class="muted" style="margin:4px 0 0">${esc(c.d)}</p></div>`).join('');
  }
  openSheet('☸️ Estudos do Budismo', h, body=>{
    const f=$('#bNoteForm',body);
    if(f) f.addEventListener('submit', e=>{
      e.preventDefault(); const fd=new FormData(f);
      const title=fd.get('title').trim(), text=fd.get('text').trim(); if(!title||!text) return;
      S.buddhaNotes.push({ id:uid(), title, text, at:Date.now() });
      const first=!S.buddhaNotes.some(x=>x.at<Date.now()-1000 && new Date(x.at).toDateString()===new Date().toDateString());
      if(first){ S.stars+=5; S.xp+=8; toast('☸️ Anotação salva! +5 ⭐ · +8 XP'); } else toast('☸️ Anotação salva!');
      save(); sfx('add'); renderAll(); sheetBuddhism('notes');
    });
  });
}

/* ---- explorar (atividades da ilha + datas + leitura + roupas) ---- */
function sheetExplore(){
  const isl=islandById(S.island), sh=(S.shells[today()+'|'+isl.id]||[]).length, act=activeEvents();
  const h=`<div class="card" style="background:linear-gradient(135deg,${isl.pal.sky1},${isl.pal.ground})">
    <div class="row"><span style="font-size:44px">${isl.emoji}</span><div><b style="font-size:20px">${esc(isl.name)}</b><br><span class="muted">${esc(isl.desc)}</span></div></div></div>
  <div class="grid" style="grid-template-columns:repeat(2,1fr);margin-bottom:10px">
    <button class="card" style="margin:0;text-align:left" data-act="album"><b style="font-size:18px">📅 Datas</b><br><small class="muted">${act.length?act.length+' ativa(s) hoje!':'Calendário & álbum'}</small></button>
    <button class="card" style="margin:0;text-align:left" data-act="library"><b style="font-size:18px">📚 Biblioteca</b><br><small class="muted">${S.booksFinished} livros · ${S.pagesRead} pág</small></button>
    <button class="card" style="margin:0;text-align:left" data-act="outfits"><b style="font-size:18px">👗 Roupas</b><br><small class="muted">${S.wardrobe.length}/${ALL_PIECES.length} peças</small></button>
    <button class="card" style="margin:0;text-align:left" data-act="buddhism"><b style="font-size:18px">☸️ Budismo</b><br><small class="muted">Mantras · ${S.buddhaNotes.length} notas</small></button>
    <button class="card" style="margin:0;text-align:left" data-act="diary"><b style="font-size:18px">🪞 Diário</b><br><small class="muted">${S.moods[today()]?'✓ Registrado hoje':'Como você está?'}</small></button>
    <button class="card" style="margin:0;text-align:left" data-act="chars"><b style="font-size:18px">🐾 Turma</b><br><small class="muted">${S.owned.length}/${CHARS.length} amigos</small></button>
    <button class="card" style="margin:0;text-align:left" data-act="profile"><b style="font-size:18px">💗 Jornada</b><br><small class="muted">Nível ${levelInfo().L} · 🔥 ${S.streak.count}d</small></button>
  </div>
  <div class="card"><b>🐚 Tesouros na ilha hoje: ${sh}/3</b><p class="muted" style="margin:4px 0 0">Toque nas pedrinhas brilhantes espalhadas pela ilha para ganhar ⭐, ou toque no chão para caminhar com ${esc(charById(S.companion).name)}!</p></div>`;
  openSheet('🧭 Explorar', h);
}

/* ---- perfil / ajuda / ajustes ---- */
function sheetProfile(){
  const li=levelInfo(); const days=Object.keys(S.moods).length;
  openSheet('💗 Minha jornada', `<div class="grid" style="grid-template-columns:repeat(2,1fr)">
    <div class="card"><b style="font-size:28px">Nv. ${li.L}</b><br><span class="muted">${li.cur}/${li.need} XP</span></div>
    <div class="card"><b style="font-size:28px">${S.totalDone}</b><br><span class="muted">missões feitas</span></div>
    <div class="card"><b style="font-size:28px">🔥 ${S.streak.count}</b><br><span class="muted">dias seguidos</span></div>
    <div class="card"><b style="font-size:28px">${days}</b><br><span class="muted">dias no diário</span></div>
    <div class="card"><b style="font-size:28px">🎫 ${S.passes}</b><br><span class="muted">passes</span></div>
    <div class="card"><b style="font-size:28px">🐾 ${S.owned.length}</b><br><span class="muted">amigos</span></div></div>`);
}
function sheetHelp(){
  openSheet('❓ Como jogar', `<div class="card"><b>📔 Missões = tarefas da vida real</b><p class="muted">Crie suas tarefas (remédio, terapia, água, estudo...). Quando fizer de verdade, toque em <b>✓ Consegui!</b></p></div>
  <div class="card"><b>⭐ Estrelas e 🐾 Turma</b><p class="muted">Cada missão dá estrelas. Use-as para desbloquear novos personagens na aba Turma.</p></div>
  <div class="card"><b>🌫️ Ilhas na névoa</b><p class="muted">Subir de nível dissipa a névoa e libera ilhas novas: Saúde, Autoconhecimento, Movimento, Sonhos e Laços.</p></div>
  <div class="card"><b>🎁 Caixas e 🎫 Passes</b><p class="muted">A cada 3 missões você ganha uma caixa. Passes servem para pular uma missão em um dia difícil, sem culpa.</p></div>
  <div class="card"><b>📅 Datas especiais</b><p class="muted">Natal, Ano-Novo, Namorados, Festa Junina, seu aniversário (2 de junho), Diwali, Holi, Vesak e muitas outras. Cada uma traz presente, adesivo e, às vezes, um personagem exclusivo.</p></div>
  <div class="card"><b>🪞 Diário</b><p class="muted">Registre como se sente todo dia. É a sua jornada de autoconhecimento.</p></div>
  <div class="card"><b>🐚 Dica</b><p class="muted">Toque no chão para andar. Toque nas conchinhas e flores para ganhar estrelinhas. Toque nos amigos para conversar.</p></div>
  <div class="card"><b>📱 Instalar</b><p class="muted"><b>iPhone:</b> abra no Safari → botão Compartilhar → "Adicionar à Tela de Início".<br><b>Windows:</b> no Edge/Chrome, clique no ícone de instalar na barra de endereço.</p></div>`);
}
function sheetSettings(){
  const c=Sync.cfg();
  const h=`<div class="field"><label>Seu nome (aparece nas cartas)</label><input class="input" id="setName" value="${esc(S.name)}" placeholder="Como quer ser chamado(a)?"></div>
  <div class="row" style="justify-content:space-between" ><span>🔊 Sons</span><button class="chip ${S.sound?'on':''}" data-act="toggleSound">${S.sound?'Ligado':'Desligado'}</button></div>
  <div class="sec">☁️ Sincronizar iPhone ⇄ Windows</div>
  <div class="card"><p class="muted" style="margin-top:0">O jogo funciona offline. Com a nuvem ligada, o progresso vai e volta entre os aparelhos quando houver internet.</p>
    <div class="field"><label>Endereço do projeto (Supabase URL)</label><input class="input" id="syUrl" value="${esc((S.sync||{}).url||'')}" placeholder="${esc((window.APP_CONFIG||{}).supabaseUrl||'https://xxxx.supabase.co')}"></div>
    <div class="field"><label>Chave pública (anon)</label><input class="input" id="syKey" value="${esc((S.sync||{}).key||'')}" placeholder="${(window.APP_CONFIG||{}).supabaseKey?'(já configurada no app)':'eyJ... ou sb_publishable_...'}"></div>
    <div class="field"><label>Código da sua jornada (use o MESMO nos dois aparelhos)</label><input class="input" id="syCode" value="${esc(c.code)}" placeholder="ex.: abcd-efgh-jkmn-pqrs"></div>
    <div class="row" style="gap:8px"><button class="btn ghost small" data-act="genCode">🎲 Gerar código</button><button class="btn pink small" style="flex:1" data-act="saveSync">Conectar</button></div>
    <p class="muted" id="syMsg">Status: ${{off:'desligada',ok:'✅ sincronizado',busy:'sincronizando…',err:'⚠️ erro de conexão',offline:'offline (salvo no aparelho)'}[Sync.status]}</p></div>
  <div class="sec">Backup manual</div>
  <div class="row" style="gap:8px"><button class="btn blue" style="flex:1" data-act="exportSave">📤 Copiar backup</button><button class="btn ghost" style="flex:1" data-act="importSave">📥 Restaurar</button></div>
  <div class="sec">Outros</div>
  <button class="btn ghost full" data-act="gift">💌 Criar missão para outra pessoa</button>
  <button class="btn ghost full" style="margin-top:8px;color:#c0392b" data-act="reset">Recomeçar do zero</button>
  <p class="muted" style="text-align:center;margin-top:16px">Ilhas da Jornada · v1</p>`;
  openSheet('⚙️ Ajustes', h, body=>{ $('#setName',body).addEventListener('change',e=>{ S.name=e.target.value.trim().slice(0,30); save(); }); });
}

/* ================= AÇÕES ================= */
const findTask = id => S.tasks.find(t=>t.id===id);
const ACT = {
  closeSheet, quests:sheetQuests, boxes:sheetBoxes, chars:sheetChars, album:sheetAlbum, islands:sheetIslands, diary:sheetDiary, library:sheetLibrary, explore:sheetExplore,
  buddhism:()=>sheetBuddhism('mantras'), buddhaTab:el=>sheetBuddhism(el.dataset.tab),
  chant:el=>{ const n=+el.dataset.n||1; S.mantraCount+=n; S.mantraDay[today()]=(S.mantraDay[today()]||0)+n; const prev=S.mantraDay[today()]-n; if(Math.floor(S.mantraDay[today()]/9)>Math.floor(prev/9)){ S.stars+=3; S.xp+=4; toast('📿 +3 ⭐ · +4 XP pela prática!'); } save(); sfx('coin'); sheetBuddhism('mantras'); renderAll(); },
  delBNote:el=>{ if(!confirm('Apagar esta anotação?')) return; S.buddhaNotes=S.buddhaNotes.filter(x=>x.id!==el.dataset.id); save(); sfx('tap'); sheetBuddhism('notes'); },
  outfits:()=>sheetOutfits('sets'), outfitsTab:el=>sheetOutfits(el.dataset.tab), outfitsSetDetail:el=>sheetSetDetail(el.dataset.id),
  equipPiece:el=>{ const p=pieceById(el.dataset.id); if(!p||!S.wardrobe.includes(p.id)) return; S.equipped[p.slot]=p.id; save(); sfx('pop'); toast(`👗 Equipou ${p.name}!`); renderAll(); sheetOutfits('pieces'); },
  unequipSlot:el=>{ delete S.equipped[el.dataset.slot]; save(); sfx('tap'); renderAll(); sheetOutfits('sets'); },
  equipSet:el=>{ const s=OUTFIT_SETS.find(x=>x.id===el.dataset.id); if(!s) return; SLOTS.forEach(sl=>{ const id=s.id+'_'+sl.id; if(S.wardrobe.includes(id)) S.equipped[sl.id]=id; }); save(); sfx('add'); toast(`✨ Conjunto ${s.name} equipado!`); renderAll(); sheetOutfits('sets'); },
  buyPiece:el=>{ const p=pieceById(el.dataset.id); if(!p||S.wardrobe.includes(p.id)) return; if(S.stars<p.price) return toast(`Faltam ${p.price-S.stars} ⭐`); S.stars-=p.price; S.wardrobe.push(p.id); S.equipped[p.slot]=p.id; save(); sfx('add'); confetti(60); toast(`🛍️ Comprou e vestiu ${p.name}!`); renderAll(); sheetSetDetail(p.setId); },
  newBook:sheetBookForm,
  logPages:el=>addPagesToBook(el.dataset.id, +el.dataset.n||10),
  logPagesCustom:el=>{ const b=S.books.find(x=>x.id===el.dataset.id); if(!b) return; const v=prompt(`Em qual página de "${b.title}" você está? (atual: ${b.cur} de ${b.total})`, String(Math.min(b.total, b.cur+10))); if(v===null) return; const n=+v; if(isNaN(n) || n<=b.cur) return toast('Digite um número maior que '+b.cur); addPagesToBook(b.id, n-b.cur); },
  delBook:el=>{ if(!confirm('Remover este livro da biblioteca?')) return; S.books=S.books.filter(b=>b.id!==el.dataset.id); save(); sfx('tap'); sheetLibrary(); },
  letter:sheetLetter, settings:sheetSettings, help:sheetHelp, profile:sheetProfile, event:sheetEvent, gift:sheetGift, receive:()=>sheetReceive(),
  newTask:()=>sheetTaskForm(), editTask:el=>sheetTaskForm(findTask(el.dataset.id)),
  done:el=>{ const t=findTask(el.dataset.id); if(t){ completeTask(t); if(!$('#sheet').classList.contains('hidden') && $('#sheetTitle').textContent.includes('missões')) sheetQuests(); if(use3D){ const p=Scene3D.screenPosFor(Scene3D.getMe()); showFloatBubble(p.x, Math.min(p.y,42), PHRASES[Math.floor(Math.random()*PHRASES.length)]); SFX.speak(5); } else { const me=$('#me'); if(me) say(me, PHRASES[Math.floor(Math.random()*PHRASES.length)]); } } },
  undo:el=>{ const t=findTask(el.dataset.id); if(t && confirm('Desmarcar esta missão? As estrelas ganhas serão devolvidas.')){ undoTask(t); sheetQuests(); } },
  skip:el=>{ const t=findTask(el.dataset.id); if(t) skipTask(t); },
  delTask:el=>{ if(!confirm('Apagar esta missão?')) return; S.tasks=S.tasks.filter(t=>t.id!==el.dataset.id); save(); renderAll(); sheetQuests(); },
  shareTask:el=>{ const t=findTask(el.dataset.id); const link=location.origin+location.pathname+'#missao='+enc({t:t.title,i:t.island,r:t.repeat==='once'?'once':'daily',p:t.priority,f:S.name||'alguém'}); copyText(link); toast('🔗 Link da missão copiado'); },
  qcPrev:()=>{ qcIndex--; sfx('tap'); renderQuest(); }, qcNext:()=>{ qcIndex++; sfx('tap'); renderQuest(); },
  collapse:()=>{ sfx('tap'); $('#questCard').classList.toggle('collapsed'); },
  openBox, claim:el=>claimEvent(el.dataset.key),
  addSuggestion:el=>{ const e=eventsAround().find(x=>x.key===el.dataset.key); if(!e) return; if(S.tasks.some(t=>t.title===e.quest && !t.doneAt && t.repeat==='once')) return toast('Essa missão já está na lista');
    S.tasks.push({ id:uid(), title:e.quest, island:e.tag==='budista'||e.tag==='hindu'?'auto':'lacos', priority:'normal', repeat:'once', days:[], time:'', due:ymd(e.end), createdBy:'eu', created:Date.now() }); save(); sfx('add'); renderAll(); toast(`${e.emoji} Missão especial adicionada!`); },
  charInfo:el=>sheetCharInfo(el.dataset.id),
  buyChar:el=>{ const c=charById(el.dataset.id); if(S.owned.includes(c.id)||S.stars<c.price) return; S.stars-=c.price; S.owned.push(c.id); save(); sfx('level'); confetti(120); toast(`🐾 ${c.name} chegou à ilha!`); renderAll(); sheetCharInfo(c.id); },
  setComp:el=>{ if(!el.dataset.id) return closeSheet(); S.companion=el.dataset.id; save(); renderAll(); closeSheet(); setTimeout(()=>{ const me=$('#me'); if(me) say(me,'Oi! Vamos juntos? 💗'); },300); },
  goIsland:el=>{ const i=islandById(el.dataset.id); if(!el.dataset.id) return closeSheet(); if(!islandUnlocked(i)){ toast(`🌫️ Desbloqueia no nível ${i.level}`); return; } S.island=i.id; save(); compPos={x:50,y:70}; closeSheet(); sfx('fly'); renderAll(); },
  talk:(el,ev)=>{ ev.stopPropagation(); say(el, el.id==='me' ? PHRASES[Math.floor(Math.random()*PHRASES.length)] : `${charById(el.dataset.id).name}: ${PHRASES[Math.floor(Math.random()*PHRASES.length)]}`); sfx('pop'); },
  shell:(el,ev)=>{ ev.stopPropagation(); const k=today()+'|'+S.island; S.shells[k]=[...(S.shells[k]||[]), +el.dataset.i]; S.stars+=1; save(); sfx('coin'); el.style.transition='all .4s'; el.style.transform='translate(-50%,-150%) scale(1.4)'; el.style.opacity=0; setTimeout(()=>renderAll(),400); toast('+1 ⭐'); },
  saveMood, acceptCode:()=>acceptCode($('#recvCode').value),
  copy:el=>{ copyText($('#'+el.dataset.target).textContent); toast('📋 Copiado!'); },
  nativeShare:el=>navigator.share({ title:'Uma missão para você 💌', text:'Te mandei uma missão no Ilhas da Jornada:', url:el.dataset.text }).catch(()=>{}),
  toggleSound:()=>{ S.sound=!S.sound; save(); sheetSettings(); },
  genCode:()=>{ $('#syCode').value=Sync.newCode(); },
  saveSync:async()=>{
    const url=$('#syUrl').value.trim(), key=$('#syKey').value.trim(), code=$('#syCode').value.trim();
    S.sync={ url, key, code }; localStorage.setItem(STORE_KEY, JSON.stringify(S));
    if(!Sync.enabled()){ $('#syMsg').textContent='Preencha endereço, chave e código.'; return; }
    $('#syMsg').textContent='Conectando…';
    try{
      const row=await Sync.fetchRemote();
      if(row && row.data && confirm('Encontrei um progresso salvo na nuvem com esse código.\n\nOK = usar o progresso da nuvem neste aparelho\nCancelar = enviar o progresso DESTE aparelho para a nuvem')){
        const keep=S.sync; S=migrate(row.data); S.sync=keep; localStorage.setItem(STORE_KEY, JSON.stringify(S)); renderAll(); toast('☁️ Progresso baixado!');
      } else { S.updatedAt=Date.now(); localStorage.setItem(STORE_KEY, JSON.stringify(S)); await Sync.push(); toast('☁️ Progresso enviado!'); }
      Sync.setStatus('ok'); $('#syMsg').textContent='✅ Conectado! Use o mesmo código no outro aparelho.';
    }catch(e){ Sync.setStatus('err'); $('#syMsg').textContent='⚠️ Não consegui conectar: '+String(e.message).slice(0,140); }
  },
  exportSave:()=>{ const s=Object.assign({},S,{sync:{}}); copyText(enc(s)); toast('📋 Backup copiado! Cole num lugar seguro.'); },
  importSave:()=>{ const v=prompt('Cole aqui o código de backup:'); if(!v) return; try{ const keep=S.sync; S=migrate(dec(v.trim())); S.sync=keep; save(); renderAll(); closeSheet(); toast('📥 Backup restaurado!'); }catch(e){ toast('Backup inválido 😕'); } },
  reset:()=>{ if(confirm('Apagar TODO o progresso deste aparelho?') && confirm('Tem certeza mesmo?')){ const keep=S.sync; S=defaultState(); S.sync=keep; save(); renderAll(); closeSheet(); } },
};
document.addEventListener('click', e=>{
  const el=e.target.closest('[data-act]'); if(!el) return;
  const fn=ACT[el.dataset.act]; if(fn){ e.preventDefault(); fn(el,e); }
});
// andar tocando no chão
$('#actors').addEventListener('click', e=>{
  if(e.target.closest('[data-act]') || e.target.closest('.mist')) return;
  const r=$('#app').getBoundingClientRect(); const x=(e.clientX-r.left)/r.width*100, y=(e.clientY-r.top)/r.height*100;
  if(y<38 || y>94) return;
  const me=$('#me'); if(!me) return;
  me.classList.toggle('flip', x<compPos.x); me.classList.add('walk');
  compPos={ x:Math.max(8,Math.min(92,x)), y:Math.max(45,Math.min(92,y)) };
  me.style.left=compPos.x+'%'; me.style.top=compPos.y+'%';
  clearTimeout(me._t); me._t=setTimeout(()=>me.classList.remove('walk'),1000);
});

/* ================= UTILIDADES ================= */
function toast(msg){ const t=document.createElement('div'); t.className='toast'; t.textContent=msg; $('#toasts').appendChild(t); setTimeout(()=>{ t.style.transition='opacity .4s'; t.style.opacity=0; setTimeout(()=>t.remove(),400); }, 2400); }
function copyText(s){ if(navigator.clipboard) navigator.clipboard.writeText(s).catch(()=>fallbackCopy(s)); else fallbackCopy(s); }
function fallbackCopy(s){ const ta=document.createElement('textarea'); ta.value=s; document.body.appendChild(ta); ta.select(); try{document.execCommand('copy');}catch(e){} ta.remove(); }

function sfx(kind){ if(typeof SFX!=='undefined') SFX.play(kind); }
function confetti(n=90){
  const c=$('#confetti'), x=c.getContext('2d'); c.width=innerWidth*devicePixelRatio; c.height=innerHeight*devicePixelRatio; x.scale(devicePixelRatio,devicePixelRatio);
  const cols=['#ff7fa6','#ffd84d','#7fd6b8','#9fc9ff','#c4a6ff'];
  const P=Array.from({length:n},()=>({ x:innerWidth/2+(Math.random()-.5)*80, y:innerHeight*.55, vx:(Math.random()-.5)*12, vy:-Math.random()*14-6, r:Math.random()*6+3, c:cols[Math.floor(Math.random()*5)], a:Math.random()*6, s:Math.random()<.4 }));
  let f=0; (function step(){ x.clearRect(0,0,innerWidth,innerHeight); P.forEach(p=>{ p.vy+=.45; p.x+=p.vx; p.y+=p.vy; p.a+=.2; x.save(); x.translate(p.x,p.y); x.rotate(p.a); x.fillStyle=p.c;
    if(p.s){ x.beginPath(); x.arc(0,0,p.r*.7,0,7); x.fill(); } else x.fillRect(-p.r/2,-p.r/4,p.r,p.r/2); x.restore(); });
    if(++f<110) requestAnimationFrame(step); else x.clearRect(0,0,innerWidth,innerHeight); })();
}

/* ================= INÍCIO ================= */
function boot(){
  renderAll();
  const m=location.hash.match(/missao=([A-Za-z0-9_-]+)/);
  if(m){ history.replaceState(null,'',location.pathname); sheetReceive(location.href.split('#')[0]+'#missao='+m[1]); }
  else if(!S.updatedAt){ save(); setTimeout(sheetHelp, 400); }
  else { const ev=activeEvents().find(e=>!S.eventClaims[e.key] && e.big); if(ev) setTimeout(()=>toast(`${ev.emoji} ${ev.name}! Toque em ${ev.emoji} lá em cima para pegar seu presente`),900); }
  Sync.setStatus(Sync.enabled()?'busy':'off'); Sync.pull(true);
  if('serviceWorker' in navigator && location.protocol!=='file:') navigator.serviceWorker.register('sw.js').catch(()=>{});
}
boot();
