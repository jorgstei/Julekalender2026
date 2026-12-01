// Obfuscation, not security: the key ships in the bundle too. It only keeps the door answers
// from being readable in the page source or in the repo.

const KEY = 'gløgg-og-pepperkaker-i-frysjaveien'

/** A byte stream derived from the key, salted per entry so equal answers don't look alike. */
function keystream(salt: number) {
  let h = 2166136261 ^ salt
  for (const ch of KEY) h = Math.imul(h ^ ch.codePointAt(0)!, 16777619)
  let s = h >>> 0 || 1
  return () => {
    s = (s ^ (s << 13)) >>> 0
    s = (s ^ (s >>> 17)) >>> 0
    s = (s ^ (s << 5)) >>> 0
    return s & 0xff
  }
}

export function encrypt(text: string, salt: number): string {
  const next = keystream(salt)
  const bytes = new TextEncoder().encode(text).map((b) => b ^ next())
  return btoa(String.fromCharCode(...bytes))
}

export function decrypt(cipher: string, salt: number): string {
  const next = keystream(salt)
  const bytes = Uint8Array.from(atob(cipher), (c) => c.charCodeAt(0) ^ next())
  return new TextDecoder().decode(bytes)
}
