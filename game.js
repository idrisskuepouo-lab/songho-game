// ── État ──
const G = {
  board: Array(14).fill(5),
  scores: { nord: 0, sud: 0 },
  turn: 'sud',
  tourNum: 1,
  historique: [],
  snapshot: null,
  names: {
    nord: sessionStorage.getItem('playerNord') || 'Nord',
    sud:  sessionStorage.getItem('playerSud')  || 'Sud'
  }
};

const NORD = [0,1,2,3,4,5,6];
const SUD  = [7,8,9,10,11,12,13];

function init() {
  document.getElementById('nm-nord').textContent = G.names.nord;
  document.getElementById('nm-sud').textContent  = G.names.sud;
  document.getElementById('av-nord').textContent = G.names.nord[0].toUpperCase();
  document.getElementById('av-sud').textContent  = G.names.sud[0].toUpperCase();
  document.getElementById('cl-nord').textContent = G.names.nord;
  document.getElementById('cl-sud').textContent  = G.names.sud;
  renderAll();
}

// ── Rendu ──
function renderAll() {
  renderPlateau();
  document.getElementById('sv-nord').textContent  = G.scores.nord;
  document.getElementById('sv-sud').textContent   = G.scores.sud;
  document.getElementById('tour-badge').textContent = G.names[G.turn];

  document.getElementById('sc-nord').classList.toggle('actif', G.turn === 'nord');
  document.getElementById('sc-sud').classList.toggle('actif',  G.turn === 'sud');
}

function renderPlateau() {
  const pl = document.getElementById('plateau');
  pl.innerHTML = '';

  // Rangée Nord (N1→N7, indices 0→6)
  const rN = creerRangee(NORD, 'N');
  pl.appendChild(rN);

  // Rangée Sud (S7→S1 visuellement = indices 13→7)
  const rS = creerRangee([...SUD].reverse(), 'S');
  pl.appendChild(rS);
}

function creerRangee(indices, side) {
  const row = document.createElement('div');
  row.className = 'rangee';

  indices.forEach(idx => {
    const n = G.board[idx];
    const num = side === 'N' ? idx + 1 : idx - 6;
    const estMonTour = (G.turn === 'nord' && side === 'N') ||
                       (G.turn === 'sud'  && side === 'S');
    const jouable = estMonTour && n > 0;

    const div = document.createElement('div');
    div.className = 'trou ' + (jouable ? 'jouable' : 'inactif');
    if (jouable) div.onclick = () => jouer(idx);

    // Graines visuelles (max 7)
    const gDiv = document.createElement('div');
    gDiv.className = 'graines';
    for (let i = 0; i < Math.min(n, 7); i++) {
      const g = document.createElement('div');
      g.className = 'graine';
      gDiv.appendChild(g);
    }

    const cnt = document.createElement('div');
    cnt.className = 'trou-count';
    cnt.textContent = n;

    const lbl = document.createElement('div');
    lbl.className = 'trou-label';
    lbl.textContent = side + num;

    div.appendChild(gDiv);
    div.appendChild(cnt);
    div.appendChild(lbl);
    row.appendChild(div);
  });

  return row;
}

// ── Coup ──
function jouer(idx) {
  // Sauvegarder pour annuler
  G.snapshot = { board: [...G.board], scores: {...G.scores}, turn: G.turn, tourNum: G.tourNum };

  let seeds = G.board[idx];
  G.board[idx] = 0;
  let cur = idx;

  while (seeds > 0) {
    cur = (cur + 1) % 14;
    G.board[cur]++;
    seeds--;
  }

  // Capture
  const oppIdx = G.turn === 'sud' ? NORD : SUD;
  let captured = 0;
  while (oppIdx.includes(cur) && (G.board[cur] === 2 || G.board[cur] === 3)) {
    captured += G.board[cur];
    G.board[cur] = 0;
    cur = (cur - 1 + 14) % 14;
  }
  G.scores[G.turn] += captured;

  // Log
  const side = idx < 7 ? 'N' : 'S';
  const num  = side === 'N' ? idx + 1 : idx - 6;
  const msg  = `${G.names[G.turn]} joue ${side}${num} · ${captured > 0 ? 'capture ' + captured : 'aucune capture'}`;
  const entry = `Tour ${G.tourNum} · ${msg}`;

  document.getElementById('dernier-coup').textContent = msg;
  G.historique.unshift(entry);
  const li = document.createElement('li');
  li.textContent = entry;
  document.getElementById('historique').prepend(li);

  G.tourNum++;
  G.turn = G.turn === 'sud' ? 'nord' : 'sud';

  renderAll();
  verifierFin();
}

// ── Annuler ──
function annulerCoup() {
  if (!G.snapshot) return;
  Object.assign(G, {
    board: G.snapshot.board,
    scores: G.snapshot.scores,
    turn: G.snapshot.turn,
    tourNum: G.snapshot.tourNum,
    snapshot: null
  });
  renderAll();
}

// ── Nouvelle partie ──
function nouvellePartie() {
  location.href = 'index.html';
}

// ── Fin ──
function verifierFin() {
  const nordVide = NORD.every(i => G.board[i] === 0);
  const sudVide  = SUD.every(i  => G.board[i] === 0);
  if (!nordVide && !sudVide) return;

  NORD.forEach(i => { G.scores.nord += G.board[i]; G.board[i] = 0; });
  SUD.forEach(i  => { G.scores.sud  += G.board[i]; G.board[i] = 0; });

  let titre, corps;
  if (G.scores.nord > G.scores.sud) {
    titre = `🏆 ${G.names.nord} gagne !`;
    corps = `${G.scores.nord} vs ${G.scores.sud} graines`;
  } else if (G.scores.sud > G.scores.nord) {
    titre = `🏆 ${G.names.sud} gagne !`;
    corps = `${G.scores.sud} vs ${G.scores.nord} graines`;
  } else {
    titre = 'Égalité parfaite !';
    corps = `${G.scores.nord} graines chacun`;
  }

  document.getElementById('modal-titre').textContent = titre;
  document.getElementById('modal-corps').textContent = corps;
  document.getElementById('modal').classList.remove('hidden');
}

init();
