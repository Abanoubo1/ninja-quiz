// Keeps older saved matches compatible with the live host controls.
if (game && !game.settings) game.settings = {duration: 10, answerTime: 5};
if (game && !game.hostControlsV3) {
  game.settings.manualNext = true;
  game.hostControlsV3 = true;
  save();
}

const originalCreateGame = createGame;
createGame = function () {
  originalCreateGame();
  if (game) {
    game.hostControlsV3 = true;
    save();
  }
};

const originalRenderSetup = renderSetup;
renderSetup = function () {
  originalRenderSetup();
  gameRoot.querySelector('#manual-next').checked = true;
};

function wheelSlotsFor(teamIds) {
  return shuffle(teamIds);
}

spin = function () {
  const available = game.teams.filter(team => !game.draw.includes(team.id));
  if (!available.length) return;
  if (game.showLastSpin) {
    game.showLastSpin = false;
    game.wheelSlots = wheelSlotsFor(available.map(team => team.id));
    wheelTurns = 0;
    save();
    renderDraw();
  }
  const slots = game.wheelSlots;
  const index = randomIndex(slots.length);
  const selected = game.teams[slots[index]];
  const segment = 360 / slots.length;
  const currentAngle = ((wheelTurns % 360) + 360) % 360;
  const targetAngle = (360 - (index + .5) * segment) % 360;
  const advance = (targetAngle - currentAngle + 360) % 360;
  wheelTurns += 1080 + advance;

  const wheel = gameRoot.querySelector('.wheel');
  const spinButton = gameRoot.querySelector('#spin');
  const result = gameRoot.querySelector('#draw-result');
  spinButton.disabled = true;
  result.textContent = 'العجلة بتدور… راقب السهم الذهبي';
  wheel.getBoundingClientRect();
  wheel.style.transform = `rotate(${wheelTurns}deg)`;

  setTimeout(() => {
    game.draw.push(selected.id);
    game.lastDrawn = selected.id;
    game.lastWheelSlots = [...slots];
    game.wheelSlots = null;
    game.lastWheelAngle = wheelTurns;
    game.showLastSpin = true;
    save();
    render();
  }, 1800);
};

renderDraw = function () {
  const available = game.teams.filter(team => !game.draw.includes(team.id));
  const availableIds = available.map(team => team.id);
  if (Array.isArray(game.wheelSlots) &&
      (game.wheelSlots.length !== availableIds.length ||
       game.wheelSlots.some(id => !availableIds.includes(id)) ||
       new Set(game.wheelSlots).size !== availableIds.length)) {
    game.wheelSlots = null;
  }
  if (Array.isArray(game.lastWheelSlots) &&
      new Set(game.lastWheelSlots).size !== game.lastWheelSlots.length) {
    game.lastWheelSlots = null;
    game.showLastSpin = false;
  }
  const lastTeam = game.lastDrawn == null
    ? (game.draw.length ? game.teams[game.draw[game.draw.length - 1]] : null)
    : game.teams[game.lastDrawn];
  const showingResult = !!game.showLastSpin &&
    (Array.isArray(game.lastWheelSlots) || Array.isArray(game.lastWheelTeams));
  if (!showingResult && available.length && !Array.isArray(game.wheelSlots)) {
    game.wheelSlots = wheelSlotsFor(available.map(team => team.id));
    save();
  }
  const shownTeams = showingResult
    ? (game.lastWheelSlots || game.lastWheelTeams).map(id => game.teams[id])
    : available.length ? game.wheelSlots.map(id => game.teams[id]) : lastTeam ? [lastTeam] : [];
  const wheelAngle = showingResult ? Number(game.lastWheelAngle) || 0 : 0;
  const segment = 360 / shownTeams.length;
  const stops = shownTeams.map((team, index) =>
    `${team.color} ${index * segment}deg ${(index + 1) * segment - 1.4}deg, #ffedaa ${(index + 1) * segment - 1.4}deg ${(index + 1) * segment}deg`
  ).join(',');
  const labels = shownTeams.map((team, index) => {
    const radians = ((index + .5) * segment) * Math.PI / 180;
    const radius = 34;
    const left = 50 + radius * Math.sin(radians);
    const top = 50 - radius * Math.cos(radians);
    return `<span class="wheel-label" style="left:${left}%;top:${top}%;--label-angle:${-wheelAngle}deg">${safe(team.name)}</span>`;
  }).join('');
  const complete = available.length === 0;
  const description = game.teams.length === 2
    ? 'الفريقان سيلعبان النهائي المباشر.'
    : game.teams.length === 3
      ? 'الفريق الثالث يصعد مباشرة للنهائي.'
      : 'الأول مع الثاني، والثالث مع الرابع في نصف النهائي.';

  gameRoot.innerHTML = `<div class="wrap">
    <header class="mast"><div class="logo">✦ ضربة نينجا</div><button id="bank-link">بنك الأسئلة</button></header>
    <div class="surface draw-surface">
      <h1>عجلة القرعة</h1>
      <p class="helper">السهم الذهبي يحدد الفريق. يظهر كل فريق مرة واحدة، وترتيب القرعة عشوائي في كل سحب. ${description}</p>
      <div class="wheel-box">
        <div class="wheel-column">
          <div class="wheel-frame" aria-label="عجلة الفرق وسهم الاختيار">
            <div class="wheel" style="background:conic-gradient(${stops});transform:rotate(${wheelAngle}deg)">${labels}</div>
          </div>
          <div class="draw-result" id="draw-result" role="status">${lastTeam ? `اختارت العجلة: <strong style="color:${lastTeam.color}">${safe(lastTeam.name)}</strong>` : 'لف العجلة واختَر الفريق الذي يشير إليه السهم'}</div>
        </div>
        <div class="bracket"><h2>ترتيب القرعة</h2>
          ${game.draw.map((id, index) => `<div class="bracket-item" style="border-color:${game.teams[id].color}">${index + 1} · ${safe(game.teams[id].name)}</div>`).join('')}
          <button id="spin" class="gold">${complete ? 'عرض المواجهات' : 'لف العجلة'}</button>
        </div>
      </div>
    </div>
  </div>`;
  gameRoot.querySelector('#spin').onclick = complete
    ? () => { buildMatches(); save(); render(); }
    : spin;
  gameRoot.querySelector('#bank-link').onclick = showBank;
};

function orderedPlayers(team) {
  return team.players.map((_, index) => team.players[(team.head + index) % team.players.length]);
}

function chooseWinner(teamId) {
  if (game.phase !== 'playing' && game.phase !== 'tie') return;
  if (game.question == null || game.betweenQuestions) return;
  game.questionRemaining = game.questionEnds
    ? Math.max(0, Math.ceil((game.questionEnds - Date.now()) / 1000))
    : game.questionRemaining;
  game.questionEnds = null;
  game.awaitingJudgment = true;
  game.pendingWinnerTeam = teamId;
  save();
  render();
}

function cancelWinnerChoice() {
  game.pendingWinnerTeam = null;
  save();
  render();
}

function toggleManualNext() {
  game.settings.manualNext = !game.settings.manualNext;
  if (game.settings.manualNext && game.questionRemaining === 0 && game.question != null) {
    game.questionEnds = null;
    game.awaitingJudgment = true;
  }
  save();
  render();
}

// A match owns its question pack. Reserve and deferred questions settle ties only.
nextQuestion = function () {
  game.betweenQuestions = false;
  game.awaitingJudgment = false;
  game.pendingWinnerTeam = null;
  if (game.settings.manualNext) game.lastDecision = null;
  if (game.phase === 'tie' && game.tieReady) {
    game.question = null;
    game.questionEnds = null;
    save();
    render();
    return;
  }

  let id = null;
  if (game.phase === 'playing') {
    id = currentPack().find(questionId =>
      !game.closed.includes(questionId) && !game.deferred.includes(questionId)
    ) ?? null;
    if (id == null) {
      endMatch();
      return;
    }
  } else if (game.phase === 'tie') {
    id = game.reserve.shift() ?? game.deferred.shift() ?? null;
    if (id == null) {
      const earlierPacks = game.matches
        .slice(0, game.matchIndex + 1)
        .flatMap(match => makePacks(game.teams.length)[match.pack].map(question => question.id));
      id = earlierPacks.find(questionId => !game.closed.includes(questionId)) ?? null;
    }
    if (id == null) {
      game.phase = 'exhausted';
      game.matchEnds = null;
      game.questionEnds = null;
      clearInterval(tickHandle);
      save();
      render();
      return;
    }
  }

  game.question = id;
  game.answerVisible = false;
  game.questionRemaining = qById.get(id).category === 'تحدي الخطف'
    ? 5
    : game.settings.answerTime;
  game.questionEnds = Date.now() + game.questionRemaining * 1000;
  save();
  render();
};

const originalEndMatch = endMatch;
endMatch = function (forcedWinner) {
  const match = currentMatch();
  const a = game.teams[match.a];
  const b = game.teams[match.b];
  const scoreA = a.score;
  const scoreB = b.score;
  game.tieReady = scoreA === scoreB && forcedWinner == null;
  if (game.tieReady) game.lastDecision = null;
  originalEndMatch(forcedWinner);
  if (match.winner != null) {
    game.lastMatchResult = {
      label: match.label,
      winner: game.teams[match.winner].name,
      scoreA,
      scoreB,
      teamA: a.name,
      teamB: b.name
    };
    save();
    render();
  }
};

const originalBeginMatch = beginMatch;
beginMatch = function () {
  game.lastMatchResult = null;
  originalBeginMatch();
};

resolveQuestion = function (winnerId, playerPosition = 0) {
  if (game.phase !== 'playing' && game.phase !== 'tie') return;
  const match = currentMatch();
  const id = game.question;
  if (id == null || game.betweenQuestions) return;
  const a = game.teams[match.a];
  const b = game.teams[match.b];
  game.question = null;
  game.questionEnds = null;
  game.awaitingJudgment = false;
  game.pendingWinnerTeam = null;

  if (winnerId == null) {
    const oldA = a.players[a.head];
    const oldB = b.players[b.head];
    const revealed = game.answerVisible;
    if (revealed) game.closed.push(id);
    else if (!game.deferred.includes(id)) game.deferred.push(id);
    rotate(a);
    rotate(b);
    game.lastDecision = `لم يجب أحد · ${oldA} و${oldB} رجعا لآخر الصف · سلسلة كل لاعب: ٠/٥ · التالي: ${a.players[a.head]} و${b.players[b.head]}`;
    game.history.unshift(revealed
      ? `سؤال ${id}: كُشفت إجابته ولم يُجب أحد، أُغلق السؤال`
      : `سؤال ${id}: بلا إجابة، انتقل إلى المؤجل`);
    if (game.phase === 'tie') game.tieReady = true;
  } else {
    const winner = game.teams[winnerId];
    const loser = winnerId === match.a ? b : a;
    const queue = orderedPlayers(winner);
    const chosen = Math.max(0, Math.min(Number(playerPosition) || 0, queue.length - 1));
    if (chosen > 0) {
      const answeringPlayer = queue.splice(chosen, 1)[0];
      const previousPlayer = queue.shift();
      queue.push(previousPlayer);
      queue.unshift(answeringPlayer);
      winner.players = queue;
      winner.head = 0;
      winner.streak = 0;
    }
    const player = winner.players[winner.head];
    const oldLoser = loser.players[loser.head];
    game.closed.push(id);
    winner.score++;
    winner.streak++;
    rotate(loser);
    game.lastDecision = `${player} أجاب · ${oldLoser} يرجع آخر صف ${loser.name} وسلسلته ٠/٥ · يدخل ${loser.players[loser.head]} · سلسلة ${player}: ${winner.streak}/5`;
    game.history.unshift(`سؤال ${id}: ${player} أحرز نقطة لـ${winner.name}`);
    if (winner.streak >= 5) {
      winner.bonus++;
      winner.score++;
      rotate(winner);
      game.bonusCelebration = {
        player,
        team: winner.name,
        until: Date.now() + 3600
      };
      game.lastDecision = `★ بونص! ${player} أجاب ٥ مرات متتالية · نقطة إضافية لـ${winner.name} · يرجع آخر الصف ويدخل ${winner.players[winner.head]}`;
      game.history.unshift(`مكافأة ٥ إجابات متتالية لـ${player}`);
    }
  }

  save();
  if (game.phase === 'tie' && winnerId != null) {
    endMatch(winnerId);
    return;
  }
  if (game.phase === 'playing' && game.matchRemaining <= 0) {
    endMatch();
    return;
  }
  if (game.settings.manualNext) {
    game.betweenQuestions = true;
    save();
    render();
    return;
  }
  nextQuestion();
};

renderPlay = function () {
  const match = currentMatch();
  const a = game.teams[match.a];
  const b = game.teams[match.b];
  if (game.phase === 'tie' && game.tieReady && !game.betweenQuestions) {
    gameRoot.innerHTML = `<div class="wrap competition-shell">
      <header class="mast"><div class="logo"><span class="logo-star">✦</span> ضربة <em>نينجا</em></div><button id="bank-link">بنك الأسئلة</button></header>
      <div class="scoreboard" aria-label="نتيجة التعادل">
        ${[a, b].map(team => `<div class="score-tile" style="--team:${team.color}"><span>${safe(team.name)}</span><strong>${team.score}</strong><small>نقطة</small></div>`).join('')}
      </div>
      <section class="tie-ready surface" role="alert" aria-live="assertive">
        <div class="tie-ready-icon" aria-hidden="true">⚔</div>
        <p class="tie-ready-kicker">انتهت المباراة بالتعادل</p>
        <h1>استعدوا للسؤال الفاصل!</h1>
        <p>${safe(a.name)} × ${safe(b.name)} · أول إجابة صحيحة تحسم التأهل.</p>
        <button id="start-tie" class="gold" type="button">ابدأ السؤال الفاصل</button>
      </section>
    </div>`;
    gameRoot.querySelector('#start-tie').onclick = () => {
      game.tieReady = false;
      save();
      nextQuestion();
      if (game.phase === 'tie') startTicker();
    };
    gameRoot.querySelector('#bank-link').onclick = showBank;
    return;
  }
  const question = qById.get(game.question);
  const paused = game.phase === 'paused';
  const tie = game.phase === 'tie' || (paused && game.pauseFromTie);
  const manual = !!game.settings.manualNext;
  const pending = game.pendingWinnerTeam == null ? null : game.teams[game.pendingWinnerTeam];
  const remainingCount = tie
    ? game.reserve.length + game.deferred.length + game.matches
      .slice(0, game.matchIndex + 1)
      .flatMap(round => makePacks(game.teams.length)[round.pack].map(item => item.id))
      .filter(id => !game.closed.includes(id) && !game.reserve.includes(id) && !game.deferred.includes(id) && id !== game.question).length
    : currentPack().filter(id => !game.closed.includes(id) && !game.deferred.includes(id) && id !== game.question).length;
  const playerPicker = pending && !game.betweenQuestions ? `
    <div class="player-picker" role="group" aria-label="اختر اللاعب الذي أجاب">
      <h3>مين جاوب من ${safe(pending.name)}؟</h3>
      <p>اختار اللاعب الفعلي، سواء كان عليه الدور أو لاعبًا آخر.</p>
      <div class="player-options">${orderedPlayers(pending).map((name, index) => `
        <button class="pick-player" data-position="${index}">${safe(name)}${index === 0 ? ' · عليه الدور' : ''}</button>
      `).join('')}</div>
      <button id="cancel-pick" type="button">رجوع للحكم</button>
    </div>` : '';

  gameRoot.innerHTML = `<div class="wrap competition-shell">
    <header class="mast">
      <div><div class="logo"><span class="logo-star">✦</span> ضربة <em>نينجا</em></div><div class="mini">${safe(match.label)} · بطولة تفاعلية</div></div>
      <button id="bank-link">بنك الأسئلة</button>
    </header>
    <div class="scoreboard" aria-label="لوحة نقاط الفرق">
      ${game.teams.map(team => `<div class="score-tile" style="--team:${team.color}"><span>${safe(team.name)}</span><strong>${team.score}</strong><small>نقطة</small></div>`).join('')}
    </div>
    <div class="surface livebar">
      <span class="pill">${paused && tie ? 'سؤال فاصل متوقف' : tie ? 'سؤال فاصل' : paused ? 'المباراة متوقفة مؤقتًا' : 'مواجهة مباشرة'}</span>
      <strong class="timer" id="match-clock">${tie ? 'حسم التعادل' : formatTime(game.matchRemaining)}</strong>
      <span class="pack-remaining" role="status">${tie ? 'متبقٍ للحسم' : 'متبقٍ من الحزمة'} <strong>${remainingCount}</strong></span>
      <button id="manual-mode" type="button" aria-pressed="${manual}">⏸ التحكم بعد كل سؤال: ${manual ? 'مفعّل' : 'غير مفعّل'}</button>
      <button id="pause">${paused ? '▶ استكمال' : '⏸ إيقاف مؤقت'}</button>
    </div>
    <div class="versus-banner">⚔ المواجهة الحالية: <span>${safe(a.name)}</span> × <span>${safe(b.name)}</span></div>
    <div class="stage">
      ${playerPanel(a)}
      <section class="qcard" aria-live="polite">
        <span class="tag">${question ? safe(question.category) : 'السؤال'}</span>
        <h2>${question ? safe(question.prompt) : 'انتهت الأسئلة'}</h2>
        ${question?.category === 'تحدي الخطف' ? '<p class="challenge-hint">⚡ اذكر إجابتين صحيحتين مختلفتين خلال ٥ ثوانٍ</p>' : ''}
        <div class="question-timer" id="answer-clock">${game.questionRemaining} ث</div>
        <div class="answer">${game.answerVisible && question ? safe(question.answer) : 'الإجابة مخفية للمشاركين'}</div>
        ${playerPicker}
        <div class="actions judgment-actions">
          <button id="reveal" ${paused || pending ? 'disabled' : ''}>كشف الإجابة</button>
          <button id="win-a" class="rose" ${paused || pending ? 'disabled' : ''}>✓ أجاب ${safe(a.name)}</button>
          <button id="win-b" class="sky" ${paused || pending ? 'disabled' : ''}>✓ أجاب ${safe(b.name)}</button>
          <button id="no-answer" class="red" ${paused || pending ? 'disabled' : ''}>لم يجب أحد</button>
        </div>
      </section>
      ${playerPanel(b)}
    </div>
    <div class="surface history-panel"><h3>سجل المباراة</h3><ol class="history">${game.history.slice(0, 10).map(entry => `<li>${safe(entry)}</li>`).join('')}</ol></div>
  </div>`;

  gameRoot.querySelector('#reveal').onclick = showAnswer;
  gameRoot.querySelector('#win-a').onclick = () => chooseWinner(match.a);
  gameRoot.querySelector('#win-b').onclick = () => chooseWinner(match.b);
  gameRoot.querySelector('#no-answer').onclick = () => resolveQuestion(null);
  gameRoot.querySelector('#manual-mode').onclick = toggleManualNext;
  gameRoot.querySelector('#pause').onclick = paused ? resume : pause;
  gameRoot.querySelector('#bank-link').onclick = showBank;
  if (pending) {
    gameRoot.querySelectorAll('.pick-player').forEach(button => {
      button.onclick = () => resolveQuestion(pending.id, Number(button.dataset.position));
    });
    gameRoot.querySelector('#cancel-pick').onclick = cancelWinnerChoice;
  }
};

const originalDecoratePlay = decoratePlay;
decoratePlay = function () {
  originalDecoratePlay();
  if (game.pendingWinnerTeam != null && !game.betweenQuestions) {
    const clock = gameRoot.querySelector('#answer-clock');
    if (clock) clock.textContent = 'اختار اللاعب الذي أجاب';
  }
};

const originalPause = pause;
pause = function () {
  if (game?.phase === 'tie') {
    game.questionRemaining = game.questionEnds
      ? Math.max(0, Math.ceil((game.questionEnds - Date.now()) / 1000))
      : game.questionRemaining;
    game.questionEnds = null;
    game.pauseFromTie = true;
    game.phase = 'paused';
    clearInterval(tickHandle);
    save();
    render();
    return;
  }
  originalPause();
};

const originalResume = resume;
resume = function () {
  if (game?.phase === 'paused' && game.pauseFromTie) {
    game.pauseFromTie = false;
    game.phase = 'tie';
    game.questionEnds = game.question != null && !game.awaitingJudgment
      ? Date.now() + game.questionRemaining * 1000
      : null;
    save();
    render();
    startTicker();
    return;
  }
  originalResume();
};

function openRules() {
  if (game && ['playing', 'tie'].includes(game.phase)) pause();
  window.location.href = 'rules.html';
}

const originalRender = render;
render = function () {
  originalRender();
  const header = gameRoot.querySelector('.mast');
  if (header) {
    const logo = header.querySelector('.logo');
    const logoContainer = logo?.parentElement;
    const brand = document.createElement('div');
    brand.className = 'event-brand';
    if (logo) brand.append(logo);
    const eventName = document.createElement('span');
    eventName.className = 'event-name';
    eventName.textContent = 'اجتماع جامعيين وخريجين';
    brand.append(eventName);
    if (logoContainer && logoContainer !== header) logoContainer.remove();

    const actions = document.createElement('nav');
    actions.className = 'mast-actions';
    actions.setAttribute('aria-label', 'روابط المسابقة');
    actions.append(...header.querySelectorAll('button'));
    const rulesButton = document.createElement('button');
    rulesButton.type = 'button';
    rulesButton.className = 'rules-trigger';
    rulesButton.textContent = '📜 قوانين المسابقة';
    rulesButton.onclick = openRules;
    actions.append(rulesButton);
    header.replaceChildren(brand, actions);
  }
  if (game?.lastMatchResult && ['ready', 'finished'].includes(game.phase)) {
    const result = game.lastMatchResult;
    const banner = document.createElement('div');
    banner.className = 'match-result';
    banner.setAttribute('role', 'status');
    banner.innerHTML = `<span>🏆 نتيجة ${safe(result.label)}</span><strong>الفائز: ${safe(result.winner)}</strong><small>${safe(result.teamA)} ${result.scoreA} × ${result.scoreB} ${safe(result.teamB)}</small>`;
    gameRoot.querySelector('.mast')?.after(banner);
  }
  const celebration = game?.bonusCelebration;
  if (!celebration || celebration.until <= Date.now()) return;
  const popup = document.createElement('div');
  popup.className = 'bonus-popup';
  popup.setAttribute('role', 'status');
  popup.innerHTML = `<span class="bonus-icon">★</span><strong>٥ إجابات متتالية!</strong><span>${safe(celebration.player)} كسب نقطة إضافية لـ${safe(celebration.team)}</span><b>+١ بونص</b>`;
  gameRoot.append(popup);
  setTimeout(() => {
    if (game?.bonusCelebration === celebration && Date.now() >= celebration.until) {
      game.bonusCelebration = null;
      save();
    }
    popup.remove();
  }, celebration.until - Date.now());
};

const bankRulesButton = document.createElement('button');
bankRulesButton.type = 'button';
bankRulesButton.className = 'rules-trigger';
bankRulesButton.textContent = '📜 قوانين المسابقة';
bankRulesButton.onclick = openRules;
document.querySelector('#launch-game')?.after(bankRulesButton);

render();
