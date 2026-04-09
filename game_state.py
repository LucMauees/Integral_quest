"""INTEGRAL QUEST - Gerenciamento de Estado do Jogo (Python)"""

import json
import os
import copy
from config import CFG

SAVE_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "savegame.json")


def _defaults():
    return {
        "phase": "early",
        "zone": "eldoria",
        "bossesDefeated": [],
        "unlockedZones": ["eldoria", "forest1"],
        "player": {
            "name": "Heroi",
            "hp": 100, "maxHp": 100,
            "xp": 0, "level": 1,
            "equipLevel": 0,
            "gold": 50,
        },
        "inventory": {
            "iron_ore": 3,
            "magic_herb": 0,
            "silver_ore": 0,
            "mana_crystal": 0,
            "titanium": 0,
            "dragon_scale": 0,
        },
        "quests": {
            "active": [],
            "completed": [],
        },
        "pos": {"x": 5, "y": 7, "zone": "eldoria"},
        "stats": {
            "integralsAttempted": 0,
            "integralsCorrect": 0,
            "enemiesDefeated": 0,
            "refinements": 0,
        },
        "flags": {},
    }


def _deep_merge(target, source):
    for key in source:
        if isinstance(source[key], dict) and not isinstance(source[key], list):
            if key not in target or not isinstance(target[key], dict):
                target[key] = {}
            _deep_merge(target[key], source[key])
        else:
            target[key] = source[key]
    return target


class GameState:
    def __init__(self):
        self.data = _defaults()

    def load(self):
        try:
            if os.path.exists(SAVE_FILE):
                with open(SAVE_FILE, 'r', encoding='utf-8') as f:
                    saved = json.load(f)
                self.data = _deep_merge(_defaults(), saved)
        except Exception:
            self.data = _defaults()

    def save(self):
        try:
            with open(SAVE_FILE, 'w', encoding='utf-8') as f:
                json.dump(self.data, f, ensure_ascii=False, indent=2)
        except Exception:
            pass

    def reset(self):
        self.data = _defaults()
        try:
            if os.path.exists(SAVE_FILE):
                os.remove(SAVE_FILE)
        except Exception:
            pass

    def get(self):
        return self.data

    def update(self, patch):
        _deep_merge(self.data, patch)
        self.save()

    def get_equip(self):
        idx = self.data["player"]["equipLevel"]
        if 0 <= idx < len(CFG["EQUIP_LEVELS"]):
            return CFG["EQUIP_LEVELS"][idx]
        return CFG["EQUIP_LEVELS"][0]

    def add_item(self, item, qty=1):
        if item in self.data["inventory"]:
            self.data["inventory"][item] += qty
            self.save()

    def remove_item(self, item, qty=1):
        if self.data["inventory"].get(item, 0) >= qty:
            self.data["inventory"][item] -= qty
            self.save()
            return True
        return False

    def add_xp(self, amount):
        self.data["player"]["xp"] += amount
        threshold = self.data["player"]["level"] * 100
        if self.data["player"]["xp"] >= threshold:
            self.data["player"]["level"] += 1
            self.data["player"]["xp"] -= threshold
            self.data["player"]["maxHp"] += 10
            self.data["player"]["hp"] = self.data["player"]["maxHp"]
            self.save()
            return {"levelUp": True, "level": self.data["player"]["level"]}
        self.save()
        return {"levelUp": False}

    def heal_player(self, amount):
        p = self.data["player"]
        p["hp"] = min(p["maxHp"], p["hp"] + amount)
        self.save()

    def damage_player(self, amount):
        p = self.data["player"]
        p["hp"] = max(0, p["hp"] - amount)
        self.save()
        return p["hp"] <= 0

    def unlock_zone(self, zone):
        if zone not in self.data["unlockedZones"]:
            self.data["unlockedZones"].append(zone)
            self.save()

    def defeat_boss(self, boss_id):
        if boss_id not in self.data["bossesDefeated"]:
            self.data["bossesDefeated"].append(boss_id)
            self.save()

    def upgrade_equip(self):
        if self.data["player"]["equipLevel"] < len(CFG["EQUIP_LEVELS"]) - 1:
            self.data["player"]["equipLevel"] += 1
            self.data["stats"]["refinements"] += 1
            self.save()
            return CFG["EQUIP_LEVELS"][self.data["player"]["equipLevel"]]
        return None

    def record_attempt(self, correct):
        self.data["stats"]["integralsAttempted"] += 1
        if correct:
            self.data["stats"]["integralsCorrect"] += 1
        self.save()

    def to_dict(self):
        return copy.deepcopy(self.data)
