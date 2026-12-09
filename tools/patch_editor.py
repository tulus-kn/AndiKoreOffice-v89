import re,sys
p='src/EditorPage.tsx'
s=open(p,encoding='utf-8').read()
if 'assets/blank.docx' in s: print('SUDAH TERPASANG'); sys.exit(1)
pat=re.compile(r'(blobUrlRef\.current = url\s*\n\s*\})')
if len(pat.findall(s))!=1: print('TIDAK KETEMU / AMBIGU:',len(pat.findall(s))); sys.exit(1)
add=''' else if (doc.fileType === 'docx') {
          try {
            const r = await fetch(import.meta.env.BASE_URL + 'assets/blank.docx')
            if (r.ok) {
              url = bufferToBlobUrl(await r.arrayBuffer(), 'docx')
              blobUrlRef.current = url
            }
          } catch {}
        }'''
s=pat.sub(lambda m:m.group(1)+add,s,count=1)
open(p,'w',encoding='utf-8').write(s);print('OK')
