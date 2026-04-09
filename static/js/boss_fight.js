// ===== INTEGRAL QUEST – BOSS FIGHT (com API Python) =====
// Corrigido: HP sync, boss nao desaparece na derrota, mesma questao no erro

const BossFight = (() => {
  let bossState  = null;
  let onEndCb    = null;

  const BOSS_VISUAL = {
    boss1: { emoji: '🌿', color: '#00ff41', bg: '#001a00', name: 'Guardiao da Floresta' },
    boss2: { emoji: '🌑', color: '#cc00ff', bg: '#0d001a', name: 'Feiticeiro das Sombras' },
    boss3: { emoji: '🐉', color: '#ff0033', bg: '#1a0000', name: 'Dragao Arcano' },
  };

  async function start(bossId, onEnd) {
    const challenge = await MathEngine.getBossChallenge(bossId);
    if (!challenge) return;

    const visual = BOSS_VISUAL[bossId] || BOSS_VISUAL.boss1;
    onEndCb = onEnd;

    const equip = State.getEquip();
    bossState = {
      bossId,
      name:       challenge.name,
      visual,
      phase:      challenge.phase,
      intro:      challenge.intro,
      problems:   challenge.problems,
      totalProbs: challenge.problems.length,
      current:    0,
      bossHp:     100,
      playerHp:   State.get().player.hp,
      playerMaxHp:State.get().player.maxHp,
      playerAtk:  equip.atk,
      playerDef:  equip.def,
      playerDmg:  0,
      hpPerWrong: challenge.hpPerWrong,
      rewardText: challenge.rewardText,
      solved:     0,
      failed:     0,
      log:        [challenge.intro],
      state:      'intro',
    };

    render();
  }

  function startSolving() {
    if (!bossState || bossState.state !== 'intro') return;
    bossState.state = 'solving';
    render();
  }

  async function submit() {
    if (!bossState || bossState.state !== 'solving') return;
    const input = document.getElementById('boss-answer');
    if (!input) return;
    const answer = input.value.trim();
    if (!answer) return;

    const problem = bossState.problems[bossState.current];

    const result = await API.bossSubmit({
      problemId: problem.id,
      answer,
      bossId: bossState.bossId,
      hpPerWrong: bossState.hpPerWrong,
      playerDef: bossState.playerDef,
    });

    if (result.correct) {
      bossState.solved++;
      // ATK aumenta o dano no boss: base ~33% + bonus de ATK (1% por ponto)
      const baseDmg = Math.floor(100 / bossState.totalProbs);
      const atkBonus = Math.floor(bossState.playerAtk * 0.5);
      const totalDmg = baseDmg + atkBonus;
      bossState.bossHp -= totalDmg;
      bossState.log.push(`// CORRETO! -${totalDmg}% HP no boss! (ATK bonus: +${atkBonus})`);
      bossState.current++;
    } else {
      bossState.failed++;
      bossState.playerDmg += result.damage;
      bossState.playerHp = result.playerHp;
      State.get().player.hp = result.playerHp;
      bossState.log.push(`// INCORRETO! -${result.damage} HP (DEF reduziu o dano). Dica: ${result.hint}`);

      if (result.dead) {
        // Jogador morreu - boss NAO desaparece (nao foi derrotado)
        bossState.state = 'defeat';
        render();
        return;
      }

      // NAO avanca questao no erro - jogador tenta de novo a mesma
      // Limpa o input para tentar novamente
    }

    // Verifica fim das questoes (so avanca current no acerto)
    if (bossState.current >= bossState.totalProbs) {
      if (bossState.solved >= Math.ceil(bossState.totalProbs / 2)) {
        bossState.state = 'victory';
        await finalizeBossVictory();
      } else {
        bossState.state = 'defeat';
      }
    }
    render();
  }

  async function finalizeBossVictory() {
    const result = await API.bossVictory({ bossId: bossState.bossId });
    if (result.state) {
      State.syncFromServer(result.state);
      bossState.playerHp = result.state.player.hp;
    }
    bossState.log.push(`// BOSS DERROTADO! ${bossState.rewardText}`);
  }

  function close(result) {
    const el = document.getElementById('boss-overlay');
    if (el) el.style.display = 'none';
    const bs = bossState;
    bossState = null;
    // Passa 'defeat' ou 'victory' - boss so sai do mapa se victory
    if (onEndCb) onEndCb(result || bs?.state, bs);
  }

  function render() {
    const el = document.getElementById('boss-overlay');
    if (!el || !bossState) return;
    el.style.display = 'flex';

    const bs = bossState;
    const problem = bs.problems[bs.current];
    const hpPct = Math.max(0, bs.bossHp);
    const playerHpPct = Math.round((bs.playerHp / bs.playerMaxHp) * 100);
    const recentLog = bs.log.slice(-3);

    let bodyHTML = '';

    if (bs.state === 'intro') {
      bodyHTML = `
        <div class="boss-intro">
          <div class="boss-sprite">${bs.visual.emoji}</div>
          <div class="boss-intro-text">${bs.intro}</div>
          <div class="boss-preview">
            Voce precisara resolver <strong>${bs.totalProbs} integrais</strong> para derrota-lo.<br>
            Cada erro custa <strong>${bs.hpPerWrong} HP</strong> (DEF: -${bs.playerDef}), mas voce pode tentar de novo!<br>
            Seu ATK (${bs.playerAtk}) aumenta o dano por acerto. Equipamento refinado ajuda!
          </div>
          <button class="boss-btn start" onclick="BossFight.startSolving()">// INICIAR COMBATE</button>
        </div>
      `;
    } else if (bs.state === 'solving' && problem) {
      bodyHTML = `
        <div class="boss-solving">
          <div class="boss-header-row">
            <span>Boss HP: <div class="hp-bar-wrap boss-hp"><div class="hp-bar" style="width:${hpPct}%;background:var(--neon-red)"></div></div> ${hpPct}%</span>
            <span>Seu HP: <div class="hp-bar-wrap player-hp"><div class="hp-bar" style="width:${playerHpPct}%;background:${playerHpPct>50?'var(--neon-green)':playerHpPct>25?'var(--neon-yellow)':'var(--neon-red)'}"></div></div> ${bs.playerHp}/${bs.playerMaxHp}</span>
          </div>
          <div class="boss-progress">Integral ${bs.current + 1} de ${bs.totalProbs} // Tecnica: <em>${problem.technique}</em></div>
          <div id="katex-boss" class="katex-display boss-katex"></div>
          <div class="boss-input-row">
            <input id="boss-answer" type="text" placeholder="Sua resposta..." autocomplete="off" />
            <button class="boss-btn submit" onclick="BossFight.submit()">Responder</button>
          </div>
          <div class="math-keyboard" id="math-kb-boss"></div>
          <div class="boss-log">
            ${recentLog.map(l => `<div class="blog-entry">${l}</div>`).join('')}
          </div>
        </div>
      `;
    } else if (bs.state === 'victory') {
      bodyHTML = `
        <div class="boss-result victory">
          <div class="boss-sprite">${bs.visual.emoji}</div>
          <div class="result-title">// BOSS DERROTADO</div>
          <div class="result-detail">${bs.rewardText}</div>
          <div class="result-stats">Acertos: ${bs.solved}/${bs.totalProbs} // Dano sofrido: ${bs.playerDmg}</div>
          <div class="boss-log">
            ${recentLog.map(l => `<div class="blog-entry">${l}</div>`).join('')}
          </div>
          <button class="boss-btn close" onclick="BossFight.close('victory')">Continuar</button>
        </div>
      `;
    } else if (bs.state === 'defeat') {
      bodyHTML = `
        <div class="boss-result defeat">
          <div class="boss-sprite">${bs.visual.emoji}</div>
          <div class="result-title">// DERROTA</div>
          <div class="result-detail">Voce foi vencido pelo ${bs.name}. Treine mais, refine seu equipamento e volte!</div>
          <div class="result-stats">Acertos: ${bs.solved}/${bs.totalProbs}</div>
          <button class="boss-btn close" onclick="BossFight.close('defeat')">Recuar</button>
        </div>
      `;
    }

    el.innerHTML = `
      <div class="boss-panel" style="--boss-bg:${bs.visual.bg};--boss-color:${bs.visual.color}">
        <div class="boss-title-bar">
          <span class="boss-name">${bs.name}</span>
          ${bs.state !== 'solving' ? '' : `<button class="forge-close-x" onclick="BossFight.close('fled')">X</button>`}
        </div>
        ${bodyHTML}
      </div>
    `;

    if (bs.state === 'solving' && problem && window.katex) {
      const target = document.getElementById('katex-boss');
      if (target) {
        try { katex.render(problem.latex, target, { displayMode: true, throwOnError: false }); }
        catch(e) { target.textContent = problem.latex; }
      }
      // Monta teclado matematico no boss
      MathKeyboard.mount('math-kb-boss', 'boss-answer');
      setTimeout(() => {
        const inp = document.getElementById('boss-answer');
        if (inp) {
          inp.focus();
          inp.onkeydown = e => { if (e.key === 'Enter') BossFight.submit(); };
        }
      }, 50);
    }
  }

  return { start, startSolving, submit, close, render };
})();
