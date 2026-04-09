// ===== INTEGRAL QUEST – GAME STATE (Client + API) =====
// Estado mantido localmente para performance, sincronizado com Python backend

const State = (() => {
  let data = null;

  async function load() {
    try {
      const result = await API.loadGame();
      data = result.state || result;
    } catch (e) {
      data = _defaults();
    }
  }

  function _defaults() {
    return {
      phase: 'early', zone: 'eldoria',
      bossesDefeated: [], unlockedZones: ['eldoria', 'forest1'],
      player: { name: 'Heroi', hp: 100, maxHp: 100, xp: 0, level: 1, equipLevel: 0, gold: 50 },
      inventory: { iron_ore: 3, magic_herb: 0, silver_ore: 0, mana_crystal: 0, titanium: 0, dragon_scale: 0 },
      quests: { active: [], completed: [] },
      pos: { x: 5, y: 7, zone: 'eldoria' },
      stats: { integralsAttempted: 0, integralsCorrect: 0, enemiesDefeated: 0, refinements: 0 },
      flags: {},
    };
  }

  function save() {
    API.updateState(data).catch(() => {});
  }

  async function reset() {
    const result = await API.newGame();
    data = result.state || result;
  }

  function get() { return data; }

  function update(patch) {
    deepMerge(data, patch);
    save();
  }

  function deepMerge(target, source) {
    for (const key of Object.keys(source)) {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        if (!target[key]) target[key] = {};
        deepMerge(target[key], source[key]);
      } else {
        target[key] = source[key];
      }
    }
  }

  function syncFromServer(serverState) {
    data = serverState;
  }

  function getEquip() {
    return CFG.EQUIP_LEVELS[data.player.equipLevel] || CFG.EQUIP_LEVELS[0];
  }

  function addItem(item, qty = 1) {
    if (data.inventory[item] !== undefined) {
      data.inventory[item] += qty;
      save();
    }
  }

  function removeItem(item, qty = 1) {
    if (data.inventory[item] >= qty) {
      data.inventory[item] -= qty;
      save();
      return true;
    }
    return false;
  }

  function addXp(amount) {
    data.player.xp += amount;
    const threshold = data.player.level * 100;
    if (data.player.xp >= threshold) {
      data.player.level++;
      data.player.xp -= threshold;
      data.player.maxHp += 10;
      data.player.hp = data.player.maxHp;
      save();
      return { levelUp: true, level: data.player.level };
    }
    save();
    return { levelUp: false };
  }

  function healPlayer(amount) {
    data.player.hp = Math.min(data.player.maxHp, data.player.hp + amount);
    save();
  }

  function damagePlayer(amount) {
    data.player.hp = Math.max(0, data.player.hp - amount);
    save();
    return data.player.hp <= 0;
  }

  function unlockZone(zone) {
    if (!data.unlockedZones.includes(zone)) {
      data.unlockedZones.push(zone);
      save();
    }
  }

  function defeatBoss(bossId) {
    if (!data.bossesDefeated.includes(bossId)) {
      data.bossesDefeated.push(bossId);
      save();
    }
  }

  function upgradeEquip() {
    if (data.player.equipLevel < CFG.EQUIP_LEVELS.length - 1) {
      data.player.equipLevel++;
      data.stats.refinements++;
      save();
      return CFG.EQUIP_LEVELS[data.player.equipLevel];
    }
    return null;
  }

  function recordAttempt(correct) {
    data.stats.integralsAttempted++;
    if (correct) data.stats.integralsCorrect++;
    save();
  }

  return {
    load, save, reset, get, update, syncFromServer,
    getEquip, addItem, removeItem,
    addXp, healPlayer, damagePlayer,
    unlockZone, defeatBoss, upgradeEquip,
    recordAttempt,
  };
})();
