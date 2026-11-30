/* ---------- Tools ---------- */
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const escapeHtml = t => String(t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2,'0');
const dayKey = d => { d = new Date(d); return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); };
const mmss = s => Math.floor(s/60)+':'+pad(Math.max(0,s%60));
let toastTimer = null;
function toast(txt){ const t=$('#toast'); t.textContent=txt; t.classList.add('visible'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.remove('visible'),2600); }

/* =====================================================================
   LANGUAGES (French / English)
   Each UI text has a key. In the HTML:
     data-i18n="key" → replaces the text
     data-i18n-html="key" → replaces the HTML content
     data-i18n-attr="aria-label:key;placeholder:key2" → replaces attributes
   In JavaScript: t('key') or t('key', {variables}).
   ===================================================================== */
const LANGUAGES = ['fr','en'];
const KEY_LANGUAGE = 'lovwane-language';
let language = 'fr';
const LOC = () => language==='en' ? 'en-CA' : 'fr-FR';

const TXT = {
fr:{
  'bv.aria':"Bienvenue", 'bv.titre':"Bienvenue<br>dans votre studio vocal",
  'aria.parametres':"Paramètres",
  'nav.accueil':"Accueil", 'nav.echauffement':"Échauffement", 'nav.exercices':"Exercices", 'nav.karaoke':"Karaoké", 'nav.suivi':"Suivi",
  'acc.bonjour':"Bonjour Anne-Sophie&nbsp;!", 'acc.commencer':"🌬️ Commencer mon échauffement",
  'acc.conseil':"Conseil du jour", 'acc.source':"Source :", 'acc.autreConseil':"Un autre conseil", 'acc.nouvelOnglet':"s'ouvre dans un nouvel onglet",
  'acc.semaine':"Ma semaine", 'acc.seances7':"séances (7 jours)", 'acc.minutes':"minutes chantées",
  'stat.serie':"jours d'affilée", 'stat.tenue':"meilleure note tenue",
  'acc.acces':"Accès rapide",
  'tuile.exercices':"Exercices", 'tuile.exercicesSub':"Piano et chrono", 'tuile.karaoke':"Karaoké", 'tuile.karaokeSub':"M'enregistrer",
  'tuile.journal':"Journal", 'tuile.journalSub':"Mon ressenti", 'tuile.progres':"Progrès", 'tuile.progresSub':"Mes statistiques",
  'acc.objectifs':"Mes objectifs", 'obj.iwal':"Notes tenues, souffle et puissance maîtrisée", 'obj.chandelier':"Bascules poitrine / tête et aigus puissants",
  'obj.tete':"Voix de tête", 'obj.teteSub':"Un son plus net et une cassure plus douce",

  'ech.titre':"Échauffement vocal", 'ech.sousTitre':"Choisissez vos préférences, je compose votre séance.",
  'ech.duree':"⏱️ Durée", 'ech.style':"🎚️ Style", 'ech.etat':"💗 État de ma voix aujourd'hui", 'ech.accomp':"🎹 Accompagnement", 'ech.objectif':"🎯 Objectif",
  'ech.alerteEnrouee':"Voix enrouée : la séance sera très douce, sans aigus ni effort. Arrêtez au moindre inconfort. Si l'enrouement dure plus de deux semaines, consultez un médecin ORL.",
  'ech.creer':"✨ Créer mon échauffement",
  'p.doux':"Doux", 'p.progressif':"Progressif", 'p.energique':"Énergique",
  'p.fatiguee':"Fatiguée", 'p.normale':"Normale", 'p.enforme':"En forme", 'p.enrouee':"Enrouée",
  'p.ecrit':"Instructions écrites", 'p.demo':"Démonstrations sonores", 'p.piano':"Accompagnement au piano",
  'p.complet':"Échauffement complet", 'p.aigus':"Aigus", 'p.tete':"Voix de tête", 'p.transitions':"Transitions", 'p.souffle':"Souffle",

  'ap.titre': v => "Votre échauffement de "+v.n+" min",
  'ap.resume': v => "Style "+v.style+" · "+v.condition+" · "+v.goal+" · "+v.mode+".",
  'ap.alerteEnrouee':"Séance spéciale voix enrouée : uniquement des exercices doux, à faible volume. Arrêtez si la gorge gratte ou fait mal.",
  'ap.alerteFatiguee':"Voix fatiguée : pas d'exercices intenses aujourd'hui, et une tessiture un peu plus basse.",
  'ap.commencer':"▶ Commencer la séance", 'ap.autre':"🔄 Une autre version", 'ap.modifier':"Modifier mes choix",

  'lec.numero': v => "Exercice "+v.i+" / "+v.n, 'lec.reste': v => "reste ≈ "+v.n+" min",
  'lec.enCours':"en cours", 'lec.enPause':"en pause", 'lec.prec':"Précédent", 'lec.suiv':"Suivant", 'lec.arreter':"Arrêter la séance",
  'lec.confirmArret':"Arrêter la séance ? Le temps déjà fait sera enregistré.",
  'lec.pasDeSon':"Pas de son pour cet exercice : suivez simplement les consignes.",
  'lec.lancerAcc':"🎹 Lancer l'accompagnement", 'lec.arreterAcc':"■ Arrêter l'accompagnement", 'lec.relancerAcc':"🎹 Relancer l'accompagnement",
  'lec.demo':"▶ Écouter la démonstration", 'lec.exemple':"▶ Écouter un exemple (facultatif)",
  'lec.depart':"Départ :", 'lec.grave':"Plus grave", 'lec.aigu':"Plus aigu",
  'lec.enregistree': v => "Séance enregistrée ("+v.n+" min)", 'lec.arretee':"Séance arrêtée",

  'fin.bravo':"Bravo Anne-Sophie&nbsp;!", 'fin.conseil':"Buvez un peu d'eau, puis notez votre ressenti : c'est ce qui rend vos progrès visibles.",
  'fin.journal':"📖 Écrire dans mon journal", 'fin.nouveau':"Nouvel échauffement",
  'fin.resume': v => v.n+" minute"+(v.n>1?"s":"")+" d'échauffement · "+v.goal+".",

  'ex.titre':"Exercices", 'ex.sousTitre':"Votre boîte à outils vocale.",
  'ex.note':"🎹 Donner la note", 'ex.noteAide':"Touchez une touche pour entendre la note.",
  'ex.chrono':"⏱️ Chrono des notes tenues", 'ex.chronoAide':"Inspirez, démarrez, tenez une note confortable, arrêtez quand le son faiblit.",
  'ex.demarrer':"Démarrer", 'ex.arreter':"Arrêter", 'ex.aucuneMesure':"Aucune mesure pour le moment.",
  'ex.record': v => "Record : <b>"+v.best+"</b><br>Dernières : "+v.last, 'ex.nouveauRecord':"Nouveau record ! 🌟",
  'ex.biblio':"🎧 Bibliothèque sonore", 'ex.tous':"Tous", 'ex.demoBtn':"▶ Démonstration", 'ex.pianoBtn':"🎹 Au piano",

  'k.titre':"Studio karaoké", 'k.sousTitre':"Chantez sur votre musique et écoutez-vous.",
  'k.musique':"🎶 Ma musique", 'k.musiqueAide':"Choisissez un fichier audio de votre téléphone (version karaoké ou originale).",
  'k.srcFichier':"📁 Fichier du téléphone", 'k.ytErreur':"Vidéo indisponible", 'k.ytHorsLigne':"YouTube inaccessible (connexion ?)",
  'k.ytAucune':"Aucune vidéo lisible trouvée : essayez un autre titre ou ajoutez le nom de l'artiste.", 
  'k.ytNonLisible':"Cette vidéo ne peut pas être lue ici : choisissez-en une autre.", 
  'k.ytBloquee':"Le propriétaire interdit la lecture de cette vidéo ici : choisissez-en une autre.",
  'k.ytModeTous':"Tous", 'k.ytModeOrig':"🎤 Avec voix", 'k.ytModeKaraoke':"🎹 Karaoké",
  'k.ytSuivante':"Vidéo bloquée par son propriétaire : essai de la suivante…",
  'k.ytVerif':"Vérification des vidéos lisibles…",
  'k.ytAide':"Cherchez une chanson ou collez un lien YouTube, puis touchez une vidéo : les paroles défilent en rythme quand elles sont disponibles.",
  'k.ytPlaceholder':"Titre de la chanson ou lien YouTube", 'k.ytSaisir':"Écrivez le titre d'une chanson ou collez un lien",
  'ly.placeholder':"Artiste - Titre", 'ly.chercher':"Paroles", 'ly.autre':"↻ Autres paroles", 'ly.decalage':"Décalage (+ : paroles plus tôt)",
  'ly.recherche':"Recherche des paroles…", 'ly.aucune':"Aucune parole synchronisée trouvée : corrigez « Artiste - Titre » puis touchez Paroles.", 'ly.erreur':"Paroles indisponibles (connexion ?)",  'k.vitesse':"Vitesse :", 'k.vitesseAide':"(pour apprendre un passage)", 'k.chargee': v => "Musique chargée : "+v.name,
  'k.rec':"🎙️ M'enregistrer",
  'k.recAide':"Avec des écouteurs, seule votre voix est enregistrée. Sans écouteurs, la musique s'entend aussi. Le micro n'est utilisé que pendant l'enregistrement, et vos prises restent sur ce téléphone.",
  'k.avec':"Lancer la musique en même temps",
  'k.demarrer':"● Démarrer l'enregistrement", 'k.arreter':"■ Arrêter l'enregistrement", 'k.enCours':"Enregistrement… ",
  'k.auto':"Arrêt automatique après 15 minutes", 'k.indispo':"Enregistrement non disponible sur cet appareil",
  'k.microRefuse':"Micro refusé : autorisez-le dans les réglages de l'application ou du navigateur.",
  'k.microAbsent':"Aucun micro détecté sur cet appareil.", 'k.microOccupe':"Le micro est déjà utilisé par une autre application.", 'k.microErreur':"Impossible d'accéder au micro.",
  'k.tropCourte':"Prise trop courte, rien n'a été enregistré", 'k.priseDu': v => "Prise du "+v.date,
  'k.nouvelle':"Nouvelle prise · ", 'k.nomPrise':"Nom de la prise", 'k.garder':"💾 Garder", 'k.refaire':"↺ Refaire", 'k.jeter':"Supprimer",
  'k.confirmJeter':"Supprimer cette prise sans la garder ?", 'k.gardee':"Prise gardée 💾",
  'k.erreurAppareil':"Cet appareil ne permet pas de garder les prises. Vous pouvez la télécharger avec le menu ⋮ du lecteur.",
  'k.erreurPlein':"La prise n'a pas pu être gardée : l'espace de stockage est peut-être plein.",
  'k.confirmRemplacer':"La prise précédente n'a pas été gardée. La remplacer par une nouvelle ?",
  'k.mesPrises':"🎧 Mes enregistrements",
  'k.resume': v => v.n+" prise"+(v.n>1?"s":"")+" · "+v.size+(v.n>1?" · cochez deux prises pour les comparer":""),
  'k.vide':"Aucune prise gardée pour le moment. Enregistrez-vous puis touchez « Garder ».", 'k.videIndispo':"Cet appareil ne permet pas de garder les prises.",
  'k.comparer':"Comparer", 'k.renommer':"✏️ Renommer", 'k.telecharger':"⬇ Télécharger", 'k.supprimer':"🗑 Supprimer",
  'k.promptNom':"Nouveau nom de la prise :", 'k.renommee':"Prise renommée", 'k.confirmSuppr': v => "Supprimer définitivement « "+v.name+" » ?", 'k.supprimee':"Prise supprimée",
  'k.compTitre':"⚖️ Comparer deux prises", 'k.ecouter':"▶ Écouter", 'k.pauseBtn':"⏸ Pause", 'k.passerA': v => "⇄ Passer à "+v.c,
  'k.compAstuce':"Astuce : basculez pendant l'écoute pour entendre le même passage dans les deux prises.",
  'k.iwalAstuces':"<li>L'introduction se chante doucement et sans accompagnement : travaillez la stabilité avec la « messa di voce ».</li><li>Les phrases sont longues : préparez-les avec la respiration 4 – 4 – 6 et le « sss » régulier.</li><li>Le dernier refrain monte d'un ton et devient puissant : chantez-le seulement après un échauffement complet, d'abord à mi-voix.</li><li>Commencez avec une version karaoké plus grave (−2 ou −3 demi-tons), puis remontez peu à peu.</li>",
  'k.chandAstuces':"<li>Le refrain alterne voix de poitrine puissante et bascules rapides vers la voix de tête : c'est précisément votre zone de cassure.</li><li>Les exercices « Octave sur gué » et « Sirène sur ng » rendent ces bascules volontaires et contrôlées.</li><li>Ce refrain fatigue vite : limitez-vous à deux ou trois passages par séance.</li><li>Hydratez-vous et arrêtez au moindre enrouement.</li>",

  'sv.titre':"Journal & progrès", 'sv.sousTitre':"Votre voix, jour après jour.",
  'sv.seances':"séances au total", 'sv.minutes':"minutes au total", 'sv.7jours':"Mes 7 derniers jours",
  'sv.ecrire':"📖 Écrire dans mon journal", 'sv.comment':"Comment était ma voix ?",
  'r.1':"😣 Difficile", 'r.2':"🙁 Moyenne", 'r.3':"😐 Correcte", 'r.4':"🙂 Bonne", 'r.5':"😍 Excellente",
  'sv.placeholder':"Ce que j'ai travaillé, ce qui était facile ou difficile…", 'sv.ajouter':"Ajouter au journal",
  'sv.choisir':"Choisissez un ressenti ou écrivez une note", 'sv.ajoute':"Ajouté à votre journal 💜",
  'sv.histo':"Historique", 'sv.echauffement': v => "🌬️ Échauffement · "+v.n+" min", 'sv.interrompu':" · interrompu", 'sv.note':"Note",
  'sv.vide':"Votre historique apparaîtra ici après votre premier échauffement ou votre première note.",
  'sv.supprAria':"Supprimer", 'sv.confirmSuppr':"Supprimer cet élément ?",

  'pa.titre':"Paramètres", 'pa.sousTitre':"Vos données et votre application.",
  'pa.langue':"Langue", 'pa.langueAide':"Choisissez la langue de l'application.", 'pa.langueChangee':"Langue : français",
  'pa.donnees':"Mes données", 'pa.confiance':"🔒 Toutes vos données restent sur ce téléphone. Rien n'est envoyé sur Internet, sauf si vous utilisez YouTube ou les paroles dans le Karaoké.",
  'pa.iSeances':"Séances d'échauffement", 'pa.iJournal':"Notes de journal", 'pa.iTenues':"Mesures de notes tenues", 'pa.iPrises':"Enregistrements",
  'pa.iStockage':"Stockage", 'pa.base':"Base de l'appareil", 'pa.secours':"Mode de secours", 'pa.iProtege':"Stockage protégé", 'pa.oui':"Oui", 'pa.pasEncore':"Pas encore", 'pa.iEspace':"Espace utilisé",
  'pa.sauver':"Sauvegarder",
  'pa.sauverAide':"Téléchargez un fichier de sauvegarde et gardez-le en lieu sûr (Google Drive, e-mail…). Il permet de tout retrouver si vous changez de téléphone ou si le navigateur efface ses données. Les enregistrements audio n'y sont pas inclus (ils seraient trop lourds) : téléchargez ceux que vous tenez à garder depuis le Karaoké.",
  'pa.derniere': v => "Dernière sauvegarde : <b>"+v.date+"</b>", 'pa.aucune':"Aucune sauvegarde pour le moment.",
  'pa.exporter':"⬇ Télécharger ma sauvegarde", 'pa.exportee':"Sauvegarde téléchargée 💾",
  'pa.restaurer':"Restaurer", 'pa.restaurerAide':"Choisissez un fichier de sauvegarde Lovwane Studio. Vos données actuelles seront remplacées par celles du fichier.",
  'pa.pasSauvegarde':"Ce fichier n'est pas une sauvegarde Lovwane Studio.", 'pa.tropGros':"Ce fichier est trop volumineux.",
  'pa.confirmRestaurer': v => "Restaurer la sauvegarde"+(v.when?" du "+v.when:"")+" ?\n\nElle contient "+v.s+" séance(s), "+v.j+" note(s) de journal et "+v.m+" mesure(s).\n\nVos données actuelles seront remplacées.",
  'pa.restauree':"Sauvegarde restaurée ✅", 'pa.illisible':"Ce fichier est illisible : ce n'est pas une sauvegarde Lovwane Studio.",
  'pa.supprTitre':"Supprimer mes données",
  'pa.supprAide':"Efface définitivement de ce téléphone vos séances, votre journal, vos mesures, vos enregistrements et vos préférences.",
  'pa.supprBtn':"Supprimer toutes mes données",
  'pa.confirmSuppr1':"Supprimer toutes vos données de ce téléphone ?\n\nSéances, journal, mesures, enregistrements et préférences seront effacés.",
  'pa.confirmSuppr2':"Dernière vérification : cette action est définitive. Pensez à télécharger une sauvegarde avant si vous voulez les garder.\n\nSupprimer définitivement ?",
  'pa.supprimees':"Toutes vos données ont été supprimées",
  'pa.version': v => "Lovwane Studio · version "+v.v,

  'date.heure': v => v.d+" à "+v.h, 'unit.ko':"Ko", 'unit.mo':"Mo", 'pct': v => v.n+" %",
  'toast.echecSauvegarde':"Attention : l'enregistrement des données a échoué", 'toast.echecChargement':"Impossible de charger vos données"
},
en:{
  'bv.aria':"Welcome", 'bv.titre':"Welcome<br>to your vocal studio",
  'aria.parametres':"Settings",
  'nav.accueil':"Home", 'nav.echauffement':"Warm-up", 'nav.exercices':"Exercises", 'nav.karaoke':"Karaoke", 'nav.suivi':"Progress",
  'acc.bonjour':"Hello Anne-Sophie!", 'acc.commencer':"🌬️ Start my warm-up",
  'acc.conseil':"Tip of the day", 'acc.source':"Source:", 'acc.autreConseil':"Another tip", 'acc.nouvelOnglet':"opens in a new tab",
  'acc.semaine':"My week", 'acc.seances7':"sessions (7 days)", 'acc.minutes':"minutes sung",
  'stat.serie':"day streak", 'stat.tenue':"longest held note",
  'acc.acces':"Quick access",
  'tuile.exercices':"Exercises", 'tuile.exercicesSub':"Piano & timer", 'tuile.karaoke':"Karaoke", 'tuile.karaokeSub':"Record myself",
  'tuile.journal':"Journal", 'tuile.journalSub':"How I feel", 'tuile.progres':"Progress", 'tuile.progresSub':"My stats",
  'acc.objectifs':"My goals", 'obj.iwal':"Held notes, breath and controlled power", 'obj.chandelier':"Chest / head switches and powerful high notes",
  'obj.tete':"Head voice", 'obj.teteSub':"A clearer tone and a smoother break",

  'ech.titre':"Vocal warm-up", 'ech.sousTitre':"Choose your preferences and I'll build your session.",
  'ech.duree':"⏱️ Length", 'ech.style':"🎚️ Style", 'ech.etat':"💗 How my voice feels today", 'ech.accomp':"🎹 Accompaniment", 'ech.objectif':"🎯 Goal",
  'ech.alerteEnrouee':"Hoarse voice: the session will be very gentle, with no high notes or strain. Stop at the slightest discomfort. If hoarseness lasts more than two weeks, see an ENT doctor.",
  'ech.creer':"✨ Create my warm-up",
  'p.doux':"Gentle", 'p.progressif':"Progressive", 'p.energique':"Energetic",
  'p.fatiguee':"Tired", 'p.normale':"Normal", 'p.enforme':"Great", 'p.enrouee':"Hoarse",
  'p.ecrit':"Written instructions", 'p.demo':"Audio demos", 'p.piano':"Piano accompaniment",
  'p.complet':"Full warm-up", 'p.aigus':"High notes", 'p.tete':"Head voice", 'p.transitions':"Transitions", 'p.souffle':"Breath",

  'ap.titre': v => "Your "+v.n+"-minute warm-up",
  'ap.resume': v => v.style.charAt(0).toUpperCase()+v.style.slice(1)+" style · "+v.condition+" · "+v.goal+" · "+v.mode+".",
  'ap.alerteEnrouee':"Special hoarse-voice session: gentle exercises only, at low volume. Stop if your throat feels scratchy or sore.",
  'ap.alerteFatiguee':"Tired voice: no intense exercises today, and a slightly lower range.",
  'ap.commencer':"▶ Start the session", 'ap.autre':"🔄 Another version", 'ap.modifier':"Change my choices",

  'lec.numero': v => "Exercise "+v.i+" / "+v.n, 'lec.reste': v => "≈ "+v.n+" min left",
  'lec.enCours':"running", 'lec.enPause':"paused", 'lec.prec':"Previous", 'lec.suiv':"Next", 'lec.arreter':"Stop the session",
  'lec.confirmArret':"Stop the session? The time already done will be saved.",
  'lec.pasDeSon':"No sound for this exercise: just follow the instructions.",
  'lec.lancerAcc':"🎹 Start accompaniment", 'lec.arreterAcc':"■ Stop accompaniment", 'lec.relancerAcc':"🎹 Restart accompaniment",
  'lec.demo':"▶ Play the demo", 'lec.exemple':"▶ Play an example (optional)",
  'lec.depart':"Start:", 'lec.grave':"Lower", 'lec.aigu':"Higher",
  'lec.enregistree': v => "Session saved ("+v.n+" min)", 'lec.arretee':"Session stopped",

  'fin.bravo':"Well done Anne-Sophie!", 'fin.conseil':"Drink some water, then note how you feel: that's what makes your progress visible.",
  'fin.journal':"📖 Write in my journal", 'fin.nouveau':"New warm-up",
  'fin.resume': v => v.n+" minute"+(v.n>1?"s":"")+" of warm-up · "+v.goal+".",

  'ex.titre':"Exercises", 'ex.sousTitre':"Your vocal toolbox.",
  'ex.note':"🎹 Find the note", 'ex.noteAide':"Tap a key to hear the note.",
  'ex.chrono':"⏱️ Held-note timer", 'ex.chronoAide':"Breathe in, start, hold a comfortable note, stop when the sound fades.",
  'ex.demarrer':"Start", 'ex.arreter':"Stop", 'ex.aucuneMesure':"No measurements yet.",
  'ex.record': v => "Best: <b>"+v.best+"</b><br>Latest: "+v.last, 'ex.nouveauRecord':"New record! 🌟",
  'ex.biblio':"🎧 Sound library", 'ex.tous':"All", 'ex.demoBtn':"▶ Demo", 'ex.pianoBtn':"🎹 On piano",

  'k.titre':"Karaoke studio", 'k.sousTitre':"Sing along to your music and listen back.",
  'k.musique':"🎶 My music", 'k.musiqueAide':"Choose an audio file from your phone (karaoke or original version).",
  'k.srcFichier':"📁 File from my phone", 'k.ytErreur':"Video unavailable", 'k.ytHorsLigne':"Can't reach YouTube (connection?)", 
  'k.ytAucune':"No playable video found: try another title or add the artist's name.", 
  'k.ytNonLisible':"This video can't be played here: pick another one.",
  'k.ytBloquee':"The owner doesn't allow this video to play here: pick another one.",
  'k.ytModeTous':"All", 'k.ytModeOrig':"🎤 With vocals", 'k.ytModeKaraoke':"🎹 Karaoke",
  'k.ytSuivante':"Video blocked by its owner: trying the next one…",
  'k.ytVerif':"Checking which videos can be played…",
  'k.ytAide':"Search for a song or paste a YouTube link, then tap a video: lyrics scroll in time when available.",
  'k.ytPlaceholder':"Song title or YouTube link", 'k.ytSaisir':"Type a song title or paste a link",
  'ly.placeholder':"Artist - Title", 'ly.chercher':"Lyrics", 'ly.autre':"↻ Other lyrics", 'ly.decalage':"Offset (+ : lyrics earlier)",
  'ly.recherche':"Looking for lyrics…", 'ly.aucune':"No synced lyrics found: fix “Artist - Title” then tap Lyrics.", 'ly.erreur':"Lyrics unavailable (connection?)",  'k.vitesse':"Speed:", 'k.vitesseAide':"(to learn a passage)", 'k.chargee': v => "Music loaded: "+v.name,
  'k.rec':"🎙️ Record myself",
  'k.recAide':"With headphones, only your voice is recorded. Without them, the music is picked up too. The mic is only used while recording, and your takes stay on this phone.",
  'k.avec':"Play the music at the same time",
  'k.demarrer':"● Start recording", 'k.arreter':"■ Stop recording", 'k.enCours':"Recording… ",
  'k.auto':"Stopped automatically after 15 minutes", 'k.indispo':"Recording isn't available on this device",
  'k.microRefuse':"Microphone blocked: allow it in the app or browser settings.",
  'k.microAbsent':"No microphone found on this device.", 'k.microOccupe':"The microphone is already in use by another app.", 'k.microErreur':"Couldn't access the microphone.",
  'k.tropCourte':"Take too short, nothing was recorded", 'k.priseDu': v => "Take from "+v.date,
  'k.nouvelle':"New take · ", 'k.nomPrise':"Take name", 'k.garder':"💾 Keep", 'k.refaire':"↺ Redo", 'k.jeter':"Delete",
  'k.confirmJeter':"Delete this take without keeping it?", 'k.gardee':"Take kept 💾",
  'k.erreurAppareil':"This device can't keep takes. You can download it from the player's ⋮ menu.",
  'k.erreurPlein':"The take couldn't be kept: storage may be full.",
  'k.confirmRemplacer':"The previous take wasn't kept. Replace it with a new one?",
  'k.mesPrises':"🎧 My recordings",
  'k.resume': v => v.n+" take"+(v.n>1?"s":"")+" · "+v.size+(v.n>1?" · tick two takes to compare them":""),
  'k.vide':"No takes kept yet. Record yourself, then tap “Keep”.", 'k.videIndispo':"This device can't keep takes.",
  'k.comparer':"Compare", 'k.renommer':"✏️ Rename", 'k.telecharger':"⬇ Download", 'k.supprimer':"🗑 Delete",
  'k.promptNom':"New name for the take:", 'k.renommee':"Take renamed", 'k.confirmSuppr': v => "Permanently delete “"+v.name+"”?", 'k.supprimee':"Take deleted",
  'k.compTitre':"⚖️ Compare two takes", 'k.ecouter':"▶ Play", 'k.pauseBtn':"⏸ Pause", 'k.passerA': v => "⇄ Switch to "+v.c,
  'k.compAstuce':"Tip: switch while listening to hear the same passage in both takes.",
  'k.iwalAstuces':"<li>The intro is sung softly and unaccompanied: work on stability with “messa di voce”.</li><li>The phrases are long: prepare them with 4 – 4 – 6 breathing and the steady “sss”.</li><li>The last chorus goes up a key and gets powerful: only sing it after a full warm-up, at half voice first.</li><li>Start with a lower karaoke version (−2 or −3 semitones), then work your way back up.</li>",
  'k.chandAstuces':"<li>The chorus alternates powerful chest voice with quick switches into head voice: that's exactly your break zone.</li><li>The “Octave on geh” and “Ng siren” exercises make those switches deliberate and controlled.</li><li>This chorus tires the voice quickly: limit yourself to two or three run-throughs per session.</li><li>Stay hydrated and stop at the first sign of hoarseness.</li>",

  'sv.titre':"Journal & progress", 'sv.sousTitre':"Your voice, day after day.",
  'sv.seances':"total sessions", 'sv.minutes':"total minutes", 'sv.7jours':"My last 7 days",
  'sv.ecrire':"📖 Write in my journal", 'sv.comment':"How was my voice?",
  'r.1':"😣 Hard", 'r.2':"🙁 So-so", 'r.3':"😐 OK", 'r.4':"🙂 Good", 'r.5':"😍 Excellent",
  'sv.placeholder':"What I worked on, what felt easy or hard…", 'sv.ajouter':"Add to journal",
  'sv.choisir':"Pick a feeling or write a note", 'sv.ajoute':"Added to your journal 💜",
  'sv.histo':"History", 'sv.echauffement': v => "🌬️ Warm-up · "+v.n+" min", 'sv.interrompu':" · interrupted", 'sv.note':"Note",
  'sv.vide':"Your history will appear here after your first warm-up or your first note.",
  'sv.supprAria':"Delete", 'sv.confirmSuppr':"Delete this item?",

  'pa.titre':"Settings", 'pa.sousTitre':"Your data and your app.",
  'pa.langue':"Language", 'pa.langueAide':"Choose the app's language.", 'pa.langueChangee':"Language: English",
  'pa.donnees':"My data", 'pa.confiance':"🔒 All your data stays on this phone. Nothing is sent over the internet, unless you use YouTube or lyrics in Karaoke.",
  'pa.iSeances':"Warm-up sessions", 'pa.iJournal':"Journal entries", 'pa.iTenues':"Held-note measurements", 'pa.iPrises':"Recordings",
  'pa.iStockage':"Storage", 'pa.base':"On-device database", 'pa.secours':"Fallback mode", 'pa.iProtege':"Protected storage", 'pa.oui':"Yes", 'pa.pasEncore':"Not yet", 'pa.iEspace':"Space used",
  'pa.sauver':"Back up",
  'pa.sauverAide':"Download a backup file and keep it somewhere safe (Google Drive, email…). It lets you recover everything if you change phones or the browser clears its data. Audio recordings aren't included (they'd be too large): download the ones you want to keep from Karaoke.",
  'pa.derniere': v => "Last backup: <b>"+v.date+"</b>", 'pa.aucune':"No backup yet.",
  'pa.exporter':"⬇ Download my backup", 'pa.exportee':"Backup downloaded 💾",
  'pa.restaurer':"Restore", 'pa.restaurerAide':"Choose a Lovwane Studio backup file. Your current data will be replaced by the file's data.",
  'pa.pasSauvegarde':"This file isn't a Lovwane Studio backup.", 'pa.tropGros':"This file is too large.",
  'pa.confirmRestaurer': v => "Restore the backup"+(v.when?" from "+v.when:"")+"?\n\nIt contains "+v.s+" session(s), "+v.j+" journal entr"+(v.j===1?"y":"ies")+" and "+v.m+" measurement(s).\n\nYour current data will be replaced.",
  'pa.restauree':"Backup restored ✅", 'pa.illisible':"This file can't be read: it isn't a Lovwane Studio backup.",
  'pa.supprTitre':"Delete my data",
  'pa.supprAide':"Permanently erases your sessions, journal, measurements, recordings and preferences from this phone.",
  'pa.supprBtn':"Delete all my data",
  'pa.confirmSuppr1':"Delete all your data from this phone?\n\nSessions, journal, measurements, recordings and preferences will be erased.",
  'pa.confirmSuppr2':"Final check: this can't be undone. Download a backup first if you want to keep them.\n\nDelete permanently?",
  'pa.supprimees':"All your data has been deleted",
  'pa.version': v => "Lovwane Studio · version "+v.v,

  'date.heure': v => v.d+" at "+v.h, 'unit.ko':"KB", 'unit.mo':"MB", 'pct': v => v.n+"%",
  'toast.echecSauvegarde':"Warning: saving your data failed", 'toast.echecChargement':"Couldn't load your data"
}
};

function t(key, v){
  let s = (TXT[language] && TXT[language][key]);
  if(s===undefined) s = TXT.fr[key];
  if(s===undefined) return key;
  return typeof s==='function' ? s(v||{}) : s;
}
function languageLocale(){ try{ const l=localStorage.getItem(KEY_LANGUAGE); return LANGUAGES.includes(l) ? l : null; }catch(e){ return null; } }

/* ---------- Data storage (isolated module) ----------
   All reads and writes go through this module.
   To add online sync later, only this module will need to change. */
const APP_VERSION = '2.3';
const DataStore = (()=>{
  const DB_NAME='lovwane-studio-app', VERSION=1;
  const STORES=['appState','sessions','journal','heldNotes','recordings','analyses','reports','songs'];
  const KEY_LS='lovwane-studio-v2';
  let db=null, mode='indexeddb';
    function open(version){
    return new Promise((ok,ko)=>{
      if(!('indexedDB' in window)) return ko(new Error('IndexedDB indisponible'));
      const req = version ? indexedDB.open(DB_NAME, version) : indexedDB.open(DB_NAME);
      req.onupgradeneeded=()=>{ const d=req.result; STORES.forEach(m=>{ if(!d.objectStoreNames.contains(m)) d.createObjectStore(m,{keyPath:'id'}); }); };
      req.onsuccess=()=>{
        const d=req.result;
        if(STORES.some(m=>!d.objectStoreNames.contains(m))){      // tables manquantes : on monte la version pour les créer
          const v=d.version+1; d.close(); open(v).then(ok,ko);
        } else ok(d);
      };
      req.onerror=()=>ko(req.error);
      req.onblocked=()=>ko(new Error('Base bloquée'));
    });
  }
  function transaction(stores, type, travail){
    return new Promise((ok,ko)=>{
      const t=db.transaction(stores,type); let resultat;
      t.oncomplete=()=>ok(resultat); t.onerror=()=>ko(t.error); t.onabort=()=>ko(t.error);
      resultat=travail(t);
    });
  }
  function request(r){ return new Promise((ok,ko)=>{ r.onsuccess=()=>ok(r.result); r.onerror=()=>ko(r.error); }); }
  async function init(){
    try{ db=await open(); }catch(e){ mode='local'; console.warn('Stockage de secours :', e); }
    try{ if(navigator.storage && navigator.storage.persist && !(await navigator.storage.persisted())) await navigator.storage.persist(); }catch(e){}
    return mode;
  }
  const ready = () => mode==='indexeddb' && db;
  async function readCollection(m){ if(!ready()) return []; return (await request(db.transaction(m).objectStore(m).getAll()))||[]; }
  async function replace(m, list){ if(!ready()) return; await transaction([m],'readwrite',t=>{ const st=t.objectStore(m); st.clear(); list.forEach(x=>st.put(x)); }); }
  async function add(m,obj){ if(!ready()) throw new Error('Stockage indisponible'); await transaction([m],'readwrite',t=>{ t.objectStore(m).put(obj); }); }
  async function remove(m,id){ if(!ready()) return; await transaction([m],'readwrite',t=>{ t.objectStore(m).delete(id); }); }
  async function read(m,id){ if(!ready()) return null; return (await request(db.transaction(m).objectStore(m).get(id)))||null; }
  async function readState(key){ if(!ready()) return null; const r=await request(db.transaction('appState').objectStore('appState').get(key)); return r ? r.value : null; }
  async function writeState(key,value){ if(!ready()) return; await transaction(['appState'],'readwrite',t=>{ t.objectStore('appState').put({id:key, value}); }); }
  async function clearAll(){
    if(ready()) await transaction(STORES,'readwrite',t=>{ STORES.forEach(m=>t.objectStore(m).clear()); });
    try{ localStorage.removeItem(KEY_LS); }catch(e){}
  }
  function readLegacy(){ try{ const t=localStorage.getItem(KEY_LS); return t ? JSON.parse(t) : null; }catch(e){ return null; } }
  function writeLegacy(d){ try{ localStorage.setItem(KEY_LS, JSON.stringify(d)); }catch(e){} }
  async function storageEstimate(){ try{ return await navigator.storage.estimate(); }catch(e){ return null; } }
  async function persistent(){ try{ return await navigator.storage.persisted(); }catch(e){ return false; } }
  return { init, readCollection, replace, add, remove, read, readState, writeState, clearAll, readLegacy, writeLegacy, storageEstimate, persistent, get mode(){ return mode; } };
})();

/* ---------- Application data ---------- */
const COLLECTIONS = ['sessions','journal','heldNotes'];
let data = { sessions:[], journal:[], heldNotes:[], prefs:null };
const newId = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : Date.now().toString(36)+Math.random().toString(36).slice(2,10);
const byDate = (a,b) => new Date(a.date) - new Date(b.date);
function withIds(list){ return (Array.isArray(list)?list:[]).filter(x=>x && typeof x==='object').map(x=>x.id ? x : Object.assign({}, x, {id:newId()})); }

async function writeAll(){
  for(const c of COLLECTIONS) await DataStore.replace(c, data[c]);
  await DataStore.writeState('prefs', data.prefs);
}
async function loadData(){
  await DataStore.init();
  if(DataStore.mode==='indexeddb'){
    const migration = await DataStore.readState('migration');
    if(!migration){
      // First launch of this version: import data from the previous version
      const old = DataStore.readLegacy();
      if(old){ COLLECTIONS.forEach(c=>data[c]=withIds(old[c]).sort(byDate)); data.prefs = old.prefs || null; await writeAll(); }
      await DataStore.writeState('migration', { date:new Date().toISOString(), from: old ? 'legacy version' : 'no data' });
    } else {
      for(const c of COLLECTIONS) data[c] = (await DataStore.readCollection(c)).sort(byDate);
      data.prefs = await DataStore.readState('prefs');
    }
  } else {
    const old = DataStore.readLegacy();
    if(old){ COLLECTIONS.forEach(c=>data[c]=withIds(old[c]).sort(byDate)); data.prefs = old.prefs || null; }
  }
}
let writeQueue = Promise.resolve();
function save(){
  COLLECTIONS.forEach(c=>data[c]=withIds(data[c]));
  DataStore.writeLegacy(data);   // backup copy on the device
  writeQueue = writeQueue.then(writeAll).catch(e=>{ console.warn(e); toast(t('toast.echecSauvegarde')); });
  return writeQueue;
}

/* ---------- Language-dependent formats ---------- */
const fmtSeconds = s => new Intl.NumberFormat(LOC(),{minimumFractionDigits:1,maximumFractionDigits:1}).format(s)+' s';
const fmtMb = o => o < 1024*1024
  ? Math.max(1,Math.round(o/1024))+' '+t('unit.ko')
  : new Intl.NumberFormat(LOC(),{minimumFractionDigits:1,maximumFractionDigits:1}).format(o/1024/1024)+' '+t('unit.mo');
const fmtShort = iso => t('date.heure',{ d:new Date(iso).toLocaleDateString(LOC(),{day:'numeric',month:'short'}), h:new Date(iso).toLocaleTimeString(LOC(),{hour:'2-digit',minute:'2-digit'}) });
const fmtDateTime = iso => t('date.heure',{ d:new Date(iso).toLocaleDateString(LOC(),{day:'numeric',month:'long',year:'numeric'}), h:new Date(iso).toLocaleTimeString(LOC(),{hour:'2-digit',minute:'2-digit'}) });
