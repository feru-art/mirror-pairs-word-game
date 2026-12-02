// Word data for Mirror Pairs: every listed word reads the same both ways.
export const PALINDROMES = [
  'CIVIC',
  'DEWED',
  'KAYAK',
  'LEVEL',
  'MADAM',
  'MINIM',
  'REFER',
  'ROTOR',
  'SAGAS',
  'SOLOS',
  'STATS',
  'TENET',
  'DEIFIED',
  'RACECAR',
  'REPAPER',
  'REVIVER',
  'ROTATOR',
  'REDIVIDER',
];

// Each round plan names one reachable answer and the decoy letters around it.
export const ROUND_PLANS = [
  { target: 'LEVEL', decoys: ['A', 'R', 'S', 'T'] },
  { target: 'TENET', decoys: ['A', 'L', 'O', 'R'] },
  { target: 'RACECAR', decoys: ['D', 'I', 'L', 'O', 'T'] },
  { target: 'REVIVER', decoys: ['A', 'C', 'D', 'O', 'T'] },
  { target: 'REDIVIDER', decoys: ['A', 'C', 'O', 'S', 'T'] },
];
