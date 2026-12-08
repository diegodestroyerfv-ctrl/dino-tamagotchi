/* DINO ARCADE v6 — tres minijuegos táctiles para Dino Tamagotchi */
(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));
  const rand = (n) => Math.floor(Math.random() * n);
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  let arcadeTab = 'menu';
  let blackjack = null;
  let runner = null;
  let memory = null;
  let runnerBusy = false;

  if (typeof game !== 'undefined') {
    game.meteorites = Number.isFinite(game.meteorites) ? game.meteorites : 0;
    game.arcadeRecords = game.arcadeRecords || { blackjack: 0, runner: 0, memory: 0 };
    save();
  }

  const speciesSprite = () => {
    try { return typeof sprite === 'function' ? sprite() : ''; } catch (_) { return ''; }
  };
  const petArt = () => `<img class="arcade-pet-sprite" src="${speciesSprite()}" alt="Tu DinoCreek">`;
  const award = (xp, rocks, mood = 0, energy = 0, label = '¡Buen trabajo!') => {
    if (!game.hatched) { toast('Primero debe nacer tu DinoCreek 🥚'); return false; }
    if (xp > 0 && typeof awardXP === 'function') awardXP(xp, label);
    game.meteorites = (game.meteorites || 0) + rocks;
    game.happy = clamp((game.happy || 0) + mood, 0, 100);
    game.energy = clamp((game.energy || 0) - energy, 0, 100);
    save();
    renderWallet();
    return true;
  };
  const renderWallet = () => {
    const el = $('#arcadeWallet');
    if (el) el.textContent = `${game.meteorites || 0} ✦`;
  };
  const showPanel = (name) => {
    arcadeTab = name;
    $$('.arcade-panel').forEach(p => p.hidden = p.dataset.arcadePanel !== name);
    const titles = { menu: 'DINO ARCADE', cards: 'DINO 21', runner: 'CAZA DEL METEORITO', memory: 'ENTRENAMIENTO RELÁMPAGO' };
    const title = $('#arcadeTitle'); if (title) title.textContent = titles[name] || 'DINO ARCADE';
    renderWallet();
  };
  const requirePet = () => {
    if (game.hatched) return true;
    toast('¡Primero toca tu huevo para conocer a tu DinoCreek!');
    return false;
  };

  /* DINO 21 — Blackjack amistoso contra el rival controlado por la IA. */
  const newDeck = () => {
    const suits = ['♠','♥','♦','♣'];
    const ranks = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
    const deck = suits.flatMap(s => ranks.map(r => ({ r, s })));
    for (let i = deck.length - 1; i > 0; i--) { const j = rand(i + 1); [deck[i], deck[j]] = [deck[j], deck[i]]; }
    return deck;
  };
  const handValue = (hand) => {
    let total = 0, aces = 0;
    hand.forEach(c => { if (c.r === 'A') { total += 11; aces++; } else total += ['J','Q','K'].includes(c.r) ? 10 : Number(c.r); });
    while (total > 21 && aces > 0) { total -= 10; aces--; }
    return total;
  };
  const cardHTML = (c, hidden = false) => hidden
    ? `<div class="playing-card card-back"><span>✦</span><small>DINO</small></div>`
    : `<div class="playing-card ${['♥','♦'].includes(c.s) ? 'red-suit' : ''}"><b>${c.r}</b><span>${c.s}</span><small>${c.s}</small></div>`;
  const drawHand = (hand, hideFirst = false) => hand.map((c,i) => cardHTML(c, hideFirst && i === 0)).join('');
  const renderBlackjack = (reveal = false, status = 'Tu turno: pide carta o plántate.') => {
    if (!blackjack) return;
    $('#dealerCards').innerHTML = drawHand(blackjack.dealer, !reveal && blackjack.dealer.length > 1);
    $('#playerCards').innerHTML = drawHand(blackjack.player);
    $('#dealerPoints').textContent = reveal ? handValue(blackjack.dealer) : '¿?';
    $('#playerPoints').textContent = handValue(blackjack.player);
    $('#blackjackStatus').textContent = status;
    $('#hitCard').disabled = blackjack.done;
    $('#standCards').disabled = blackjack.done;
    $('#newBlackjack').textContent = blackjack.done ? 'Jugar otra ronda' : 'Nueva ronda';
  };
  const finishBlackjack = async (reason = '') => {
    if (!blackjack || blackjack.done) return;
    blackjack.done = true;
    while (handValue(blackjack.dealer) < 17) { blackjack.dealer.push(blackjack.deck.pop()); await wait(380); renderBlackjack(true, 'El rival está pensando…'); }
    const p = handValue(blackjack.player), d = handValue(blackjack.dealer);
    let status, xp = 0, rocks = 0;
    if (p > 21) status = '¡Te pasaste de 21! El rival gana esta ronda.';
    else if (d > 21 || p > d) { status = '¡VICTORIA! ¡Le ganaste al rival Dino!'; xp = 16; rocks = 6; game.arcadeRecords.blackjack = (game.arcadeRecords.blackjack || 0) + 1; }
    else if (p === d) { status = '¡Empate! Los dos jugaron muy bien.'; xp = 7; rocks = 2; }
    else status = 'Esta vez ganó el rival. ¡Inténtalo otra vez!';
    renderBlackjack(true, reason || status);
    if (xp || rocks) award(xp, rocks, 3, 2, '¡Gran partida de cartas!'); else { game.energy = clamp(game.energy - 2,0,100); save(); }
    $('#blackjackReward').textContent = rocks ? `Premio: +${xp} XP · +${rocks} meteoritos` : '¡La próxima ronda puede ser tuya!';
    renderWallet();
  };
  const startBlackjack = () => {
    if (!requirePet()) return;
    blackjack = { deck: newDeck(), player: [], dealer: [], done: false };
    blackjack.player.push(blackjack.deck.pop(), blackjack.deck.pop());
    blackjack.dealer.push(blackjack.deck.pop(), blackjack.deck.pop());
    $('#blackjackReward').textContent = 'Gana sin pasarte de 21.';
    renderBlackjack(false);
    if (handValue(blackjack.player) === 21) finishBlackjack('¡21 natural! El rival revela sus cartas…');
  };
  $('#newBlackjack').addEventListener('click', startBlackjack);
  $('#hitCard').addEventListener('click', () => {
    if (!blackjack || blackjack.done) return;
    blackjack.player.push(blackjack.deck.pop());
    const total = handValue(blackjack.player);
    renderBlackjack(false, total > 21 ? '¡Te pasaste!' : total === 21 ? '¡21! Ahora juega el rival.' : 'Carta recibida. ¿Pides otra o te plantas?');
    if (total >= 21) finishBlackjack(total > 21 ? '¡Te pasaste de 21! El rival gana.' : '¡Llegaste a 21! El rival revela sus cartas…');
  });
  $('#standCards').addEventListener('click', () => finishBlackjack('Te plantas. ¡Turno del rival Dino!'));

  /* CAZA DEL METEORITO — carrera por tres carriles, un toque por movimiento. */
  const runnerRender = () => {
    $('#runnerStep').textContent = `${runner.step} / 12`;
    $('#runnerScore').textContent = `${runner.rocks} ✦`;
    $('#runnerLives').textContent = '❤️'.repeat(runner.lives) + '🖤'.repeat(3-runner.lives);
    $('#runnerMessage').textContent = runner.message;
    $$('.runner-lane').forEach((lane, i) => {
      lane.classList.toggle('chosen', runner.lane === i);
      lane.innerHTML = runner.lane === i ? `<div class="runner-dino">${petArt()}</div>` : '<span class="lane-mark">·</span>';
      if (runner.obstacle === i) lane.insertAdjacentHTML('beforeend','<span class="runner-obstacle">🪨</span>');
      if (runner.meteor === i) lane.insertAdjacentHTML('beforeend','<span class="runner-meteor">✦</span>');
    });
    $$('.runner-lane').forEach((lane,i) => lane.disabled = runner.done);
    $('#runnerStart').textContent = runner.done ? 'Correr otra vez' : 'Empezar carrera';
  };
  const runnerEnd = (won) => {
    runner.done = true;
    const xp = won ? 22 : Math.max(3, runner.step * 2);
    const rocks = runner.rocks + (won ? 5 : 0);
    if (won) game.arcadeRecords.runner = Math.max(game.arcadeRecords.runner || 0, runner.rocks);
    award(xp, rocks, won ? 6 : 2, 5, '¡Terminaste la carrera!');
    runner.message = won ? `¡Meta alcanzada! +${xp} XP y ${rocks} meteoritos.` : `Fin de carrera: +${xp} XP y ${rocks} meteoritos.`;
    runnerRender();
  };
  const runnerMove = (lane) => {
    if (!runner || runner.done || runnerBusy) return;
    runnerBusy = true;
    runner.lane = lane;
    runner.step++;
    runner.obstacle = rand(4) === 0 ? rand(3) : -1;
    runner.meteor = rand(3) === 0 ? rand(3) : -1;
    if (runner.obstacle === lane) {
      runner.lives--;
      runner.message = '¡Cuidado! Chocaste con una roca. Cambia de carril.';
      chirp(180,.12);
    } else {
      runner.message = runner.meteor === lane ? '¡Meteorito recogido! ✦' : '¡Buen salto entre obstáculos!';
      if (runner.meteor === lane) { runner.rocks++; chirp(850,.08); }
    }
    runnerRender();
    if (runner.lives <= 0) { runnerBusy = false; runnerEnd(false); return; }
    if (runner.step >= 12) { runnerBusy = false; runnerEnd(true); return; }
    setTimeout(() => { runner.obstacle = -1; runner.meteor = -1; runnerBusy = false; runnerRender(); }, 450);
  };
  const startRunner = () => {
    if (!requirePet()) return;
    if (game.energy < 5) { toast('Tu DinoCreek necesita descansar un poco.'); return; }
    runner = { step:0, lane:1, lives:3, rocks:0, obstacle:-1, meteor:-1, done:false, message:'¡Toca uno de los tres carriles para moverte!' };
    runnerRender();
  };
  $('#runnerStart').addEventListener('click', startRunner);
  $$('.runner-lane').forEach((lane,i) => lane.addEventListener('click', () => runnerMove(i)));

  /* ENTRENAMIENTO RELÁMPAGO — repetir una secuencia de zonas exactas. */
  const memoryMessage = (msg) => { $('#memoryMessage').textContent = msg; };
  const flashCell = async (index, duration = 430) => {
    const cell = $$('.memory-cell')[index];
    if (!cell) return;
    cell.classList.add('lit'); chirp(500 + index * 65, .07); await wait(duration); cell.classList.remove('lit'); await wait(160);
  };
  const showSequence = async () => {
    if (!memory || memory.done) return;
    memory.playing = true;
    $$('.memory-cell').forEach(b => b.disabled = true);
    memoryMessage('¡Observa el orden de las luces!');
    await wait(500);
    for (const n of memory.sequence) { await flashCell(n, 440); }
    memory.playing = false; memory.input = [];
    $$('.memory-cell').forEach(b => b.disabled = false);
    memoryMessage('¡Tu turno! Repite la secuencia tocando las casillas exactas.');
    $('#memoryRound').textContent = `RONDA ${memory.round} · ${memory.sequence.length} TOQUES`;
  };
  const startMemory = () => {
    if (!requirePet()) return;
    if (game.energy < 5) { toast('Tu DinoCreek necesita descansar un poco.'); return; }
    memory = { sequence:[rand(9),rand(9),rand(9),rand(9)], input:[], round:1, playing:false, done:false };
    $('#memoryStart').textContent = 'Repetir desde el inicio';
    showSequence();
  };
  const memoryTap = async (n) => {
    if (!memory || memory.done || memory.playing) return;
    memory.input.push(n);
    const pos = memory.input.length - 1;
    const cell = $$('.memory-cell')[n]; cell.classList.add('lit'); setTimeout(() => cell.classList.remove('lit'), 180);
    if (memory.sequence[pos] !== n) {
      memory.done = true; $$('.memory-cell').forEach(b => b.disabled = true);
      memoryMessage('¡Casi! La secuencia se hizo más difícil.');
      const xp = 4 + (memory.round - 1) * 3;
      award(xp, 1, 2, 5, '¡Buen intento de memoria!');
      $('#memoryReward').textContent = `Recompensa: +${xp} XP · +1 meteorito`;
      $('#memoryStart').textContent = 'Intentar de nuevo';
      return;
    }
    chirp(720,.06);
    if (memory.input.length === memory.sequence.length) {
      if (memory.round >= 3) {
        memory.done = true; $$('.memory-cell').forEach(b => b.disabled = true);
        memoryMessage('¡PERFECTO! ¡Secuencia completada!');
        award(28, 7, 7, 5, '¡Memoria prehistórica perfecta!');
        game.arcadeRecords.memory = (game.arcadeRecords.memory || 0) + 1; save();
        $('#memoryReward').textContent = '¡Premio final: +28 XP · +7 meteoritos!';
        $('#memoryStart').textContent = 'Jugar otra vez';
      } else {
        memory.round++;
        memory.sequence.push(rand(9));
        memoryMessage('¡Muy bien! La siguiente ronda tendrá una luz más.');
        await wait(700); showSequence();
      }
    }
  };
  $('#memoryStart').addEventListener('click', startMemory);
  $$('.memory-cell').forEach((b,i) => b.addEventListener('click', () => memoryTap(i)));

  /* Navegación arcade y entrada desde la barra inferior. */
  $$('.arcade-open').forEach(b => b.addEventListener('click', () => showPanel(b.dataset.openArcade)));
  $$('.arcade-back').forEach(b => b.addEventListener('click', () => showPanel('menu')));
  const arcadeNav = $('#arcadeNav');
  if (arcadeNav) arcadeNav.addEventListener('click', () => {
    if (typeof go === 'function') go('arcade');
    showPanel('menu');
  });
  renderWallet();
  showPanel('menu');
})();
