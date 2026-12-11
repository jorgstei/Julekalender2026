import type { MurdokuCase } from '../../games/murdoku/model.ts'

// Grids: rows top→bottom, columns A→G.
// rooms:   V=verkstedet S=stallen G=gangen K=kjøkkenet P=postkontoret B=soverommet
// objects: c=stol k=benk s=sofa b=seng r=teppe t=bord p=plante j=juletre h=hylle f=peis g=gave .=ingenting
const nordpolen: MurdokuCase = {
  title: 'Mord på Nordpolen',
  intro:
    'Det var travelt på Nordpolen dagene før jul. Men da alvene kom inn på verkstedet om morgenen, lå Pepperkakemannen der – med en stor bit tatt av hodet. Sju var på gården den natten. Hvem tok biten?',
  rooms: [
    'VVVVSSS',
    'VVVVSSS',
    'VVGGGSS',
    'KKGPPPP',
    'KKGPPPP',
    'KKGBBBB',
    'KKGBBBB',
  ],
  roomInfo: {
    V: { name: 'verkstedet', prep: 'på' },
    S: { name: 'stallen', prep: 'i' },
    G: { name: 'gangen', prep: 'i' },
    K: { name: 'kjøkkenet', prep: 'på' },
    P: { name: 'postkontoret', prep: 'på' },
    B: { name: 'soverommet', prep: 'på' },
  },
  objects: [
    'g.c.k.r',
    't.tg..k',
    'c..j.p.',
    '.t.hc..',
    'c.r...h',
    'p..sb.b',
    '.c.s.p.',
  ],
  people: [
    { id: 'julenissen', name: 'Julenissen', emoji: '🎅', clues: [{ kind: 'inRoom', room: 'K' }] },
    { id: 'nissemor', name: 'Nissemor', emoji: '🤶', clues: [{ kind: 'sameRoomAs', person: 'sverre' }] },
    { id: 'alvin', name: 'Alvin', emoji: '🧝', clues: [{ kind: 'nextTo', object: 'plante' }] },
    { id: 'elfrid', name: 'Elfrid', emoji: '🧝‍♀️', clues: [{ kind: 'inRoom', room: 'G' }] },
    { id: 'rudolf', name: 'Rudolf', emoji: '🦌', clues: [{ kind: 'on', object: 'stol' }] },
    { id: 'sverre', name: 'Snømannen Sverre', emoji: '⛄', clues: [{ kind: 'nextTo', object: 'teppe' }] },
    { id: 'pepper', name: 'Pepperkakemannen', emoji: '🍪', victim: true, clues: [{ kind: 'inRoom', room: 'V' }] },
  ],
  solution: {
    rudolf: [0, 2],
    pepper: [1, 1],
    elfrid: [2, 4],
    nissemor: [3, 6],
    sverre: [4, 3],
    alvin: [5, 5],
    julenissen: [6, 0],
  },
  murderer: 'rudolf',
}

export default nordpolen
