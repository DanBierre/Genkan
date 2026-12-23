// Undo history for the settings menu (Ctrl+Z). One step is everything one click, pick or drop changed:
// the value each setting had before (was) and after (now). menu.js keeps the steps across the reload that shows an undo.
function undoHistory(keys, steps = []) {
  let open = false; // whether the last step is still taking changes
  return {
    steps,
    next: () => (open = false), // a new click: what changes now is a new step
    // about: anything else worth knowing when it's undone, like the tab it happened on.
    remember(k, was, now, about) {
      if (!keys.includes(k)) return;
      if (!open) { steps.push({ was: {}, now: {}, ...about }); open = true; if (steps.length > 50) steps.shift(); }
      const s = steps.at(-1);
      if (!(k in s.was)) s.was[k] = was; // the oldest value wins: a slider drag undoes to where it started
      s.now[k] = now;
    },
    // Something that isn't yours to undo changed it, like a logo arriving. Note the new value, so the step can still be undone.
    amend(k, was, now) { const s = steps.findLast((s) => k in s.was); if (s?.now?.[k] === was) s.now[k] = now; },
    pop() { open = false; return steps.pop(); },
  };
}
// What an undo may put back: only settings still as that step left them. One changed since, in another tab or on
// another computer, stays, so an undo never wipes newer work.
const undoable = (step, current) => Object.keys(step.was).filter((k) => current(k) === step.now?.[k]);

if (typeof module !== "undefined") module.exports = { undoHistory, undoable };
