import { PALINDROMES, ROUND_PLANS } from './words.js';

const START_HEARTS = 3;
const HINT_COST = 15;

export function roundPlan(state) {
  return ROUND_PLANS[state.roundIndex];
}

export function centerLetter(word) {
  return word[Math.floor(word.length / 2)];
}

export function pairLetters(word) {
  return word.slice(0, Math.floor(word.length / 2)).split('');
}

export function boardSlots(state) {
  const target = roundPlan(state).target;
  const slots = Array.from({ length: target.length }, () => '');
  slots[Math.floor(target.length / 2)] = centerLetter(target);
  state.pairs.forEach((letter, index) => {
    slots[index] = letter;
    slots[target.length - 1 - index] = letter;
  });
  return slots;
}

export function currentWord(state) {
  return boardSlots(state).map((slot) => slot || '·').join('');
}

export function possibleWords(state) {
  const target = roundPlan(state).target;
  const center = centerLetter(target);
  return PALINDROMES.filter((word) => {
    if (word.length !== target.length || centerLetter(word) !== center) return false;
    return state.pairs.every((letter, index) => word[index] === letter);
  });
}

export function createGame(seed = 1) {
  const state = {
    seed,
    roundIndex: 0,
    hearts: START_HEARTS,
    score: 0,
    streak: 0,
    bestWord: '',
    status: 'playing',
    message: 'Pick a rack letter. It fills both mirror slots at once.',
    tone: 'neutral',
    pairs: [],
    rack: [],
    hintsUsed: 0,
    moves: 0,
    hintLetter: '',
    lastEvent: 'start',
  };
  state.rack = rackForRound(state);
  return state;
}

export function rackForRound(state) {
  const plan = roundPlan(state);
  const letters = [...pairLetters(plan.target), ...plan.decoys];
  return shuffled(letters, state.seed * 31 + state.roundIndex * 17).map((letter, index) => ({
    id: `${state.roundIndex}-${index}-${letter}`,
    letter,
    used: false,
  }));
}

export function placePair(state, rawLetter) {
  const letter = String(rawLetter || '').toUpperCase();
  if (state.status !== 'playing') {
    return note(state, 'The game is over. Press Restart to play again.', 'bad', 'invalid');
  }
  const tile = state.rack.find((item) => item.letter === letter && !item.used);
  if (!tile) {
    return note(state, `${letter || 'That letter'} is not free in the rack. Choose a visible rack tile.`, 'bad', 'invalid');
  }
  const needed = pairLetters(roundPlan(state).target).length;
  if (state.pairs.length >= needed) {
    return note(state, 'The mirror board is already full. Undo a pair before placing another.', 'bad', 'invalid');
  }

  tile.used = true;
  state.pairs.push(letter);
  state.moves += 1;
  state.hintLetter = '';

  if (state.pairs.length === needed) return finishWord(state);

  const possible = possibleWords(state);
  if (possible.length === 0) {
    return note(state, `Dead echo: no listed palindrome fits ${currentWord(state)}. Undo a pair.`, 'bad', 'dead');
  }
  return note(state, `Good echo: ${possible.length} listed palindrome${possible.length === 1 ? '' : 's'} still fit.`, 'good', 'valid');
}

export function undoPair(state) {
  if (state.status !== 'playing') {
    return note(state, 'The game is over. Press Restart to play again.', 'bad', 'invalid');
  }
  const letter = state.pairs.pop();
  if (!letter) return note(state, 'Nothing to undo yet. Place a mirror pair first.', 'bad', 'invalid');
  const tile = [...state.rack].reverse().find((item) => item.letter === letter && item.used);
  if (tile) tile.used = false;
  state.hintLetter = '';
  const possible = possibleWords(state);
  return note(state, `Pair ${letter} returned. ${possible.length} listed palindrome${possible.length === 1 ? '' : 's'} fit now.`, 'neutral', 'undo');
}

export function useHint(state) {
  if (state.status !== 'playing') {
    return note(state, 'The game is over. Press Restart to play again.', 'bad', 'invalid');
  }
  const survivors = possibleWords(state).filter((word) => remainingPairsFitRack(state, word));
  if (survivors.length === 0) {
    return note(state, 'No hint can save this echo with the free rack letters. Undo a pair, then ask again.', 'bad', 'dead');
  }
  const next = survivors[0][state.pairs.length];
  state.hintLetter = next;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - HINT_COST);
  return note(state, `Hint: the next mirror pair is ${next}. Cost ${HINT_COST} points.`, 'neutral', 'hint');
}

export function restartGame(state) {
  return createGame(state.seed);
}

function finishWord(state) {
  const word = currentWord(state);
  if (!PALINDROMES.includes(word)) {
    state.hearts -= 1;
    state.streak = 0;
    if (state.hearts <= 0) {
      state.status = 'lost';
      return note(state, `${word} is not a listed palindrome. No hearts left — game over.`, 'bad', 'lost');
    }
    const returned = state.pairs.pop();
    const tile = [...state.rack].reverse().find((item) => item.letter === returned && item.used);
    if (tile) tile.used = false;
    return note(state, `${word} is not a listed palindrome. Heart lost; pair ${returned} returned.`, 'bad', 'invalid');
  }

  const points = word.length * 10 + state.streak * 5 + Math.max(0, 3 - state.hintsUsed) * 2;
  state.score += points;
  state.streak += 1;
  if (word.length >= state.bestWord.length) state.bestWord = word;

  if (state.roundIndex === ROUND_PLANS.length - 1) {
    state.status = 'won';
    return note(state, `${word} is valid. You cleared all ${ROUND_PLANS.length} mirror rounds.`, 'good', 'won');
  }

  state.roundIndex += 1;
  state.pairs = [];
  state.hintsUsed = 0;
  state.hintLetter = '';
  state.rack = rackForRound(state);
  return note(state, `${word} is valid: +${points} points. Round ${state.roundIndex + 1} begins.`, 'good', 'round');
}

function remainingPairsFitRack(state, word) {
  const free = new Map();
  for (const tile of state.rack) {
    if (!tile.used) free.set(tile.letter, (free.get(tile.letter) || 0) + 1);
  }
  for (const letter of pairLetters(word).slice(state.pairs.length)) {
    const count = free.get(letter) || 0;
    if (count === 0) return false;
    free.set(letter, count - 1);
  }
  return true;
}

function note(state, message, tone, lastEvent) {
  state.message = message;
  state.tone = tone;
  state.lastEvent = lastEvent;
  return state;
}

function shuffled(letters, seed) {
  const copy = [...letters];
  let value = seed || 1;
  for (let index = copy.length - 1; index > 0; index -= 1) {
    value = (value * 1103515245 + 12345) % 2147483648;
    const swap = value % (index + 1);
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}
