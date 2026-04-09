"""INTEGRAL QUEST - Configuracao do Jogo"""

CFG = {
    "TILE": 40,
    "COLS": 20,
    "ROWS": 15,
    "CANVAS_W": 800,
    "CANVAS_H": 600,
    "FPS": 60,
    "PLAYER_SPD": 3,

    "ZONES": {
        "ELDORIA": "eldoria",
        "FOREST1": "forest1",
        "FOREST2": "forest2",
        "DUNGEON": "dungeon",
    },

    "PHASE": {
        "EARLY": "early",
        "MID": "mid",
        "END": "end",
    },

    "T": {
        "GRASS": 0,
        "TREE": 1,
        "PATH": 2,
        "WATER": 3,
        "WALL": 4,
        "FLOOR": 5,
        "WOOD": 6,
        "DOOR": 7,
        "PORTAL": 8,
        "DIRT": 9,
        "DARK": 10,
        "ROCK": 11,
    },

    "EQUIP_LEVELS": [
        {"name": "Adaga Enferrujada", "atk": 5, "def": 2},
        {"name": "Espada de Ferro", "atk": 10, "def": 4},
        {"name": "Espada de Prata", "atk": 18, "def": 7},
        {"name": "Espada de Ouro", "atk": 28, "def": 12},
        {"name": "Espada Runica", "atk": 42, "def": 18},
        {"name": "Lamina do Arcano", "atk": 60, "def": 28},
    ],

    "COLORS": {
        "grass": "#4a7c4e",
        "grassLight": "#5a9c5e",
        "tree": "#2d5a27",
        "path": "#c4a35a",
        "water": "#3a7ac8",
        "wall": "#6b6b6b",
        "floor": "#9c9c9c",
        "wood": "#a07840",
        "door": "#c87020",
        "portal": "#a030c0",
        "dark": "#2a2a3a",
        "rock": "#505060",
        "dirt": "#a08050",
        "ui": "#1a1a2e",
        "uiPanelBg": "#16213e",
        "accent": "#e94560",
        "gold": "#ffd700",
        "green": "#00ff88",
        "blue": "#4fc3f7",
    },
}
