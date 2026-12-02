import { createGame, placePair, restartGame, undoPair, useHint } from './engine.js';
import { bindButtons, bindKeyboard } from './input.js';
import { collectElements, renderGame } from './render.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 1);
let state = createGame(seed);
const elements = collectElements();

const actions = {
  pick(letter) {
    state = placePair(state, letter);
    draw();
  },
  undo() {
    state = undoPair(state);
    draw();
  },
  hint() {
    state = useHint(state);
    draw();
  },
  restart() {
    state = restartGame(state);
    draw();
  },
};

function draw() {
  renderGame(state, elements, actions.pick);
}

function applyScreenshotState() {
  const shot = params.get('shot');
  if (shot === 'valid') {
    state = placePair(state, 'L');
  } else if (shot === 'risk') {
    state = placePair(state, 'E');
  } else if (shot === 'end') {
    for (const letter of ['L', 'E', 'T', 'E', 'R', 'A', 'C', 'R', 'E', 'V', 'R', 'E', 'D', 'I']) {
      state = placePair(state, letter);
    }
  }
}

applyScreenshotState();
bindButtons(actions);
bindKeyboard(actions);
draw();
