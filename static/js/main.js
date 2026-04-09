// ===== INTEGRAL QUEST – MAIN GAME LOOP (com API Python) =====

const Game = (() => {
  let screen  = 'title';
  let canvas, animId;

  let playerPos   = { x: 5, y: 7 };
  let camOffset   = { x: 0, y: 0 };
  const HALF_COLS = Math.floor(CFG.COLS / 2);
  const HALF_ROWS = Math.floor(CFG.ROWS / 2);

  let enemies     = [];
  let lastSpawn   = 0;
  let moveTimer   = 0;
  let MOVE_DELAY  = 140;

  let dialogQueue  = [];
  let dialogSpeaker = '';
  let dialogAction  = null;

  let notification = null;

  const keys = {};
  let lastMoveTime = 0;

  async function init() {
    canvas = document.getElementById('game-canvas');
    Renderer.init(canvas);

    await State.load();

    const s = State.get();

    // Pre-carregar mapas
    await Promise.all(['eldoria', 'forest1', 'forest2', 'dungeon'].map(id => Maps.loadMap(id)));

    playerPos = { ...s.pos };
    camOffset = computeCam(playerPos);
    spawnEnemies();

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', e => { keys[e.key] = false; });

    updateSidePanel();
    requestAnimationFrame(loop);
  }

  function computeCam(pos) {
    return {
      x: Math.max(0, pos.x - HALF_COLS),
      y: Math.max(0, pos.y - HALF_ROWS),
    };
  }

  function loop(ts) {
    animId = requestAnimationFrame(loop);
    const now = Date.now();

    Renderer.clear();

    if (screen === 'title') {
      Renderer.drawTitle();
    } else if (screen === 'gameover') {
      Renderer.drawGameOver();
    } else if (screen === 'victory') {
      Renderer.drawVictory();
    } else if (screen === 'explore' || screen === 'dialog') {
      updateMovement(now);
      updateEnemyAI(now);
      drawWorld();
      if (screen === 'dialog') drawDialog();
    }

    if (notification) {
      notification.life--;
      if (notification.life <= 0) notification = null;
    }
  }

  function updateMovement(now) {
    if (screen !== 'explore') return;
    if (now - lastMoveTime < MOVE_DELAY) return;

    let dx = 0, dy = 0;
    if (keys['ArrowUp']    || keys['w'] || keys['W']) dy = -1;
    if (keys['ArrowDown']  || keys['s'] || keys['S']) dy =  1;
    if (keys['ArrowLeft']  || keys['a'] || keys['A']) dx = -1;
    if (keys['ArrowRight'] || keys['d'] || keys['D']) dx =  1;

    if (dx === 0 && dy === 0) return;

    const nx = playerPos.x + dx;
    const ny = playerPos.y + dy;
    const s  = State.get();

    if (Maps.isSolid(s.zone, nx, ny)) return;

    playerPos.x = nx;
    playerPos.y = ny;
    camOffset   = computeCam(playerPos);
    lastMoveTime = now;

    State.update({ pos: { x: nx, y: ny, zone: s.zone } });

    const portal = Maps.getPortalAt(s.zone, nx, ny);
    if (portal) handlePortal(portal, s);

    checkEnemyEncounter(nx, ny);

    const curve = Maps.getMathCurveAt(s.zone, nx, ny);
    if (curve) handleMathCurve(curve);

    updateSidePanel();
  }

  function handlePortal(portal, s) {
    if (portal.reqZone && !s.unlockedZones.includes(portal.reqZone)) {
      showDialog([portal.reqMsg || 'Esta area esta bloqueada.'], '// BLOQUEADO');
      return;
    }
    changeZone(portal.target, portal.targetPos);
  }

  function changeZone(zoneId, targetPos) {
    State.update({ zone: zoneId, pos: { x: targetPos.x, y: targetPos.y, zone: zoneId } });
    playerPos = { ...targetPos };
    camOffset = computeCam(playerPos);
    enemies   = [];
    lastSpawn = 0;
    spawnEnemies();
    notify(`Chegando em: ${Maps.get(zoneId)?.name || zoneId}`, 'info');
  }

  function spawnEnemies() {
    const s   = State.get();
    const map = Maps.get(s.zone);
    if (!map || !map.enemies || !map.enemies.length || map.id === 'eldoria') return;

    const ENEMY_EMOJIS = {
      slime: '🟢', goblin: '👺', bat: '🦇',
      wolf: '🐺', fairy: '🧚', golem: '🪨',
      undead: '💀', demon: '😈', specter: '👻',
    };

    for (let i = 0; i < 5; i++) {
      const template = map.enemies[Math.floor(Math.random() * map.enemies.length)];
      let ex, ey;
      do {
        ex = 2 + Math.floor(Math.random() * (CFG.COLS - 4));
        ey = 2 + Math.floor(Math.random() * (CFG.ROWS - 4));
      } while (Maps.isSolid(s.zone, ex, ey) || (Math.abs(ex - playerPos.x) < 3 && Math.abs(ey - playerPos.y) < 3));

      enemies.push({
        ...template,
        id: i,
        maxHp: template.hp,
        currentHp: template.hp,
        screenX: ex * CFG.TILE,
        screenY: ey * CFG.TILE,
        tileX: ex, tileY: ey,
        alive: true,
        emoji: ENEMY_EMOJIS[template.type] || '>',
        moveTimer: 0,
      });
    }
  }

  function updateEnemyAI(now) {
    const s = State.get();
    if (s.zone === 'eldoria') return;

    enemies.forEach(e => {
      if (!e.alive) return;
      e.moveTimer = (e.moveTimer || 0) + 1;
      if (e.moveTimer < 90) return;
      e.moveTimer = 0;

      const dx = playerPos.x - e.tileX;
      const dy = playerPos.y - e.tileY;

      let mx = 0, my = 0;
      if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
        mx = dx > 0 ? 1 : -1;
        my = dy > 0 ? 1 : -1;
      } else {
        mx = Math.sign(dx) * (Math.random() < 0.6 ? 1 : 0);
        my = Math.sign(dy) * (Math.random() < 0.6 ? 1 : 0);
      }

      if (mx !== 0) my = 0;
      const nx = e.tileX + mx;
      const ny = e.tileY + my;

      if (!Maps.isSolid(s.zone, nx, ny) && !enemies.some(o => o !== e && o.alive && o.tileX === nx && o.tileY === ny)) {
        e.tileX = nx;
        e.tileY = ny;
        e.screenX = nx * CFG.TILE;
        e.screenY = ny * CFG.TILE;
      }
    });

    if (enemies.filter(e => e.alive).length === 0) {
      setTimeout(spawnEnemies, 3000);
    }
  }

  function checkEnemyEncounter(tx, ty) {
    const nearby = enemies.find(e => e.alive && e.tileX === tx && e.tileY === ty);
    if (nearby) startCombat(nearby);

    const s = State.get();
    const map = Maps.get(s.zone);
    if (map?.boss && map.bossPos) {
      const { x, y } = map.bossPos;
      if (tx === x && ty === y && !s.bossesDefeated.includes(map.boss)) {
        startBossFight(map.boss);
      }
    }
  }

  function startCombat(enemy) {
    screen = 'combat';
    document.getElementById('combat-overlay').style.display = 'block';
    Combat.start(enemy, (result) => {
      document.getElementById('combat-overlay').style.display = 'none';
      screen = 'explore';
      if (result === 'victory') {
        enemies = enemies.filter(e => e !== enemy);
        QuestSystem.checkObjective('collect', {});
        notify('Inimigo derrotado!', 'ok');
      } else if (result === 'defeat') {
        handleGameOver();
      }
      updateSidePanel();
    });
  }

  function startBossFight(bossId) {
    screen = 'boss';
    BossFight.start(bossId, (result) => {
      screen = 'explore';
      if (result === 'victory') {
        notify('Boss derrotado! Nova area desbloqueada!', 'gold');
        // Recarregar estado do servidor
        API.getState().then(s => State.syncFromServer(s));
      } else if (result === 'defeat') {
        if (State.get().player.hp <= 0) handleGameOver();
        else notify('Voce recuou da batalha...', 'warn');
      }
      updateSidePanel();
    });
  }

  function handleGameOver() {
    screen = 'gameover';
    document.getElementById('gameover-overlay').style.display = 'flex';
  }

  function interact() {
    if (screen === 'dialog') { advanceDialog(); return; }
    if (screen !== 'explore') return;

    const s = State.get();
    const dirs = [{x:0,y:0},{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}];
    for (const d of dirs) {
      const entity = Maps.getEntityAt(s.zone, playerPos.x + d.x, playerPos.y + d.y);
      if (entity) { handleEntityInteract(entity); return; }
    }
  }

  function handleEntityInteract(entity) {
    QuestSystem.checkObjective('talk', { target: entity.id });

    if (entity.action === 'forge') {
      openForge();
    } else if (entity.action === 'inn') {
      openInn();
    } else if (entity.action === 'quest' || entity.action === 'questboard') {
      showDialog(entity.dialog, entity.name);
      document.getElementById('quests-panel').classList.add('highlight');
      setTimeout(() => document.getElementById('quests-panel').classList.remove('highlight'), 2000);
    } else if (entity.action === 'tutorial') {
      openTutorial();
    } else {
      showDialog(entity.dialog, entity.name);
    }
  }

  function openForge() {
    const s = State.get();
    Forge.open(s.phase, (result) => {
      if (result === 'success') notify('Equipamento refinado com sucesso!', 'gold');
      updateSidePanel();
    });
  }

  async function openInn() {
    const result = await API.healPlayer();
    if (result.ok) {
      State.syncFromServer(result.state);
      notify('Voce descansou e recuperou toda a vida! (-20 ouro)', 'ok');
      updateSidePanel();
    } else {
      showDialog(['Voce nao tem moedas suficientes para descansar! (20 ouro)'], 'Estalajadeira Mira');
    }
  }

  function openTutorial() {
    Tutorial.open(State.get().phase);
  }

  function handleMathCurve(curve) {
    screen = 'dialog';
    dialogQueue = [
      `${curve.description}`,
      'Uma quest matematica esta disponivel aqui!',
      curve.latex ? `Curva: ${curve.latex}` : '',
      'Resolva o problema no painel de quests.',
    ].filter(Boolean);
    dialogSpeaker = '? Descoberta Matematica';
    dialogAction = () => QuestSystem.checkObjective('math_spot', { target: curve.id });
  }

  function showDialog(lines, speaker, onEnd) {
    screen = 'dialog';
    dialogQueue  = [...lines];
    dialogSpeaker = speaker || '';
    dialogAction  = onEnd || null;
  }

  function advanceDialog() {
    if (dialogQueue.length > 1) {
      dialogQueue.shift();
    } else {
      dialogQueue = [];
      screen = 'explore';
      if (dialogAction) { dialogAction(); dialogAction = null; }
    }
  }

  function drawDialog() {
    if (!dialogQueue.length) return;
    const lines = [];
    const raw = dialogQueue[0];
    const words = raw.split(' ');
    let cur = '';
    words.forEach(w => {
      if ((cur + ' ' + w).length > 65) { lines.push(cur.trim()); cur = w; }
      else cur += ' ' + w;
    });
    if (cur.trim()) lines.push(cur.trim());
    Renderer.drawDialogBox(lines, dialogSpeaker);
  }

  function drawWorld() {
    const s = State.get();
    const map = Maps.get(s.zone);

    Renderer.drawMapLayer(camOffset.x, camOffset.y);
    Renderer.drawPortals(camOffset.x, camOffset.y);
    Renderer.drawEntities(camOffset.x, camOffset.y);

    if (map?.boss && map.bossPos) {
      Renderer.drawBossMarker(map.boss, map.bossPos, camOffset.x, camOffset.y, s.bossesDefeated.includes(map.boss));
    }

    if (map && map.id !== 'eldoria') {
      Renderer.drawEnemySpawns(enemies, camOffset.x, camOffset.y);
    }

    Renderer.drawPlayer(playerPos.x, playerPos.y, camOffset.x, camOffset.y);

    const s2 = State.get();
    const dirs2 = [{x:0,y:0},{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}];
    for (const d of dirs2) {
      const ent = Maps.getEntityAt(s2.zone, playerPos.x + d.x, playerPos.y + d.y);
      if (ent) {
        Renderer.drawInteractionPrompt(`Falar com ${ent.name}`);
        break;
      }
    }
    const portal = Maps.getPortalAt(s2.zone, playerPos.x, playerPos.y);
    if (portal) Renderer.drawInteractionPrompt('Viajar');

    Renderer.drawHUD({ notification });
  }

  function onKeyDown(e) {
    keys[e.key] = true;

    if (e.key === 'e' || e.key === 'E' || e.key === ' ' || e.key === 'Enter') {
      if (screen === 'title') { screen = 'explore'; return; }
      interact();
    }

    if (e.key === 'Escape') {
      if (screen === 'dialog') { advanceDialog(); }
    }
  }

  async function updateSidePanel() {
    const s = State.get();
    if (!s) return;
    const p = s.player;
    const equip = State.getEquip();

    const stats = document.getElementById('stats-panel');
    if (stats) {
      const MATERIAL_NAMES = {
        iron_ore: 'Minerio de Ferro', magic_herb: 'Erva Magica',
        silver_ore: 'Prata Bruta', mana_crystal: 'Cristal de Mana',
        titanium: 'Titanio', dragon_scale: 'Escama de Dragao',
      };
      const invHTML = Object.entries(s.inventory)
        .filter(([,v]) => v > 0)
        .map(([k, v]) => `<div class="inv-item"><span>${MATERIAL_NAMES[k] || k}</span><span class="inv-qty">${v}</span></div>`)
        .join('') || '<div class="inv-empty">Inventario vazio</div>';

      stats.innerHTML = `
        <div class="panel-title">// ${p.name}</div>
        <div class="stat-row">Nivel: <strong>${p.level}</strong></div>
        <div class="stat-row">HP: <strong>${p.hp}/${p.maxHp}</strong></div>
        <div class="stat-row">Ouro: <strong class="gold">${p.gold}g</strong></div>
        <div class="stat-row">XP: ${p.xp}/${p.level * 100}</div>
        <div class="equip-name">[${equip.name}]</div>
        <div class="stat-row small">ATK: ${equip.atk} // DEF: ${equip.def}</div>
        <div class="panel-title" style="margin-top:8px">// INVENTARIO</div>
        ${invHTML}
        <div class="panel-title" style="margin-top:8px">// ESTATISTICAS</div>
        <div class="stat-row small">Integrais: ${s.stats.integralsCorrect}/${s.stats.integralsAttempted}</div>
        <div class="stat-row small">Inimigos: ${s.stats.enemiesDefeated}</div>
        <div class="stat-row small">Refinamentos: ${s.stats.refinements}</div>
      `;
    }

    // Quests - carregar do servidor
    const questsPanel = document.getElementById('quests-panel');
    if (questsPanel) {
      try {
        const [active, completed] = await Promise.all([
          QuestSystem.getActiveQuests(),
          QuestSystem.getCompletedQuests(),
        ]);

        const activeHTML = active.map(q => `
          <div class="quest-item active">
            <div class="quest-name">// ${q.name}</div>
            <div class="quest-desc">${q.desc}</div>
            <div class="quest-reward">Recompensa: ${q.rewardText}</div>
          </div>
        `).join('') || '<div class="inv-empty">Nenhuma quest ativa</div>';

        const doneHTML = completed.slice(-3).map(q => `
          <div class="quest-item done">[OK] ${q.name}</div>
        `).join('');

        questsPanel.innerHTML = `
          <div class="panel-title">// MISSOES ATIVAS</div>
          ${activeHTML}
          ${doneHTML ? `<div class="panel-title" style="margin-top:8px">Concluidas</div>${doneHTML}` : ''}
        `;
      } catch (e) {
        // Fallback se API falhar
      }
    }
  }

  function notify(text, type = 'info') {
    notification = { text, type, life: 180 };
  }

  function startGame() {
    screen = 'explore';
    document.getElementById('title-overlay').style.display = 'none';
  }

  async function newGame() {
    await State.reset();
    await Promise.all(['eldoria', 'forest1', 'forest2', 'dungeon'].map(id => Maps.loadMap(id)));
    const s = State.get();
    playerPos = { x: s.pos.x, y: s.pos.y };
    camOffset = computeCam(playerPos);
    enemies = [];
    spawnEnemies();
    screen = 'explore';
    document.getElementById('title-overlay').style.display = 'none';
    document.getElementById('gameover-overlay').style.display = 'none';
    updateSidePanel();
    notify('Novo jogo iniciado! Bem-vindo a Eldoria.', 'info');
  }

  function continueGame() {
    screen = 'explore';
    document.getElementById('title-overlay').style.display = 'none';
    notify('Jogo carregado!', 'info');
  }

  return { init, startGame, newGame, continueGame, notify, updateSidePanel };
})();

window.addEventListener('DOMContentLoaded', () => {
  Game.init();
});
