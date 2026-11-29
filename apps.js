/* ---------- Navigation ---------- */
const PAGES = ['home','warmup','exercises','karaoke','progress','settings'];
function show(id){
  if(!PAGES.includes(id)) id='home';
  $$('.page').forEach(p => p.classList.toggle('active', p.id===id));
  $$('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.go===id));
  window.scrollTo(0,0);
  renderPage(id);
}
function renderPage(id){
  if(id==='home') renderHome();
  if(id==='progress') renderProgress();
  if(id==='settings') renderSettings();
  if(id==='karaoke') renderRecordings();
}
function go(id){ if(location.hash !== '#'+id) location.hash = id; else show(id); }
window.addEventListener('hashchange', () => show(location.hash.slice(1)));
document.addEventListener('click', e => { const b=e.target.closest('[data-go]'); if(b) go(b.dataset.go); });

/* ---------- Statistics ---------- */
function streakDays(){
  const days=new Set([...data.sessions, ...data.journal].map(x=>dayKey(x.date)));
  let d=new Date(), n=0;
  if(!days.has(dayKey(d))) d.setDate(d.getDate()-1);
  while(days.has(dayKey(d))){ n++; d.setDate(d.getDate()-1); }
  return n;
}
function bestHeld(){ return data.heldNotes.length ? fmtSeconds(Math.max(...data.heldNotes.map(x=>x.seconds))) : '–'; }

/* ---------- Tips (with clickable source) ---------- */
const SOURCES = {
  NIDCD: { name:"NIDCD – National Institutes of Health", url:"https://www.nidcd.nih.gov/health/taking-care-your-voice" },
  ASHA:  { name:"ASHA – American Speech-Language-Hearing Association", url:"https://www.asha.org/practice-portal/clinical-topics/voice-disorders/" },
  ENT:   { name:"ENT Health – Hoarseness", url:"https://www.enthealth.org/conditions/hoarseness/" }
};
// c(source, French text, English text) — null source: in-house tip, no link
const c = (src, fr, en) => ({ src, fr, en });
const TIPS = [
  // Breathing and posture
  c('NIDCD',"Avant de chanter, prenez quelques respirations calmes : une bonne préparation aide à éviter les tensions inutiles.","Before singing, take a few calm breaths: good preparation helps avoid unnecessary tension."),
  c('NIDCD',"Gardez les épaules détendues pendant l'inspiration : elles n'ont pas besoin de monter pour remplir les poumons.","Keep your shoulders relaxed as you breathe in: they don't need to rise to fill your lungs."),
  c('NIDCD',"Imaginez que votre cage thoracique reste souple pendant que vous chantez : évitez de bloquer votre respiration.","Imagine your rib cage staying flexible while you sing: avoid holding your breath."),
  c('ASHA',"Pour travailler votre souffle, essayez de produire un « sss » régulier pendant quelques secondes, sans forcer.","To work on your breath, try making a steady “sss” for a few seconds, without forcing."),
  c('NIDCD',"Ne cherchez pas à vider complètement vos poumons avant chaque phrase : gardez une respiration confortable.","Don't try to empty your lungs completely before each phrase: keep your breathing comfortable."),
  c('NIDCD',"Une posture équilibrée facilite le travail vocal : gardez la tête alignée avec le reste du corps.","A balanced posture makes vocal work easier: keep your head aligned with the rest of your body."),
  c('ASHA',"Relâchez votre nuque avant de chanter : une posture crispée peut favoriser les tensions musculaires.","Relax your neck before singing: a tense posture can encourage muscle tension."),
  c('NIDCD',"Pour une phrase longue, anticipez votre respiration plutôt que d'attendre d'être à bout de souffle.","For a long phrase, plan your breath rather than waiting until you run out of air."),
  c('ASHA',"Entraînez-vous à expirer régulièrement sur un « fff » : observez si votre débit d'air reste stable.","Practise breathing out steadily on an “fff”: notice whether your airflow stays even."),
  c('NIDCD',"Une respiration confortable commence sans précipitation : évitez les inspirations bruyantes et forcées.","Comfortable breathing starts unhurried: avoid noisy, forced breaths in."),
  c('NIDCD',"Ne bloquez pas votre ventre pendant que vous chantez : laissez votre respiration s'adapter naturellement.","Don't lock your belly while you sing: let your breathing adapt naturally."),
  c('ASHA',"Essayez de parler puis de chanter une même phrase : cela peut vous aider à retrouver une émission vocale naturelle.","Try speaking, then singing the same phrase: it can help you find a natural way of producing your voice."),
  c('NIDCD',"Votre posture influence votre confort vocal : évitez de chanter avec la tête constamment projetée vers l'avant.","Your posture affects your vocal comfort: avoid singing with your head constantly pushed forward."),
  c('ASHA',"Pour travailler votre endurance, commencez par des phrases courtes et augmentez progressivement leur longueur.","To build endurance, start with short phrases and gradually make them longer."),
  c('NIDCD',"Le souffle ne doit pas devenir une compétition : privilégiez la régularité plutôt que la quantité d'air.","Breath isn't a competition: favour steadiness over the amount of air."),
  // Warm-up and resonance
  c('ASHA',"Commencez votre échauffement par un léger bourdonnement sur « mmm » : gardez une sensation confortable.","Start your warm-up with a gentle hum on “mmm”: keep it feeling comfortable."),
  c('ASHA',"Les vibrations des lèvres, ou « lip trills », permettent de travailler la voix avec une occlusion partielle du conduit vocal.","Lip trills let you work your voice with your vocal tract partly closed."),
  c('ASHA',"Essayez de faire glisser doucement votre voix du grave vers l'aigu sur « ou » sans chercher à atteindre vos limites.","Try gently sliding your voice from low to high on “oo”, without trying to reach your limits."),
  c('ASHA',"Le son « ng », comme à la fin du mot « parking », peut servir à explorer différentes sensations de résonance.","The “ng” sound, as at the end of “sing”, can help you explore different resonance sensations."),
  c('NIDCD',"Un échauffement progressif prépare votre voix aux exigences du chant : évitez de commencer directement par vos notes extrêmes.","A gradual warm-up prepares your voice for the demands of singing: avoid starting straight on your extreme notes."),
  c('ASHA',"Alternez les sons « m », « n » et « ou » pour explorer différentes sensations de résonance.","Alternate “m”, “n” and “oo” sounds to explore different resonance sensations."),
  c('ASHA',"Les sirènes vocales permettent de parcourir votre tessiture sans rester bloqué sur une seule note.","Vocal sirens let you travel through your range without getting stuck on one note."),
  c('ASHA',"Essayez les gammes sur « mi-me-ma-mo-mou » pour associer précision des voyelles et régularité vocale.","Try scales on “mee-meh-mah-moh-moo” to combine precise vowels with an even voice."),
  c('ASHA',"Une paille peut servir à pratiquer la phonation avec un conduit vocal semi-occlus : commencez doucement et sans douleur.","A straw can be used to practise singing with a semi-occluded vocal tract: start gently and without pain."),
  c('ASHA',"Un échauffement efficace n'a pas besoin d'être spectaculaire : recherchez avant tout une émission confortable.","An effective warm-up doesn't need to be spectacular: above all, aim for a comfortable sound."),
  c('ASHA',"Après une séance exigeante, quelques vocalises douces peuvent accompagner un retour progressif au calme.","After a demanding session, a few gentle vocalises can help you wind down gradually."),
  c('ASHA',"Ne cherchez pas à obtenir immédiatement un son puissant pendant l'échauffement : commencez par une intensité modérée.","Don't aim for a powerful sound straight away during your warm-up: start at a moderate intensity."),
  c('ASHA',"Variez les vocalises plutôt que de répéter toujours le même exercice : chaque son permet d'explorer une coordination différente.","Vary your vocalises rather than always repeating the same exercise: each sound explores a different coordination."),
  c('ENT',"Si un exercice provoque une gêne, arrêtez-le et revenez à une émission vocale confortable.","If an exercise causes discomfort, stop it and go back to comfortable singing."),
  c('ASHA',"La qualité d'un échauffement se mesure aussi à votre confort : chanter plus fort n'est pas forcément chanter mieux.","A warm-up's quality is also measured by your comfort: singing louder isn't necessarily singing better."),
  // Pitch accuracy, register and technique
  c('ASHA',"Pour améliorer votre justesse, chantez une note après l'avoir écoutée attentivement, puis comparez les deux sons.","To improve your pitch, sing a note after listening to it carefully, then compare the two sounds."),
  c('ASHA',"Travaillez les intervalles lentement avant d'augmenter la vitesse : la précision vient avant la rapidité.","Work on intervals slowly before speeding up: accuracy comes before speed."),
  c('NIDCD',"Lorsque vous travaillez les aigus, essayez de réduire légèrement l'intensité plutôt que de pousser davantage.","When working on high notes, try reducing the intensity slightly rather than pushing harder."),
  c('ASHA',"Une transition entre deux registres peut être travaillée avec des glissandos doux et progressifs.","A transition between two registers can be worked on with gentle, gradual glides."),
  c('ASHA',"Ne confondez pas puissance et tension : un son plus fort ne nécessite pas forcément davantage de pression.","Don't confuse power with tension: a louder sound doesn't necessarily need more pressure."),
  c('ASHA',"Pour stabiliser une note tenue, choisissez une hauteur confortable et observez la régularité de votre son.","To steady a held note, choose a comfortable pitch and listen to how even your sound is."),
  c('ASHA',"Enregistrez une gamme puis réécoutez-la : vous pourrez repérer les notes imprécises plus facilement.","Record a scale and listen back: you'll spot the inaccurate notes more easily."),
  c('ASHA',"Travaillez les passages difficiles à tempo lent avant de les replacer dans la chanson complète.","Work on difficult passages at a slow tempo before putting them back into the full song."),
  c('ASHA',"Pour explorer votre voix de tête, commencez par des sons légers dans une zone confortable.","To explore your head voice, start with light sounds in a comfortable range."),
  c('ASHA',"Les changements de voyelles peuvent modifier la sensation et la qualité du son : expérimentez sans rigidifier votre mâchoire.","Changing vowels can alter how the sound feels and its quality: experiment without stiffening your jaw."),
  c('ASHA',"Essayez de chanter une phrase sur une seule voyelle avant d'ajouter les paroles : cela permet de se concentrer sur la ligne mélodique.","Try singing a phrase on a single vowel before adding the lyrics: it lets you focus on the melodic line."),
  c('ASHA',"Pour améliorer votre vibrato, commencez par stabiliser une note confortable sans chercher à provoquer des oscillations.","To improve your vibrato, start by steadying a comfortable note without trying to force oscillations."),
  c('ASHA',"La justesse dépend aussi de votre écoute : prenez le temps d'identifier la note de départ avant de chanter.","Pitch also depends on listening: take time to identify the starting note before you sing."),
  c('ASHA',"Chantez une phrase à plusieurs intensités confortables : cela vous aide à explorer les nuances sans perdre le contrôle.","Sing a phrase at several comfortable volumes: it helps you explore dynamics without losing control."),
  c('ASHA',"Une voix expressive ne repose pas uniquement sur les notes : le rythme, les nuances et l'articulation comptent aussi.","An expressive voice isn't only about notes: rhythm, dynamics and articulation matter too."),
  // Vocal health and habits
  c('NIDCD',"Buvez régulièrement de l'eau au cours de la journée : une bonne hydratation participe à la santé de votre voix.","Drink water regularly throughout the day: good hydration supports a healthy voice."),
  c('NIDCD',"Accordez des pauses à votre voix : les périodes de repos permettent de limiter la fatigue liée à une utilisation intensive.","Give your voice breaks: rest periods help limit the fatigue that comes from heavy use."),
  c('NIDCD',"Évitez de chanter lorsque votre voix est enrouée ou particulièrement fatiguée : elle a besoin de récupérer.","Avoid singing when your voice is hoarse or very tired: it needs to recover."),
  c('NIDCD',"Crier régulièrement peut solliciter excessivement vos plis vocaux : préservez votre voix en utilisant un volume modéré.","Shouting often can overwork your vocal folds: protect your voice by using a moderate volume."),
  c('NIDCD',"Parler fort dans un environnement bruyant augmente l'effort vocal : rapprochez-vous de votre interlocuteur si possible.","Talking loudly in a noisy place increases vocal effort: move closer to the person you're talking to if you can."),
  c('NIDCD',"Évitez de vous racler constamment la gorge : essayez plutôt de boire une gorgée d'eau ou d'avaler doucement.","Avoid constantly clearing your throat: try a sip of water or a gentle swallow instead."),
  c('NIDCD',"Le sommeil participe à votre récupération physique : une bonne nuit peut aussi favoriser votre confort vocal.","Sleep supports your physical recovery: a good night can also help your vocal comfort."),
  c('NIDCD',"La fumée de cigarette irrite les plis vocaux : évitez autant que possible le tabagisme et le tabagisme passif.","Cigarette smoke irritates the vocal folds: avoid smoking and second-hand smoke as much as possible."),
  c('NIDCD',"Un air intérieur très sec peut accentuer l'inconfort : un humidificateur peut être utile lorsque l'environnement le nécessite.","Very dry indoor air can add to discomfort: a humidifier can help when needed."),
  c('NIDCD',"Lorsque vous êtes malade, adaptez votre pratique vocale : une infection peut rendre votre voix plus vulnérable.","When you're ill, adapt your vocal practice: an infection can make your voice more vulnerable."),
  c('NIDCD',"Évitez de chuchoter pour économiser votre voix lorsqu'elle est fatiguée : privilégiez plutôt le repos vocal.","Avoid whispering to spare a tired voice: vocal rest is a better choice."),
  c('NIDCD',"Si vous utilisez beaucoup votre voix dans la journée, répartissez vos périodes de chant et de repos.","If you use your voice a lot during the day, spread out your singing and rest periods."),
  c('NIDCD',"Une bonne condition physique générale contribue à l'endurance et à la posture nécessaires pour chanter confortablement.","Good general fitness supports the stamina and posture you need to sing comfortably."),
  c('NIDCD',"Si vous perdez régulièrement vos aigus ou ressentez une douleur en chantant, ne forcez pas et demandez un avis spécialisé.","If you regularly lose your high notes or feel pain when singing, don't force it: get a specialist's opinion."),
  c('ENT',"Un enrouement persistant mérite une évaluation médicale : ne considérez pas une voix constamment fatiguée comme normale.","Persistent hoarseness deserves a medical check: don't treat a constantly tired voice as normal.")
];
let indexTip = null;   // null = tip of the day
const ICON_LINK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';
function renderTip(){
  if(indexTip===null){
    const d=new Date(), dayOfYear=Math.floor((d-new Date(d.getFullYear(),0,0))/86400000);
    indexTip = dayOfYear % TIPS.length;
  }
  const cs = TIPS[indexTip];
  $('#daily-tip').textContent = cs[language] || cs.fr;
  const a = $('#tip-source'), s = cs.src && SOURCES[cs.src];
  if(s){
    a.href = s.url;
    a.innerHTML = ICON_LINK+'<span>'+escapeHtml(t('acc.source')+' '+s.name)+'</span>';
    a.setAttribute('aria-label', t('acc.source')+' '+s.name+' ('+t('acc.nouvelOnglet')+')');
    a.classList.remove('hidden');
  } else {
    a.removeAttribute('href'); a.innerHTML=''; a.classList.add('hidden');
  }
};

/* ---------- Home ---------- */
function renderHome(){
  const d=new Date();
  $('#today-date').textContent=d.toLocaleDateString(LOC(),{weekday:'long',day:'numeric',month:'long'});
  renderTip();
  const limit=Date.now()-7*86400000;
  const week=data.sessions.filter(s=>new Date(s.date).getTime()>=limit);
  $('#home-sessions').textContent=week.length;
  $('#home-minutes').textContent=week.reduce((s,x)=>s+x.minutes,0);
  $('#home-streak').textContent=streakDays();
  $('#home-held').textContent=bestHeld();
}

/* ---------- Progress ---------- */
let feeling=null;
$('#progress-feeling').addEventListener('click', e=>{
  const p=e.target.closest('.chip'); if(!p) return;
  feeling=Number(p.dataset.value);
  $$('#progress-feeling .chip').forEach(x=>x.classList.toggle('active', x===p));
});
$('#progress-add').addEventListener('click', ()=>{
  const text=$('#progress-note').value.trim();
  if(!feeling && !text){ toast(t('sv.choisir')); return; }
  data.journal.push({date:new Date().toISOString(), feeling, text}); save();
  feeling=null; $('#progress-note').value=''; $$('#progress-feeling .chip').forEach(x=>x.classList.remove('active'));
  toast(t('sv.ajoute'));
  renderProgress();
});
function renderProgress(){
  $('#progress-sessions').textContent=data.sessions.length;
  $('#progress-minutes').textContent=data.sessions.reduce((s,x)=>s+x.minutes,0);
  $('#progress-streak').textContent=streakDays();
  $('#progress-held').textContent=bestHeld();
  const days=[];
  for(let i=6;i>=0;i--){ const d=new Date(); d.setDate(d.getDate()-i); days.push(d); }
  const mins=days.map(d=>data.sessions.filter(s=>dayKey(s.date)===dayKey(d)).reduce((a,s)=>a+s.minutes,0));
  const max=Math.max(10,...mins);
  $('#progress-bars').innerHTML=days.map((d,i)=>
    '<div class="bar-day"><span>'+(mins[i]||'')+'</span><div class="b" style="height:'+(mins[i]/max*100)+'%"></div><span>'+d.toLocaleDateString(LOC(),{weekday:'short'})+'</span></div>').join('');
  const elements=[
    ...data.sessions.map((s,i)=>({type:'s',i,date:s.date,html:'<b>'+t('sv.echauffement',{n:s.minutes})+'</b><small>'+label('goal',s.goal)+' · '+label('condition',s.condition)+(s.complete?'':t('sv.interrompu'))+'</small>'})),
    ...data.journal.map((j,i)=>({type:'j',i,date:j.date,html:'<b>📖 '+(j.feeling?t('r.'+j.feeling).replace(/^\S+\s/,''):t('sv.note'))+'</b>'+(j.text?'<div>'+escapeHtml(j.text).replace(/\n/g,'<br>')+'</div>':'')}))
  ].sort((a,b)=>new Date(b.date)-new Date(a.date));
  $('#progress-history').innerHTML = elements.length ? elements.map(x=>
    '<li><div class="content"><small>'+new Date(x.date).toLocaleDateString(LOC(),{weekday:'long',day:'numeric',month:'long'})+'</small>'+x.html+'</div><button class="remove" data-type="'+x.type+'" data-i="'+x.i+'" aria-label="'+t('sv.supprAria')+'">✕</button></li>').join('')
    : '<li class="muted">'+t('sv.vide')+'</li>';
}
$('#progress-history').addEventListener('click', e=>{
  const b=e.target.closest('.remove'); if(!b) return;
  if(!confirm(t('sv.confirmSuppr'))) return;
  const list = b.dataset.type==='s' ? data.sessions : data.journal;
  list.splice(Number(b.dataset.i),1); save(); renderProgress();
});

/* ---------- h1 titles always on a single line ---------- */
function fitTitles(){
  $$('main h1').forEach(h=>{
    if(!h.offsetParent) return;           // hidden title: it will be fitted once visible
    h.style.fontSize='';
    let size=parseFloat(getComputedStyle(h).fontSize), n=0;
    while(h.scrollWidth>h.clientWidth+1 && size>14 && n<40){ size-=1; h.style.fontSize=size+'px'; n++; }
  });
}
window.addEventListener('resize', ()=>fitTitles());
window.addEventListener('orientationchange', ()=>setTimeout(()=>fitTitles(),200));
if(document.fonts && document.fonts.ready) document.fonts.ready.then(()=>fitTitles());
// Tile subtitles: a single line, same size for all four
function fitTiles(){
  const smalls=$$('.tile small'); if(!smalls.length || !smalls[0].offsetParent) return;
  smalls.forEach(x=>x.style.fontSize='');
  let size=parseFloat(getComputedStyle(smalls[0]).fontSize), n=0;
  const overflows=()=>smalls.some(x=>x.scrollWidth>x.clientWidth+1);
  while(overflows() && size>11 && n<20){ size-=0.5; smalls.forEach(x=>x.style.fontSize=size+'px'); n++; }
}
const _fitTitles=fitTitles; fitTitles=function(){ _fitTitles(); fitTiles(); };
const _show=show; show=function(id){ _show(id); fitTitles(); };
const _showView=showView; showView=function(id){ _showView(id); fitTitles(); };

/* ---------- Welcome screen ---------- */
(function(){
  const bv=$('#welcome'); if(!bv) return;
  let done=false;
  const close=()=>{ if(done) return; done=true; bv.classList.add('exit'); setTimeout(()=>{ bv.remove(); fitTitles(); },850); };
  setTimeout(close, 3200);               // ≈ 0.9 s fade + 2.3 s display
  bv.addEventListener('click', close);   // a tap skips it
})();

/* ---------- Apply the language to the whole interface ---------- */
function applyLanguage(){
  document.documentElement.lang = language;
  $$('[data-i18n]').forEach(el=>{ el.textContent = t(el.dataset.i18n); });
  $$('[data-i18n-html]').forEach(el=>{ el.innerHTML = t(el.dataset.i18nHtml); });
  $$('[data-i18n-attr]').forEach(el=>{
    el.dataset.i18nAttr.split(';').forEach(pair=>{ const [attr,key]=pair.split(':'); if(attr && key) el.setAttribute(attr.trim(), t(key.trim())); });
  });
  $$('#settings-language .chip').forEach(b=>{ b.classList.toggle('active', b.dataset.language===language); b.setAttribute('aria-pressed', b.dataset.language===language); });
  // Elements built by code
  buildPiano(); renderLibrary(); updateStopwatchInfo(); updateStopwatchButton(); updateSpeed();
  recButton(!!(rec && rec.state==='recording'));
  if(!rec || rec.state!=='recording') $('#rec-status').textContent='';
  if(pendingTake){ const field=$('#karaoke-name'); showPending(field ? field.value : undefined); }
  $('#compare-play').textContent = (player(compareActif).paused) ? t('k.ecouter') : t('k.pauseBtn');
  chooseSide(compareActif, false);
  if(prefsProgram) fillPreview();
  updateEnd();
  if(session){ updateTextsExercise(); updateTime(); stopSounds(); renderSound(); }
  // Displayed page
  const active = $('.page.active');
  if(active) renderPage(active.id);
  fitTitles();
}
async function changeLanguage(l, silent){
  if(!LANGUAGES.includes(l)) return;
  language = l;
  try{ localStorage.setItem(KEY_LANGUAGE, l); }catch(e){}
  applyLanguage();
  try{ await DataStore.writeState('language', l); }catch(e){}
  if(!silent) toast(t('pa.langueChangee'));
}
$('#settings-language').addEventListener('click', e=>{
  const b=e.target.closest('[data-language]'); if(!b || b.dataset.language===language) return;
  changeLanguage(b.dataset.language);
});

/* ---------- Settings: backup, restore, delete ---------- */
async function renderSettings(){
  $('.settings-button').classList.add('active');
  const allTakes = await DataStore.readCollection('recordings').catch(()=>[]);
  const countTakes = allTakes.length, sizeTakes = allTakes.reduce((s,p)=>s+(p.size||0),0);
  const est = await DataStore.storageEstimate();
  const pers = await DataStore.persistent();
  const row = (a,b) => '<li><span>'+a+'</span><span>'+b+'</span></li>';
  $('#settings-info').innerHTML =
    row(t('pa.iSeances'), data.sessions.length) +
    row(t('pa.iJournal'), data.journal.length) +
    row(t('pa.iTenues'), data.heldNotes.length) +
    row(t('pa.iPrises'), countTakes ? countTakes+' · '+fmtMb(sizeTakes) : '0') +
    row(t('pa.iStockage'), DataStore.mode==='indexeddb' ? t('pa.base') : t('pa.secours')) +
    row(t('pa.iProtege'), pers ? t('pa.oui') : t('pa.pasEncore')) +
    (est && est.usage!=null ? row(t('pa.iEspace'), fmtMb(est.usage)) : '');
  const last = await DataStore.readState('lastBackup').catch(()=>null);
  $('#settings-last').innerHTML = last ? t('pa.derniere',{date:fmtDateTime(last)}) : t('pa.aucune');
  $('#settings-version').textContent = t('pa.version',{v:APP_VERSION});
}
window.addEventListener('hashchange', ()=>{ if(location.hash!=='#settings') $('.settings-button').classList.remove('active'); });

$('#settings-export').addEventListener('click', async ()=>{
  const content = { application:'Lovwane Studio', format:1, version:APP_VERSION, exportedAt:new Date().toISOString(),
    data:{ sessions:data.sessions, journal:data.journal, heldNotes:data.heldNotes, prefs:data.prefs, language } };
  const blob = new Blob([JSON.stringify(content,null,2)], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href=url; a.download='lovwane-backup-'+dayKey(new Date())+'.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url), 3000);
  await DataStore.writeState('lastBackup', new Date().toISOString());
  toast(t('pa.exportee'));
  renderSettings();
});

function validateBackup(obj){
  if(!obj || obj.application!=='Lovwane Studio' || typeof obj.data!=='object' || !obj.data) throw new Error(t('pa.pasSauvegarde'));
  const d = obj.data, isDate = v => typeof v==='string' && !isNaN(Date.parse(v)), list = v => Array.isArray(v) ? v : [];
  const id = v => (typeof v==='string' && v.length<=64) ? v : newId();
  const sessions = list(d.sessions).filter(x=>x && isDate(x.date) && Number.isFinite(x.minutes)).map(x=>({
    id:id(x.id), date:x.date, minutes:Math.max(0,Math.min(600,Math.round(x.minutes))),
    goal: LABELS.goal[x.goal] ? x.goal : 'full', condition: LABELS.condition[x.condition] ? x.condition : 'normal',
    style: LABELS.style[x.style] ? x.style : 'progressive', complete: !!x.complete }));
  const journal = list(d.journal).filter(x=>x && isDate(x.date)).map(x=>({
    id:id(x.id), date:x.date, feeling: [1,2,3,4,5].includes(x.feeling) ? x.feeling : null, text: typeof x.text==='string' ? x.text.slice(0,5000) : '' }));
  const heldNotes = list(d.heldNotes).filter(x=>x && isDate(x.date) && Number.isFinite(x.seconds) && x.seconds>0 && x.seconds<600).map(x=>({ id:id(x.id), date:x.date, seconds:Math.round(x.seconds*10)/10 }));
  let prefsOk = null;
  if(d.prefs && typeof d.prefs==='object'){
    const p=d.prefs;
    prefsOk = { duration:[5,10,15,20].includes(p.duration)?p.duration:10, style:LABELS.style[p.style]?p.style:'progressive', condition:LABELS.condition[p.condition]?p.condition:'normal', mode:LABELS.mode[p.mode]?p.mode:'piano', goal:LABELS.goal[p.goal]?p.goal:'full' };
  }
  return { sessions:sessions.sort(byDate), journal:journal.sort(byDate), heldNotes:heldNotes.sort(byDate), prefs:prefsOk,
    language: LANGUAGES.includes(d.language) ? d.language : null, date:isDate(obj.exportedAt)?obj.exportedAt:null };
}
$('#settings-file').addEventListener('change', async e=>{
  const f = e.target.files[0]; e.target.value=''; if(!f) return;
  try{
    if(f.size > 20*1024*1024) throw new Error(t('pa.tropGros'));
    const r = validateBackup(JSON.parse(await f.text()));
    if(!confirm(t('pa.confirmRestaurer',{ when: r.date ? fmtDateTime(r.date) : '', s:r.sessions.length, j:r.journal.length, m:r.heldNotes.length }))) return;
    data = { sessions:r.sessions, journal:r.journal, heldNotes:r.heldNotes, prefs:r.prefs };
    prefs = Object.assign({}, PREFS_DEFAULT, data.prefs || {});
    await save();
    updateChips();
    if(r.language && r.language!==language) await changeLanguage(r.language, true); else applyLanguage();
    toast(t('pa.restauree'));
  }catch(err){
    alert(err instanceof SyntaxError ? t('pa.illisible') : err.message);
  }
});

$('#settings-remove').addEventListener('click', async ()=>{
  if(!confirm(t('pa.confirmSuppr1'))) return;
  if(!confirm(t('pa.confirmSuppr2'))) return;
  await writeQueue;
  await DataStore.clearAll();
  await DataStore.writeState('migration', { date:new Date().toISOString(), from:'deletion' });
  await DataStore.writeState('language', language);   // the interface language is kept
  data = { sessions:[], journal:[], heldNotes:[], prefs:null };
  prefs = Object.assign({}, PREFS_DEFAULT);
  updateChips(); updateStopwatchInfo();
  selection=[]; renderRecordings();
  toast(t('pa.supprimees'));
  renderSettings();
});

/* ---------- Startup ---------- */
(async ()=>{
  language = languageLocale() || 'fr';
  applyLanguage();                      // right away, even before the data is loaded
  try{ await loadData(); }catch(e){ console.warn(e); toast(t('toast.echecChargement')); }
  try{
    const l = await DataStore.readState('language');
    if(LANGUAGES.includes(l) && l!==language){ language=l; try{ localStorage.setItem(KEY_LANGUAGE,l); }catch(e){} }
  }catch(e){}
  prefs = Object.assign({}, PREFS_DEFAULT, data.prefs || {});
  updateChips();
  applyLanguage();
  show(location.hash.slice(1) || 'home');
})();

if('serviceWorker' in navigator){
  window.addEventListener('load', ()=>{
    navigator.serviceWorker.register('sw.js').then(r=>r.update()).catch(()=>{});
  });
}
