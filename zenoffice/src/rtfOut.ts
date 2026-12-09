import type { RtfCite } from './rtfScan'

// ZRTF-5: menyusun RTF keluaran. Modul murni, mesin CSL diberikan dari luar.
export function composeRtf(rtf: string, cites: RtfCite[], idOf: (key: string) => string, eng: any, note: boolean, endnotes: boolean): string {
  eng.setOutputFormat('rtf')
  const texts: string[] = []
  const pre: [string, number][] = []
  cites.forEach((c, i) => {
    const narrative = c.raw.indexOf('\\{') > 0
    const citationItems = c.parts.map((p) => {
      const id = idOf(p.key)
      if (!id) throw new Error('sitasi belum terpetakan: ' + p.key)
      const it: any = { id }
      if (p.pages) {
        it.locator = p.pages.replace(/^pp?\.\s*/i, '')
        it.label = 'page'
      }
      if (narrative && !note) it['suppress-author'] = true
      return it
    })
    const citationID = 'zrs' + i
    const noteIndex = note ? i + 1 : 0
    const r = eng.processCitationCluster({ citationID, citationItems, properties: { noteIndex } }, pre.slice(), [])
    for (const u of r[1]) texts[u[0]] = String(u[1])
    pre.push([citationID, noteIndex])
  })

  let out = ''
  let last = 0
  cites.forEach((c, i) => {
    out += rtf.slice(last, c.start)
    const lead = c.raw.slice(0, c.raw.indexOf('\\{'))
    const t = texts[i] || ''
    if (note) {
      out = (out + lead).replace(/ +$/, '')
      out += '{\\super\\chftn}{\\footnote' + (endnotes ? '\\ftnalt' : '') + ' \\pard\\plain\\fs20{\\super\\chftn} ' + t + '}'
    } else out += lead + '{' + t + '}'
    last = c.end
  })
  out += rtf.slice(last)
  if (note && endnotes) out = out.replace(/\\deff\d+/.test(out) ? /\\deff\d+/ : /\\rtf1(\\ansi)?/, (m) => m + '\\aenddoc\\aftnnar')

  const bib = eng.makeBibliography()
  if (bib && bib[1] && bib[1].length) {
    const hang = bib[0] && bib[0].hangingindent ? '\\li720\\fi-720' : ''
    const body = bib[1].map((e: string) => '\\pard\\plain' + hang + ' ' + e.replace(/(\s|\\par\b)+$/, '') + '\\par\n').join('')
    const z = out.lastIndexOf('}')
    out = out.slice(0, z) + '\\par\n' + body + out.slice(z)
  }
  return out
}
