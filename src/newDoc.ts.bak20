import { setPendingDoc } from './pendingDoc'

export type Ext = 'docx' | 'xlsx' | 'pptx' | 'pdf'

export function startNew(ext: Ext, title: string, navigate: (to: string) => void) {
  setPendingDoc({ title: `${title}.${ext}`, fileType: ext, buffer: null, ephemeral: true })
  navigate(`/editor?new=${ext}`)
}

export async function openFileObject(file: File, navigate: (to: string) => void) {
  const fileType = file.name.split('.').pop()?.toLowerCase() || 'docx'
  const buffer = await file.arrayBuffer()
  setPendingDoc({ title: file.name, fileType, buffer, ephemeral: true })
  navigate(`/editor?open=${fileType}`)
}

export function pickLocalFile(navigate: (to: string) => void) {
  const inp = document.createElement('input')
  inp.type = 'file'
  inp.accept = '.docx,.xlsx,.pptx,.pdf,.doc,.xls,.ppt,.odt,.ods,.odp'
  inp.onchange = () => {
    const f = inp.files?.[0]
    if (f) void openFileObject(f, navigate)
  }
  inp.click()
}
