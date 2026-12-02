export function bindButtons(actions) {
  document.querySelector('#undoButton').addEventListener('click', actions.undo);
  document.querySelector('#hintButton').addEventListener('click', actions.hint);
  document.querySelector('#restartButton').addEventListener('click', actions.restart);
  document.querySelector('#playAgainButton').addEventListener('click', actions.restart);
}

export function bindKeyboard(actions) {
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Backspace') {
      event.preventDefault();
      actions.undo();
      return;
    }
    const key = event.key.toUpperCase();
    if (key === 'H') actions.hint();
    else if (key === 'R') actions.restart();
    else if (/^[A-Z]$/.test(key)) actions.pick(key);
  });
}
