"""INTEGRAL QUEST - Motor Matematico (Python)
Banco de exercicios parametrizados com geracao, validacao e feedback.
"""

import re
import math
import random


def _normalize(s: str) -> str:
    s = s.lower().strip()
    s = re.sub(r'\s+', '', s)
    s = s.replace('**', '^')
    s = s.replace('*', '')
    s = re.sub(r'\+c$', '', s, flags=re.IGNORECASE)
    s = re.sub(r'\+\s*c$', '', s, flags=re.IGNORECASE)
    return s



PROBLEMS = [
    # EARLY GAME: Integracao Direta
    {
        "id": "e1", "phase": "early", "technique": "Integracao Direta",
        "latex": r"\int x^2 \, dx",
        "prompt": "Calcule a integral",
        "accepts": ["x^3/3+c", "x^3/3", "(1/3)x^3+c", "(1/3)x^3"],
        "hint": "Use a regra da potencia: int x^n dx = x^(n+1)/(n+1) + C",
        "explain": "Pela regra da potencia, int x^2 dx = x^3/3 + C.",
    },
    {
        "id": "e2", "phase": "early", "technique": "Integracao Direta",
        "latex": r"\int 3x^2 + 2x \, dx",
        "prompt": "Calcule a integral",
        "accepts": ["x^3+x^2+c", "x^3+x^2", "3x^3/3+2x^2/2+c"],
        "hint": "Aplique a regra da potencia em cada termo separadamente.",
        "explain": "int(3x^2+2x)dx = x^3 + x^2 + C.",
    },
    {
        "id": "e3", "phase": "early", "technique": "Integracao Direta",
        "latex": r"\int \sin(x) \, dx",
        "prompt": "Calcule a integral",
        "accepts": ["-cos(x)+c", "-cos(x)", "-cosx+c", "-cosx"],
        "hint": "A integral do seno e menos cosseno.",
        "explain": "int sin(x)dx = -cos(x) + C.",
    },
    {
        "id": "e4", "phase": "early", "technique": "Integracao Direta",
        "latex": r"\int \cos(x) \, dx",
        "prompt": "Calcule a integral",
        "accepts": ["sin(x)+c", "sin(x)", "sinx+c", "sinx"],
        "hint": "A integral do cosseno e o seno.",
        "explain": "int cos(x)dx = sin(x) + C.",
    },
    {
        "id": "e5", "phase": "early", "technique": "Integracao Direta",
        "latex": r"\int e^x \, dx",
        "prompt": "Calcule a integral",
        "accepts": ["e^x+c", "e^x", "e**x+c", "exp(x)+c"],
        "hint": "A integral de e^x e ela mesma!",
        "explain": "int e^x dx = e^x + C.",
    },
    {
        "id": "e6", "phase": "early", "technique": "Integracao Direta",
        "latex": r"\int \frac{1}{x} \, dx",
        "prompt": "Calcule a integral",
        "accepts": ["ln|x|+c", "ln(x)+c", "ln|x|", "ln(x)", "log(x)+c"],
        "hint": "A integral de 1/x e o logaritmo natural.",
        "explain": "int(1/x)dx = ln|x| + C.",
    },
    {
        "id": "e7", "phase": "early", "technique": "Integral Definida",
        "latex": r"\int_0^2 x^2 \, dx",
        "prompt": "Calcule a integral definida",
        "accepts": ["8/3", "2.667", "2.6667", "2.66667"],
        "hint": "Calcule a primitiva x^3/3, depois avalie em x=2 e x=0 e subtraia.",
        "explain": "int_0^2 x^2 dx = [x^3/3]_0^2 = 8/3 - 0 = 8/3.",
        "definite": True, "a": 0, "b": 2, "numAnswer": 8 / 3,
    },
    {
        "id": "e8", "phase": "early", "technique": "Integral Definida",
        "latex": r"\int_0^\pi \sin(x) \, dx",
        "prompt": "Calcule a integral definida",
        "accepts": ["2", "2.0"],
        "hint": "A primitiva de sin(x) e -cos(x). Avalie no intervalo [0, pi].",
        "explain": "int_0^pi sin(x)dx = [-cos(x)]_0^pi = -cos(pi) + cos(0) = 1 + 1 = 2.",
        "definite": True, "a": 0, "b": math.pi, "numAnswer": 2,
    },
    {
        "id": "e9", "phase": "early", "technique": "Integracao Direta",
        "latex": r"\int 5 \, dx",
        "prompt": "Calcule a integral",
        "accepts": ["5x+c", "5x", "5*x+c"],
        "hint": "A integral de uma constante k e kx + C.",
        "explain": "int 5 dx = 5x + C.",
    },
    {
        "id": "e10", "phase": "early", "technique": "Integracao Direta",
        "latex": r"\int (x^3 - 2x + 1) \, dx",
        "prompt": "Calcule a integral",
        "accepts": ["x^4/4-x^2+x+c", "x^4/4-x^2+x", "(1/4)x^4-x^2+x+c"],
        "hint": "Integre cada termo separadamente pela regra da potencia.",
        "explain": "int(x^3-2x+1)dx = x^4/4 - x^2 + x + C.",
    },

    # MID GAME: Substituicao e Integracao por Partes
    {
        "id": "m1", "phase": "mid", "technique": "Substituicao",
        "latex": r"\int 2x \cdot e^{x^2} \, dx",
        "prompt": "Calcule a integral (use substituicao: u = x^2)",
        "accepts": ["e^(x^2)+c", "e^x^2+c", "e^(x^2)", "e^x^2"],
        "hint": "Faca u = x^2. Entao du = 2x dx. A integral vira int e^u du.",
        "explain": "u = x^2, du = 2x dx -> int e^u du = e^u + C = e^(x^2) + C.",
    },
    {
        "id": "m2", "phase": "mid", "technique": "Substituicao",
        "latex": r"\int \frac{x}{x^2 + 1} \, dx",
        "prompt": "Calcule a integral (use substituicao: u = x^2+1)",
        "accepts": ["(1/2)ln(x^2+1)+c", "0.5ln(x^2+1)+c", "ln(x^2+1)/2+c", "(1/2)ln|x^2+1|+c"],
        "hint": "Faca u = x^2+1. Entao du = 2x dx, logo x dx = du/2.",
        "explain": "u = x^2+1, du = 2x dx -> (1/2) int du/u = (1/2)ln(x^2+1) + C.",
    },
    {
        "id": "m3", "phase": "mid", "technique": "Integracao por Partes",
        "latex": r"\int x \cdot e^x \, dx",
        "prompt": "Calcule a integral (use integracao por partes)",
        "accepts": ["xe^x-e^x+c", "xe^x-e^x", "(x-1)e^x+c", "(x-1)e^x"],
        "hint": "Use int u dv = uv - int v du. Escolha u = x e dv = e^x dx.",
        "explain": "u=x, dv=e^x dx -> du=dx, v=e^x. Entao: xe^x - int e^x dx = (x-1)e^x + C.",
    },
    {
        "id": "m4", "phase": "mid", "technique": "Integracao por Partes",
        "latex": r"\int x \cdot \cos(x) \, dx",
        "prompt": "Calcule a integral (use integracao por partes)",
        "accepts": ["xsin(x)+cos(x)+c", "xsinx+cosx+c", "xsin(x)+cos(x)", "sin(x)+xcos(x)+c"],
        "hint": "Escolha u = x e dv = cos(x)dx.",
        "explain": "u=x, dv=cos(x)dx -> v=sin(x). Entao: xsin(x) - int sin(x)dx = xsin(x) + cos(x) + C.",
    },
    {
        "id": "m5", "phase": "mid", "technique": "Integracao por Partes",
        "latex": r"\int x \cdot \ln(x) \, dx",
        "prompt": "Calcule a integral (use integracao por partes)",
        "accepts": ["(x^2/2)ln(x)-x^2/4+c", "x^2ln(x)/2-x^2/4+c", "(x^2ln(x)-x^2/2)/2+c"],
        "hint": "Escolha u = ln(x) e dv = x dx.",
        "explain": "u=ln(x), dv=x dx -> v=x^2/2. int x*ln(x)dx = (x^2/2)ln(x) - x^2/4 + C.",
    },
    {
        "id": "m6", "phase": "mid", "technique": "Substituicao",
        "latex": r"\int \sin^2(x) \, dx",
        "prompt": "Calcule a integral (use a identidade: sin^2(x) = (1-cos2x)/2)",
        "accepts": ["x/2-sin(2x)/4+c", "x/2-sin(2x)/4", "(x-sin(2x)/2)/2+c"],
        "hint": "Use sin^2(x) = (1 - cos(2x))/2, depois integre cada termo.",
        "explain": "int sin^2(x) dx = int(1-cos2x)/2 dx = x/2 - sin(2x)/4 + C.",
    },
    {
        "id": "m7", "phase": "mid", "technique": "Integral Definida",
        "latex": r"\int_1^e \ln(x) \, dx",
        "prompt": "Calcule a integral definida",
        "accepts": ["1", "1.0"],
        "hint": "Use integracao por partes: u=ln(x), dv=dx.",
        "explain": "int_1^e ln(x)dx = [xln(x)-x]_1^e = (e*1-e)-(1*0-1) = 0+1 = 1.",
        "definite": True, "a": 1, "b": math.e, "numAnswer": 1,
    },
    {
        "id": "m8", "phase": "mid", "technique": "Substituicao Trigonometrica",
        "latex": r"\int \cos(3x) \, dx",
        "prompt": "Calcule a integral",
        "accepts": ["sin(3x)/3+c", "(1/3)sin(3x)+c", "sin(3x)/3"],
        "hint": "Faca u = 3x. Entao du = 3dx, logo dx = du/3.",
        "explain": "u=3x, du=3dx -> int cos(u)(du/3) = sin(u)/3 + C = sin(3x)/3 + C.",
    },

    # END GAME: Fracoes Parciais e Improprias
    {
        "id": "g1", "phase": "end", "technique": "Fracoes Parciais",
        "latex": r"\int \frac{1}{x^2 - 1} \, dx",
        "prompt": "Calcule a integral (use fracoes parciais)",
        "accepts": ["(1/2)ln|(x-1)/(x+1)|+c", "(1/2)ln|x-1|-(1/2)ln|x+1|+c",
                     "0.5ln|(x-1)/(x+1)|+c", "(ln|x-1|-ln|x+1|)/2+c"],
        "hint": "Decomponha: 1/(x^2-1) = (1/2)/(x-1) - (1/2)/(x+1). Integre cada fracao.",
        "explain": "1/(x^2-1) = 1/2*[1/(x-1) - 1/(x+1)]. Integrando: (1/2)ln|(x-1)/(x+1)| + C.",
    },
    {
        "id": "g2", "phase": "end", "technique": "Fracoes Parciais",
        "latex": r"\int \frac{1}{x(x+1)} \, dx",
        "prompt": "Calcule a integral (use fracoes parciais)",
        "accepts": ["ln|x|-ln|x+1|+c", "ln|x/(x+1)|+c", "ln(x)-ln(x+1)+c"],
        "hint": "1/(x(x+1)) = 1/x - 1/(x+1). Integre separadamente.",
        "explain": "1/(x(x+1)) = 1/x - 1/(x+1). Integrando: ln|x| - ln|x+1| + C.",
    },
    {
        "id": "g3", "phase": "end", "technique": "Integral Impropria",
        "latex": r"\int_0^{\infty} e^{-x} \, dx",
        "prompt": "Calcule a integral impropria",
        "accepts": ["1", "1.0"],
        "hint": "Calcule o limite: lim_{b->inf} [-e^(-x)]_0^b.",
        "explain": "int_0^inf e^(-x)dx = lim_{b->inf}[-e^(-x)]_0^b = 0+1 = 1.",
        "definite": True, "a": 0, "b": 100, "numAnswer": 1,
    },
    {
        "id": "g4", "phase": "end", "technique": "Fracoes Parciais",
        "latex": r"\int \frac{2x+1}{x^2+x} \, dx",
        "prompt": "Calcule a integral (observe que 2x+1 e a derivada de x^2+x)",
        "accepts": ["ln|x^2+x|+c", "ln(x^2+x)+c", "ln|x^2+x|"],
        "hint": "Observe que d/dx[x^2+x] = 2x+1. Logo int f'(x)/f(x)dx = ln|f(x)| + C.",
        "explain": "(2x+1) e a derivada de x^2+x. Portanto int(2x+1)/(x^2+x)dx = ln|x^2+x| + C.",
    },
    {
        "id": "g5", "phase": "end", "technique": "Integral Definida Avancada",
        "latex": r"\int_0^1 \frac{1}{1+x^2} \, dx",
        "prompt": "Calcule a integral definida",
        "accepts": ["pi/4", "0.785", "0.7854", "0.78540"],
        "hint": "A primitiva de 1/(1+x^2) e arctan(x).",
        "explain": "int_0^1 1/(1+x^2)dx = [arctan(x)]_0^1 = arctan(1)-arctan(0) = pi/4.",
        "definite": True, "a": 0, "b": 1, "numAnswer": math.pi / 4,
    },
    {
        "id": "g6", "phase": "end", "technique": "Integracao por Partes Repetida",
        "latex": r"\int x^2 \cdot e^x \, dx",
        "prompt": "Calcule a integral (use integracao por partes duas vezes)",
        "accepts": ["x^2e^x-2xe^x+2e^x+c", "(x^2-2x+2)e^x+c", "e^x(x^2-2x+2)+c"],
        "hint": "Use por partes duas vezes. Primeiro u=x^2, dv=e^x dx.",
        "explain": "int x^2 e^x dx: 1a partes: x^2 e^x - int 2x e^x dx = (x^2-2x+2)e^x + C.",
    },
]

BOSS_CHALLENGES = {
    "boss1": {
        "name": "Guardiao da Floresta",
        "phase": "early",
        "intro": "Para enfraquecer o Guardiao, voce deve calcular a area de energia que ele absorve!",
        "problems": ["e7", "e3", "e8"],
        "hpPerWrong": 30,
        "rewardText": "Floresta Profunda desbloqueada!",
    },
    "boss2": {
        "name": "Feiticeiro das Sombras",
        "phase": "mid",
        "intro": "O Feiticeiro usa magia substitutiva! Resolva para reverter os feiticos!",
        "problems": ["m1", "m3", "m7"],
        "hpPerWrong": 40,
        "rewardText": "Dungeon desbloqueada!",
    },
    "boss3": {
        "name": "Dragao Arcano",
        "phase": "end",
        "intro": "O Dragao canaliza energia de integrais improprias! Resolva para sobreviver!",
        "problems": ["g1", "g3", "g5"],
        "hpPerWrong": 50,
        "rewardText": "Voce derrotou o Dragao Arcano! Vitoria total!",
    },
}


def get_by_phase(phase: str, count: int = 1):
    pool = [p for p in PROBLEMS if p["phase"] == phase]
    random.shuffle(pool)
    return pool[0] if count == 1 else pool[:count]


def get_by_id(problem_id: str):
    for p in PROBLEMS:
        if p["id"] == problem_id:
            return p
    return None


def validate(problem: dict, player_answer: str) -> dict:
    norm = _normalize(player_answer)

    for acc in problem["accepts"]:
        if _normalize(acc) == norm:
            return {"correct": True}

    if problem.get("definite"):
        cleaned = player_answer.replace(',', '.').replace('pi', str(math.pi))
        try:
            num = float(cleaned)
            if abs(num - problem["numAnswer"]) < 0.02:
                return {"correct": True}
        except ValueError:
            pass

    return {"correct": False}


def get_boss_challenge(boss_id: str):
    bc = BOSS_CHALLENGES.get(boss_id)
    if not bc:
        return None
    return {
        **bc,
        "problems": [get_by_id(pid) for pid in bc["problems"]],
    }
