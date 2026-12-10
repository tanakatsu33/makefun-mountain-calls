// Each keydown is one discrete turn. Key repeat is intentionally ignored.
export function createInput(onAction) {
  const moves = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
  const keys = { KeyE: 'use', KeyB: 'bell', KeyH: 'herb', KeyL: 'lamp', Period: 'wait', Space: 'wait', Enter: 'confirm', KeyR: 'retry', KeyN: 'new', Slash: 'help', Escape: 'help' };
  function handle(e) {
    const digit = /^Digit[1-4]$/.test(e.code) ? Number(e.code.slice(-1)) : null;
    const action = moves[e.code] ?? keys[e.code] ?? digit;
    if (action === null || action === undefined) return;
    e.preventDefault(); if (!e.repeat) onAction(action);
  }
  window.addEventListener('keydown', handle);
  return () => window.removeEventListener('keydown', handle);
}
