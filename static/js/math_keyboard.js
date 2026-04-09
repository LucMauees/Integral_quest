// ===== INTEGRAL QUEST – TECLADO MATEMATICO =====

const MathKeyboard = (() => {
  const BUTTONS = [
    { label: 'x²',    insert: '^2' },
    { label: 'xⁿ',    insert: '^' },
    { label: '√',     insert: 'sqrt(' },
    { label: 'π',     insert: 'pi' },
    { label: 'eˣ',    insert: 'e^' },
    { label: 'ln',    insert: 'ln(' },
    { label: 'sin',   insert: 'sin(' },
    { label: 'cos',   insert: 'cos(' },
    { label: 'tan',   insert: 'tan(' },
    { label: '(',     insert: '(' },
    { label: ')',     insert: ')' },
    { label: '|x|',   insert: '|' },
    { label: '/',     insert: '/' },
    { label: '+C',    insert: '+C' },
    { label: '⌫',    action: 'backspace' },
  ];

  function mount(containerId, inputId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = BUTTONS.map((btn, i) => {
      const dataAttr = btn.action
        ? `data-action="${btn.action}"`
        : `data-insert="${btn.insert}"`;
      return `<button class="mk-btn" ${dataAttr} data-input="${inputId}">${btn.label}</button>`;
    }).join('');

    container.addEventListener('click', handleClick);
  }

  function handleClick(e) {
    const btn = e.target.closest('.mk-btn');
    if (!btn) return;

    const inputId = btn.dataset.input;
    const input = document.getElementById(inputId);
    if (!input) return;

    e.preventDefault();

    if (btn.dataset.action === 'backspace') {
      const pos = input.selectionStart;
      if (pos > 0) {
        input.value = input.value.slice(0, pos - 1) + input.value.slice(pos);
        input.setSelectionRange(pos - 1, pos - 1);
      }
    } else {
      const text = btn.dataset.insert;
      const pos = input.selectionStart;
      const end = input.selectionEnd;
      input.value = input.value.slice(0, pos) + text + input.value.slice(end);
      const newPos = pos + text.length;
      input.setSelectionRange(newPos, newPos);
    }

    input.focus();
  }

  return { mount };
})();
