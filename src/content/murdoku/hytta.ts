import type { MurdokuCase } from '../../games/murdoku/model.ts'

// Grids: rows top→bottom, columns A→G.
// rooms:   S=stua K=kjøkkenet G=gangen B=soverommet D=badstua L=boden
// objects: c=stol k=benk s=sofa b=seng r=teppe t=bord p=plante j=juletre h=hylle f=peis g=gave .=ingenting
const hytta: MurdokuCase = {
  title: 'Drama på hytta',
  intro:
    'Romjul på fjellet. Snøen lavet ned, og ingen kunne komme seg inn eller ut av hytta. Da Ranveig ikke kom ut av badstua, var det Guro som først skjønte at noe var galt – og hun nekter å la noen dra hjem før saken er løst. Men kan hun stole på sine egne venner? Hvem er morderen?',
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
    { id: 'magnus', name: 'Magnus', emoji: '🧔', clues: [{ kind: 'nextTo', object: 'teppe' }] },
    { id: 'guro', name: 'Guro', emoji: '🕵️‍♀️', clues: [{ kind: 'on', object: 'stol' }] },
    { id: 'christian', name: 'Christian', emoji: '👨', clues: [{ kind: 'inRoom', room: 'S' }] },
    { id: 'emilie', name: 'Emilie', emoji: '👩‍🦰', clues: [{ kind: 'inRoom', room: 'G' }] },
    { id: 'eirik', name: 'Eirik', emoji: '🧑‍🦰', clues: [{ kind: 'nextTo', object: 'hylle' }] },
    { id: 'maria', name: 'Maria', emoji: '👩‍🦱', clues: [{ kind: 'on', object: 'stol' }, { kind: 'nextTo', object: 'seng' }] },
    { id: 'ranveig', name: 'Ranveig', emoji: '👱‍♀️', victim: true, clues: [{ kind: 'nextTo', object: 'benk' }, { kind: 'nextTo', object: 'plante' }] },
  ],
  solution: {
    magnus: [0, 3],
    guro: [1, 4],
    christian: [2, 0],
    ranveig: [3, 6],
    emilie: [4, 2],
    eirik: [5, 5],
    maria: [6, 1],
  },
  murderer: 'eirik',
}

export default hytta
