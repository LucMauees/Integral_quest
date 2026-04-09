// ===== INTEGRAL QUEST – QUEST SYSTEM (API Client) =====

const QuestSystem = (() => {

  function initQuests() {
    // Inicializacao feita pelo backend Python
  }

  function acceptQuest(id) {
    // Gerenciado pelo backend
  }

  async function getActiveQuests() {
    return API.getActiveQuests();
  }

  async function getCompletedQuests() {
    return API.getCompletedQuests();
  }

  async function checkObjective(type, data) {
    const result = await API.checkObjective(type, data || {});
    if (result.state) State.syncFromServer(result.state);
    if (result.notifications) {
      result.notifications.forEach(n => Game?.notify(n, 'gold'));
    }
    return result;
  }

  return { initQuests, acceptQuest, getActiveQuests, getCompletedQuests, checkObjective };
})();
