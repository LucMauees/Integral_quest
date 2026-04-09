# INTEGRAL QUEST
### RPG Educativo de Calculo Integral

---

## O que e

Integral Quest e um jogo 2D no estilo RPG onde voce aprende calculo integral jogando. Explore florestas, derrote monstros, refine seu equipamento resolvendo integrais e enfrente bosses epicos. O jogo usa um backend Python (Flask) para validacao matematica e gerenciamento de estado, com renderizacao no navegador via HTML5 Canvas.

---

## Como abrir

### Pre-requisitos
- **Python 3** (ja vem instalado no Linux/macOS)
- **Flask**: instale com `pip install flask`

---

### Passo a passo

**1. Entre na pasta do projeto**
```bash
cd integral_quest
```

**2. Instale o Flask (se necessario)**
```bash
pip install flask
```

**3. Inicie o servidor**
```bash
python3 app.py
```

O terminal mostrara:
```
  INTEGRAL QUEST - Servidor Flask (Python)
  Rodando em: http://localhost:8080
  Ctrl+C para parar
```

O navegador abrira automaticamente. Se nao abrir, acesse manualmente:
```
http://localhost:8080
```

**4. Para encerrar**, pressione `Ctrl+C` no terminal.

### Porta alternativa

Se a porta 8080 estiver ocupada:
```bash
python3 app.py 3000
```

---

## Controles

| Tecla | Acao |
|---|---|
| `W A S D` ou Setas | Mover o personagem |
| `E` ou `Enter` | Interagir (falar com NPCs, entrar em portais) |
| `Esc` | Avancar/fechar dialogos |

No combate:
| Botao | Acao |
|---|---|
| ATACAR | Causa dano ao inimigo |
| DEFENDER | Reduz o dano do proximo ataque inimigo pela metade |
| FUGIR | Tenta escapar (50% de chance) |

---

## Como jogar

### 1. Comece em Eldoria
Voce inicia na cidade de **Eldoria**. Explore e fale com os NPCs:
- **Ferreiro Aldric** - abre a forja para refinar equipamento
- **Capitao Lyra** - da missoes
- **Estalajadeira Mira** - cura toda a vida por 20 moedas
- **Prof. Euler** - explica as tecnicas de integracao

### 2. Explore a floresta
Desca ate a saida no sul da cidade para entrar na **Floresta Verdejante**. La voce encontrara inimigos que dropam materiais ao serem derrotados.

### 3. Refine seu equipamento
Com materiais no inventario, volte a forja. O ferreiro apresentara uma **integral para resolver**. Resolva corretamente para subir o nivel do equipamento.

### 4. Derrote os bosses
Cada zona tem um boss. Aproxime-se para iniciar o combate matematico — voce devera resolver uma sequencia de integrais para vencer.

### Progressao das zonas

```
Eldoria (cidade segura)
    |
Floresta Verdejante  [Early Game - Integracao Direta]
    | (derrote o Guardiao da Floresta)
Floresta Sombria     [Mid Game - Substituicao e Por Partes]
    | (derrote o Feiticeiro das Sombras)
Dungeon do Arcano    [End Game - Fracoes Parciais e Improprias]
    | (derrote o Dragao Arcano)
VITORIA!
```

---

## Como responder as integrais

As respostas sao digitadas em formato de texto simples:

| Matematica | Digite |
|---|---|
| x^3/3 + C | `x^3/3+C` ou `x^3/3` |
| -cos(x) + C | `-cos(x)+C` ou `-cosx+C` |
| e^x + C | `e^x+C` |
| ln\|x\| + C | `ln(x)+C` ou `ln\|x\|+C` |
| (x-1)e^x + C | `(x-1)e^x+C` |
| 8/3 (resultado numerico) | `8/3` ou `2.667` |
| pi/4 | `pi/4` ou `0.7854` |

**Dicas:**
- O `+C` e opcional
- Espacos sao ignorados
- Use `^` para potencia: `x^2` = x^2
- Para fracoes: `x^3/3` ou `(1/3)x^3`

---

## Estrutura do projeto

```
integral_quest/
├── app.py               # Servidor Flask (backend principal)
├── config.py            # Constantes e configuracoes do jogo
├── math_engine.py       # Banco de integrais + validador (Python)
├── game_state.py        # Gerenciamento de estado (save/load)
├── quest_system.py      # Sistema de missoes
├── maps_data.py         # Mapas tile-based das 4 zonas
├── fluxo_do_jogo.txt    # Documentacao do fluxo completo
├── templates/
│   └── index.html       # Pagina principal (Jinja2)
└── static/
    ├── css/
    │   └── style.css    # Tema Cyberpunk
    └── js/
        ├── api.js       # Cliente HTTP para comunicacao com Flask
        ├── config.js    # Configuracoes (client-side)
        ├── state.js     # Estado local + sincronizacao com servidor
        ├── math_engine.js  # Interface para validacao via API
        ├── maps.js      # Cache de mapas + consultas locais
        ├── quests.js    # Interface de quests via API
        ├── combat.js    # Sistema de combate por turnos
        ├── forge.js     # Sistema de refinamento
        ├── boss_fight.js   # Batalhas contra bosses
        ├── renderer.js  # Renderizacao canvas 2D
        └── main.js      # Loop principal do jogo
```

---

## Conteudo matematico

### Early Game - Integracao Direta
- Regra da potencia: int x^n dx
- Funcoes elementares: int sin(x), int cos(x), int e^x, int 1/x
- Integrais definidas de polinomios e trigonometricas

### Mid Game - Substituicao e Por Partes
- Substituicao simples: int 2x*e^(x^2) dx, int x/(x^2+1) dx
- Integracao por partes: int x*e^x dx, int x*cos(x) dx, int x*ln(x) dx
- Identidades trigonometricas: int sin^2(x) dx

### End Game - Tecnicas Avancadas
- Fracoes parciais: int 1/(x^2-1) dx, int 1/(x(x+1)) dx
- Integrais improprias: int_0^inf e^(-x) dx
- Substituicao algebrica: int (2x+1)/(x^2+x) dx
- Resultado classico: int_0^1 1/(1+x^2) dx = pi/4

---

## Salvamento

O progresso e salvo automaticamente no servidor (arquivo `savegame.json`) apos cada acao. Para continuar de onde parou, clique em **"CONTINUAR"** na tela de titulo.

Para reiniciar do zero, clique em **"NOVO JOGO"**.

---

## Tecnologias

| Tecnologia | Uso |
|---|---|
| Python 3 + Flask | Backend, API REST, validacao matematica |
| HTML5 Canvas | Renderizacao do mundo 2D |
| JavaScript (ES6+) | Frontend, game loop, renderizacao |
| KaTeX (CDN) | Renderizacao de expressoes matematicas |
| JSON (savegame.json) | Persistencia do estado do jogo |
