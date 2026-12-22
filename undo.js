// Undo history for the settings menu (Ctrl+Z). One step is everything one click, pick or drop changed:
// the value each setting had before. menu.js keeps the steps across the reload that shows an undo.
function undoHistory(keys, steps = []) {
  let open = false; // whether the last step is still taking changes
  return {
    steps,
    next: () => (open = false), // a new click: what changes now is a new step
    remember(k, was) {
      if (!keys.includes(k)) return;
      if (!open) { steps.push({ was: {} }); open = true; if (steps.length > 50) steps.shift(); }
      const w = steps.at(-1).was;
      if (!(k in w)) w[k] = was; // the oldest value wins: a slider drag undoes to where it started
    },
    pop() { open = false; return steps.pop(); },
  };
}

if (typeof module !== "undefined") module.exports = { undoHistory };
