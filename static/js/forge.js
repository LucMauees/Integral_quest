// ===== INTEGRAL QUEST – FORGE / REFINEMENT (com API Python) =====

const Forge = (() => {
  let currentProblem = null;
  let onEndCallback  = null;
  let attempts       = 0;
  let phase          = 'early';

  const MATERIAL_NAMES = {
    iron_ore: 'Minerio de Ferro',
    magic_herb: 'Erva Magica',
    silver_ore: 'Prata Bruta',
    mana_crystal: 'Cristal de Mana',
    titanium: 'Titanio',
    dragon_scale: 'Escama de Dragao',
  };

  async function open(phaseOverride, onEnd) {
    const s = State.get();
    phase = phaseOverride || s.phase;
    onEndCallback = onEnd;
    attempts = 0;

    const result = await API.forgeCheck(phase);
    currentProblem = result.problem;
    render(result);
  }

  async function submit() {
    const input = document.getElementById('forge-answer');
    if (!input || !currentProblem) return;
    const answer = input.value.trim();
    if (!answer) return;

    attempts++;

    const result = await API.forgeRefine({
      problemId: currentProblem.id,
      answer,
      phase,
    });

    if (result.correct) {
      if (result.state) State.syncFromServer(result.state);
      handleSuccess(result);
    } else {
      handleWrong(answer, result);
    }
  }

  function handleSuccess(result) {
    const el = document.getElementById('forge-overlay');
    if (!el) return;

    const feedback = el.querySelector('.forge-feedback');
    if (feedback) {
      feedback.className = 'forge-feedback success';
      feedback.innerHTML = `
        <div class="fb-title">// CORRETO</div>
        <div class="fb-explain">${result.explain}</div>
        ${result.newEquip ? `<div class="fb-reward">Equipamento refinado para: <strong>${result.newEquip.name}</strong></div>` : '<div class="fb-reward">Equipamento no nivel maximo!</div>'}
        <button class="forge-btn close" onclick="Forge.close('success')">Fechar Forja</button>
      `;
    }
  }

  function handleWrong(answer, result) {
    const el = document.getElementById('forge-overlay');
    if (!el) return;

    const feedback = el.querySelector('.forge-feedback');
    if (!feedback) return;

    if (attempts >= 2) {
      feedback.className = 'forge-feedback wrong';
      feedback.innerHTML = `
        <div class="fb-title">// INCORRETO: <code>${answer}</code></div>
        <div class="fb-hint">DICA: ${result.hint}</div>
        <div class="fb-explain">EXPLICACAO: ${result.explain}</div>
        <button class="forge-btn retry" onclick="Forge.retry()">Tentar Novamente</button>
        <button class="forge-btn close" onclick="Forge.close('fail')">Sair sem refinar</button>
      `;
    } else {
      feedback.className = 'forge-feedback wrong';
      feedback.innerHTML = `
        <div class="fb-title">// INCORRETO: <code>${answer}</code></div>
        <div class="fb-hint">DICA: ${result.hint}</div>
        <button class="forge-btn retry" onclick="Forge.retry()">Tentar Novamente (${3 - attempts} tentativas)</button>
      `;
    }
  }

  function retry() {
    const input = document.getElementById('forge-answer');
    if (input) { input.value = ''; input.focus(); }
    const feedback = document.getElementById('forge-overlay')?.querySelector('.forge-feedback');
    if (feedback) { feedback.className = 'forge-feedback'; feedback.innerHTML = ''; }
  }

  function close(result) {
    const el = document.getElementById('forge-overlay');
    if (el) el.style.display = 'none';
    if (onEndCallback) onEndCallback(result);
    currentProblem = null;
  }

  function render(data) {
    const s = State.get();
    const equip = State.getEquip();
    const el = document.getElementById('forge-overlay');
    if (!el) return;

    const costHTML = Object.entries(data.cost).map(([item, qty]) => {
      const has = s.inventory[item] || 0;
      const ok  = has >= qty;
      return `<span class="${ok ? 'mat-ok' : 'mat-bad'}">${MATERIAL_NAMES[item] || item}: ${has}/${qty}</span>`;
    }).join(' &nbsp; ');

    el.style.display = 'flex';
    el.innerHTML = `
      <div class="forge-panel">
        <div class="forge-header">
          <span class="forge-title">// FORJA DE ALDRIC</span>
          <button class="forge-close-x" onclick="Forge.close('cancel')">X</button>
        </div>
        <div class="forge-equip-info">
          <div>Equipamento atual: <strong>${equip.name}</strong> (Lv.${s.player.equipLevel})</div>
          ${data.nextEquip ? `<div>Proximo nivel: <strong>${data.nextEquip.name}</strong> (ATK +${data.nextEquip.atk - equip.atk})</div>` : '<div class="max-level">Nivel maximo atingido!</div>'}
        </div>
        <div class="forge-cost">Materiais necessarios: ${costHTML}</div>
        ${!data.hasMaterials
          ? `<div class="forge-no-mats">Materiais insuficientes. Explore a floresta!</div>
             <button class="forge-btn close" onclick="Forge.close('cancel')">Fechar</button>`
          : `<div class="forge-problem">
               <div class="forge-problem-label">// RESOLVA PARA REFINAR:</div>
               <div class="forge-problem-tech">Tecnica: <em>${currentProblem.technique}</em></div>
               <div id="katex-forge" class="katex-display"></div>
             </div>
             <div class="forge-input-row">
               <input id="forge-answer" type="text" placeholder="Ex: x^3/3+C  ou  8/3" autocomplete="off" />
               <button class="forge-btn submit" onclick="Forge.submit()">Verificar</button>
             </div>
             <div class="math-keyboard" id="math-kb-forge"></div>
             <div class="forge-answer-hint">Use o teclado matematico ou digite. ^ = potencia. +C opcional.</div>
             <div class="forge-feedback"></div>`
        }
      </div>
    `;

    if (data.hasMaterials && currentProblem && window.katex) {
      const target = document.getElementById('katex-forge');
      if (target) {
        try { katex.render(currentProblem.latex, target, { displayMode: true, throwOnError: false }); }
        catch(e) { target.textContent = currentProblem.latex; }
      }
    }

    // Monta teclado matematico na forja
    if (data.hasMaterials) MathKeyboard.mount('math-kb-forge', 'forge-answer');

    setTimeout(() => {
      const inp = document.getElementById('forge-answer');
      if (inp) {
        inp.focus();
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') Forge.submit(); });
      }
    }, 100);
  }

  return { open, submit, retry, close };
})();
