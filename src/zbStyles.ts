// ZBIB-1: daftar gaya pilihan. Ini data, bukan teks antarmuka. Nama gaya adalah nama resmi CSL, tidak diterjemahkan.
export interface BibStyle { id: string; title: string }

const RAW: BibStyle[] = [
  { id: 'apa', title: 'APA Style 7th edition' },
  { id: 'apa-6th-edition', title: 'APA Style 6th edition' },
  { id: 'apa-numeric-superscript', title: 'APA Style 7th edition (numeric, superscript)' },
  { id: 'modern-language-association', title: 'MLA Handbook 9th edition (in-text citations)' },
  { id: 'harvard-cite-them-right', title: 'Cite Them Right 12th edition (author-date/Harvard)' },
  { id: 'sage-harvard', title: 'SAGE (author-date/Harvard)' },
  { id: 'iso690-author-date-en', title: 'ISO-690 (author-date, English)' },
  { id: 'chicago-author-date', title: 'Chicago Manual of Style 18th edition (author-date)' },
  { id: 'chicago-notes-bibliography', title: 'Chicago Manual of Style 18th edition (notes and bibliography)' },
  { id: 'chicago-shortened-notes-bibliography', title: 'Chicago Manual of Style 18th edition (shortened notes and bibliography)' },
  { id: 'chicago-author-date-17th-edition', title: 'Chicago Manual of Style 17th edition (author-date)' },
  { id: 'chicago-author-date-16th-edition', title: 'Chicago Manual of Style 16th edition (author-date)' },
  { id: 'chicago-notes-bibliography-16th-edition', title: 'Chicago Manual of Style 16th edition (notes and bibliography)' },
  { id: 'taylor-and-francis-chicago-author-date', title: 'Taylor & Francis Chicago author-date (version 2.0)' },
  { id: 'mhra-author-date', title: 'MHRA Style Guide 4th edition (author-date)' },
  { id: 'mhra-notes-no-url', title: 'MHRA Style Guide 4th edition (notes, without URLs)' },
  { id: 'oscola', title: 'OSCOLA 4th edition' },
  { id: 'bluebook-law-review', title: 'Bluebook Law Review' },
  { id: 'bluebook-inline', title: 'Bluebook Inline' },
  { id: 'din-1505-2', title: 'DIN 1505-2 (author-date, Deutsch)' },
  { id: 'american-political-science-association', title: 'APSA Style Manual revised 2018 edition' },
  { id: 'american-sociological-association', title: 'ASA Style Guide 6th/7th edition' },
  { id: 'ieee', title: 'IEEE Reference Guide version 11.29.2023' },
  { id: 'acm-sig-proceedings', title: 'ACM SIG Proceedings (et al. for 3+ authors)' },
  { id: 'american-institute-of-physics', title: 'AIP Style Manual 4th edition' },
  { id: 'american-chemical-society', title: 'ACS Guide 2026 revision' },
  { id: 'royal-society-of-chemistry', title: 'Royal Society of Chemistry' },
  { id: 'nature', title: 'Nature' },
  { id: 'science', title: 'Science' },
  { id: 'cell', title: 'Cell' },
  { id: 'plos', title: 'Public Library of Science' },
  { id: 'american-medical-association', title: 'AMA Manual of Style 11th edition' },
  { id: 'the-lancet', title: 'The Lancet' },
  { id: 'bmj', title: 'BMJ' },
  { id: 'elsevier-vancouver', title: 'Elsevier - NLM/Vancouver (citation-sequence)' },
  { id: 'springer-vancouver-brackets', title: 'Springer - NLM/Vancouver (citation-sequence, brackets)' },
  { id: 'elsevier-harvard', title: 'Elsevier (author-date/Harvard, with titles)' },
  { id: 'elsevier-with-titles', title: 'Elsevier (numeric, with titles)' },
  { id: 'springer-basic-author-date', title: 'Springer - Basic (author-date)' },
  { id: 'springer-basic-brackets', title: 'Springer - Basic (numeric, brackets)' },
  { id: 'associacao-brasileira-de-normas-tecnicas', title: 'Associação Brasileira de Normas Técnicas (Português - Brasil)' },
  { id: 'gost-r-7-0-5-2008', title: 'Russian GOST R 7.0.5-2008' },
  { id: 'china-national-standard-gb-t-7714-2015-numeric', title: 'China National Standard GB/T 7714-2015 (numeric)' },
  { id: 'institut-pertanian-bogor', title: 'Institut Pertanian Bogor: Pedoman Penulisan Karya Ilmiah Edisi ke-3 (Bahasa Indonesia)' },
  { id: 'al-jamiah-journal-of-islamic-studies', title: "Al-Jami'ah - Journal of Islamic Studies" }
]

import { readCustom } from './zsStyles' // ZSTY1
export const BIB_STYLES: BibStyle[] = RAW.slice().sort((a, b) => a.title.localeCompare(b.title, 'en', { sensitivity: 'base' }))
// ZSTY1: gabungkan gaya tambahan ke daftar. Array diubah di tempat supaya semua pemakai ikut melihatnya.
const BASE_IDS = new Set(BIB_STYLES.map((s) => s.id))
export function bibStyleAdd(id: string, title: string) {
  if (BIB_STYLES.some((s) => s.id === id)) return
  BIB_STYLES.push({ id, title })
  BIB_STYLES.sort((a, b) => a.title.localeCompare(b.title, 'en', { sensitivity: 'base' }))
}
export function bibStyleRemove(id: string) {
  if (BASE_IDS.has(id)) return
  const i = BIB_STYLES.findIndex((s) => s.id === id)
  if (i >= 0) BIB_STYLES.splice(i, 1)
}
readCustom().forEach((c) => bibStyleAdd(c.id, c.title))
export const BIB_DEFAULT = 'apa'
export const BIB_LOCALES = [
  'af-ZA',
  'ar',
  'bal-PK',
  'bg-BG',
  'brh-PK',
  'ca-AD',
  'cs-CZ',
  'cy-GB',
  'da-DK',
  'de-AT',
  'de-CH',
  'de-DE',
  'el-GR',
  'en-GB',
  'en-US',
  'es-CL',
  'es-ES',
  'es-MX',
  'et-EE',
  'eu',
  'fa-IR',
  'fi-FI',
  'fr-CA',
  'fr-FR',
  'gl-ES',
  'he-IL',
  'hi-IN',
  'hr-HR',
  'hu-HU',
  'hy-AM',
  'id-ID',
  'is-IS',
  'it-IT',
  'ja-JP',
  'km-KH',
  'ko-KR',
  'la',
  'lij-IT',
  'lt-LT',
  'lv-LV',
  'mn-MN',
  'ms-MY',
  'nb-NO',
  'nl-NL',
  'nn-NO',
  'pa-PK',
  'pl-PL',
  'pt-BR',
  'pt-PT',
  'ro-RO',
  'ru-RU',
  'sk-SK',
  'sl-SI',
  'sv-SE',
  'th-TH',
  'tl-PH',
  'tr-TR',
  'uk-UA',
  'vi-VN',
  'zh-CN',
  'zh-TW'
]
