// ===== INTEGRAL QUEST – COMBAT SYSTEM (com API Python) =====

const Combat = (() => {
  let battleState = null;
  let onEndCallback = null;

  const ENEMY_TYPES = {
    slime: { color: '#00ff41', emoji: '🟢', bgColor: '#0a1a0a' },
    goblin: { color: '#ff6600', emoji: '👺', bgColor: '#1a0d00' },
    bat: { color: '#cc00ff', emoji: '🦇', bgColor: '#0d001a' },
    wolf: { color: '#888888', emoji: '🐺', bgColor: '#0d0d0d' },
    fairy: { color: '#ff00ff', emoji: '🧚', bgColor: '#1a001a' },
    golem: { color: '#886644', emoji: '🪨', bgColor: '#1a0d00' },
    undead: { color: '#00ffaa', emoji: '💀', bgColor: '#001a0d' },
    demon: { color: '#ff0033', emoji: '😈', bgColor: '#1a0000' },
    specter: { color: '#6666ff', emoji: '👻', bgColor: '#00001a' },
  };

  function start(enemyTemplate, onEnd) {
    const s = State.get();
    const equip = State.getEquip();
    battleState = {
      enemy: {
        ...enemyTemplate,
        currentHp: enemyTemplate.hp,
        maxHp: enemyTemplate.hp,
      },
      player: {
        hp: s.player.hp,
        maxHp: s.player.maxHp,
        atk: equip.atk,
        def: equip.def,
      },
      turn: 'player',
      log: [`${enemyTemplate.name} aparece!`],
      state: 'active',
      actionDone: false,
    };
    onEndCallback = onEnd;
    render();
  }

  async function playerAttack() {
    if (!battleState || battleState.state !== 'active' || battleState.turn !== 'player') return;
    if (battleState.actionDone) return;

    const result = await API.combatAttack();
    const dmg = result.playerDamage;
    battleState.enemy.currentHp = Math.max(0, battleState.enemy.currentHp - dmg);
    battleState.log.push(`Voce atacou por ${dmg} de dano!`);
    battleState.actionDone = true;

    if (battleState.enemy.currentHp <= 0) {
      battleState.state = 'victory';
      await handleVictory();
    } else {
      setTimeout(() => enemyTurn(), 800);
    }
    render();
  }

  function playerDefend() {
    if (!battleState || battleState.state !== 'active' || battleState.turn !== 'player') return;
    if (battleState.actionDone) return;

    battleState.log.push('Voce assumiu postura defensiva!');
    battleState.player.defending = true;
    battleState.actionDone = true;
    setTimeout(() => enemyTurn(), 600);
    render();
  }

  function playerFlee() {
    if (!battleState || battleState.state !== 'active') return;
    if (Math.random() < 0.5) {
      battleState.log.push('Voce fugiu com sucesso!');
      battleState.state = 'fled';
      setTimeout(() => endBattle('fled'), 800);
    } else {
      battleState.log.push('Nao conseguiu fugir!');
      battleState.actionDone = true;
      setTimeout(() => enemyTurn(), 600);
    }
    render();
  }

  async function enemyTurn() {
    if (!battleState || battleState.state !== 'active') return;

    const result = await API.combatEnemyAttack({
      enemyAtk: battleState.enemy.atk,
      defending: battleState.player.defending || false,
    });

    battleState.player.defending = false;
    // Sincroniza HP local E no State
    battleState.player.hp = result.playerHp;
    State.get().player.hp = result.playerHp;
    battleState.log.push(`${battleState.enemy.name} atacou por ${result.damage} de dano!`);
    battleState.turn = 'player';
    battleState.actionDone = false;

    if (result.dead) {
      battleState.state = 'defeat';
      battleState.log.push('Voce foi derrotado!');
      setTimeout(() => endBattle('defeat'), 1200);
    }
    render();
  }

  async function handleVictory() {
    const e = battleState.enemy;
    const result = await API.combatVictory({
      xp: e.xp,
      gold: e.gold,
      dropItem: e.drop?.item,
      dropChance: e.drop?.chance || 0,
    });

    battleState.log.push(`Vitoria! +${e.xp} XP, +${e.gold} ouro`);

    if (result.dropped) {
      const names = {
        iron_ore: 'Minerio de Ferro', magic_herb: 'Erva Magica',
        silver_ore: 'Prata Bruta', mana_crystal: 'Cristal de Mana',
        titanium: 'Titanio', dragon_scale: 'Escama de Dragao',
      };
      battleState.log.push(`Voce encontrou: ${names[result.dropped] || result.dropped}!`);
    }

    if (result.levelUp) {
      battleState.log.push(`NIVEL UP! Agora voce e nivel ${result.level}!`);
    }

    // Sincroniza estado completo do servidor
    if (result.state) {
      State.syncFromServer(result.state);
      battleState.player.hp = result.state.player.hp;
      battleState.player.maxHp = result.state.player.maxHp;
    }

    render();
    setTimeout(() => endBattle('victory'), 1500);
  }

  function endBattle(result) {
    if (onEndCallback) onEndCallback(result, battleState?.enemy);
    battleState = null;
  }

  function getState() { return battleState; }

  function render() {
    const el = document.getElementById('combat-overlay');
    if (!el || !battleState) return;

    const e = battleState.enemy;
    const p = battleState.player;
    const typeInfo = ENEMY_TYPES[e.type] || ENEMY_TYPES.slime;
    const eHpPct = Math.round((e.currentHp / e.maxHp) * 100);
    const pHpPct = Math.round((p.hp / p.maxHp) * 100);
    const isActive = battleState.state === 'active';
    const recentLogs = battleState.log.slice(-4);

    el.innerHTML = `
      <div class="combat-scene" style="background:${typeInfo.bgColor}">
        <div class="combatant enemy-side">
          <div class="combatant-name">${e.name}</div>
          <div class="enemy-sprite">${typeInfo.emoji}</div>
          <div class="hp-bar-wrap">
            <div class="hp-bar" style="width:${eHpPct}%;background:${eHpPct > 50 ? 'var(--neon-green)' : eHpPct > 25 ? 'var(--neon-yellow)' : 'var(--neon-red)'}"></div>
          </div>
          <div class="hp-text">${e.currentHp} / ${e.maxHp}</div>
        </div>
        <div class="combat-vs">///</div>
        <div class="combatant player-side">
          <div class="combatant-name">${State.get().player.name}</div>
          <div class="player-sprite">🧙</div>
          <div class="hp-bar-wrap">
            <div class="hp-bar" style="width:${pHpPct}%;background:${pHpPct > 50 ? 'var(--neon-green)' : pHpPct > 25 ? 'var(--neon-yellow)' : 'var(--neon-red)'}"></div>
          </div>
          <div class="hp-text">${p.hp} / ${p.maxHp}</div>
        </div>
      </div>
      <div class="combat-log">
        ${recentLogs.map(l => `<div class="log-entry">${l}</div>`).join('')}
      </div>
      <div class="combat-actions">
        <button class="combat-btn atk" ${!isActive || battleState.actionDone ? 'disabled' : ''} onclick="Combat.playerAttack()">// ATACAR</button>
        <button class="combat-btn def" ${!isActive || battleState.actionDone ? 'disabled' : ''} onclick="Combat.playerDefend()">// DEFENDER</button>
        <button class="combat-btn fle" ${!isActive ? 'disabled' : ''} onclick="Combat.playerFlee()">// FUGIR</button>
      </div>
      ${battleState.state === 'victory' ? '<div class="combat-result victory">VITORIA</div>' : ''}
      ${battleState.state === 'defeat' ? '<div class="combat-result defeat">DERROTA</div>' : ''}
    `;
  }

  return { start, playerAttack, playerDefend, playerFlee, getState, render };
})();
