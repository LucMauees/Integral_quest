"""INTEGRAL QUEST - Sistema de Quests (Python)"""


ALL_QUESTS = [
    {
        "id": "q_intro",
        "name": "Primeiro Passo",
        "desc": "Va ate a forja (edificio com porta laranja) em Eldoria e pressione E para falar com Aldric.",
        "phase": "early",
        "objectives": [{"type": "talk", "target": "blacksmith", "done": False}],
        "reward": {"gold": 20, "item": None},
        "rewardText": "20 moedas de ouro",
        "unlockQuest": "q_materials1",
    },
    {
        "id": "q_materials1",
        "name": "Forjando o Futuro",
        "desc": "Saia pelo portal ao sul de Eldoria para a Floresta Verdejante. Derrote Gosmas e Goblins para dropar Minerio de Ferro (precisa de 3).",
        "phase": "early",
        "objectives": [{"type": "collect", "item": "iron_ore", "qty": 3, "done": False}],
        "reward": {"gold": 30, "item": None},
        "rewardText": "30 moedas de ouro",
        "unlockQuest": "q_refine1",
    },
    {
        "id": "q_refine1",
        "name": "A Arte do Refinamento",
        "desc": "Com os materiais no inventario, volte a Eldoria e fale com Aldric na forja. Resolva a integral apresentada para refinar seu equipamento.",
        "phase": "early",
        "objectives": [{"type": "refine", "qty": 1, "done": False}],
        "reward": {"gold": 50, "item": None},
        "rewardText": "50 moedas de ouro",
        "unlockQuest": "q_boss1",
    },
    {
        "id": "q_boss1",
        "name": "O Guardiao da Floresta",
        "desc": "Encontre o Guardiao (icone verde) na Floresta Verdejante. Voce precisara resolver 3 integrais de integracao direta. Dica: fale com Prof. Euler antes para revisar as tecnicas!",
        "phase": "early",
        "objectives": [{"type": "boss", "target": "boss1", "done": False}],
        "reward": {"gold": 100, "item": None},
        "rewardText": "100 moedas de ouro + acesso a Floresta Sombria",
        "unlockQuest": "q_area1",
    },
    {
        "id": "q_area1",
        "name": "A Area Misteriosa",
        "desc": "Explore a Floresta Verdejante e encontre o simbolo matematico brilhante no mapa. Pressione E para interagir e resolva a integral definida.",
        "phase": "early",
        "objectives": [{"type": "math_spot", "target": "curve1", "done": False}],
        "reward": {"gold": 60, "item": None},
        "rewardText": "60 moedas de ouro",
        "unlockQuest": "q_materials2",
    },
    {
        "id": "q_materials2",
        "name": "Materiais Raros",
        "desc": "Avance para a Floresta Sombria (portal ao sul). Derrote Fadas Corrompidas e Golens para dropar Cristais de Mana (precisa de 2).",
        "phase": "mid",
        "objectives": [{"type": "collect", "item": "mana_crystal", "qty": 2, "done": False}],
        "reward": {"gold": 80, "item": None},
        "rewardText": "80 moedas de ouro",
        "unlockQuest": "q_boss2",
    },
    {
        "id": "q_boss2",
        "name": "O Feiticeiro das Sombras",
        "desc": "Encontre o Feiticeiro (icone roxo) na Floresta Sombria. Ele exige 3 integrais de substituicao e por partes. Consulte Prof. Euler para aprender as tecnicas!",
        "phase": "mid",
        "objectives": [{"type": "boss", "target": "boss2", "done": False}],
        "reward": {"gold": 150, "item": None},
        "rewardText": "150 moedas de ouro + acesso a Dungeon do Arcano",
        "unlockQuest": "q_dungeon_prep",
    },
    {
        "id": "q_dungeon_prep",
        "name": "Preparacao Final",
        "desc": "Refine seu equipamento ate nivel 4 na forja de Aldric. Voce precisara de Titanio e Escamas de Dragao (drops da Dungeon). Cada refinamento exige resolver uma integral.",
        "phase": "end",
        "objectives": [{"type": "equip_level", "level": 4, "done": False}],
        "reward": {"gold": 200, "item": None},
        "rewardText": "200 moedas de ouro",
        "unlockQuest": "q_boss3",
    },
    {
        "id": "q_boss3",
        "name": "O Dragao Arcano",
        "desc": "Enfrente o Dragao Arcano (icone vermelho) na Dungeon. Resolva 3 integrais de fracoes parciais e improprias. Prepare-se bem — cada erro custa 50 HP!",
        "phase": "end",
        "objectives": [{"type": "boss", "target": "boss3", "done": False}],
        "reward": {"gold": 500, "item": None},
        "rewardText": "500 moedas de ouro + VITORIA!",
        "unlockQuest": None,
    },
]


def get_quest_by_id(quest_id):
    for q in ALL_QUESTS:
        if q["id"] == quest_id:
            return q
    return None


def init_quests(state):
    s = state.get()
    if not s["quests"]["active"] and not s["quests"]["completed"]:
        accept_quest(state, "q_intro")
        accept_quest(state, "q_materials1")


def accept_quest(state, quest_id):
    s = state.get()
    if quest_id in s["quests"]["active"] or quest_id in s["quests"]["completed"]:
        return
    q = get_quest_by_id(quest_id)
    if not q:
        return
    s["quests"]["active"].append(quest_id)
    state.save()


def get_active_quests(state):
    s = state.get()
    result = []
    for qid in s["quests"]["active"]:
        template = get_quest_by_id(qid)
        if template:
            result.append({
                **template,
                "progress": s["flags"].get(f"quest_{qid}", {}),
            })
    return result


def get_completed_quests(state):
    s = state.get()
    result = []
    for qid in s["quests"]["completed"]:
        template = get_quest_by_id(qid)
        if template:
            result.append(template)
    return result


def check_objective(state, obj_type, data=None):
    if data is None:
        data = {}
    s = state.get()
    to_unlock = []
    notifications = []

    for qid in list(s["quests"]["active"]):
        template = get_quest_by_id(qid)
        if not template:
            continue

        all_done = True
        for obj in template["objectives"]:
            if obj["type"] != obj_type:
                if not obj.get("done"):
                    all_done = False
                continue

            met = False
            if obj_type == "collect":
                met = s["inventory"].get(obj.get("item", ""), 0) >= obj.get("qty", 1)
            elif obj_type == "talk":
                met = data.get("target") == obj.get("target")
            elif obj_type == "boss":
                met = obj.get("target") in s["bossesDefeated"]
            elif obj_type == "refine":
                met = s["stats"]["refinements"] >= obj.get("qty", 1)
            elif obj_type == "equip_level":
                met = s["player"]["equipLevel"] >= obj.get("level", 0)
            elif obj_type == "math_spot":
                met = data.get("target") == obj.get("target")

            if met:
                obj["done"] = True
            if not obj.get("done"):
                all_done = False

        if all_done:
            s["quests"]["active"] = [x for x in s["quests"]["active"] if x != qid]
            s["quests"]["completed"].append(qid)
            if template["reward"].get("gold"):
                s["player"]["gold"] += template["reward"]["gold"]
            if template.get("unlockQuest"):
                to_unlock.append(template["unlockQuest"])
            state.save()
            notifications.append(f'Quest concluida: "{template["name"]}"! +{template["reward"].get("gold", 0)} ouro')

    for uid in to_unlock:
        accept_quest(state, uid)

    return notifications
