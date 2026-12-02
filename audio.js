/* ---------- Audio ---------- */
let ctx=null, master=null, sounds=[], loopTimer=null, loopActive=false;
function audio(){
  if(!ctx){
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
    const compressor = ctx.createDynamicsCompressor();
    master = ctx.createGain(); master.gain.value = 0.8;
    master.connect(compressor); compressor.connect(ctx.destination);
  }
  if(ctx.state==='suspended') ctx.resume();
  return ctx;
}
const freq = m => 440*Math.pow(2,(m-69)/12);
const NAMES_NOTES = {
  en:['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],
  fr:['Do','Do♯','Ré','Mi♭','Mi','Fa','Fa♯','Sol','La♭','La','Si♭','Si']
};
const noteNameNoOctave = m => (NAMES_NOTES[language]||NAMES_NOTES.en)[((m%12)+12)%12];
const noteName = m => noteNameNoOctave(m) + (Math.floor(m/12)-1);

function note(m, t, d, inst){
  const c = audio(), g = c.createGain(), f = freq(m);
  g.connect(master);
  if(inst==='piano'){
    const o1=c.createOscillator(); o1.type='triangle'; o1.frequency.value=f;
    const o2=c.createOscillator(); o2.type='sine'; o2.frequency.value=f*2;
    const g2=c.createGain(); g2.gain.value=0.25;
    o1.connect(g); o2.connect(g2); g2.connect(g);
    g.gain.setValueAtTime(0.0001,t);
    g.gain.exponentialRampToValueAtTime(0.35,t+0.015);
    g.gain.exponentialRampToValueAtTime(0.0001,t+d+0.8);
    [o1,o2].forEach(o=>{ o.start(t); o.stop(t+d+0.9); sounds.push(o); });
  } else {
    const o=c.createOscillator(); o.type='sine'; o.frequency.value=f;
    const lfo=c.createOscillator(); lfo.frequency.value=5.5;
    const lg=c.createGain(); lg.gain.value=f*0.006;
    lfo.connect(lg); lg.connect(o.frequency); o.connect(g);
    g.gain.setValueAtTime(0.0001,t);
    g.gain.linearRampToValueAtTime(0.28,t+0.08);
    g.gain.setValueAtTime(0.28,t+Math.max(0.09,d-0.08));
    g.gain.linearRampToValueAtTime(0.0001,t+d);
    [o,lfo].forEach(x=>{ x.start(t); x.stop(t+d+0.05); sounds.push(x); });
  }
}
function glide(points, t, d){
  const c=audio(), o=c.createOscillator(), g=c.createGain();
  o.type='sine'; o.connect(g); g.connect(master);
  const seg = d/(points.length-1);
  o.frequency.setValueAtTime(freq(points[0]),t);
  points.slice(1).forEach((p,i)=>o.frequency.exponentialRampToValueAtTime(freq(p),t+seg*(i+1)));
  g.gain.setValueAtTime(0.0001,t);
  g.gain.linearRampToValueAtTime(0.25,t+0.15);
  g.gain.setValueAtTime(0.25,t+d-0.2);
  g.gain.linearRampToValueAtTime(0.0001,t+d);
  o.start(t); o.stop(t+d+0.05); sounds.push(o);
}
function stopSounds(){
  sounds.forEach(s=>{ try{ s.stop(); }catch(e){} });
  sounds=[]; clearTimeout(loopTimer); loopActive=false;
}
// Plays a pattern; returns its duration in seconds
function playPattern(pattern, base, inst, start){
  const c=audio(); const t=(start || c.currentTime) + 0.05;
  if(pattern.type==='glide'){
    if(inst==='piano'){ note(base+pattern.notes[0],t,0.5,'piano'); glide(pattern.notes.map(n=>n+base),t+0.6,pattern.duration); return pattern.duration+0.7; }
    glide(pattern.notes.map(n=>n+base),t,pattern.duration); return pattern.duration+0.1;
  }
  if(pattern.type==='held'){ note(base+pattern.notes[0],t,pattern.duration,inst); return pattern.duration; }
  let tt=t; pattern.notes.forEach(n=>{ note(base+n,tt,pattern.dn*0.95,inst); tt+=pattern.dn; });
  return tt-t;
}
function chord(base, t){ [0,4,7].forEach(n=>note(base+n,t,0.6,'piano')); }
// Accompaniment: the pattern rises semitone by semitone, then comes back down
function accompaniment(pattern, base, rise, onStep){
  stopSounds(); loopActive=true;
  const step=[]; for(let i=0;i<=rise;i++) step.push(i); for(let i=rise-1;i>=0;i--) step.push(i);
  let k=0;
  const next=()=>{
    if(!loopActive || k>=step.length){ loopActive=false; onStep && onStep(null); return; }
    const b=base+step[k]; onStep && onStep(b);
    const t=audio().currentTime+0.05;
    chord(b,t);
    const d=playPattern(pattern,b,'piano',t+0.8);
    k++; loopTimer=setTimeout(next,(0.8+d+1)*1000);
  };
  next();
}
function chime(){ if(!ctx) return; const t=ctx.currentTime+0.05; note(84,t,0.3,'piano'); note(88,t+0.18,0.5,'piano'); }

/* ---------- Exercise library ---------- */
// English is the source language (name + instructions); French lives in EXERCISES_FR below.
const CATS_LANG = {
  en:{ body:'Relaxation', breath:'Breath', sovt:'Gentle warm-up', head:'Head voice', transition:'Transitions', high:'High notes', held:'Held notes', energy:'Energy', cooldown:'Cool-down' },
  fr:{ body:'Détente', breath:'Souffle', sovt:'Échauffement doux', head:'Voix de tête', transition:'Transitions', high:'Aigus', held:'Notes tenues', energy:'Énergie', cooldown:'Retour au calme' }
};
const categoryName = c => (CATS_LANG[language]||CATS_LANG.en)[c];
const EXERCISES = [
 {id:'relax',category:'body',name:'Body release',intensity:1,duration:60,hoarse:true,offset:0,pattern:null,instructions:[
  "Gently roll your shoulders backwards, 5 times.",
  "Tilt your head to the right, then to the left, without forcing.",
  "Massage your cheeks and jaw with your fingertips, mouth slightly open.",
  "Yawn freely to open the back of your throat."]},
 {id:'breath446',category:'breath',name:'4 – 4 – 6 breathing',intensity:1,duration:90,hoarse:true,offset:0,pattern:null,instructions:[
  "Place your hands on your lower ribs.",
  "Breathe in through your nose for 4 counts: your ribs widen sideways, your shoulders stay low.",
  "Hold that openness for 4 counts, without locking your throat.",
  "Breathe out on an “sss” for 6 counts, then stretch it to 8, 10, 12."]},
 {id:'sss',category:'breath',name:'The steady “sss”',intensity:1,duration:60,hoarse:true,offset:0,pattern:null,instructions:[
  "Breathe in calmly, then blow out on the steadiest “sss” you can.",
  "The sound doesn't grow or fade: picture a tightly stretched thread.",
  "Aim for 20 seconds, then a little more each session."]},
 {id:'pulses',category:'breath',name:'“F-f-f” pulses',intensity:2,duration:60,hoarse:false,offset:0,pattern:null,instructions:[
  "Blow short, energetic “f” sounds.",
  "Your belly bounces with each pulse, your throat stays relaxed.",
  "4 sets of 8, with a small breath between sets."]},
 {id:'hum',category:'sovt',name:'“Mmm” humming',intensity:1,duration:75,hoarse:true,offset:0,pattern:{type:'notes',notes:[0,2,4,2,0],dn:0.5},instructions:[
  "Lips closed, teeth slightly apart, tongue relaxed.",
  "Look for a buzz in your lips and nose.",
  "Follow the pattern without pushing: the sound stays light and pleasant."]},
 {id:'liptrill',category:'sovt',name:'Lip trills',intensity:1,duration:90,hoarse:true,offset:0,pattern:{type:'notes',notes:[0,2,4,5,7,5,4,2,0],dn:0.35},instructions:[
  "Make your lips vibrate like a baby's “brrr”, adding voice.",
  "If your lips stop, gently support your cheeks with your index fingers.",
  "It's the steady airflow that makes your lips vibrate, not your throat."]},
 {id:'straw',category:'sovt',name:'Straw siren',intensity:1,duration:90,hoarse:true,offset:0,pattern:{type:'glide',notes:[0,7,0],duration:3},instructions:[
  "Sing through a straw, or with your lips in a very tight “oo”.",
  "Do a gentle siren from low to high, then back down.",
  "Keep the same comfort all the way: ideal for smoothing transitions."]},
 {id:'owl',category:'head',name:'The owl “hoo-hoo”',intensity:1,duration:75,hoarse:false,offset:0,pattern:{type:'notes',notes:[12,7,4,0],dn:0.55},instructions:[
  "On a light “hoo”, like an owl, start on the high note and come down.",
  "Your voice may be a little breathy at first; that's normal.",
  "Gradually look for a clearer tone while keeping the same ease."]},
 {id:'headSiren',category:'head',name:'Head-voice siren on “oo”',intensity:2,duration:75,hoarse:false,offset:3,pattern:{type:'glide',notes:[0,9,0],duration:3.5},instructions:[
  "Start in your middle range on a light “oo”.",
  "Glide gently up into your high range, without jolts.",
  "Think “forward and up”, jaw relaxed."]},
 {id:'ngah',category:'head',name:'“Ng” then “ah”',intensity:2,duration:75,hoarse:false,offset:2,pattern:{type:'notes',notes:[0,4,7,4,0],dn:0.5},instructions:[
  "First sing on “ng” (as at the end of “sing”), the sound in your nose.",
  "On the same note, gently open to “ah” while keeping the resonance high.",
  "This exercise helps make your head voice less breathy."]},
 {id:'ngSiren',category:'transition',name:'“Ng” siren through the break',intensity:2,duration:90,hoarse:false,offset:0,pattern:{type:'glide',notes:[0,12,0],duration:4},instructions:[
  "On “ng”, do a slow siren that crosses your break zone.",
  "Lower the volume slightly as you approach the break: don't push.",
  "The goal isn't to remove the break in one day, but to smooth it out."]},
 {id:'geh',category:'transition',name:'Octave on “geh”',intensity:2,duration:75,hoarse:false,offset:0,pattern:{type:'notes',notes:[0,12,7,4,0],dn:0.5},instructions:[
  "On “geh” (as in “get”), jump up the octave, then come back down.",
  "The “g” consonant helps your vocal folds close well.",
  "Keep the same vowel at the top and the bottom."]},
 {id:'nyeh',category:'transition',name:'Scale on “nyeh”',intensity:2,duration:75,hoarse:false,offset:0,pattern:{type:'notes',notes:[0,2,4,5,7,9,11,12,11,9,7,5,4,2,0],dn:0.28},instructions:[
  "On “nyeh”, sing the scale up, then down.",
  "The “n” helps keep an even tone across the whole scale.",
  "Stay at a medium volume, especially through your break."]},
 {id:'arpeggio',category:'high',name:'Arpeggio on “nai”',intensity:2,duration:75,hoarse:false,offset:2,pattern:{type:'notes',notes:[0,4,7,12,7,4,0],dn:0.4},instructions:[
  "On “nai” (like “nigh”), sing the arpeggio.",
  "On the top note, open your mouth a little more, chin relaxed.",
  "Think of the high note as a light jump, not an effort."]},
 {id:'mum',category:'high',name:'Bright “mum”',intensity:3,duration:60,hoarse:false,offset:4,pattern:{type:'notes',notes:[0,4,7,4,0],dn:0.35},instructions:[
  "On “mum”, sing brightly and energetically, like a happy call.",
  "The sound is “mixed”: a little chest, a little head.",
  "Stop as soon as you feel tension in your throat."]},
 {id:'messa',category:'held',name:'Held note: “messa di voce”',intensity:2,duration:75,hoarse:false,offset:4,pattern:{type:'held',notes:[0],duration:6},instructions:[
  "On “ah” or “oh”, hold the given note.",
  "Start softly, make a slight crescendo, then return to soft.",
  "Calm breath, steady tone, no wobble."]},
 {id:'vowels',category:'held',name:'Held note through the vowels',intensity:2,duration:60,hoarse:false,offset:2,pattern:{type:'held',notes:[0],duration:6},instructions:[
  "Hold a comfortable note while slowly moving from “ee” to “ay”, “ah”, “oh”, “oo”.",
  "Pitch and volume stay the same.",
  "Ideal for preparing the long notes in ballads."]},
 {id:'staccato',category:'energy',name:'Staccato “ha-ha-ha”',intensity:3,duration:60,hoarse:false,offset:0,pattern:{type:'notes',notes:[0,4,7,12,7,4,0],dn:0.25},instructions:[
  "Short, detached, energetic “ha”s, driven from the belly.",
  "Your throat stays open, as when laughing.",
  "Wakes up your support and energy before singing."]},
 {id:'descent',category:'cooldown',name:'Descending glides',intensity:1,duration:45,hoarse:true,offset:0,pattern:{type:'glide',notes:[9,0],duration:2.5},instructions:[
  "On a soft “oo”, glide from high to low, like a sigh.",
  "Relax your jaw and shoulders."]},
 {id:'endHum',category:'cooldown',name:'Closing hum',intensity:1,duration:45,hoarse:true,offset:0,pattern:{type:'notes',notes:[4,2,0],dn:0.7},instructions:[
  "Finish with a very soft hum.",
  "Drink a glass of room-temperature water.",
  "Note how you feel in your vocal journal."]}
];
// French translations of the exercises: id -> [name, instructions]
const EXERCISES_FR = {
  relax:["Détente du corps",["Roulez doucement les épaules vers l'arrière, 5 fois.","Inclinez la tête à droite puis à gauche, sans forcer.","Massez les joues et la mâchoire du bout des doigts, bouche entrouverte.","Bâillez librement pour ouvrir le fond de la gorge."]],
  breath446:["Respiration 4 – 4 – 6",["Posez les mains sur le bas des côtes.","Inspirez par le nez sur 4 temps : les côtes s'ouvrent sur les côtés, les épaules restent basses.","Gardez cette ouverture 4 temps, sans bloquer la gorge.","Expirez sur un « sss » pendant 6 temps, puis allongez à 8, 10, 12."]],
  sss:["Le « sss » régulier",["Inspirez calmement, puis soufflez sur un « sss » le plus régulier possible.","Le son ne grossit pas et ne faiblit pas : imaginez un fil bien tendu.","Visez 20 secondes, puis un peu plus à chaque séance."]],
  pulses:["Pulsations « f-f-f »",["Soufflez de petits « f » courts et toniques.","Le ventre rebondit à chaque impulsion, la gorge reste détendue.","4 séries de 8, avec une petite inspiration entre chaque série."]],
  hum:["Fredonnement « mmm »",["Lèvres fermées, dents légèrement écartées, langue détendue.","Cherchez une vibration dans les lèvres et le nez.","Suivez le motif sans pousser : le son reste léger et agréable."]],
  liptrill:["Bulles des lèvres (lip trills)",["Faites vibrer les lèvres comme un « brrr » de bébé, en ajoutant du son.","Si les lèvres s'arrêtent, soutenez légèrement les joues avec les index.","C'est le souffle continu qui fait vibrer les lèvres, pas la gorge."]],
  straw:["Paille et sirène",["Chantez dans une paille, ou lèvres en « ou » très serré.","Faites une sirène douce du grave vers l'aigu, puis retour.","Gardez le même confort tout du long : idéal pour lisser les transitions."]],
  owl:["Le hibou « hou-hou »",["Sur un « hou » léger, comme un hibou, partez de la note aiguë et descendez.","La voix peut être un peu soufflée au début, c'est normal.","Petit à petit, cherchez un son plus net en gardant la même facilité."]],
  headSiren:["Sirène en voix de tête « ou »",["Commencez dans le médium sur un « ou » léger.","Montez en douceur vers l'aigu, sans à-coup.","Pensez « vers l'avant et vers le haut », mâchoire relâchée."]],
  ngah:["« Ng » puis « ah »",["Chantez d'abord sur « ng » (comme la fin de « camping »), le son dans le nez.","Sur la même note, ouvrez doucement vers « ah » en gardant la résonance haute.","Cet exercice aide à rendre la voix de tête moins soufflée."]],
  ngSiren:["Sirène sur « ng » à travers la cassure",["Sur « ng », faites une sirène lente qui traverse votre zone de cassure.","Diminuez un peu le volume en approchant de la cassure : ne poussez pas.","Le but n'est pas de supprimer la cassure en un jour, mais de l'adoucir."]],
  geh:["Octave sur « gué »",["Sur « gué » (comme « guépard »), sautez à l'octave puis redescendez.","La consonne « g » aide les cordes vocales à bien se fermer.","Gardez la même voyelle en haut et en bas."]],
  nyeh:["Gamme sur « nié »",["Sur « nié », chantez la gamme montante puis descendante.","Le « n » aide à garder une couleur homogène sur toute la gamme.","Restez à un volume moyen, surtout au passage."]],
  arpeggio:["Arpège « naï »",["Sur « naï », chantez l'arpège.","Sur la note du haut, ouvrez un peu plus la bouche, menton détendu.","Pensez la note aiguë comme un saut léger, pas comme un effort."]],
  mum:["« Mum » tonique",["Sur « mum », chantez de façon tonique et brillante, comme un appel joyeux.","Le son est « mixé » : un peu de poitrine, un peu de tête.","Arrêtez dès que vous sentez une tension dans la gorge."]],
  messa:["Note tenue « messa di voce »",["Sur « a » ou « o », tenez la note donnée.","Commencez doucement, faites un léger crescendo, puis revenez au doux.","Inspiration calme, son stable, sans trembler."]],
  vowels:["Note tenue sur les voyelles",["Tenez une note confortable en passant lentement de « i » à « é », « a », « o », « ou ».","La hauteur et le volume restent identiques.","Idéal pour préparer les longues notes des ballades."]],
  staccato:["Staccato « ha-ha-ha »",["Petits « ha » détachés et toniques, impulsés par le ventre.","La gorge reste ouverte, comme un rire.","Réveille le soutien et l'énergie avant de chanter."]],
  descent:["Glissandos descendants",["Sur un « ou » doux, glissez de l'aigu vers le grave, comme un soupir.","Relâchez la mâchoire et les épaules."]],
  endHum:["Fredonnement de fin",["Terminez par un fredonnement très doux.","Buvez un verre d'eau à température ambiante.","Notez votre ressenti dans le journal vocal."]]
};
const nameExercise = e => (language==='fr' && EXERCISES_FR[e.id]) ? EXERCISES_FR[e.id][0] : e.name;
const instructionsExercise = e => (language==='fr' && EXERCISES_FR[e.id]) ? EXERCISES_FR[e.id][1] : e.instructions;


/* ---------- Exercises: piano ---------- */
const pianoEl = $('#piano');
function buildPiano(){
  const whiteKeys=[60,62,64,65,67,69,71,72];
  const blackKeys=[[61,0],[63,1],[66,3],[68,4],[70,5]];
  pianoEl.innerHTML = whiteKeys.map(m=>'<div class="white-key" data-m="'+m+'">'+noteNameNoOctave(m)+'</div>').join('') +
    blackKeys.map(([m,i])=>'<div class="black-key" data-m="'+m+'" style="left:calc('+((i+1)*12.5)+'% - 4%)"></div>').join('');
}
pianoEl.addEventListener('pointerdown', e=>{
  const k=e.target.closest('[data-m]'); if(!k) return;
  e.preventDefault();
  note(Number(k.dataset.m), audio().currentTime+0.02, 1.2, 'piano');
  k.classList.add('played'); setTimeout(()=>k.classList.remove('played'),250);
});

/* ---------- Exercises: held-note stopwatch ---------- */
let stopwatchStart=null, stopwatchRaf=null;
function updateStopwatchInfo(){
  const tn=data.heldNotes;
  if(!tn.length){ $('#stopwatch-info').textContent=t('ex.aucuneMesure'); return; }
  const best=Math.max(...tn.map(x=>x.seconds));
  const latest=tn.slice(-5).reverse().map(x=>fmtSeconds(x.seconds)).join(' · ');
  $('#stopwatch-info').innerHTML=t('ex.record',{best:fmtSeconds(best), last:latest});
}
function updateStopwatchButton(){ $('#stopwatch-btn').textContent = stopwatchStart===null ? t('ex.demarrer') : t('ex.arreter'); }
function loopStopwatch(){ $('#stopwatch-display').textContent=fmtSeconds((performance.now()-stopwatchStart)/1000); stopwatchRaf=requestAnimationFrame(loopStopwatch); }
$('#stopwatch-btn').addEventListener('click', ()=>{
  const b=$('#stopwatch-btn');
  if(stopwatchStart===null){
    stopwatchStart=performance.now(); updateStopwatchButton(); b.classList.replace('btn-primary','btn-slate'); loopStopwatch();
  } else {
    cancelAnimationFrame(stopwatchRaf);
    const seconds=Math.round((performance.now()-stopwatchStart)/100)/10;
    stopwatchStart=null; updateStopwatchButton(); b.classList.replace('btn-slate','btn-primary');
    $('#stopwatch-display').textContent=fmtSeconds(seconds);
    if(seconds>=1){
      const old = data.heldNotes.length ? Math.max(...data.heldNotes.map(x=>x.seconds)) : 0;
      data.heldNotes.push({date:new Date().toISOString(),seconds}); save();
      if(seconds>old && old>0) toast(t('ex.nouveauRecord'));
    }
    updateStopwatchInfo();
  }
});

/* ---------- Exercises: sound library ---------- */
let filterLibrary='all';
const FILTERS=['all','breath','sovt','head','transition','high','held','body'];
function renderLibrary(){
  const opened = $$('#library-list details[open]').map(d=>d.dataset.id);
  $('#library-filters').innerHTML = FILTERS.map(v=>'<button class="chip'+(v===filterLibrary?' active':'')+'" data-filter="'+v+'">'+(v==='all'?t('ex.tous'):categoryName(v))+'</button>').join('');
  const list = EXERCISES.filter(e=>filterLibrary==='all' ? e.category!=='cooldown' : e.category===filterLibrary);
  $('#library-list').innerHTML = list.map(e=>
    '<details class="exercise-card" data-id="'+e.id+'"'+(opened.includes(e.id)?' open':'')+'><summary><span>'+escapeHtml(nameExercise(e))+'</span></summary>'+
    '<span class="badge slate" style="margin-top:8px">'+categoryName(e.category)+'</span>'+
    '<ul class="instructions">'+instructionsExercise(e).map(c=>'<li>'+escapeHtml(c)+'</li>').join('')+'</ul>'+
    (e.pattern ? '<div class="row"><button class="btn btn-secondary btn-small" data-demo="'+e.id+'">'+t('ex.demoBtn')+'</button><button class="btn btn-secondary btn-small" data-piano="'+e.id+'">'+t('ex.pianoBtn')+'</button></div>' : '')+
    '</details>').join('');
}
$('#library-filters').addEventListener('click', e=>{ const b=e.target.closest('[data-filter]'); if(!b) return; filterLibrary=b.dataset.filter; renderLibrary(); });
$('#library-list').addEventListener('click', e=>{
  const d=e.target.closest('[data-demo]'), p=e.target.closest('[data-piano]');
  if(!d && !p) return;
  const ex=EXERCISES.find(x=>x.id===(d ? d.dataset.demo : p.dataset.piano));
  const base=58+ex.offset;
  stopSounds();
  if(d) playPattern(ex.pattern, base, 'voice');
  else { const tt=audio().currentTime+0.05; chord(base,tt); playPattern(ex.pattern, base, 'piano', tt+0.8); }
});
$('#library-stop').addEventListener('click', stopSounds);
