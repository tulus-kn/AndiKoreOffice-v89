// ZFILE-1: MD5 murni (dibutuhkan Zotero saat unggah berkas). Blok penuh dibaca langsung dari data, hanya ekor yang disalin.
const K = new Uint32Array(64)
for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0
const R = [7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21]

function step(st: Uint32Array, w: Uint32Array): void {
  let a = st[0]
  let b = st[1]
  let c = st[2]
  let d = st[3]
  for (let i = 0; i < 64; i++) {
    let f: number
    let g: number
    if (i < 16) {
      f = (b & c) | (~b & d)
      g = i
    } else if (i < 32) {
      f = (d & b) | (~d & c)
      g = (5 * i + 1) & 15
    } else if (i < 48) {
      f = b ^ c ^ d
      g = (3 * i + 5) & 15
    } else {
      f = c ^ (b | ~d)
      g = (7 * i) & 15
    }
    const t = d
    d = c
    c = b
    const x = (a + f + K[i] + w[g]) | 0
    b = (b + ((x << R[i]) | (x >>> (32 - R[i])))) | 0
    a = t
  }
  st[0] = (st[0] + a) | 0
  st[1] = (st[1] + b) | 0
  st[2] = (st[2] + c) | 0
  st[3] = (st[3] + d) | 0
}

export function md5Hex(data: Uint8Array): string {
  const st = new Uint32Array([0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476])
  const w = new Uint32Array(16)
  const n = data.length
  const full = n - (n % 64)
  const dv = new DataView(data.buffer, data.byteOffset, data.byteLength)
  for (let o = 0; o < full; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4, true)
    step(st, w)
  }
  const rem = n - full
  const tl = rem < 56 ? 64 : 128
  const tail = new Uint8Array(tl)
  tail.set(data.subarray(full))
  tail[rem] = 0x80
  const tv = new DataView(tail.buffer)
  tv.setUint32(tl - 8, (n << 3) >>> 0, true)
  tv.setUint32(tl - 4, Math.floor(n / 536870912) >>> 0, true)
  for (let o = 0; o < tl; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = tv.getUint32(o + i * 4, true)
    step(st, w)
  }
  let out = ''
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) out += ('0' + ((st[i] >>> (j * 8)) & 255).toString(16)).slice(-2)
  return out
}
