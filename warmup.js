/* ---------- Warm-up: preferences ---------- */
const BASE = { great:60, normal:58, tired:57, hoarse:55 };
const RISE = { great:5, normal:4, tired:3, hoarse:2 };
const POOLS = {
  full:['head','transition','high','held'],
  high:['transition','high','high','held'],
  head:['head','head','transition','held'],
  transitions:['transition','transition','head','held'],
  breath:['breath','held','held','sovt']
};
const LABELS_LANG = {
  fr:{
    style:{gentle:'doux',progressive:'progressif',energetic:'énergique'},
    condition:{tired:'voix fatiguée',normal:'voix normale',great:'voix en forme',hoarse:'voix enrouée'},
    mode:{written:'instructions écrites',demo:'démonstrations sonores',piano:'accompagnement au piano'},
    goal:{full:'échauffement complet',high:'aigus',head:'voix de tête',transitions:'transitions',breath:'souffle'}
  },
  en:{
    style:{gentle:'gentle',progressive:'progressive',energetic:'energetic'},
    condition:{tired:'tired voice',normal:'normal voice',great:'voice in great shape',hoarse:'hoarse voice'},
    mode:{written:'written instructions',demo:'audio demos',piano:'piano accompaniment'},
    goal:{full:'full warm-up',high:'high notes',head:'head voice',transitions:'transitions',breath:'breath'}
  }
};
const LABELS = LABELS_LANG.fr;   // also used to validate values
const label = (group, value) => (LABELS_LANG[language]||LABELS)[group][value] || value;
const PREFS_DEFAULT = {duration:10,style:'progressive',condition:'normal',mode:'piano',goal:'full'};
let prefs = Object.assign({}, PREFS_DEFAULT);

function updateChips(){
  $$('#warmup-config .chips').forEach(gr=>{
    const name=gr.dataset.name;
    gr.querySelectorAll('.chip').forEach(p=>p.classList.toggle('active', String(prefs[name])===p.dataset.value));
  });
  $('#alert-hoarse').classList.toggle('hidden', prefs.condition!=='hoarse');
}
$$('#warmup-config .chips').forEach(gr=>{
  gr.addEventListener('click', e=>{
    const p=e.target.closest('.chip'); if(!p) return;
    const name=gr.dataset.name;
    prefs[name] = name==='duration' ? Number(p.dataset.value) : p.dataset.value;
    updateChips();
  });
});

function generateProgram(p){
  const hoarse = p.condition==='hoarse';
  const maxInt = hoarse ? 1 : ((p.condition==='tired' || p.style==='gentle') ? 2 : 3);
  const nb = {5:5,10:7,15:9,20:11}[p.duration] || 7;
  const ok = e => e.intensity<=maxInt && (!hoarse || e.hoarse);
  const taken = new Set();
  const pick = category => {
    const c = EXERCISES.filter(e=>e.category===category && ok(e) && !taken.has(e.id));
    if(!c.length) return null;
    const e = c[Math.floor(Math.random()*c.length)]; taken.add(e.id); return e;
  };
  const start = [pick('body'), pick('breath'), pick('sovt')].filter(Boolean);
  let pool = hoarse ? ['sovt','breath','sovt'] : POOLS[p.goal].slice();
  if(p.style==='energetic' && !hoarse && p.condition!=='tired') pool.unshift('energy');
  const filler = hoarse ? ['sovt','breath'] : ['sovt','head','transition','held','breath','high'];
  const cats = [...pool, ...pool, ...filler, ...filler];
  const slots = nb - start.length - 1;
  const middle = [];
  for(const category of cats){ if(middle.length>=slots) break; const e=pick(category); if(e) middle.push(e); }
  if(p.style!=='energetic') middle.sort((a,b)=>a.intensity-b.intensity);
  const end = pick('cooldown');
  const list = [...start, ...middle, end].filter(Boolean);
  const total = p.duration*60;
  const sum = list.reduce((s,e)=>s+e.duration,0);
  const steps = list.map(e=>({...e, seconds:Math.max(30, Math.round(e.duration*total/sum/15)*15)}));
  let gap = total - steps.reduce((s,e)=>s+e.seconds,0);
  const order = steps.map((e,i)=>i).sort((a,b)=>steps[b].seconds-steps[a].seconds);
  let k=0;
  while(gap!==0 && k<100){
    const i = order[k%order.length]; const stepT = gap>0 ? 15 : -15;
    if(steps[i].seconds+stepT >= 30){ steps[i].seconds += stepT; gap -= stepT; }
    k++;
  }
  return steps;
}

let program = [], prefsProgram = null, lastEnd = null;
function showView(id){ $$('#warmup .view').forEach(v=>v.classList.toggle('active', v.id===id)); window.scrollTo(0,0); }
function createAndShow(){
  data.prefs = prefs; save();
  program = generateProgram(prefs);
  prefsProgram = {...prefs};
  fillPreview();
  showView('warmup-preview');
}
function fillPreview(){
  const p = prefsProgram; if(!p) return;
  $('#preview-title').textContent = t('ap.titre',{n:p.duration});
  $('#preview-summary').textContent = t('ap.resume',{style:label('style',p.style), condition:label('condition',p.condition), goal:label('goal',p.goal), mode:label('mode',p.mode)});
  const al = $('#preview-alert');
  if(p.condition==='hoarse'){ al.textContent=t('ap.alerteEnrouee'); al.classList.remove('hidden'); }
  else if(p.condition==='tired'){ al.textContent=t('ap.alerteFatiguee'); al.classList.remove('hidden'); }
  else al.classList.add('hidden');
  $('#preview-list').innerHTML = program.map(e=>
    '<li><div class="name">'+escapeHtml(nameExercise(e))+'<small>'+categoryName(e.category)+'</small></div><span class="duration">'+mmss(e.seconds)+'</span></li>').join('');
}
$('#btn-generate').addEventListener('click', createAndShow);
$('#btn-other').addEventListener('click', createAndShow);
$('#btn-edit').addEventListener('click', ()=>showView('warmup-config'));
$('#end-new').addEventListener('click', ()=>showView('warmup-config'));

/* ---------- Warm-up: player ---------- */
let session = null, lock = null;
async function keepScreen(){ try{ lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release',()=>{ lock=null; }); }catch(e){} }
function releaseScreen(){ try{ if(lock) lock.release(); }catch(e){} lock=null; }
document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState==='visible' && session && !lock) keepScreen(); });

const CIRC = 464.96;
function startSession(){
  audio();
  session = { steps:program, idx:0, remaining:0, pause:false, timer:null, token:0, elapsed:0, shift:0, prefs:{...(prefsProgram||prefs)} };
  keepScreen();
  showView('warmup-play');
  goExercise(0);
}
$('#btn-start').addEventListener('click', startSession);

function baseExercise(e){ return BASE[session.prefs.condition] + e.offset + session.shift; }

// Notes expected by the current exercise, read by pitch.js.
// null = no session (free mode), [] = no scoring (no pattern, or a siren)
window.pitchTarget = () => {
  if(!session || !$('#warmup-play').classList.contains('active')) return null;
  const e = session.steps[session.idx];
  if(!e.pattern || e.pattern.type==='glide') return [];
  const base = session.currentBase ?? baseExercise(e);   // the accompaniment moves the base up and down
  return e.pattern.notes.map(n => base + n);
};

function goExercise(i){
  stopSounds();
  session.idx = i; session.token++;
  const e = session.steps[i];
  session.remaining = e.seconds; session.pause = false;
  $('#player-bar').style.width = (i/session.steps.length*100)+'%';
  $('#player-pause').textContent = '⏸';
  $('#player-prev').disabled = i===0;
  updateTextsExercise();
  renderSound();
  updateTime();
  startTimer();
}
function updateTextsExercise(){
  const i = session.idx, e = session.steps[i], n = session.steps.length;
  $('#player-number').textContent = t('lec.numero',{i:i+1, n});
  const remainingTotal = session.steps.slice(i).reduce((s,x)=>s+x.seconds,0);
  $('#player-total').textContent = t('lec.reste',{n:Math.ceil(remainingTotal/60)});
  $('#player-category').textContent = categoryName(e.category);
  $('#player-name').textContent = nameExercise(e);
  $('#player-instructions').innerHTML = instructionsExercise(e).map(c=>'<li>'+escapeHtml(c)+'</li>').join('');
}
function updateTime(){
  const e = session.steps[session.idx];
  $('#player-time').textContent = mmss(session.remaining);
  $('#player-status').textContent = session.pause ? t('lec.enPause') : t('lec.enCours');
  $('#player-circle').setAttribute('stroke-dashoffset', String(CIRC*(1 - session.remaining/e.seconds)));
}
function startTimer(){
  clearInterval(session.timer);
  session.timer = setInterval(()=>{
    if(session.pause) return;
    session.remaining--; session.elapsed++;
    updateTime();
    if(session.remaining<=0){
      clearInterval(session.timer);
      chime();
      const token = session.token;
      setTimeout(()=>{
        if(!session || session.token!==token) return;
        if(session.idx < session.steps.length-1) goExercise(session.idx+1); else endSession(true);
      }, 1500);
    }
  }, 1000);
}
function renderSound(){
  const e = session.steps[session.idx], z = $('#player-sound'), mode = session.prefs.mode;
  session.currentBase = null;
  if(!e.pattern){ z.innerHTML = '<span class="muted">'+t('lec.pasDeSon')+'</span>'; return; }
  let html = '';
  if(mode==='piano') html = '<button class="btn btn-primary" id="sound-accomp">'+t('lec.lancerAcc')+'</button>';
  else if(mode==='demo') html = '<button class="btn btn-primary" id="sound-demo">'+t('lec.demo')+'</button>';
  else html = '<button class="btn btn-subtle btn-small" id="sound-demo">'+t('lec.exemple')+'</button>';
  html += '<div class="transpose"><button id="sound-minus" aria-label="'+t('lec.grave')+'">−</button><span>'+t('lec.depart')+' <span class="note-current" id="sound-note">'+noteName(baseExercise(e))+'</span></span><button id="sound-plus" aria-label="'+t('lec.aigu')+'">+</button></div>';
  z.innerHTML = html;
  const accompButton = $('#sound-accomp');
  if(accompButton) accompButton.addEventListener('click', ()=>{
    if(loopActive){ stopSounds(); session.currentBase=null; accompButton.textContent=t('lec.lancerAcc'); $('#sound-note').textContent=noteName(baseExercise(e)); return; }
    accompButton.textContent = t('lec.arreterAcc');
    accompaniment(e.pattern, baseExercise(e), RISE[session.prefs.condition], b=>{
      if(session) session.currentBase = b;
      if(b===null){ accompButton.textContent=t('lec.relancerAcc'); const sn=$('#sound-note'); if(sn) sn.textContent=noteName(baseExercise(e)); }
      else { const sn=$('#sound-note'); if(sn) sn.textContent=noteName(b); }
    });
  });
  const demo = $('#sound-demo');
  if(demo) demo.addEventListener('click', ()=>{ stopSounds(); playPattern(e.pattern, baseExercise(e), 'voice'); });
  $('#sound-minus').addEventListener('click', ()=>{ session.shift--; stopSounds(); renderSound(); });
  $('#sound-plus').addEventListener('click', ()=>{ session.shift++; stopSounds(); renderSound(); });
}
$('#player-pause').addEventListener('click', ()=>{
  session.pause = !session.pause;
  $('#player-pause').textContent = session.pause ? '▶' : '⏸';
  if(session.pause){ stopSounds(); session.currentBase = null; }
  updateTime();
});
$('#player-next').addEventListener('click', ()=>{ if(session.idx < session.steps.length-1) goExercise(session.idx+1); else endSession(true); });
$('#player-prev').addEventListener('click', ()=>{ if(session.idx>0) goExercise(session.idx-1); });
$('#player-stop').addEventListener('click', ()=>{
  if(!confirm(t('lec.confirmArret'))) return;
  endSession(false);
});
function endSession(complete){
  if(!session) return;
  clearInterval(session.timer); stopSounds(); releaseScreen();
  const minutes = Math.round(session.elapsed/60);
  if(session.elapsed >= 60){
    data.sessions.push({ date:new Date().toISOString(), minutes, goal:session.prefs.goal, condition:session.prefs.condition, style:session.prefs.style, complete });
    save();
  }
  const p = session.prefs; session = null;
  if(complete){
    lastEnd = { n:minutes, goal:p.goal };
    updateEnd();
    showView('warmup-end');
  } else {
    toast(minutes>=1 ? t('lec.enregistree',{n:minutes}) : t('lec.arretee'));
    showView('warmup-config');
  }
}
function updateEnd(){ if(lastEnd) $('#end-summary').textContent = t('fin.resume',{n:lastEnd.n, goal:label('goal',lastEnd.goal)}); }
