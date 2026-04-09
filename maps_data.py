"""INTEGRAL QUEST - Dados dos Mapas (Python)"""

from config import CFG

T = CFG["T"]

ELDORIA = {
    "id": "eldoria",
    "name": "Eldoria",
    "bgMusic": "town",
    "spawnPos": {"x": 9, "y": 10},
    "tiles": [
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,1],
        [1,5,4,4,4,5,5,4,4,4,5,5,5,4,4,4,5,5,5,1],
        [1,5,4,6,4,5,5,4,6,4,5,5,5,4,6,4,5,5,5,1],
        [1,5,4,6,4,5,5,4,6,4,5,5,5,4,6,4,5,5,5,1],
        [1,5,4,7,4,5,5,4,7,4,5,5,5,4,7,4,5,5,5,1],
        [1,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,1],
        [1,5,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,5,1],
        [1,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,1],
        [1,5,5,5,5,5,5,4,4,4,4,4,5,5,5,5,5,5,5,1],
        [1,5,5,5,5,5,5,4,6,6,6,4,5,5,5,5,5,5,5,1],
        [1,5,5,5,5,5,5,4,4,7,4,4,5,5,5,5,5,5,5,1],
        [1,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,1],
        [1,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,1],
        [1,1,1,1,1,1,1,1,1,1,8,1,1,1,1,1,1,1,1,1],
    ],
    "portals": [
        {"x": 10, "y": 14, "target": "forest1", "targetPos": {"x": 10, "y": 1}, "reqZone": None},
    ],
    "entities": [
        {"type": "npc", "id": "blacksmith", "x": 3, "y": 4, "name": "Ferreiro Aldric",
         "dialog": ["Bem-vindo a minha forja!", "Traga materiais e resolva um problema matematico para refinar seu equipamento."],
         "action": "forge"},
        {"type": "npc", "id": "questgiver", "x": 8, "y": 4, "name": "Capitao Lyra",
         "dialog": ["Aventureiro! Preciso de ajuda.", "Aceite minhas missoes e torne-se mais forte."],
         "action": "quest"},
        {"type": "npc", "id": "innkeeper", "x": 14, "y": 4, "name": "Estalajadeira Mira",
         "dialog": ["Descanse aqui por 20 moedas de ouro e recupere toda sua vida!"],
         "action": "inn"},
        {"type": "npc", "id": "professor", "x": 9, "y": 10, "name": "Prof. Euler",
         "dialog": ["Filhos do conhecimento!", "Posso explicar as tecnicas de integracao que os monstros desta terra usam como energia."],
         "action": "tutorial"},
        {"type": "sign", "id": "questboard", "x": 6, "y": 7, "name": "Quadro de Missoes",
         "dialog": ["[Missoes disponiveis no painel a direita]"],
         "action": "questboard"},
    ],
    "enemies": [],
    "mathCurves": [],
    "boss": None,
    "bossPos": None,
}

FOREST1 = {
    "id": "forest1",
    "name": "Floresta Verdejante",
    "bgMusic": "forest",
    "spawnPos": {"x": 10, "y": 2},
    "tiles": [
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,1,1,0,0,0,0,0,0,0,8,0,0,0,0,0,0,1,1,1],
        [1,1,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,1,1],
        [1,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1],
        [1,0,0,0,0,0,1,0,2,2,2,2,0,1,0,0,0,0,0,1],
        [1,0,1,0,0,0,0,0,2,1,1,2,0,0,0,0,0,1,0,1],
        [1,0,0,0,0,1,0,0,2,0,0,2,0,0,1,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,2,2,2,2,0,0,0,0,0,0,0,1],
        [1,0,1,0,0,0,1,0,0,0,0,0,0,1,0,0,1,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,1,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,1],
        [1,1,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,1,1],
        [1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1],
        [1,1,1,1,1,1,1,1,1,1,8,1,1,1,1,1,1,1,1,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    ],
    "portals": [
        {"x": 10, "y": 1, "target": "eldoria", "targetPos": {"x": 10, "y": 13}, "reqZone": None},
        {"x": 10, "y": 13, "target": "forest2", "targetPos": {"x": 10, "y": 1},
         "reqZone": "forest2", "reqMsg": "Derrote o Guardiao da Floresta primeiro!"},
    ],
    "mathCurves": [
        {"id": "curve1", "x": 9, "y": 6, "label": "?", "questId": "q_area1",
         "description": "Uma curva estranha cruza o terreno aqui...",
         "latex": "f(x) = x^2, [0,2]"},
    ],
    "enemies": [
        {"type": "slime", "name": "Gosma Verde", "hp": 40, "atk": 8, "xp": 15, "gold": 5,
         "drop": {"item": "iron_ore", "chance": 0.6}},
        {"type": "goblin", "name": "Goblin Ladrao", "hp": 55, "atk": 12, "xp": 20, "gold": 8,
         "drop": {"item": "magic_herb", "chance": 0.5}},
        {"type": "bat", "name": "Morcego Sombrio", "hp": 30, "atk": 15, "xp": 18, "gold": 6,
         "drop": {"item": "iron_ore", "chance": 0.4}},
    ],
    "boss": "boss1",
    "bossPos": {"x": 17, "y": 3},
}

FOREST2 = {
    "id": "forest2",
    "name": "Floresta Sombria",
    "bgMusic": "forest_dark",
    "spawnPos": {"x": 10, "y": 2},
    "tiles": [
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,1,1,1,9,9,9,1,1,1,8,1,1,1,9,9,1,1,1,1],
        [1,1,9,9,9,1,9,9,1,9,9,9,1,9,9,1,9,9,1,1],
        [1,9,9,1,9,9,9,9,9,9,9,9,9,9,1,9,9,1,9,1],
        [1,9,1,9,9,1,3,3,9,1,1,9,3,3,9,9,1,9,9,1],
        [1,9,9,9,1,9,3,9,9,9,9,9,9,3,1,9,9,9,9,1],
        [1,1,9,9,9,9,9,9,1,9,9,1,9,9,9,9,9,1,9,1],
        [1,9,9,1,9,9,1,9,9,9,9,9,9,1,9,9,1,9,9,1],
        [1,9,1,9,9,9,9,9,9,1,1,9,9,9,9,9,9,9,9,1],
        [1,9,9,9,1,9,9,1,9,9,9,9,1,9,9,1,9,9,9,1],
        [1,1,9,9,9,9,1,9,9,9,9,9,9,1,9,9,9,9,1,1],
        [1,1,1,9,9,1,9,9,1,9,9,1,9,9,1,9,9,1,1,1],
        [1,1,1,1,9,9,9,1,1,9,9,1,1,9,9,9,1,1,1,1],
        [1,1,1,1,1,1,1,1,1,1,8,1,1,1,1,1,1,1,1,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    ],
    "portals": [
        {"x": 10, "y": 1, "target": "forest1", "targetPos": {"x": 10, "y": 12}, "reqZone": None},
        {"x": 10, "y": 13, "target": "dungeon", "targetPos": {"x": 10, "y": 1},
         "reqZone": "dungeon", "reqMsg": "Derrote o Feiticeiro das Sombras primeiro!"},
    ],
    "mathCurves": [],
    "enemies": [
        {"type": "wolf", "name": "Lobo Sombrio", "hp": 80, "atk": 20, "xp": 35, "gold": 12,
         "drop": {"item": "silver_ore", "chance": 0.6}},
        {"type": "fairy", "name": "Fada Corrompida", "hp": 70, "atk": 25, "xp": 40, "gold": 15,
         "drop": {"item": "mana_crystal", "chance": 0.5}},
        {"type": "golem", "name": "Golem de Pedra", "hp": 120, "atk": 18, "xp": 45, "gold": 20,
         "drop": {"item": "silver_ore", "chance": 0.7}},
    ],
    "boss": "boss2",
    "bossPos": {"x": 16, "y": 6},
}

DUNGEON = {
    "id": "dungeon",
    "name": "Dungeon do Arcano",
    "bgMusic": "dungeon",
    "spawnPos": {"x": 10, "y": 2},
    "tiles": [
        [4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4],
        [4,4,4,4,4,10,10,10,10,10,8,10,10,10,10,4,4,4,4,4],
        [4,4,4,10,10,10,4,10,10,10,10,10,10,4,10,10,10,4,4,4],
        [4,4,10,10,4,10,10,10,4,10,10,4,10,10,10,4,10,10,4,4],
        [4,10,10,10,10,10,4,10,10,10,10,10,10,4,10,10,10,10,10,4],
        [4,10,4,10,10,10,10,10,10,4,4,10,10,10,10,10,10,4,10,4],
        [4,10,10,10,4,10,10,4,10,10,10,10,4,10,10,4,10,10,10,4],
        [4,10,10,4,10,10,10,10,10,10,10,10,10,10,10,10,4,10,10,4],
        [4,10,4,10,10,10,4,10,10,4,4,10,10,4,10,10,10,4,10,4],
        [4,10,10,10,4,10,10,10,10,10,10,10,10,10,10,4,10,10,10,4],
        [4,10,10,10,10,10,4,10,10,10,10,10,10,4,10,10,10,10,10,4],
        [4,4,10,10,10,4,10,10,4,10,10,4,10,10,4,10,10,10,4,4],
        [4,4,4,10,10,10,10,4,4,10,10,4,4,10,10,10,10,4,4,4],
        [4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,],
        [4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4],
    ],
    "portals": [
        {"x": 10, "y": 1, "target": "forest2", "targetPos": {"x": 10, "y": 12}, "reqZone": None},
    ],
    "mathCurves": [],
    "enemies": [
        {"type": "undead", "name": "Guerreiro Morto-Vivo", "hp": 150, "atk": 30, "xp": 60, "gold": 25,
         "drop": {"item": "titanium", "chance": 0.6}},
        {"type": "demon", "name": "Demonio Menor", "hp": 130, "atk": 35, "xp": 70, "gold": 30,
         "drop": {"item": "dragon_scale", "chance": 0.4}},
        {"type": "specter", "name": "Espectro Arcano", "hp": 100, "atk": 40, "xp": 80, "gold": 35,
         "drop": {"item": "mana_crystal", "chance": 0.7}},
    ],
    "boss": "boss3",
    "bossPos": {"x": 17, "y": 7},
}

MAP_DATA = {
    "eldoria": ELDORIA,
    "forest1": FOREST1,
    "forest2": FOREST2,
    "dungeon": DUNGEON,
}


def get_map(map_id):
    return MAP_DATA.get(map_id)


def is_solid(map_id, tx, ty):
    m = MAP_DATA.get(map_id)
    if not m:
        return True
    tiles = m["tiles"]
    if ty < 0 or ty >= len(tiles) or tx < 0 or tx >= len(tiles[0]):
        return True
    t = tiles[ty][tx]
    return t in (T["TREE"], T["WALL"], T["ROCK"], T["WATER"])


def get_portal_at(map_id, tx, ty):
    m = MAP_DATA.get(map_id)
    if not m:
        return None
    for p in m.get("portals", []):
        if p["x"] == tx and p["y"] == ty:
            return p
    return None


def get_entity_at(map_id, tx, ty):
    m = MAP_DATA.get(map_id)
    if not m:
        return None
    for e in m.get("entities", []):
        if e["x"] == tx and e["y"] == ty:
            return e
    return None


def get_math_curve_at(map_id, tx, ty):
    m = MAP_DATA.get(map_id)
    if not m:
        return None
    for c in m.get("mathCurves", []):
        if c["x"] == tx and c["y"] == ty:
            return c
    return None
