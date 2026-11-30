import type { MurdokuCase } from '../../games/murdoku/model.ts'

// Grids: rows top→bottom, columns A→G.
// rooms:   S=stua K=kjøkkenet G=gangen B=soverommet D=badstua L=boden
// objects: c=stol k=benk s=sofa b=seng r=teppe t=bord p=plante j=juletre h=hylle f=peis g=gave .=ingenting
const hytta: MurdokuCase = {
  title: 'Drama på hytta',
  intro:
    'Romjul på fjellet. Snøen lavet ned, og ingen kunne komme seg inn eller ut av hytta. Da Tante Ragnhild ikke kom ut av badstua, gikk noen for å se etter henne … Sju personer var på hytta. Hvem er morderen?',
  rooms: [
    'SSSSKKK',
    'SSSSKKK',
    'SSSGGKK',
    'BBGGGDD',
    'BBGLLDD',
    'BBGLLDD',
    'BBGLLLL',
  ],
  roomInfo: {
    S: { name: 'stua', prep: 'i' },
    K: { name: 'kjøkkenet', prep: 'på' },
    G: { name: 'gangen', prep: 'i' },
    B: { name: 'soverommet', prep: 'på' },
    D: { name: 'badstua', prep: 'i' },
    L: { name: 'boden', prep: 'på' },
  },
  objects: [
    'j.rr.tc',
    's.rrctc',
    's.f...p',
    'bb.h.kk',
    '.p.g...',
    'bb..hk.',
    '.c.gg.r',
  ],
  people: [
    { id: 'fredrik', name: 'Fredrik', emoji: '🧑', clues: [{ kind: 'nextTo', object: 'teppe' }] },
    { id: 'guro', name: 'Guro', emoji: '👩‍🦳', clues: [{ kind: 'on', object: 'stol' }] },
    { id: 'henrik', name: 'Henrik', emoji: '👨', clues: [{ kind: 'inRoom', room: 'S' }] },
    { id: 'ingrid', name: 'Ingrid', emoji: '👧', clues: [{ kind: 'inRoom', room: 'G' }] },
    { id: 'jonas', name: 'Jonas', emoji: '🧑‍🦰', clues: [{ kind: 'nextTo', object: 'hylle' }] },
    { id: 'kari', name: 'Kari', emoji: '👩‍🦱', clues: [{ kind: 'on', object: 'stol' }, { kind: 'nextTo', object: 'seng' }] },
    { id: 'ragnhild', name: 'Tante Ragnhild', emoji: '👵', victim: true, clues: [{ kind: 'nextTo', object: 'benk' }, { kind: 'nextTo', object: 'plante' }] },
  ],
  solution: {
    fredrik: [0, 3],
    guro: [1, 4],
    henrik: [2, 0],
    ragnhild: [3, 6],
    ingrid: [4, 2],
    jonas: [5, 5],
    kari: [6, 1],
  },
  murderer: 'jonas',
}

export default hytta
