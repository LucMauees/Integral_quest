// ===== INTEGRAL QUEST – MATH ENGINE (API Client) =====
// Validacao feita no backend Python. Este modulo faz cache local dos problemas.

const MathEngine = (() => {
  let problemCache = {};

  async function getByPhase(phase, count = 1) {
    const result = await API.getProblem(phase);
    if (result) problemCache[result.id] = result;
    return result;
  }

  async function getById(id) {
    if (problemCache[id]) return problemCache[id];
    const result = await API.getProblemById(id);
    if (result) problemCache[id] = result;
    return result;
  }

  async function validate(problemId, playerAnswer) {
    return API.validateAnswer(problemId, playerAnswer);
  }

  async function getBossChallenge(bossId) {
    const result = await API.getBossChallenge(bossId);
    if (result && result.problems) {
      result.problems.forEach(p => { if (p) problemCache[p.id] = p; });
    }
    return result;
  }

  return { getByPhase, getById, validate, getBossChallenge };
})();
