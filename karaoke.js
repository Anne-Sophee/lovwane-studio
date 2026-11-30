console.log('karaoke v10 chargé');
/* ---------- Karaoke : source fichier ---------- */
const audioKaraoke=$('#karaoke-audio');
let musicName='';
$('#karaoke-file').addEventListener('change', e=>{
  const f=e.target.files[0]; if(!f) return;
  if(audioKaraoke.src) URL.revokeObjectURL(audioKaraoke.src);
  audioKaraoke.src=URL.createObjectURL(f);
  audioKaraoke.classList.remove('hidden'); $('#karaoke-speed-zone').classList.remove('hidden');
  audioKaraoke.playbackRate=Number($('#karaoke-speed').value)/100;
  musicName=f.name.replace(/\.[^.]+$/,'').slice(0,50);
  toast(t('k.chargee',{name:f.name}));
});
function updateSpeed(){ $('#karaoke-speed-value').textContent=t('pct',{n:Number($('#karaoke-speed').value)}); }
$('#karaoke-speed').addEventListener('input', e=>{
  const v=Number(e.target.value); updateSpeed();
  audioKaraoke.playbackRate=v/100; try{ audioKaraoke.preservesPitch=true; }catch(err){}
});

/* ---------- Source : fichier / YouTube + paroles synchronisées ---------- */
const YT_KEY = 'AIzaSyDBGdph-5L9HZ-czd1N-JIt38-RhrnH8kw';
let srcMode = 'file', ytPlayer = null, ytId = null, ytApi = null;
let lyLines = [], lyOffset = 0, lyIdx = -1, lyCand = [], lyN = 0, vidDuration = 0;

const decodeHtml = s => { const e = document.createElement('textarea'); e.innerHTML = s; return e.value; };
const ytExtraire = txt => { const m = String(txt).match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/); return m ? m[1] : null; };
function ytCmd(func){ try{ if(ytPlayer && ytPlayer[func]) ytPlayer[func](); }catch(e){} }

function chooseSource(src){
  srcMode = src;
  $$('#src-choice .chip').forEach(b => b.classList.toggle('active', b.dataset.src === src));
  $('#src-file').classList.toggle('hidden', src !== 'file');
  $('#src-yt').classList.toggle('hidden', src !== 'yt');
  if(src === 'yt') audioKaraoke.pause(); else ytCmd('pauseVideo');
}
$('#src-choice').addEventListener('click', e => { const b = e.target.closest('[data-src]'); if(b) chooseSource(b.dataset.src); });

function loadYtApi(){
  if(window.YT && YT.Player) return Promise.resolve();
  if(!ytApi) ytApi = new Promise((ok, ko) => {
    window.onYouTubeIframeAPIReady = ok;
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => { ytApi = null; ko(); }; document.head.appendChild(s);
  });
  return ytApi;
}
let ytReady = false;
async function playVideo(id){
  ytId = id; $('#yt-zone').classList.remove('hidden');
  try{ await loadYtApi(); }catch(e){ toast(t('k.ytHorsLigne')); return; }
  if(ytPlayer){ if(ytReady) ytPlayer.loadVideoById(id); return; }   // sinon onReady chargera la dernière vidéo choisie
    ytPlayer = new YT.Player('yt-cadre', { videoId:id,
    playerVars:{ playsinline:1, rel:0, ...(location.protocol.startsWith('http') ? { origin:location.origin } : {}) },
    events:{
      onReady:()=>{ console.log('[YT] prêt', id); ytReady = true; if(ytId && ytId!==id) ytPlayer.loadVideoById(ytId); },
      onError:e=>{
        console.error('[YT] erreur lecteur, code', e.data, 'vidéo', ytId);
        if([100,101,150,153].includes(e.data)){
          const i = ytQueue.indexOf(ytId), next = i >= 0 ? ytQueue[i+1] : null;
          if(next){ toast(t('k.ytSuivante')); pickVideo(next); return; }
          toast(t('k.ytBloquee'));
          if($('#yt-resultats').children.length === 0 && lastResults) $('#yt-resultats').innerHTML = lastResults;
          return;
        }
        toast(t('k.ytErreur')+' (code '+e.data+')');
      }
    } });
}

/* Recherche YouTube (API Data v3) */
async function ytApiGet(path, params){
  const r = await fetch('https://www.googleapis.com/youtube/v3/'+path+'?'+new URLSearchParams({...params, key:YT_KEY}));
  const j = await r.json();
  if(j.error){ const r0 = j.error.errors && j.error.errors[0]; throw new Error('YouTube : '+j.error.message+(r0 ? ' ['+r0.reason+']' : '')); }
  return j;
}
/* Pays détecté automatiquement (IP, sinon langue du téléphone), gardé 24 h */
let ytRegion = null;
async function ytDetectRegion(){
  if(ytRegion) return ytRegion;
  try{
    const c = JSON.parse(localStorage.getItem('lovwane-region') || 'null');
    if(c && c.code && Date.now() - c.date < 86400000){ ytRegion = c.code; return ytRegion; }
  }catch(e){}
  let code = null;
  try{
    const r = await fetch('https://api.country.is/', { cache:'no-store' });
    const j = await r.json();
    if(j && /^[A-Z]{2}$/.test(j.country)) code = j.country;
  }catch(e){}
  if(!code){                                   // secours : région de la langue du téléphone
    const m = /[-_]([A-Za-z]{2})\b/.exec(navigator.language || '');
    if(m) code = m[1].toUpperCase();
  }
  ytRegion = code || '';                       // '' = pays inconnu : pas de filtre par pays
  if(code){ try{ localStorage.setItem('lovwane-region', JSON.stringify({ code, date:Date.now() })); }catch(e){} }
  return ytRegion;
}
ytDetectRegion();                              // lancé dès le chargement, en arrière-plan
function ytPlayable(v){
  const s = v.status || {}, c = v.contentDetails || {}, rr = c.regionRestriction;
  if(s.embeddable === false || s.privacyStatus === 'private') return false;
  if(s.uploadStatus && s.uploadStatus !== 'processed') return false;
  if(rr && ytRegion){
    if(rr.blocked && rr.blocked.includes(ytRegion)) return false;
    if(rr.allowed && !rr.allowed.includes(ytRegion)) return false;
  }
  if(c.contentRating && c.contentRating.ytRating === 'ytAgeRestricted') return false;
  return true;
}
let ytQueue = [];   // identifiants proposés, dans l'ordre

/* Test de lecture : un lecteur caché essaie la vidéo, une erreur (100/101/150/153…) la fait écarter */
const probeBox = document.createElement('div');
probeBox.style.cssText = 'position:fixed;left:-9999px;top:0;width:200px;height:200px;overflow:hidden;opacity:0;pointer-events:none';
document.body.appendChild(probeBox);

function ytProbe(id){
  return new Promise(async ok => {
    try{ await loadYtApi(); }catch(e){ ok(true); return; }      // test impossible : on garde la vidéo
    const holder = document.createElement('div'); probeBox.appendChild(holder);
    let done = false, p = null, tm = null;
    const end = r => { if(done) return; done = true; clearTimeout(tm); try{ p && p.destroy(); }catch(e){} holder.remove(); ok(r); };
    tm = setTimeout(() => end(true), 7000);                     // aucune réponse : on garde la vidéo
    try{
      p = new YT.Player(holder, { videoId:id, width:200, height:200,
        playerVars:{ playsinline:1, ...(location.protocol.startsWith('http') ? { origin:location.origin } : {}) },
        events:{
          onReady:() => setTimeout(() => end(true), 1500),      // pas d'erreur 1,5 s après le chargement : lisible
          onError:e => { console.log('[YT] écartée', id, 'code', e.data); end(false); }
        } });
    }catch(e){ end(true); }
  });
}
let ytMode = 'all';   // all = recherche telle quelle, orig = sans karaoké, karaoke = karaoké uniquement
$('#yt-mode').addEventListener('click', e => {
  const b = e.target.closest('[data-mode]'); if(!b) return;
  ytMode = b.dataset.mode;
  $$('#yt-mode .chip').forEach(x => x.classList.toggle('active', x === b));
  const q = $('#yt-q').value.trim();
  if(q && !ytExtraire(q)) ytSearch();      // relance la recherche avec le nouveau mode
});
let ytSearchToken = 0;
const ytItem = v => '<li><button class="yt-item" data-id="'+v.id+'"><img src="'+v.snippet.thumbnails.default.url+'" alt=""><span><b>'+
  escapeHtml(decodeHtml(v.snippet.title))+'</b><small>'+escapeHtml(decodeHtml(v.snippet.channelTitle))+'</small></span></button></li>';

async function ytSearch(){
  const q = $('#yt-q').value.trim();
  if(!q){ toast(t('k.ytSaisir')); return; }
  const id = ytExtraire(q);
  if(id){ pickVideo(id); return; }
  const token = ++ytSearchToken, list = $('#yt-resultats');
  try{
    await ytDetectRegion();
    const veutKaraoke = /karaok|instrumental/i.test(q);
    const kw = veutKaraoke ? '' : ytMode === 'karaoke' ? ' karaoke' : ytMode === 'orig' ? ' -karaoke -instrumental -"backing track"' : '';
    const s = await ytApiGet('search', { part:'id', type:'video', maxResults:'25', videoEmbeddable:'true',
      videoSyndicated:'true', ...(ytRegion ? { regionCode:ytRegion } : {}), q:q+kw });
    const ids = (s.items||[]).map(v => v.id.videoId).filter(Boolean);
    if(!ids.length){ list.innerHTML = ''; toast(t('k.ytAucune')); return; }
    const d = await ytApiGet('videos', { part:'snippet,status,contentDetails', id:ids.join(',') });
    const cand = (d.items||[]).filter(ytPlayable).slice(0, 16);
    if(token !== ytSearchToken) return;

    list.innerHTML = '<li class="muted" id="yt-verif" style="padding:8px 0">'+t('k.ytVerif')+'</li>';
    let next = 0; const found = [], html = [];
    const worker = async () => {
      while(token === ytSearchToken && found.length < 8 && next < cand.length){
        const v = cand[next++];
        if(!(await ytProbe(v.id))) continue;
        if(token !== ytSearchToken || found.length >= 8) return;
        found.push(v.id); html.push(ytItem(v));
        ytQueue = found.slice(); lastResults = html.join('');
        const el = $('#yt-verif'); if(el) el.insertAdjacentHTML('beforebegin', ytItem(v));
      }
    };
    await Promise.all([worker(), worker(), worker()]);          // 3 tests en parallèle
    if(token !== ytSearchToken) return;
    const el = $('#yt-verif'); if(el) el.remove();
    if(!found.length) toast(t('k.ytAucune'));
  }catch(e){ console.error('[YT]', e); toast(e.message); }
}
$('#yt-chercher').addEventListener('click', ytSearch);
$('#yt-q').addEventListener('keydown', e => { if(e.key==='Enter') ytSearch(); });
$('#yt-resultats').addEventListener('click', e => {
  const b = e.target.closest('[data-id]'); if(!b) return;
  ytSearchToken++;
  $('#yt-resultats').innerHTML = ''; pickVideo(b.dataset.id);
  lastResults = $('#yt-resultats').innerHTML;
});
const cleanTitle = s => decodeHtml(s)
  .replace(/[\(\[\{][^\)\]\}]*[\)\]\}]/g, ' ')
  .replace(/\b(official|officiel|video|vidéo|audio|lyrics?|paroles|karaok[eé]|instrumental|hd|hq|4k|clip|sing along|backing track)\b/gi, ' ')
  .replace(/\s+/g, ' ').trim();

async function pickVideo(id){
  try{
    await ytDetectRegion();
    const j = await ytApiGet('videos', { part:'snippet,contentDetails,status', id });
    const v = j.items && j.items[0]; if(!v) throw new Error(t('k.ytErreur'));
    if(!ytPlayable(v)) throw new Error(t('k.ytNonLisible'));
    const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(v.contentDetails.duration) || [];
    vidDuration = (+m[1]||0)*3600 + (+m[2]||0)*60 + (+m[3]||0);
    const q = cleanTitle(v.snippet.title);
    musicName = q.slice(0, 50);              // nom par défaut des prises
    $('#ly-q').value = q;
    playVideo(id); findLyrics();
    $('#yt-zone').scrollIntoView({ behavior:'smooth', block:'start' });
  }catch(e){ toast(e.message); }
}

/* Paroles synchronisées (LRCLIB) */
const setLy = txt => { $('#ly-status').textContent = txt; };
function parseLrc(txt){
  const out = [];
  txt.split(/\r?\n/).forEach(l => {
    const ts = [...l.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)]; if(!ts.length) return;
    const text = l.replace(/\[[^\]]*\]/g, '').trim();
    ts.forEach(m => out.push({ t:(+m[1])*60 + parseFloat(m[2]), text }));
  });
  return out.sort((a, b) => a.t - b.t);
}
function showLyrics(){
  $('#lyrics').innerHTML = lyLines.map((l, i) => '<p data-i="'+i+'">'+(escapeHtml(l.text) || '♪')+'</p>').join('');
  lyIdx = -1; $('#lyrics').scrollTop = 0;
}
function updateOffset(){ $('#ly-off').textContent = (lyOffset > 0 ? '+' : '') + fmtSeconds(lyOffset); }
async function findLyrics(next){
  const q = $('#ly-q').value.trim().replace(/[-–—|]/g, ' '); if(!q) return;
  setLy(t('ly.recherche'));
  try{
    if(!next){
      const arr = await (await fetch('https://lrclib.net/api/search?q='+encodeURIComponent(q))).json();
      lyCand = (Array.isArray(arr) ? arr : []).filter(x => x.syncedLyrics);
      if(vidDuration) lyCand.sort((a, b) => Math.abs(a.duration - vidDuration) - Math.abs(b.duration - vidDuration));
      lyN = 0;
    } else lyN = (lyN + 1) % Math.max(1, lyCand.length);
    const c = lyCand[lyN];
    if(!c){ lyLines = []; showLyrics(); setLy(t('ly.aucune')); return; }
    lyLines = parseLrc(c.syncedLyrics); lyOffset = 0; updateOffset(); showLyrics();
    setLy(c.artistName+' – '+c.trackName+' · '+(lyN+1)+'/'+lyCand.length);
  }catch(e){ setLy(t('ly.erreur')); }
}
$('#ly-chercher').addEventListener('click', () => findLyrics());
$('#ly-q').addEventListener('keydown', e => { if(e.key==='Enter') findLyrics(); });
$('#ly-autre').addEventListener('click', () => { if(lyCand.length) findLyrics(true); });
$('#ly-moins').addEventListener('click', () => { lyOffset = Math.round((lyOffset-0.5)*10)/10; updateOffset(); lyIdx = -1; });
$('#ly-plus').addEventListener('click', () => { lyOffset = Math.round((lyOffset+0.5)*10)/10; updateOffset(); lyIdx = -1; });
$('#lyrics').addEventListener('click', e => {       // toucher une ligne = aller à ce passage
  const p = e.target.closest('p'); if(!p || !ytPlayer) return;
  ytPlayer.seekTo(Math.max(0, lyLines[p.dataset.i].t - lyOffset), true);
});
$('#yt-fermer').addEventListener('click', () => {
  ytCmd('stopVideo'); ytId = null; lyLines = []; $('#lyrics').innerHTML = ''; setLy('');
  $('#yt-zone').classList.add('hidden');
});

/* Synchronisation : ligne courante = dernière dont l'horodatage ≤ temps vidéo (+ décalage) */
setInterval(() => {
  if(!ytPlayer || !ytPlayer.getCurrentTime || !lyLines.length || srcMode !== 'yt') return;
  const pos = ytPlayer.getCurrentTime() + lyOffset;
  let lo = 0, hi = lyLines.length - 1, i = -1;
  while(lo <= hi){ const m = (lo+hi) >> 1; if(lyLines[m].t <= pos){ i = m; lo = m+1; } else hi = m-1; }
  if(i === lyIdx) return;
  lyIdx = i;
  const box = $('#lyrics'), old = box.querySelector('.on');
  if(old) old.classList.remove('on');
  if(i >= 0){
    const p = box.children[i]; p.classList.add('on');
    box.scrollTo({ top: p.offsetTop - box.clientHeight/2 + p.clientHeight/2, behavior:'smooth' });
  }
}, 200);

/* ---------- Voice recordings ---------- */
let rec=null, stream=null, chunks=[], recStart=0, recTimer=null, recStartMusic=0, pendingTake=null, pendingUrl=null;
const MAX_TAKE = 15*60;   // automatic stop after 15 minutes
const extAudio = type => type.includes('mp4') ? 'm4a' : (type.includes('ogg') ? 'ogg' : 'webm');
const fileName = (name,type) => (name||'take').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'').toLowerCase().slice(0,60)+'.'+extAudio(type);

// Files created by the mic don't always report their duration: force the browser to compute it
function fixDuration(a){
  a.addEventListener('loadedmetadata', ()=>{
    if(a.duration===Infinity || isNaN(a.duration)){
      a.currentTime = 1e101;
      a.addEventListener('timeupdate', function resetTime(){ a.removeEventListener('timeupdate', resetTime); a.currentTime = 0; });
    }
  }, {once:true});
}
function download(blob, name){
  const url=URL.createObjectURL(blob), a=document.createElement('a');
  a.href=url; a.download=name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url), 3000);
}
function recButton(enCours){
  const b=$('#karaoke-rec');
  b.textContent = enCours ? t('k.arreter') : t('k.demarrer');
  b.classList.toggle('btn-primary', enCours); b.classList.toggle('btn-slate', !enCours);
}
function micMessage(err){
  const n = err && err.name;
  if(n==='NotAllowedError' || n==='SecurityError') return t('k.microRefuse');
  if(n==='NotFoundError' || n==='OverconstrainedError') return t('k.microAbsent');
  if(n==='NotReadableError') return t('k.microOccupe');
  return t('k.microErreur');
}
function playMusic(){
  if(!$('#karaoke-with').checked) return;
  if(srcMode==='file' && audioKaraoke.src){ recStartMusic=audioKaraoke.currentTime; audioKaraoke.play().catch(()=>{}); }
  else if(srcMode==='yt' && ytId && ytPlayer && ytPlayer.getCurrentTime){ recStartMusic=ytPlayer.getCurrentTime(); ytCmd('playVideo'); }
}
function rewindMusic(){
  if(srcMode==='file' && audioKaraoke.src) audioKaraoke.currentTime=recStartMusic;
  else if(srcMode==='yt' && ytPlayer && ytPlayer.seekTo) ytPlayer.seekTo(recStartMusic, true);
}
async function startTake(){
  if(!navigator.mediaDevices || !window.MediaRecorder){ toast(t('k.indispo')); return; }
  try{ stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}}); }
  catch(err){ alert(micMessage(err)); return; }
  chunks=[];
  let options={};
  for(const ty of ['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus']){ if(MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(ty)){ options={mimeType:ty}; break; } }
  try{ rec=new MediaRecorder(stream, options); }catch(e){ rec=new MediaRecorder(stream); }
  rec.ondataavailable=ev=>{ if(ev.data && ev.data.size) chunks.push(ev.data); };
  rec.onstop=endTake;
  rec.start(1000);
  playMusic();
  recStart=Date.now();
  recButton(true);
  const updateRec=()=>{
    const s=Math.floor((Date.now()-recStart)/1000);
    $('#rec-status').innerHTML='<span class="dot-rec"></span>'+t('k.enCours')+mmss(s);
    if(s>=MAX_TAKE && rec && rec.state==='recording'){ rec.stop(); toast(t('k.auto')); }
  };
  updateRec(); recTimer=setInterval(updateRec,1000);
}
function endTake(){
  clearInterval(recTimer);
  if(stream) stream.getTracks().forEach(tr=>tr.stop());
  if($('#karaoke-with').checked){ audioKaraoke.pause(); ytCmd('pauseVideo'); }
  recButton(false); $('#rec-status').textContent='';
  const type=(rec && rec.mimeType) || 'audio/webm';
  const blob=new Blob(chunks,{type});
  const duration=Math.max(1, Math.round((Date.now()-recStart)/1000));
  if(blob.size < 500){ toast(t('k.tropCourte')); return; }
  const date=new Date().toISOString();
  const base=(musicName ? musicName+' · ' : '')+t('k.priseDu',{date:fmtShort(date)});
  pendingTake={ blob, type, duration, date, nameDefault:base };
  showPending();
}
function showPending(nameEntered){
  const z=$('#karaoke-pending');
  if(pendingUrl){ URL.revokeObjectURL(pendingUrl); pendingUrl=null; }
  if(!pendingTake){ z.innerHTML=''; return; }
  pendingUrl=URL.createObjectURL(pendingTake.blob);
  z.innerHTML='<div class="pending"><b>'+t('k.nouvelle')+mmss(pendingTake.duration)+'</b>'+
    '<audio controls preload="metadata" src="'+pendingUrl+'"></audio>'+
    '<label class="muted" for="karaoke-name">'+t('k.nomPrise')+'</label><input type="text" id="karaoke-name" maxlength="80">'+
    '<div class="row"><button class="btn btn-primary" id="karaoke-keep">'+t('k.garder')+'</button><button class="btn btn-secondary" id="karaoke-redo">'+t('k.refaire')+'</button><button class="btn btn-subtle" id="karaoke-discard">'+t('k.jeter')+'</button></div></div>';
  $('#karaoke-name').value = nameEntered!==undefined ? nameEntered : pendingTake.nameDefault;
  fixDuration(z.querySelector('audio'));
  $('#karaoke-keep').addEventListener('click', keepTake);
  $('#karaoke-redo').addEventListener('click', ()=>{ pendingTake=null; showPending(); rewindMusic(); startTake(); });
  $('#karaoke-discard').addEventListener('click', ()=>{ if(!confirm(t('k.confirmJeter'))) return; pendingTake=null; showPending(); });
}
async function keepTake(){
  const p=pendingTake; if(!p) return;
  const name=($('#karaoke-name').value.trim() || p.nameDefault).slice(0,80);
  const take={ id:newId(), date:p.date, name, duration:p.duration, type:p.type, size:p.blob.size, blob:p.blob, song:musicName||null, source:'karaoke' };
  try{
    await DataStore.add('recordings', take);
    pendingTake=null; showPending();
    toast(t('k.gardee'));
    renderRecordings();
  }catch(e){
    console.warn(e);
    alert(DataStore.mode!=='indexeddb' ? t('k.erreurAppareil') : t('k.erreurPlein'));
  }
}
$('#karaoke-rec').addEventListener('click', ()=>{
  if(rec && rec.state==='recording'){ rec.stop(); return; }
  if(pendingTake && !confirm(t('k.confirmRemplacer'))) return;
  pendingTake=null; showPending();
  startTake();
});

/* ---------- My recordings: list ---------- */
let takes=[], urlsList=[], selection=[];
async function renderRecordings(){
  urlsList.forEach(u=>URL.revokeObjectURL(u)); urlsList=[];
  try{ takes=(await DataStore.readCollection('recordings')).sort((a,b)=>new Date(b.date)-new Date(a.date)); }catch(e){ takes=[]; }
  selection=selection.filter(id=>takes.some(p=>p.id===id));
  const total=takes.reduce((s,p)=>s+(p.size||0),0);
  $('#karaoke-summary').textContent = takes.length
    ? t('k.resume',{n:takes.length, size:fmtMb(total)})
    : (DataStore.mode==='indexeddb' ? t('k.vide') : t('k.videIndispo'));
  $('#karaoke-list').innerHTML = takes.map(p=>{
    const url=URL.createObjectURL(p.blob); urlsList.push(url);
    return '<li class="take" data-id="'+p.id+'">'+
      '<div class="take-head">'+(takes.length>1?'<input type="checkbox" class="take-compare" aria-label="'+t('k.comparer')+'"'+(selection.includes(p.id)?' checked':'')+'>':'')+
      '<div class="take-info"><b>'+escapeHtml(p.name)+'</b><small>'+fmtShort(p.date)+' · '+mmss(p.duration)+' · '+fmtMb(p.size||0)+'</small></div></div>'+
      '<audio controls preload="metadata" src="'+url+'"></audio>'+
      '<div class="take-actions"><button data-action="rename">'+t('k.renommer')+'</button><button data-action="download">'+t('k.telecharger')+'</button><button data-action="remove">'+t('k.supprimer')+'</button></div></li>';
  }).join('');
  $$('#karaoke-list audio').forEach(fixDuration);
  updateComparison();
}
// Only one playback at a time
document.addEventListener('play', e=>{ $$('#karaoke-list audio, #karaoke-pending audio').forEach(a=>{ if(a!==e.target) a.pause(); }); if(e.target!==audioKaraoke && e.target.closest && e.target.closest('#karaoke-list,#karaoke-pending')) stopComparison(); }, true);

$('#karaoke-list').addEventListener('click', async e=>{
  const b=e.target.closest('[data-action]'); if(!b) return;
  const p=takes.find(x=>x.id===b.closest('.take').dataset.id); if(!p) return;
  if(b.dataset.action==='rename'){
    const name=prompt(t('k.promptNom'), p.name);
    if(name===null || !name.trim()) return;
    p.name=name.trim().slice(0,80);
    await DataStore.add('recordings', p); toast(t('k.renommee')); renderRecordings();
  }
  if(b.dataset.action==='download') download(p.blob, fileName(p.name, p.type||'audio/webm'));
  if(b.dataset.action==='remove'){
    if(!confirm(t('k.confirmSuppr',{name:p.name}))) return;
    await DataStore.remove('recordings', p.id); toast(t('k.supprimee')); renderRecordings();
  }
});
$('#karaoke-list').addEventListener('change', e=>{
  if(!e.target.classList.contains('take-compare')) return;
  const id=e.target.closest('.take').dataset.id;
  if(e.target.checked){ selection.push(id); if(selection.length>2) selection.shift(); }
  else selection=selection.filter(x=>x!==id);
  $$('#karaoke-list .take').forEach(li=>{ const c=li.querySelector('.take-compare'); if(c) c.checked=selection.includes(li.dataset.id); });
  updateComparison();
});

/* ---------- Compare two takes (A/B switch at the same position) ---------- */
const compareA=new Audio(), compareB=new Audio();
let compareActif='a', compareUrls=[], compareIds='', compareDuration=0, compareRaf=null, compareGlide=false;
function stopComparison(){ compareA.pause(); compareB.pause(); cancelAnimationFrame(compareRaf); $('#compare-play').textContent=t('k.ecouter'); }
function updateComparison(){
  const z=$('#karaoke-compare');
  if(selection.length!==2){ stopComparison(); z.classList.add('hidden'); compareIds=''; return; }
  // A = oldest, B = most recent
  const [pa,pb]=selection.map(id=>takes.find(p=>p.id===id)).sort((x,y)=>new Date(x.date)-new Date(y.date));
  z.classList.remove('hidden');
  const ids=pa.id+'|'+pb.id;
  $('#compare-a').innerHTML='<span class="compare-letter">A</span><b>'+escapeHtml(pa.name)+'</b><small>'+fmtShort(pa.date)+' · '+mmss(pa.duration)+'</small>';
  $('#compare-b').innerHTML='<span class="compare-letter">B</span><b>'+escapeHtml(pb.name)+'</b><small>'+fmtShort(pb.date)+' · '+mmss(pb.duration)+'</small>';
  if(ids===compareIds) return;
  compareIds=ids; stopComparison();
  compareUrls.forEach(u=>URL.revokeObjectURL(u));
  compareUrls=[URL.createObjectURL(pa.blob), URL.createObjectURL(pb.blob)];
  compareA.src=compareUrls[0]; compareB.src=compareUrls[1]; fixDuration(compareA); fixDuration(compareB);
  compareDuration=Math.max(pa.duration,pb.duration);
  $('#compare-total').textContent=mmss(compareDuration);
  chooseSide('a', false); $('#compare-pos').value=0; $('#compare-time').textContent='0:00';
}
const player = c => c==='a' ? compareA : compareB;
function chooseSide(c, keepPosition){
  const old=player(compareActif), incoming=player(c), wasPlaying=!old.paused;
  if(keepPosition && c!==compareActif){ const time=old.currentTime; old.pause(); try{ incoming.currentTime=time; }catch(e){} if(wasPlaying) incoming.play().catch(()=>{}); }
  compareActif=c;
  $('#compare-a').classList.toggle('actif', c==='a'); $('#compare-b').classList.toggle('actif', c==='b');
  $('#compare-switch').textContent=t('k.passerA',{c: c==='a'?'B':'A'});
}
function trackComparison(){
  const a=player(compareActif);
  if(!compareGlide){ $('#compare-pos').value=Math.round(Math.min(1, a.currentTime/(compareDuration||1))*1000); $('#compare-time').textContent=mmss(Math.floor(a.currentTime)); }
  if(!a.paused) compareRaf=requestAnimationFrame(trackComparison);
}
[compareA,compareB].forEach(a=>a.addEventListener('ended', ()=>{ if(a===player(compareActif)) stopComparison(); }));
$('#compare-play').addEventListener('click', ()=>{
  const a=player(compareActif);
  if(a.paused){ $$('#karaoke-list audio, #karaoke-pending audio').forEach(x=>x.pause()); audioKaraoke.pause(); ytCmd('pauseVideo'); a.play().then(()=>{ $('#compare-play').textContent=t('k.pauseBtn'); trackComparison(); }).catch(()=>{}); }
  else stopComparison();
});
$('#compare-switch').addEventListener('click', ()=>{ chooseSide(compareActif==='a'?'b':'a', true); });
$$('.compare-col').forEach(c=>c.addEventListener('click', ()=>chooseSide(c.dataset.side, true)));
$('#compare-pos').addEventListener('input', e=>{ compareGlide=true; $('#compare-time').textContent=mmss(Math.floor(e.target.value/1000*compareDuration)); });
$('#compare-pos').addEventListener('change', e=>{ compareGlide=false; const time=e.target.value/1000*compareDuration; [compareA,compareB].forEach(a=>{ try{ a.currentTime=Math.min(time, Math.max(0,(a.duration&&isFinite(a.duration)?a.duration:time)-0.05)); }catch(err){} }); });
