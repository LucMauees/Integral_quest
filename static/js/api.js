// ===== INTEGRAL QUEST – API CLIENT =====
// Modulo de comunicacao com o backend Python/Flask

const API = (() => {
  const BASE = '';

  async function get(url) {
    const res = await fetch(BASE + url);
    return res.json();
  }

  async function post(url, data = {}) {
    const res = await fetch(BASE + url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  }

  return {
    // Estado
    getState:    ()       => get('/api/state'),
    updateState: (patch)  => post('/api/state', patch),
    newGame:     ()       => post('/api/new_game'),
    loadGame:    ()       => post('/api/load_game'),

    // Config
    getConfig:   ()       => get('/api/config'),

    // Mapas
    getMap:      (id)     => get(`/api/maps/${id}`),
    isSolid:     (mapId, tx, ty) => post('/api/maps/solid', { mapId, tx, ty }),
    getPortal:   (mapId, tx, ty) => post('/api/maps/portal', { mapId, tx, ty }),
    getEntity:   (mapId, tx, ty) => post('/api/maps/entity', { mapId, tx, ty }),
    getMathCurve:(mapId, tx, ty) => post('/api/maps/math_curve', { mapId, tx, ty }),

    // Matematica
    getProblem:       (phase)   => get(`/api/math/problem/${phase}`),
    getProblemById:   (id)      => get(`/api/math/problem_by_id/${id}`),
    validateAnswer:   (problemId, answer) => post('/api/math/validate', { problemId, answer }),
    getBossChallenge: (bossId)  => get(`/api/math/boss/${bossId}`),

    validateMath:     (data)  => post('/api/math/validate_free', data),

    // Combate
    combatAttack:     ()       => post('/api/combat/attack'),
    combatEnemyAttack:(data)   => post('/api/combat/enemy_attack', data),
    combatVictory:    (data)   => post('/api/combat/victory', data),

    // Forja
    forgeCheck:  (phase)       => post('/api/forge/check', { phase }),
    forgeRefine: (data)        => post('/api/forge/refine', data),

    // Boss
    bossSubmit:  (data)        => post('/api/boss/submit', data),
    bossVictory: (data)        => post('/api/boss/victory', data),

    // Quests
    getActiveQuests:    ()     => get('/api/quests/active'),
    getCompletedQuests: ()     => get('/api/quests/completed'),
    checkObjective:     (type, data) => post('/api/quests/check', { type, data }),

    // Jogador
    healPlayer:  ()            => post('/api/player/heal'),
    damagePlayer:(amount)      => post('/api/player/damage', { amount }),
  };
})();
