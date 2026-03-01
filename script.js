// ─── Stored originals ─────────────────────────────────────────────────────────
const originals = {};
document.querySelectorAll('textarea.code-editor').forEach(ta => { originals[ta.id] = ta.value; });

// ─── Toggle sections ──────────────────────────────────────────────────────────
let openedCards = new Set();
function toggleCard(id) {
  const card = document.getElementById(id);
  const wasOpen = card.classList.contains('open');
  card.classList.toggle('open');
  if (!wasOpen) { openedCards.add(id); updateProgress(); }
}
function updateProgress() {
  const total = 5, done = openedCards.size;
  document.getElementById('progressFill').style.width = Math.round(done/total*100) + '%';
  document.getElementById('progressText').textContent = `${done} / ${total} vus`;
}

// ─── Tab switching ────────────────────────────────────────────────────────────
function switchTab(prefix, lang, btn) {
  const cP = document.getElementById(`${prefix}-c`);
  const oP = document.getElementById(`${prefix}-ocaml`);
  const tabs = document.getElementById(`${prefix}-tabs`).querySelectorAll('.code-tab');
  tabs.forEach(t => t.className = 'code-tab');
  if (lang === 'c') { cP.classList.add('active'); oP.classList.remove('active'); btn.classList.add('active-c'); }
  else { oP.classList.add('active'); cP.classList.remove('active'); btn.classList.add('active-ocaml'); }
}

// ─── Reset / Download ─────────────────────────────────────────────────────────
function resetCode(panelId) {
  const ta = document.getElementById(`${panelId}-editor`);
  if (ta && originals[ta.id]) ta.value = originals[ta.id];
  const out = document.getElementById(`${panelId}-output`);
  if (out) out.classList.remove('visible');
}
function downloadCode(panelId, filename) {
  const ta = document.getElementById(`${panelId}-editor`);
  if (!ta) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ta.value], {type:'text/plain'}));
  a.download = filename; a.click(); URL.revokeObjectURL(a.href);
}

// ─── Simulated outputs ────────────────────────────────────────────────────────
const simOutputs = {
  'ex1-c':      "Cherche 7  → indice 3\nCherche 6  → indice -1\nCherche 13 → indice 6",
  'ex1-ocaml':  "Cherche 7  → indice 3\nCherche 6  → indice -1\nCherche 13 → indice 6",
  'ex2-c':      "Dépile : 30\nDépile : 20\nDépile : 10",
  'ex2-ocaml':  "Dépile : 30\nDépile : 20\nDépile : 10",
  'ex3-c':      "Résultat : 1 2 3 4 5 6 7 8 9",
  'ex3-ocaml':  "Résultat : 1 2 3 4 5 6 7 8 9"
};
function runCode(panelId) {
  const out = document.getElementById(`${panelId}-output`);
  if (!out) return;
  out.classList.add('visible');
  const sim = simOutputs[panelId];
  out.querySelector('.output-content').innerHTML = sim
    ? `<div>${escHtml(sim)}</div>`
    : `<div class="output-info">⚠ Simulez localement avec gcc/ocamlopt.</div>`;
}
function escHtml(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\n/g,'<br>'); }

// ─── Tab key ──────────────────────────────────────────────────────────────────
document.querySelectorAll('textarea.code-editor').forEach(ta => {
  ta.addEventListener('keydown', e => {
    if (e.key === 'Tab') { e.preventDefault(); const s=ta.selectionStart; ta.value=ta.value.slice(0,s)+'  '+ta.value.slice(ta.selectionEnd); ta.selectionStart=ta.selectionEnd=s+2; }
  });
});

// ─── Quiz ──────────────────────────────────────────────────────────────────────
const ALL_QUESTIONS = [
  {
    q: "Que doit toujours préciser une <strong>spécification de fonction</strong> selon le programme MP2I ?",
    opts: [
      {t: "La complexité temporelle dans le pire cas.", ok: false, fb: "Non — la complexité est analysée séparément. La spécification concerne les entrées, sorties et la signature."},
      {t: "La signature : types des paramètres et du retour.", ok: true,  fb: "✓ Exact ! Le programme stipule : « Les signatures des fonctions sont toujours précisées. »"},
      {t: "Un exemple d'appel avec des valeurs concrètes.", ok: false, fb: "Non — un exemple peut aider mais n'est pas requis. La signature est l'élément obligatoire."}
    ]
  },
  {
    q: "Une <strong>précondition</strong> est une propriété qui doit être vraie :",
    opts: [
      {t: "À la sortie de la fonction, sur le résultat retourné.", ok: false, fb: "Non — c'est la définition d'une postcondition."},
      {t: "À l'entrée de la fonction, garantie par l'appelant.", ok: true,  fb: "✓ Correct ! La précondition est une obligation pour celui qui appelle la fonction."},
      {t: "À chaque itération d'une boucle dans la fonction.", ok: false, fb: "Non — c'est la définition d'un invariant de boucle."}
    ]
  },
  {
    q: "Qu'est-ce que la <strong>programmation défensive</strong> ?",
    opts: [
      {t: "Écrire du code uniquement en mode release, sans assertions.", ok: false, fb: "Non — c'est l'opposé : la prog. défensive active les vérifications à l'exécution."},
      {t: "Vérifier activement à l'exécution que les hypothèses sont respectées.", ok: true,  fb: "✓ Exact ! On utilise assert(), des tests de préconditions, des exceptions pour détecter tôt les erreurs."},
      {t: "Utiliser uniquement des fonctions pures sans effets de bord.", ok: false, fb: "Non — c'est le style fonctionnel, pas la programmation défensive."}
    ]
  },
  {
    q: "En C, que se passe-t-il si une assertion échoue (<code>assert(x > 0)</code> avec x = -1) ?",
    opts: [
      {t: "Le programme continue silencieusement.", ok: false, fb: "Non — assert() interrompt le programme avec un message d'erreur indiquant le fichier et la ligne."},
      {t: "Le programme s'arrête immédiatement avec un message d'erreur.", ok: true,  fb: "✓ Correct ! assert() appelle abort() en cas d'échec, ce qui termine le processus."},
      {t: "Une valeur par défaut est utilisée à la place de x.", ok: false, fb: "Non — assert() ne corrige pas la valeur, il stoppe le programme."}
    ]
  },
  {
    q: "Quelle est la différence principale entre le typage de <strong>C</strong> et celui d'<strong>OCaml</strong> ?",
    opts: [
      {t: "C est plus rapide car il ne vérifie pas les types.", ok: false, fb: "Non — la rapidité est liée à la compilation native, pas au typage. OCaml compilé est aussi rapide."},
      {t: "C a un typage faible (conversions implicites) ; OCaml a un typage fort (aucune conversion implicite).", ok: true,  fb: "✓ Exact ! Le programme insiste sur cette différence : typage faible C vs fort OCaml."},
      {t: "OCaml n'a pas de types, tout est dynamique.", ok: false, fb: "Non — OCaml a un système de types très fort, inféré statiquement par le compilateur."}
    ]
  },
  {
    q: "En OCaml, que se passe-t-il si on accède hors des bornes d'un tableau ?",
    opts: [
      {t: "Comportement indéfini, comme en C.", ok: false, fb: "Non — OCaml vérifie les bornes à l'exécution. C est celui qui a des comportements indéfinis."},
      {t: "L'exception <code>Invalid_argument</code> est levée automatiquement.", ok: true,  fb: "✓ Correct ! OCaml protège automatiquement les accès tableaux, contrairement à C."},
      {t: "La valeur 0 est retournée.", ok: false, fb: "Non — OCaml lève une exception, il ne retourne pas de valeur par défaut."}
    ]
  },
  {
    q: "Un bon commentaire dans le code doit :",
    opts: [
      {t: "Répéter ce que fait le code ligne par ligne.", ok: false, fb: "Non — c'est de la paraphrase, explicitement déconseillée par le programme."},
      {t: "Expliquer le <em>pourquoi</em> d'un choix de conception, pas le <em>quoi</em>.", ok: true,  fb: "✓ Exact ! Le programme dit : les commentaires éclairent « en évitant la paraphrase »."},
      {t: "Être aussi long que possible pour maximiser la documentation.", ok: false, fb: "Non — la longueur n'est pas un critère. La pertinence et la clarté le sont."}
    ]
  },
  {
    q: "Un <strong>invariant de boucle</strong> doit satisfaire trois conditions. Laquelle est FAUSSE ?",
    opts: [
      {t: "Il est vrai avant la première itération.", ok: false, fb: "Si — l'initialisation est bien une des trois conditions (vrai avant la boucle)."},
      {t: "Il décroît strictement à chaque itération.", ok: true,  fb: "✓ Correct ! Décroître strictement est la propriété du VARIANT (terminaison), pas de l'invariant. L'invariant est CONSERVÉ."},
      {t: "Il implique la postcondition à la sortie de la boucle.", ok: false, fb: "Si — c'est bien la troisième condition : l'invariant + la négation de la condition de boucle → postcondition."}
    ]
  },
  {
    q: "À quoi sert <code>assert(buf != NULL)</code> après un <code>malloc()</code> en C ?",
    opts: [
      {t: "À allouer de la mémoire supplémentaire si malloc échoue.", ok: false, fb: "Non — assert ne fait rien d'autre que vérifier. Il n'alloue pas de mémoire."},
      {t: "À détecter immédiatement un échec d'allocation mémoire plutôt que de propager silencieusement un pointeur NULL.", ok: true,  fb: "✓ Exact ! malloc retourne NULL en cas d'échec. Sans assert, déréférencer NULL provoque un segfault difficile à localiser."},
      {t: "À libérer automatiquement la mémoire à la fin de la fonction.", ok: false, fb: "Non — la libération se fait avec free(). assert n'affecte pas la gestion mémoire."}
    ]
  },
  {
    q: "Pourquoi le programme dit-il que « les exceptions ne servent pas uniquement à gérer des erreurs » ?",
    opts: [
      {t: "Parce qu'elles peuvent aussi exprimer un flux de contrôle normal — comme signaler la fin d'une itération.", ok: true,  fb: "✓ Correct ! En OCaml notamment, les exceptions sont utilisées pour des flux non-erreur (ex: sortie prématurée d'une recherche)."},
      {t: "Parce qu'elles sont plus rapides que les valeurs de retour.", ok: false, fb: "Non — les exceptions ont un surcoût. Ce n'est pas pour la performance qu'on les utilise ainsi."},
      {t: "Parce qu'elles remplacent entièrement les assertions.", ok: false, fb: "Non — assertions et exceptions sont deux outils complémentaires avec des rôles distincts."}
    ]
  },
  {
    q: "Quelle est la signature OCaml d'une fonction <code>somme</code> qui prend deux entiers et retourne leur somme ?",
    opts: [
      {t: "<code>somme : int * int -> int</code>", ok: false, fb: "Non — cette signature décrit une fonction prenant un couple (tuple). La version curryfiée est différente."},
      {t: "<code>somme : int -> int -> int</code>", ok: true,  fb: "✓ Exact ! En OCaml, les fonctions sont curryfiées par défaut : somme prend un int et retourne une fonction int -> int."},
      {t: "<code>somme : (int, int) -> int</code>", ok: false, fb: "Non — cette notation n'est pas valide en OCaml."}
    ]
  },
  {
    q: "En C, <code>int i = 3.7;</code> provoque :",
    opts: [
      {t: "Une erreur de compilation.", ok: false, fb: "Non — le typage faible de C permet cette conversion implicite sans erreur."},
      {t: "Une troncature silencieuse : i vaut 3.", ok: true,  fb: "✓ Correct ! C effectue la conversion float→int silencieusement (troncature, pas arrondi). C'est un exemple de typage faible."},
      {t: "Un comportement indéfini.", ok: false, fb: "Non — la conversion de float à int en C est définie (troncature), mais elle est silencieuse et peut surprendre."}
    ]
  },
  {
    q: "Quelle différence y a-t-il entre <strong>précondition</strong> et <strong>postcondition</strong> ?",
    opts: [
      {t: "La précondition concerne les entrées, la postcondition concerne la sortie.", ok: true,  fb: "✓ Correct ! La précondition est une obligation de l'appelant sur les entrées ; la postcondition est une garantie de la fonction sur le résultat."},
      {t: "La précondition s'applique aux boucles, la postcondition aux fonctions.", ok: false, fb: "Non — ce sont tous deux des annotations de fonctions. L'invariant s'applique aux boucles."},
      {t: "Elles sont synonymes, utilisées alternativement.", ok: false, fb: "Non — elles ont des rôles distincts et complémentaires."}
    ]
  },
  {
    q: "Pourquoi préfère-t-on <code>m = g + (d - g) / 2</code> à <code>m = (g + d) / 2</code> pour le milieu en dichotomie ?",
    opts: [
      {t: "Pour éviter un débordement entier si g + d dépasse INT_MAX.", ok: true,  fb: "✓ Exact ! Si g et d sont grands, g+d peut dépasser INT_MAX en C (undefined behavior). g + (d-g)/2 est toujours correct."},
      {t: "Pour améliorer la complexité de O(log n) à O(1).", ok: false, fb: "Non — les deux formules donnent le même résultat mathématique, pas de différence de complexité."},
      {t: "Pour éviter une division par zéro.", ok: false, fb: "Non — d ≥ g est garanti par la précondition, donc d - g ≥ 0 et la division par 2 est toujours valide."}
    ]
  },
  {
    q: "Dans une spécification, le commentaire <code>/* incrémente i */</code> sur la ligne <code>i++</code> est :",
    opts: [
      {t: "Un bon commentaire car il explique ce que fait le code.", ok: false, fb: "Non — c'est de la paraphrase. Le programme dit explicitement d'éviter la paraphrase."},
      {t: "Inutile car il paraphrase le code sans ajouter d'information.", ok: true,  fb: "✓ Correct ! Un commentaire utile explique POURQUOI on incrémente i, pas QUOI fait i++."},
      {t: "Obligatoire pour respecter les normes de documentation.", ok: false, fb: "Non — aucune norme n'impose de commenter chaque ligne. La qualité prime sur la quantité."}
    ]
  },
  {
    q: "En OCaml, <code>let f x = assert (x > 0); x * 2</code> lève quelle exception si <code>x = 0</code> ?",
    opts: [
      {t: "<code>Invalid_argument</code>", ok: false, fb: "Non — Invalid_argument est levée par exemple lors d'un accès hors bornes tableau. assert lève une exception différente."},
      {t: "<code>Assert_failure</code>", ok: true,  fb: "✓ Correct ! En OCaml, assert lève Assert_failure avec le fichier et la ligne, si la condition est fausse."},
      {t: "<code>Failure</code>", ok: false, fb: "Non — Failure est levée par failwith. assert lève spécifiquement Assert_failure."}
    ]
  },
  {
    q: "Qu'est-ce qu'un <strong>type abstrait de données</strong> (TAD) en lien avec la discipline de programmation ?",
    opts: [
      {t: "Un type défini uniquement par sa spécification (opérations et propriétés), indépendamment de son implémentation.", ok: true,  fb: "✓ Exact ! La discipline de programmation encourage à spécifier les opérations avant de choisir une implémentation."},
      {t: "Un type dont les valeurs sont abstraites (non concrètes, comme les nombres complexes).", ok: false, fb: "Non — « abstrait » ici signifie que l'interface est séparée de l'implémentation."},
      {t: "Un type OCaml uniquement, n'existant pas en C.", ok: false, fb: "Non — le concept de TAD est indépendant du langage. On peut l'implémenter en C avec des structs et des fonctions."}
    ]
  },
  {
    q: "Pourquoi utilise-t-on <code>free(buf)</code> explicitement en C après un <code>malloc</code> ?",
    opts: [
      {t: "Pour respecter la précondition de la prochaine allocation.", ok: false, fb: "Non — free et malloc sont indépendants. La raison est la gestion de la mémoire."},
      {t: "Pour éviter une fuite mémoire : la mémoire allouée dynamiquement n'est pas libérée automatiquement en C.", ok: true,  fb: "✓ Correct ! Contrairement à OCaml (GC), C n'a pas de ramasse-miettes. free() est impératif."},
      {t: "Pour satisfaire une postcondition implicite du compilateur C.", ok: false, fb: "Non — le compilateur C ne vérifie pas les fuites mémoire. C'est la responsabilité du programmeur."}
    ]
  },
  {
    q: "L'annotation <code>(* Invariant : t.(0..i-1) est trié *)</code> dans une boucle OCaml est :",
    opts: [
      {t: "Un commentaire exécuté par l'interpréteur pour vérifier la propriété.", ok: false, fb: "Non — les commentaires (* ... *) sont ignorés par le compilateur OCaml, ils ne s'exécutent pas."},
      {t: "Une documentation de la propriété maintenue par la boucle, écrite par le programmeur.", ok: true,  fb: "✓ Exact ! Le programme dit : « ces annotations se font à l'aide de commentaires »."},
      {t: "Une assertion vérifiée à l'exécution à chaque itération.", ok: false, fb: "Non — pour une vérification à l'exécution, il faudrait écrire assert (...)."}
    ]
  },
  {
    q: "Quel est l'avantage d'une pile <strong>immuable</strong> (listes OCaml) par rapport à une pile <strong>mutable</strong> (tableau C) ?",
    opts: [
      {t: "La pile immuable est toujours plus rapide en mémoire.", ok: false, fb: "Non — les listes chaînées ont un surcoût mémoire par cellule (pointeur + valeur)."},
      {t: "La correction est garantie par construction : pas de risque de modifier accidentellement l'état partagé.", ok: true,  fb: "✓ Correct ! L'immuabilité élimine une classe entière de bugs (effets de bord, aliasing). C'est l'avantage du style fonctionnel."},
      {t: "Elle ne nécessite pas de préconditions ni de postconditions.", ok: false, fb: "Non — même les fonctions immuables ont des préconditions (ex: pile_depiler requiert une pile non vide)."}
    ]
  }
];

let activeQuiz = [], quizAnswered = 0, quizScore = 0;
const QUIZ_SIZE = 10;

function shuffle(a) { const b=[...a]; for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];} return b; }

function generateQuiz() {
  activeQuiz = shuffle(ALL_QUESTIONS).slice(0, QUIZ_SIZE);
  quizAnswered = 0; quizScore = 0;
  document.getElementById('scorePanel').style.display = 'none';
  document.getElementById('quizMeta').textContent = `${QUIZ_SIZE} questions — tirage aléatoire (${ALL_QUESTIONS.length} disponibles)`;
  const area = document.getElementById('quizArea');
  area.innerHTML = '';
  activeQuiz.forEach((q, idx) => {
    const opts = shuffle(q.opts);
    const qid = `dq${idx}`;
    area.innerHTML += `
      <div class="quiz-container" id="${qid}-wrap">
        <div class="quiz-title">Question ${idx+1} / ${QUIZ_SIZE}</div>
        <div class="quiz-question">${q.q}</div>
        <div class="quiz-options" id="${qid}">
          ${opts.map(o=>`<div class="quiz-option" data-ok="${o.ok}" data-fb="${escAttr(o.fb)}" onclick="answerDyn('${qid}',this)"><div class="quiz-indicator"></div>${o.t}</div>`).join('')}
        </div>
        <div class="quiz-feedback" id="${qid}-fb"></div>
      </div>`;
  });
  timerReset(); timerStart();
}

function answerDyn(qid, optEl) {
  const container = document.getElementById(qid);
  if (container.dataset.answered) return;
  container.dataset.answered = '1';
  const isCorrect = optEl.dataset.ok === 'true';
  const feedback = optEl.dataset.fb;
  const opts = container.querySelectorAll('.quiz-option');
  opts.forEach(o => { o.classList.add('answered'); o.onclick = null; });
  optEl.classList.add(isCorrect ? 'correct' : 'wrong');
  optEl.querySelector('.quiz-indicator').textContent = isCorrect ? '✓' : '✗';
  if (!isCorrect) opts.forEach(o => { if (o !== optEl) o.style.opacity = o.dataset.ok === 'true' ? '1' : '.38'; });
  const fb = document.getElementById(`${qid}-fb`);
  fb.textContent = feedback; fb.classList.add('visible');
  fb.style.color = isCorrect ? 'var(--accent)' : '#f87171';
  if (isCorrect) quizScore++;
  quizAnswered++;
  if (quizAnswered === QUIZ_SIZE) showScore();
}

function showScore() {
  timerPause();
  const pct = Math.round(quizScore/QUIZ_SIZE*100);
  document.getElementById('scoreValue').textContent = `${quizScore} / ${QUIZ_SIZE}  (${pct}%)`;
  document.getElementById('scoreTime').textContent = `Temps : ${document.getElementById('timerDigits').textContent}`;
  const panel = document.getElementById('scorePanel');
  panel.style.display = 'block';
  panel.scrollIntoView({behavior:'smooth', block:'nearest'});
}

function escAttr(s) { return s.replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }

// ─── Timer ────────────────────────────────────────────────────────────────────
let timerSeconds = 0, timerInterval = null, timerRunning = false, timerVisible = true;
function timerStart() {
  if (timerRunning) return; timerRunning = true;
  timerInterval = setInterval(() => { timerSeconds++; updateTimerDisplay(); }, 1000);
  document.getElementById('btnPause').textContent = '⏸ Pause';
  document.getElementById('btnPause').classList.remove('paused');
}
function timerPause() { if(!timerRunning) return; clearInterval(timerInterval); timerRunning = false; }
function timerToggle() {
  if (timerRunning) { timerPause(); document.getElementById('btnPause').textContent='▶ Reprendre'; document.getElementById('btnPause').classList.add('paused'); }
  else timerStart();
}
function timerReset() {
  timerPause(); timerSeconds = 0; updateTimerDisplay();
  document.getElementById('btnPause').textContent='⏸ Pause';
  document.getElementById('btnPause').classList.remove('paused');
}
function timerToggleVisible() {
  timerVisible = !timerVisible;
  document.getElementById('timerDigits').classList.toggle('hidden-timer', !timerVisible);
  document.getElementById('btnVisibility').textContent = timerVisible ? '👁 Masquer' : '👁 Afficher';
}
function updateTimerDisplay() {
  const m = Math.floor(timerSeconds/60).toString().padStart(2,'0');
  const s = (timerSeconds%60).toString().padStart(2,'0');
  document.getElementById('timerDigits').textContent = `${m}:${s}`;
}

// ─── Init ─────────────────────────────────────────────────────────────────────
window.addEventListener('load', () => {
  setTimeout(() => { toggleCard('card1'); generateQuiz(); }, 200);
});