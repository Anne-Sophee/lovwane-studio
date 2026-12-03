/* ---------- Exercises: pitch check (vocal tuner) ----------
   Depends on: $ (stockage.js), audio() and noteName() (audio.js), language (app).
   Everything lives in an IIFE, so there is no risk of name collisions with other files. */
(function(){
  // <pure>
  const MIN_HZ = 70, MAX_HZ = 1300, THRESHOLD = 0.12;

  // Pitch detection (simplified YIN with parabolic interpolation)
  function detectPitch(buf, sr){
    let sum = 0;
    for(let i=0;i<buf.length;i++) sum += buf[i]*buf[i];
    if(Math.sqrt(sum/buf.length) < 0.01) return null;          // silence
    const W = buf.length >> 1;
    const tauMax = Math.min(W-1, Math.floor(sr/MIN_HZ));
    const tauMin = Math.max(2, Math.floor(sr/MAX_HZ));
    const d = new Float32Array(tauMax+1);
    for(let tau=1; tau<=tauMax; tau++){
      let s = 0;
      for(let i=0;i<W;i++){ const x = buf[i]-buf[i+tau]; s += x*x; }
      d[tau] = s;
    }
    let run = 0; d[0] = 1;
    for(let tau=1; tau<=tauMax; tau++){ run += d[tau]; d[tau] = run>0 ? d[tau]*tau/run : 1; }
    let tau = -1;
    for(let k=tauMin; k<tauMax; k++){
      if(d[k] < THRESHOLD){
        while(k+1 < tauMax && d[k+1] < d[k]) k++;
        tau = k; break;
      }
    }
    if(tau < 0) return null;
    const s0 = d[tau-1], s1 = d[tau], s2 = d[tau+1], den = s0 - 2*s1 + s2;
    const better = den !== 0 ? tau + (s0 - s2)/(2*den) : tau;
    return sr/better;
  }
  const toMidi = f => 69 + 12*Math.log2(f/440);
  function medianOf(a){
    const s = [...a].sort((x,y)=>x-y), m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m-1]+s[m])/2;
  }
  // </pure>

  /* ----- UI texts (FR / EN) ----- */
  const TEXT = {
    fr:{
      title:'🎯 Justesse',
      help:"Chantez une note tenue : l'application affiche la note entendue et l'écart avec la note la plus proche. Le micro n'est actif que pendant l'écoute ; rien n'est enregistré ni envoyé. Avec de la musique ou le piano, utilisez des écouteurs.",
      start:"Démarrer l'écoute", stop:"Arrêter l'écoute",
      listening:'À l’écoute… chantez une note tenue',
      inTune:'Juste', flat:'Un peu bas', sharp:'Un peu haut',
      denied:'Accès au micro refusé. Autorisez-le dans les réglages du navigateur.',
      noMic:'Micro indisponible sur cet appareil.'
    },
    en:{
      title:'🎯 Pitch check',
      help:'Sing a held note: the app shows the note it hears and how far you are from the nearest note. The microphone is only on while listening; nothing is recorded or sent. If music or the piano is playing, use headphones.',
      start:'Start listening', stop:'Stop listening',
      listening:'Listening… sing a held note',
      inTune:'In tune', flat:'A little flat', sharp:'A little sharp',
      denied:'Microphone access denied. Allow it in your browser settings.',
      noMic:'Microphone not available on this device.'
    }
  };
  const tx = k => (TEXT[language] || TEXT.fr)[k];

  const el = {
    title:$('#pitch-title'), help:$('#pitch-help'), btn:$('#pitch-btn'),
    note:$('#pitch-note'), hz:$('#pitch-hz'), needle:$('#pitch-needle'),
    cents:$('#pitch-cents'), status:$('#pitch-status')
  };
  if(!el.btn) return;   // the card is not in the page

  const IN_TUNE_CENTS = 25;   // tolerance for "in tune"
  let run = null, starting = false;

  function render(m){
    if(m === null){
      el.note.textContent = '…'; el.hz.textContent = ''; el.cents.textContent = '';
      el.needle.className = 'pitch-needle idle'; el.needle.style.left = '50%';
      el.status.className = 'pitch-status';
      el.status.textContent = run ? tx('listening') : '';
      return;
    }
    const n = Math.round(m), off = m - n, cents = Math.round(off*100);
    const ok = Math.abs(cents) <= IN_TUNE_CENTS;
    el.note.textContent = noteName(n);
    el.hz.textContent = Math.round(440*Math.pow(2,(m-69)/12)) + ' Hz';
    el.cents.textContent = (cents>0 ? '+' : cents<0 ? '−' : '±') + Math.abs(cents) + ' cents';
    el.needle.className = 'pitch-needle' + (ok ? ' ok' : '');
    el.needle.style.left = (50 + Math.max(-0.5, Math.min(0.5, off))*100) + '%';
    el.status.className = 'pitch-status' + (ok ? ' ok' : '');
    el.status.textContent = ok ? tx('inTune') : (cents < 0 ? tx('flat') : tx('sharp'));
  }
  function updateButton(){
    el.btn.textContent = run ? tx('stop') : tx('start');
    el.btn.classList.toggle('btn-slate', !!run);
    el.btn.classList.toggle('btn-primary', !run);
  }
  function showMessage(text){ el.status.className = 'pitch-status'; el.status.textContent = text; }

  async function start(){
    if(run || starting) return;
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ showMessage(tx('noMic')); return; }
    starting = true;
    let stream;
    try{
      stream = await navigator.mediaDevices.getUserMedia({ audio:{ echoCancellation:false, noiseSuppression:false, autoGainControl:false } });
    }catch(e){
      starting = false;
      showMessage(tx(e && e.name === 'NotAllowedError' ? 'denied' : 'noMic'));
      return;
    }
    starting = false;
    const c = audio();                                   // shared audio context (never close it here)
    const analyser = c.createAnalyser(); analyser.fftSize = 2048;
    const source = c.createMediaStreamSource(stream);
    source.connect(analyser);                            // not connected to the speakers: no feedback
    const buf = new Float32Array(analyser.fftSize);
    run = { stream, source, hist:[], miss:0, last:0, raf:0 };
    updateButton(); render(null);
    const loop = now => {
      if(!run) return;
      run.raf = requestAnimationFrame(loop);
      if(now - run.last < 50) return;                    // ~20 readings per second
      run.last = now;
      analyser.getFloatTimeDomainData(buf);
      const f = detectPitch(buf, c.sampleRate);
      if(f){
        run.miss = 0;
        run.hist.push(toMidi(f)); if(run.hist.length > 7) run.hist.shift();
        render(medianOf(run.hist));                      // smoothing: vibrato no longer makes the display jump
      } else if(++run.miss > 6){                         // ~0.3 s without a voice: back to neutral
        run.hist = []; render(null);
      }
    };
    run.raf = requestAnimationFrame(loop);
  }
  function stop(){
    if(!run) return;
    cancelAnimationFrame(run.raf);
    try{ run.source.disconnect(); }catch(e){}
    run.stream.getTracks().forEach(track => track.stop());
    run = null;
    updateButton(); render(null);
  }

  function updateTexts(){
    el.title.textContent = tx('title');
    el.help.textContent = tx('help');
    updateButton();
    if(!run) render(null);
  }
  window.updatePitchTexts = updateTexts;                 // called from applyLanguage()

  el.btn.addEventListener('click', () => run ? stop() : start());

  // Move the single pitch card into the slot of the current page
  const card = el.btn.closest('.card');
  function placeCard(){
    const page = location.hash.slice(1);
    const slot = document.getElementById('pitch-slot-' + page);
    if(slot && !slot.contains(card)) slot.appendChild(card);
  }
  window.addEventListener('hashchange', () => { stop(); placeCard(); });  // mic off on every page change
  placeCard();   // in case the app opens directly on #warmup
  document.addEventListener('visibilitychange', () => { if(document.hidden) stop(); });

  updateTexts();
})();
