import type { MurdokuCase } from '../../games/murdoku/model.ts'

// Grids: rows top→bottom, columns A→F.
// rooms:   K=kjøkkenet S=stua G=gangen B=soverommet O=kontoret
// objects: c=stol k=benk s=sofa b=seng r=teppe t=bord p=plante j=juletre h=hylle f=peis g=gave .=ingenting
const julebordet: MurdokuCase = {
  title: 'Mordet på julebordet',
  intro:
    'Det var lille julaften, og familien var samlet til julebord. Plutselig ble det helt stille: Onkel Olav lå livløs på kontoret. Seks personer var i huset – hvem gjorde det?',
  rooms: [
    'KKKSSS',
    'KKKSSS',
    'KKGGSS',
    'BBGGSS',
    'BBGGOO',
    'BBGGOO',
  ],
  roomInfo: {
    K: { name: 'kjøkkenet', prep: 'på' },
    S: { name: 'stua', prep: 'i' },
    G: { name: 'gangen', prep: 'i' },
    B: { name: 'soverommet', prep: 'på' },
    O: { name: 'kontoret', prep: 'på' },
  },
  objects: [
    'tc.j.s',
    'ct..rs',
    '....rp',
    'b..h.f',
    'b.r.c.',
    'p...tc',
  ],
  people: [
    { id: 'anna', name: 'Anna', emoji: '👩', clues: [{ kind: 'alone' }] },
    { id: 'bjorn', name: 'Bjørn', emoji: '🧔', clues: [{ kind: 'nextTo', object: 'juletre' }] },
    { id: 'camilla', name: 'Camilla', emoji: '👩‍🦰', clues: [{ kind: 'inRoom', room: 'B' }] },
    { id: 'david', name: 'David', emoji: '👨‍🦱', clues: [{ kind: 'inRoom', room: 'G' }] },
    { id: 'eva', name: 'Eva', emoji: '👱‍♀️', clues: [{ kind: 'nextTo', object: 'bord' }, { kind: 'col', index: 4 }] },
    { id: 'olav', name: 'Onkel Olav', emoji: '👴', victim: true, clues: [{ kind: 'on', object: 'stol' }] },
  ],
  solution: {
    anna: [0, 1],
    bjorn: [1, 3],
    david: [2, 2],
    camilla: [3, 0],
    eva: [4, 4],
    olav: [5, 5],
  },
  murderer: 'eva',
}

export default julebordet
