#!/usr/bin/env python3
"""
INTEGRAL QUEST - Servidor Flask (Python Backend)
Uso: python3 app.py [porta]
"""

import sys
import os
import random
import webbrowser
from flask import Flask, render_template, jsonify, request

from config import CFG
from math_engine import get_by_phase, get_by_id, validate, get_boss_challenge, PROBLEMS
from game_state import GameState
from quest_system import (
    init_quests, accept_quest, get_active_quests,
    get_completed_quests, check_objective, get_quest_by_id,
)
from maps_data import get_map, is_solid, get_portal_at, get_entity_at, get_math_curve_at, MAP_DATA

app = Flask(
    __name__,
    template_folder="templates",
    static_folder="static",
)

state = GameState()


@app.route("/")
def index():
    return render_template("index.html")


# ── API: Estado do Jogo ──────────────────────────────────────────

@app.route("/api/state", methods=["GET"])
def api_get_state():
    return jsonify(state.to_dict())


@app.route("/api/state", methods=["POST"])
def api_update_state():
    patch = request.get_json()
    state.update(patch)
    return jsonify({"ok": True, "state": state.to_dict()})


@app.route("/api/new_game", methods=["POST"])
def api_new_game():
    state.reset()
    state.load()
    init_quests(state)
    return jsonify({"ok": True, "state": state.to_dict()})


@app.route("/api/load_game", methods=["POST"])
def api_load_game():
    state.load()
    init_quests(state)
    return jsonify({"ok": True, "state": state.to_dict()})


# ── API: Configuracao ────────────────────────────────────────────

@app.route("/api/config", methods=["GET"])
def api_config():
    return jsonify(CFG)


# ── API: Mapas ───────────────────────────────────────────────────

@app.route("/api/maps/<map_id>", methods=["GET"])
def api_get_map(map_id):
    m = get_map(map_id)
    if not m:
        return jsonify({"error": "Mapa nao encontrado"}), 404
    return jsonify(m)


@app.route("/api/maps/solid", methods=["POST"])
def api_is_solid():
    data = request.get_json()
    result = is_solid(data["mapId"], data["tx"], data["ty"])
    return jsonify({"solid": result})


@app.route("/api/maps/portal", methods=["POST"])
def api_get_portal():
    data = request.get_json()
    portal = get_portal_at(data["mapId"], data["tx"], data["ty"])
    return jsonify({"portal": portal})


@app.route("/api/maps/entity", methods=["POST"])
def api_get_entity():
    data = request.get_json()
    entity = get_entity_at(data["mapId"], data["tx"], data["ty"])
    return jsonify({"entity": entity})


@app.route("/api/maps/math_curve", methods=["POST"])
def api_get_math_curve():
    data = request.get_json()
    curve = get_math_curve_at(data["mapId"], data["tx"], data["ty"])
    return jsonify({"curve": curve})


# ── API: Motor Matematico ────────────────────────────────────────

@app.route("/api/math/problem/<phase>", methods=["GET"])
def api_get_problem(phase):
    count = request.args.get("count", 1, type=int)
    result = get_by_phase(phase, count)
    if count == 1:
        return jsonify(result)
    return jsonify(result)


@app.route("/api/math/problem_by_id/<problem_id>", methods=["GET"])
def api_get_problem_by_id(problem_id):
    p = get_by_id(problem_id)
    if not p:
        return jsonify({"error": "Problema nao encontrado"}), 404
    return jsonify(p)


@app.route("/api/math/validate", methods=["POST"])
def api_validate():
    data = request.get_json()
    problem_id = data.get("problemId")
    answer = data.get("answer", "")
    problem = get_by_id(problem_id)
    if not problem:
        return jsonify({"error": "Problema nao encontrado"}), 404
    result = validate(problem, answer)
    state.record_attempt(result["correct"])
    return jsonify({
        "correct": result["correct"],
        "hint": problem["hint"],
        "explain": problem["explain"],
    })


@app.route("/api/math/validate_free", methods=["POST"])
def api_validate_free():
    """Validacao livre para o tutorial - compara resposta com lista de aceitas."""
    data = request.get_json()
    answer = data.get("answer", "")
    accepts = data.get("accepts", [])
    # Fallback: campo 'expected' unico
    if not accepts and data.get("expected"):
        accepts = [data["expected"]]
    from math_engine import _normalize
    norm_answer = _normalize(answer)
    correct = any(_normalize(acc) == norm_answer for acc in accepts)
    return jsonify({"correct": correct})


@app.route("/api/math/boss/<boss_id>", methods=["GET"])
def api_boss_challenge(boss_id):
    challenge = get_boss_challenge(boss_id)
    if not challenge:
        return jsonify({"error": "Boss nao encontrado"}), 404
    return jsonify(challenge)


# ── API: Combate ─────────────────────────────────────────────────

@app.route("/api/combat/attack", methods=["POST"])
def api_combat_attack():
    data = request.get_json(silent=True) or {}
    equip = state.get_equip()
    dmg = max(1, equip["atk"] - random.randint(0, 4))
    return jsonify({"playerDamage": dmg})


@app.route("/api/combat/enemy_attack", methods=["POST"])
def api_enemy_attack():
    data = request.get_json()
    enemy_atk = data.get("enemyAtk", 10)
    equip = state.get_equip()
    defending = data.get("defending", False)
    dmg = max(1, enemy_atk - equip["def"] + random.randint(-2, 2))
    if defending:
        dmg = dmg // 2
    dead = state.damage_player(dmg)
    return jsonify({"damage": dmg, "dead": dead, "playerHp": state.get()["player"]["hp"]})


@app.route("/api/combat/victory", methods=["POST"])
def api_combat_victory():
    data = request.get_json()
    xp = data.get("xp", 0)
    gold = data.get("gold", 0)
    drop_item = data.get("dropItem")
    drop_chance = data.get("dropChance", 0)

    xp_result = state.add_xp(xp)
    state.get()["player"]["gold"] += gold
    state.get()["stats"]["enemiesDefeated"] += 1

    dropped = None
    if drop_item and random.random() < drop_chance:
        state.add_item(drop_item, 1)
        dropped = drop_item

    notifications = check_objective(state, "collect")
    state.save()

    return jsonify({
        "levelUp": xp_result.get("levelUp", False),
        "level": xp_result.get("level"),
        "dropped": dropped,
        "notifications": notifications,
        "state": state.to_dict(),
    })


# ── API: Forja ───────────────────────────────────────────────────

REFINE_COST = {
    "early": {"iron_ore": 2},
    "mid": {"silver_ore": 2},
    "end": {"titanium": 2, "dragon_scale": 1},
}


@app.route("/api/forge/check", methods=["POST"])
def api_forge_check():
    data = request.get_json()
    phase = data.get("phase", state.get()["phase"])
    cost = REFINE_COST.get(phase, REFINE_COST["early"])
    s = state.get()
    has_materials = all(s["inventory"].get(item, 0) >= qty for item, qty in cost.items())
    problem = get_by_phase(phase)
    return jsonify({
        "hasMaterials": has_materials,
        "cost": cost,
        "problem": problem,
        "equipLevel": s["player"]["equipLevel"],
        "equip": state.get_equip(),
        "nextEquip": CFG["EQUIP_LEVELS"][s["player"]["equipLevel"] + 1]
            if s["player"]["equipLevel"] < len(CFG["EQUIP_LEVELS"]) - 1 else None,
    })


@app.route("/api/forge/refine", methods=["POST"])
def api_forge_refine():
    data = request.get_json()
    problem_id = data.get("problemId")
    answer = data.get("answer", "")
    phase = data.get("phase", state.get()["phase"])

    problem = get_by_id(problem_id)
    if not problem:
        return jsonify({"error": "Problema nao encontrado"}), 404

    result = validate(problem, answer)
    state.record_attempt(result["correct"])

    if result["correct"]:
        cost = REFINE_COST.get(phase, REFINE_COST["early"])
        for item, qty in cost.items():
            state.remove_item(item, qty)
        new_equip = state.upgrade_equip()
        notifications = check_objective(state, "refine")
        notifications += check_objective(state, "equip_level")
        return jsonify({
            "correct": True,
            "newEquip": new_equip,
            "explain": problem["explain"],
            "notifications": notifications,
            "state": state.to_dict(),
        })

    return jsonify({
        "correct": False,
        "hint": problem["hint"],
        "explain": problem["explain"],
    })


# ── API: Boss Fight ──────────────────────────────────────────────

@app.route("/api/boss/submit", methods=["POST"])
def api_boss_submit():
    data = request.get_json()
    problem_id = data.get("problemId")
    answer = data.get("answer", "")
    boss_id = data.get("bossId")
    hp_per_wrong = data.get("hpPerWrong", 30)
    player_def = data.get("playerDef", 0)

    problem = get_by_id(problem_id)
    if not problem:
        return jsonify({"error": "Problema nao encontrado"}), 404

    result = validate(problem, answer)
    state.record_attempt(result["correct"])

    if not result["correct"]:
        # DEF reduz o dano: cada ponto de DEF reduz 1 HP de dano (minimo 5)
        actual_damage = max(5, hp_per_wrong - player_def)
        dead = state.damage_player(actual_damage)
        return jsonify({
            "correct": False,
            "hint": problem["hint"],
            "explain": problem["explain"],
            "damage": actual_damage,
            "dead": dead,
            "playerHp": state.get()["player"]["hp"],
        })

    return jsonify({
        "correct": True,
        "explain": problem["explain"],
        "playerHp": state.get()["player"]["hp"],
    })


@app.route("/api/boss/victory", methods=["POST"])
def api_boss_victory():
    data = request.get_json()
    boss_id = data.get("bossId")

    state.defeat_boss(boss_id)
    notifications = check_objective(state, "boss", {"target": boss_id})

    unlocks = {"boss1": "forest2", "boss2": "dungeon"}
    if boss_id in unlocks:
        state.unlock_zone(unlocks[boss_id])

    phase_map = {"boss1": "mid", "boss2": "end"}
    if boss_id in phase_map:
        state.update({"phase": phase_map[boss_id]})

    xp_bonus = {"boss1": 150, "boss2": 250, "boss3": 500}
    state.add_xp(xp_bonus.get(boss_id, 100))
    state.get()["player"]["gold"] += 100
    state.save()

    return jsonify({
        "ok": True,
        "notifications": notifications,
        "state": state.to_dict(),
    })


# ── API: Quests ──────────────────────────────────────────────────

@app.route("/api/quests/active", methods=["GET"])
def api_active_quests():
    return jsonify(get_active_quests(state))


@app.route("/api/quests/completed", methods=["GET"])
def api_completed_quests():
    return jsonify(get_completed_quests(state))


@app.route("/api/quests/check", methods=["POST"])
def api_check_objective():
    data = request.get_json()
    obj_type = data.get("type")
    obj_data = data.get("data", {})
    notifications = check_objective(state, obj_type, obj_data)
    return jsonify({"notifications": notifications, "state": state.to_dict()})


# ── API: Acoes do Jogador ────────────────────────────────────────

@app.route("/api/player/heal", methods=["POST"])
def api_heal():
    s = state.get()
    if s["player"]["gold"] >= 20:
        s["player"]["gold"] -= 20
        state.heal_player(s["player"]["maxHp"])
        state.save()
        return jsonify({"ok": True, "state": state.to_dict()})
    return jsonify({"ok": False, "error": "Ouro insuficiente"})


@app.route("/api/player/damage", methods=["POST"])
def api_damage():
    data = request.get_json()
    amount = data.get("amount", 0)
    dead = state.damage_player(amount)
    return jsonify({"dead": dead, "hp": state.get()["player"]["hp"]})


# ── Inicializacao ────────────────────────────────────────────────

if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080

    state.load()
    init_quests(state)

    url = f"http://localhost:{port}"
    print(f"\n  ⚔️  INTEGRAL QUEST - Servidor Flask (Python)")
    print(f"  📡  Rodando em: {url}")
    print(f"  🛑  Ctrl+C para parar\n")

    try:
        webbrowser.open(url)
    except Exception:
        pass

    app.run(host="0.0.0.0", port=port, debug=True)
