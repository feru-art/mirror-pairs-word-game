import { boardSlots, currentWord, possibleWords } from './engine.js';

export function collectElements() {
  return {
    roundBadge: document.querySelector('#roundBadge'),
    scoreValue: document.querySelector('#scoreValue'),
    streakValue: document.querySelector('#streakValue'),
    heartsValue: document.querySelector('#heartsValue'),
    possibleValue: document.querySelector('#possibleValue'),
    mirrorBoard: document.querySelector('#mirrorBoard'),
    wordPreview: document.querySelector('#wordPreview'),
    feedbackText: document.querySelector('#feedbackText'),
    rack: document.querySelector('#rack'),
    endCard: document.querySelector('#endCard'),
    endTitle: document.querySelector('#endTitle'),
    endText: document.querySelector('#endText'),
  };
}

export function renderGame(state, elements, onPickLetter) {
  elements.roundBadge.textContent = `Round ${state.roundIndex + 1} / 5`;
  elements.scoreValue.textContent = String(state.score);
  elements.streakValue.textContent = String(state.streak);
  elements.heartsValue.textContent = '♥'.repeat(state.hearts) + '♡'.repeat(Math.max(0, 3 - state.hearts));
  elements.possibleValue.textContent = String(possibleWords(state).length);
  elements.wordPreview.textContent = currentWord(state).split('').join(' ');
  elements.feedbackText.textContent = state.message;
  elements.feedbackText.className = `feedback ${state.tone}`;
  renderBoard(state, elements.mirrorBoard);
  renderRack(state, elements.rack, onPickLetter);
  renderEndCard(state, elements);
}

function renderBoard(state, board) {
  const slots = boardSlots(state);
  const center = Math.floor(slots.length / 2);
  const latest = state.pairs.length - 1;
  board.replaceChildren(...slots.map((letter, index) => {
    const slot = document.createElement('div');
    slot.className = 'slot';
    if (index === center) slot.classList.add('center');
    if (letter) slot.classList.add('filled');
    if (index === latest || index === slots.length - 1 - latest) slot.classList.add('latest');
    slot.textContent = letter || '·';
    return slot;
  }));
}

function renderRack(state, rack, onPickLetter) {
  rack.replaceChildren(...state.rack.map((tile) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tile';
    button.textContent = tile.letter;
    button.disabled = tile.used || state.status !== 'playing';
    button.setAttribute('aria-label', `Place mirror pair ${tile.letter}`);
    if (state.hintLetter === tile.letter && !tile.used) button.classList.add('hinted');
    button.addEventListener('click', () => onPickLetter(tile.letter));
    return button;
  }));
}

function renderEndCard(state, elements) {
  const ended = state.status !== 'playing';
  elements.endCard.hidden = !ended;
  if (!ended) return;
  elements.endTitle.textContent = state.status === 'won' ? 'You win' : 'Game over';
  elements.endText.textContent = `Final score ${state.score}. Best word: ${state.bestWord || 'none yet'}. Press Play again or R to restart.`;
}
