function startGame() {
  const nord = document.getElementById('player-nord').value.trim();
  const sud  = document.getElementById('player-sud').value.trim();
  const err  = document.getElementById('error-msg');

  if (!nord || !sud) { err.classList.remove('hidden'); return; }
  err.classList.add('hidden');

  sessionStorage.setItem('playerNord', nord);
  sessionStorage.setItem('playerSud',  sud);
  location.href = 'game.html';
}

document.addEventListener('keydown', e => { if (e.key === 'Enter') startGame(); });
