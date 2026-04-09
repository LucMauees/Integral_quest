// ===== INTEGRAL QUEST – SISTEMA DE TUTORIAL (Prof. Euler) =====

const Tutorial = (() => {
  let currentLesson = null;
  let currentStep   = 0;

  const LESSONS = {
    early: [
      {
        id: 'power_rule',
        title: 'Regra da Potencia',
        steps: [
          { type: 'teach', text: 'A regra fundamental da integracao:', latex: '\\int x^n \\, dx = \\frac{x^{n+1}}{n+1} + C \\quad (n \\neq -1)' },
          { type: 'teach', text: 'Exemplo: para integrar x², temos n=2:', latex: '\\int x^2 \\, dx = \\frac{x^{2+1}}{2+1} + C = \\frac{x^3}{3} + C' },
          { type: 'teach', text: 'Para constantes, lembre que k*x⁰ = k:', latex: '\\int 5 \\, dx = 5x + C' },
          { type: 'practice', text: 'Agora tente! Resolva:', latex: '\\int x^3 \\, dx', answers: ['x^4/4+C', 'x^4/4', '(1/4)x^4+C', '(1/4)x^4'], hint: 'Use n=3: x^(3+1)/(3+1)' },
        ],
      },
      {
        id: 'trig_basic',
        title: 'Integrais Trigonometricas',
        steps: [
          { type: 'teach', text: 'Memorize estas integrais fundamentais:', latex: '\\int \\sin(x) \\, dx = -\\cos(x) + C' },
          { type: 'teach', text: 'E a integral do cosseno:', latex: '\\int \\cos(x) \\, dx = \\sin(x) + C' },
          { type: 'teach', text: 'Dica: a integral de sin troca o sinal!', latex: '\\sin \\to -\\cos, \\quad \\cos \\to \\sin' },
          { type: 'practice', text: 'Tente resolver:', latex: '\\int \\cos(x) \\, dx', answers: ['sin(x)+C', 'sin(x)', 'sinx+C', 'sinx'], hint: 'A integral de cos(x) e sin(x)+C' },
        ],
      },
      {
        id: 'exp_ln',
        title: 'Exponencial e Logaritmo',
        steps: [
          { type: 'teach', text: 'A exponencial e sua propria integral:', latex: '\\int e^x \\, dx = e^x + C' },
          { type: 'teach', text: 'E a integral de 1/x gera o logaritmo:', latex: '\\int \\frac{1}{x} \\, dx = \\ln|x| + C' },
          { type: 'practice', text: 'Resolva:', latex: '\\int e^x \\, dx', answers: ['e^x+C', 'e^x'], hint: 'e^x e a unica funcao que e igual a sua propria integral!' },
        ],
      },
      {
        id: 'definite',
        title: 'Integrais Definidas',
        steps: [
          { type: 'teach', text: 'Uma integral definida calcula a area sob a curva:', latex: '\\int_a^b f(x) \\, dx = F(b) - F(a)' },
          { type: 'teach', text: 'Exemplo: area sob x² de 0 a 2:', latex: '\\int_0^2 x^2 \\, dx = \\left[\\frac{x^3}{3}\\right]_0^2 = \\frac{8}{3} - 0 = \\frac{8}{3}' },
          { type: 'teach', text: 'Passo 1: encontre a primitiva. Passo 2: aplique os limites (F(b) - F(a)). Nao precisa de +C em integrais definidas!' },
          { type: 'practice', text: 'Calcule:', latex: '\\int_0^1 x \\, dx', answers: ['1/2', '0.5'], hint: 'Primitiva de x e x²/2. Aplique os limites: 1/2 - 0' },
        ],
      },
    ],
    mid: [
      {
        id: 'substitution',
        title: 'Substituicao (Regra da Cadeia Inversa)',
        steps: [
          { type: 'teach', text: 'Quando a integral tem a forma f(g(x))*g\'(x), use u = g(x):', latex: '\\int f(g(x)) \\cdot g\'(x) \\, dx \\quad \\Rightarrow \\quad u = g(x), \\; du = g\'(x)\\,dx' },
          { type: 'teach', text: 'Exemplo: integrar 2x*e^(x²). Observe que 2x e a derivada de x²:', latex: 'u = x^2, \\; du = 2x\\,dx \\quad \\Rightarrow \\quad \\int e^u \\, du = e^u + C = e^{x^2} + C' },
          { type: 'teach', text: 'Dica: procure uma funcao cuja derivada tambem aparece na integral. Essa funcao sera o seu u.' },
          { type: 'practice', text: 'Resolva usando substituicao:', latex: '\\int 2x \\cdot e^{x^2} \\, dx', answers: ['e^(x^2)+C', 'e^(x^2)', 'e^x^2+C', 'e^x^2'], hint: 'Faca u = x². Entao du = 2x dx, e a integral vira int e^u du' },
        ],
      },
      {
        id: 'by_parts',
        title: 'Integracao por Partes',
        steps: [
          { type: 'teach', text: 'Quando a integral e um produto de funcoes diferentes, use por partes:', latex: '\\int u \\, dv = uv - \\int v \\, du' },
          { type: 'teach', text: 'Regra LIATE para escolher u: Logaritmo > Inversa trig > Algebrica > Trig > Exponencial', latex: '\\text{L I A T E} \\quad \\leftarrow \\text{escolha } u \\text{ da esquerda}' },
          { type: 'teach', text: 'Exemplo: int x*e^x dx. Escolha u=x (algebrica), dv=e^x dx:', latex: 'u = x, \\; dv = e^x dx \\Rightarrow du = dx, \\; v = e^x' },
          { type: 'teach', text: 'Aplicando a formula:', latex: '\\int x e^x dx = x e^x - \\int e^x dx = x e^x - e^x + C = (x-1)e^x + C' },
          { type: 'practice', text: 'Resolva por partes:', latex: '\\int x \\cdot e^x \\, dx', answers: ['(x-1)e^x+C', '(x-1)e^x', 'xe^x-e^x+C', 'xe^x-e^x'], hint: 'u=x, dv=e^x dx. Resultado: xe^x - e^x + C = (x-1)e^x + C' },
        ],
      },
    ],
    end: [
      {
        id: 'partial_fractions',
        title: 'Fracoes Parciais',
        steps: [
          { type: 'teach', text: 'Para integrar fracoes racionais, decomponha em fracoes mais simples:', latex: '\\frac{1}{(x-a)(x-b)} = \\frac{A}{x-a} + \\frac{B}{x-b}' },
          { type: 'teach', text: 'Exemplo: decompor 1/(x²-1) = 1/((x-1)(x+1)):', latex: '\\frac{1}{x^2-1} = \\frac{1/2}{x-1} - \\frac{1/2}{x+1}' },
          { type: 'teach', text: 'Agora integre cada termo separadamente:', latex: '\\int \\frac{1}{x^2-1} dx = \\frac{1}{2}\\ln|x-1| - \\frac{1}{2}\\ln|x+1| + C' },
          { type: 'teach', text: 'Isso pode ser simplificado usando propriedades do log:', latex: '= \\frac{1}{2}\\ln\\left|\\frac{x-1}{x+1}\\right| + C' },
        ],
      },
      {
        id: 'improper',
        title: 'Integrais Improprias',
        steps: [
          { type: 'teach', text: 'Quando um dos limites e infinito, use limites:', latex: '\\int_a^{\\infty} f(x) \\, dx = \\lim_{t \\to \\infty} \\int_a^t f(x) \\, dx' },
          { type: 'teach', text: 'Exemplo classico: integral de e^(-x) de 0 ao infinito:', latex: '\\int_0^{\\infty} e^{-x} dx = \\lim_{t \\to \\infty} [-e^{-x}]_0^t = 0 - (-1) = 1' },
          { type: 'teach', text: 'A integral converge se o limite existir e for finito. Nem toda integral impropria converge!' },
          { type: 'practice', text: 'Calcule:', latex: '\\int_0^{\\infty} e^{-x} \\, dx', answers: ['1', '1.0'], hint: 'Primitiva de e^(-x) e -e^(-x). Aplique: lim[-e^(-t)] - [-e^0] = 0+1 = 1' },
        ],
      },
    ],
  };

  function open(phase) {
    const el = document.getElementById('tutorial-overlay');
    if (!el) return;
    el.style.display = 'flex';
    renderMenu(phase || 'early');
  }

  function renderMenu(phase) {
    const el = document.getElementById('tutorial-overlay');
    if (!el) return;

    const s = State.get();
    const currentPhase = s?.phase || 'early';
    const phases = ['early', 'mid', 'end'];
    const phaseNames = { early: 'Basico', mid: 'Intermediario', end: 'Avancado' };
    const phaseColors = { early: '#00ff41', mid: '#00ccff', end: '#ff00cc' };

    // Show lessons for current and previous phases
    const availablePhases = phases.slice(0, phases.indexOf(currentPhase) + 1);

    let lessonsHTML = '';
    availablePhases.forEach(p => {
      const lessons = LESSONS[p] || [];
      lessonsHTML += `<div class="tut-phase-group">
        <div class="tut-phase-label" style="color:${phaseColors[p]}">[${phaseNames[p]}]</div>
        ${lessons.map(l => `
          <button class="tut-lesson-btn" onclick="Tutorial.startLesson('${p}','${l.id}')" style="border-color:${phaseColors[p]}">
            <span class="tut-lesson-title">${l.title}</span>
            <span class="tut-lesson-steps">${l.steps.length} passos</span>
          </button>
        `).join('')}
      </div>`;
    });

    el.innerHTML = `
      <div class="tutorial-panel">
        <div class="tut-header">
          <span class="tut-title">// PROF. EULER - TECNICAS DE INTEGRACAO</span>
          <button class="forge-close-x" onclick="Tutorial.close()">X</button>
        </div>
        <div class="tut-intro">Escolha uma tecnica para estudar. Cada licao inclui teoria, exemplos e pratica.</div>
        <div class="tut-lessons-list">
          ${lessonsHTML}
        </div>
      </div>
    `;
  }

  function startLesson(phase, lessonId) {
    const lessons = LESSONS[phase];
    if (!lessons) return;
    currentLesson = lessons.find(l => l.id === lessonId);
    if (!currentLesson) return;
    currentStep = 0;
    renderStep();
  }

  function renderStep() {
    const el = document.getElementById('tutorial-overlay');
    if (!el || !currentLesson) return;

    const step = currentLesson.steps[currentStep];
    const total = currentLesson.steps.length;
    const isLast = currentStep >= total - 1;

    let contentHTML = '';

    if (step.type === 'teach') {
      contentHTML = `
        <div class="tut-text">${step.text}</div>
        ${step.latex ? `<div id="katex-tutorial" class="katex-display tut-katex"></div>` : ''}
        <div class="tut-nav">
          ${currentStep > 0 ? '<button class="boss-btn close" onclick="Tutorial.prevStep()">Anterior</button>' : ''}
          <button class="boss-btn submit" onclick="${isLast ? 'Tutorial.renderMenu(State.get().phase)' : 'Tutorial.nextStep()'}">
            ${isLast ? 'Voltar ao Menu' : 'Proximo'}
          </button>
        </div>
      `;
    } else if (step.type === 'practice') {
      contentHTML = `
        <div class="tut-text">${step.text}</div>
        <div id="katex-tutorial" class="katex-display tut-katex"></div>
        <div class="tut-practice-row">
          <input id="tut-answer" type="text" placeholder="Sua resposta..." autocomplete="off" />
          <button class="boss-btn submit" onclick="Tutorial.checkAnswer()">Verificar</button>
        </div>
        <div class="math-keyboard" id="math-kb-tutorial"></div>
        <div id="tut-feedback" class="tut-feedback"></div>
        <div class="tut-nav">
          ${currentStep > 0 ? '<button class="boss-btn close" onclick="Tutorial.prevStep()">Anterior</button>' : ''}
          <button class="boss-btn close" onclick="Tutorial.renderMenu(State.get().phase)">Pular</button>
        </div>
      `;
    }

    el.innerHTML = `
      <div class="tutorial-panel">
        <div class="tut-header">
          <span class="tut-title">// ${currentLesson.title} (${currentStep + 1}/${total})</span>
          <button class="forge-close-x" onclick="Tutorial.close()">X</button>
        </div>
        ${contentHTML}
      </div>
    `;

    // Render KaTeX
    if (step.latex && window.katex) {
      const target = document.getElementById('katex-tutorial');
      if (target) {
        try { katex.render(step.latex, target, { displayMode: true, throwOnError: false }); }
        catch (e) { target.textContent = step.latex; }
      }
    }

    // Mount math keyboard for practice
    if (step.type === 'practice') {
      MathKeyboard.mount('math-kb-tutorial', 'tut-answer');
      setTimeout(() => {
        const inp = document.getElementById('tut-answer');
        if (inp) {
          inp.focus();
          inp.onkeydown = e => { if (e.key === 'Enter') Tutorial.checkAnswer(); };
        }
      }, 50);
    }
  }

  function nextStep() {
    if (!currentLesson) return;
    if (currentStep < currentLesson.steps.length - 1) {
      currentStep++;
      renderStep();
    }
  }

  function prevStep() {
    if (currentStep > 0) {
      currentStep--;
      renderStep();
    }
  }

  async function checkAnswer() {
    const input = document.getElementById('tut-answer');
    const feedback = document.getElementById('tut-feedback');
    if (!input || !feedback || !currentLesson) return;

    const answer = input.value.trim();
    if (!answer) return;

    const step = currentLesson.steps[currentStep];

    // Use API for validation - envia lista de respostas aceitas
    const result = await API.validateMath({ answer, accepts: step.answers || [step.answer] });

    if (result.correct) {
      feedback.className = 'tut-feedback success';
      feedback.innerHTML = `
        <div class="fb-title">// CORRETO!</div>
        <div class="tut-text">Excelente! Voce dominou esta tecnica.</div>
        <button class="boss-btn submit" onclick="${currentStep < currentLesson.steps.length - 1 ? 'Tutorial.nextStep()' : 'Tutorial.renderMenu(State.get().phase)'}">
          ${currentStep < currentLesson.steps.length - 1 ? 'Proximo' : 'Voltar ao Menu'}
        </button>
      `;
    } else {
      feedback.className = 'tut-feedback wrong';
      feedback.innerHTML = `
        <div class="fb-title">// TENTE NOVAMENTE</div>
        <div class="fb-hint">Dica: ${step.hint}</div>
      `;
      input.value = '';
      input.focus();
    }
  }

  function close() {
    const el = document.getElementById('tutorial-overlay');
    if (el) el.style.display = 'none';
    currentLesson = null;
    currentStep = 0;
  }

  return { open, close, startLesson, nextStep, prevStep, checkAnswer, renderMenu };
})();
