import{V as b,a1 as x,a2 as y,_ as w,X as $,Y as v,Z as E}from"./main-BhOblTHt.js";import"./preload-helper-DMGCcr4D.js";const S="http://www.w3.org/1999/xhtml",A=`body{font-family:serif;line-height:1.5;margin:0 5%}
h1,h2,h3,h4,h5,h6{font-family:sans-serif;line-height:1.25;page-break-after:avoid}
pre{font-family:monospace;font-size:0.85em;white-space:pre-wrap;background:#f4f4f4;padding:0.6em;border-radius:3px}
code{font-family:monospace;font-size:0.9em}
blockquote{margin:1em 0;padding-left:1em;border-left:3px solid #bbb;color:#444}
table{border-collapse:collapse;margin:1em 0}th,td{border:1px solid #aaa;padding:0.25em 0.5em}th{background:#eee}
img,svg{max-width:100%;height:auto}
mark{background:#fff3a3}
.callout{margin:1em 0;padding:0.5em 0.8em;border-left:4px solid #448aff;background:#eef4ff}
.callout-title{font-weight:bold;margin-bottom:0.3em}
.math-block{text-align:center;margin:1em 0}
.footnotes{font-size:0.9em;border-top:1px solid #ccc;margin-top:2em}
.csl-entry{margin:0 0 0.5em 2em;text-indent:-2em}
.task-list-item{list-style:none}
`,d=p=>p.replace(/[&<>"]/g,a=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[a]),T=new Set(["id","class","href","src","alt","title","width","height","colspan","rowspan","lang","dir","start","type","checked","disabled","style","role"]);function k(){return crypto.randomUUID?.()??"10000000-1000-4000-8000-100000000000".replace(/[018]/g,p=>(Number(p)^crypto.getRandomValues(new Uint8Array(1))[0]&15>>Number(p)/4).toString(16))}class N{constructor(a,s,e){this.app=a,this.notes=s,this.opts=e,this.images=[],this.chapters=[],this.headingChapter=new Map}async build(){this.splitChapters(),await this.prepareMedia(),this.fixLinks();const a=`urn:uuid:${k()}`,s=this.notes[0],e=s.frontmatter??{},i=this.opts.title||(this.notes.length===1?s.title:this.app.vault.getName()),t=this.opts.author||[e.author,e.authors].flat().filter(o=>typeof o=="string").join(", "),n=this.opts.language||(typeof e.lang=="string"?e.lang:typeof e.language=="string"?e.language:"")||document.documentElement.lang||"en",r=new Date().toISOString().replace(/\.\d+Z$/,"Z"),c=[{path:"mimetype",data:"application/epub+zip"},{path:"META-INF/container.xml",data:`<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>
`},{path:"OEBPS/style.css",data:A}];for(const o of this.chapters)c.push({path:`OEBPS/${o.href}`,data:this.chapterXhtml(o,n)});c.push({path:"OEBPS/nav.xhtml",data:this.nav(i,n)}),c.push({path:"OEBPS/toc.ncx",data:this.ncx(a,i)});for(const o of this.images)c.push({path:`OEBPS/${o.path}`,data:o.data});const l=['<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>','<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>','<item id="css" href="style.css" media-type="text/css"/>',...this.chapters.map(o=>`<item id="${o.id}" href="${o.href}" media-type="application/xhtml+xml"${o.hasSvg?' properties="svg"':""}/>`),...this.images.map(o=>`<item id="${o.id}" href="${o.path}" media-type="${o.mime}"/>`)],h=`<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="book-id" xml:lang="${d(n)}">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="book-id">${a}</dc:identifier>
    <dc:title>${d(i)}</dc:title>
    <dc:language>${d(n)}</dc:language>
${t?`    <dc:creator>${d(t)}</dc:creator>
`:""}    <meta property="dcterms:modified">${r}</meta>
  </metadata>
  <manifest>
    ${l.join(`
    `)}
  </manifest>
  <spine toc="ncx">
    ${this.chapters.map(o=>`<itemref idref="${o.id}"/>`).join(`
    `)}
  </spine>
</package>
`;return c.splice(3,0,{path:"OEBPS/content.opf",data:h}),x(c)}splitChapters(){const a=new Set,s=(e,i)=>{const t=this.chapters.length+1,n={id:`chapter-${t}`,href:`chapter-${String(t).padStart(3,"0")}.xhtml`,title:e,nodes:i,headings:[],hasSvg:!1};return this.chapters.push(n),n};for(const e of this.notes){y(e.viewEl,"",a);const i=e.bodyEl,t=i.querySelector(":scope > section.footnotes, :scope > .footnotes"),n=Array.from(i.childNodes).filter(l=>l!==t),r=n.filter(l=>l instanceof HTMLElement&&l.tagName==="H1"),c=this.opts.includeProperties?e.viewEl.querySelector(":scope > .vault-export-properties"):null;if(this.notes.length===1&&r.length>1){let l=[],h=e.title;const o=()=>{l.some(m=>m.textContent?.trim())&&s(h,l),l=[]};for(const m of n)m instanceof HTMLElement&&m.tagName==="H1"&&(o(),h=m.textContent??e.title),l.push(m);t&&l.push(t),o(),c&&this.chapters[0]?.nodes.unshift(c)}else{const l=document.createElement("h1");l.textContent=e.title,l.id=`title-${this.chapters.length+1}`;const h=r.length===1&&n.find(o=>o instanceof HTMLElement)===r[0];s(e.title,[...h?[]:[l],...c?[c]:[],...n,...t?[t]:[]])}}for(const e of this.chapters)for(const i of e.nodes){if(!(i instanceof HTMLElement))continue;const t=i.matches("h1,h2,h3,h4,h5,h6")?[i]:Array.from(i.querySelectorAll("h1,h2,h3,h4,h5,h6"));for(const n of t)n.closest(".markdown-embed, .callout")||(e.headings.push({id:n.id,text:n.textContent??"",level:Number(n.tagName[1])}),this.headingChapter.set(n,e))}}async prepareMedia(){let a=0;for(const s of this.chapters)for(const e of s.nodes)if(e instanceof HTMLElement){for(const i of Array.from(e.querySelectorAll("mjx-container svg, .mermaid svg"))){if(i.parentElement?.closest("svg"))continue;const{el:t}=w(i);t.removeAttribute("style"),t.setAttribute("style","vertical-align:middle"),(i.closest("mjx-container")??i).replaceWith(t),s.hasSvg=!0}e.querySelectorAll("svg").forEach(i=>{!i.parentElement?.closest("svg")&&!i.hasAttribute("xmlns")?i.remove():s.hasSvg=!0});for(const i of Array.from(e.querySelectorAll("img"))){const t=await $(i);if(!t){i.replaceWith(document.createTextNode(i.alt?`[${i.alt}]`:""));continue}let{data:n,mime:r}=t;if(!["image/png","image/jpeg","image/gif","image/svg+xml","image/webp"].includes(r)){const m=await v(E(n,r),t.width,t.height,1);if(!m)continue;n=m,r="image/png"}const c={"image/png":"png","image/jpeg":"jpg","image/gif":"gif","image/svg+xml":"svg","image/webp":"webp"}[r],l=`images/image-${++a}.${c}`;this.images.push({path:l,data:n,mime:r,id:`img-${a}`});const h=document.createElement("img");h.setAttribute("src",l),h.setAttribute("alt",i.alt||""),t.width&&h.setAttribute("width",String(t.width));const o=i.closest(".internal-embed");o&&o!==e&&e.contains(o)?o.replaceWith(h):i.replaceWith(h)}}}fixLinks(){for(const a of this.chapters)for(const s of a.nodes)s instanceof HTMLElement&&s.querySelectorAll("a").forEach(e=>{if(e.classList.contains("internal-link")){const t=e.getAttribute("data-href")??"",n=t.indexOf("#"),r=n>=0?t.slice(0,n):t,c=n>=0?t.slice(n+1):"";let l,h="";const o=r?this.notes.find(m=>m.file.path===this.app.metadataCache.getFirstLinkpathDest(r,m.file.path)?.path):this.notes.find(m=>m.viewEl.contains(e));if(o){const m=Array.from(o.viewEl.querySelectorAll("h1,h2,h3,h4,h5,h6")),g=c?m.find(f=>(f.getAttribute("data-heading")??f.textContent)===c):void 0;g?(l=this.headingChapter.get(g),h=g.id):l=this.chapters.find(f=>f.nodes.some(u=>o.bodyEl.contains(u)||u===o.bodyEl))}if(l)e.setAttribute("href",`${l.href}${h?`#${h}`:""}`);else{e.replaceWith(...Array.from(e.childNodes));return}}else if(e.classList.contains("tag")){e.replaceWith(document.createTextNode(e.textContent??""));return}const i=e.getAttribute("href")??"";if(i.startsWith("#")){const t=i.slice(1),n=this.chapters.find(r=>r.nodes.some(c=>c instanceof Element&&(c.id===t||c.querySelector(`[id="${CSS.escape(t)}"]`))));n&&e.setAttribute("href",`${n.href}#${t}`)}})}serialize(a){const s=a.cloneNode(!0),e=t=>{if(t instanceof Element){if(t.namespaceURI===S){const n=t.getAttribute("align");n&&/^(TD|TH)$/.test(t.tagName)&&(t.style.textAlign=n);for(const r of Array.from(t.attributes))T.has(r.name)||t.removeAttribute(r.name);if(t.tagName==="INPUT"){t.replaceWith(document.createTextNode(t.checked?"☑ ":"☐ "));return}if(t.tagName==="BUTTON"){t.remove();return}}for(const n of Array.from(t.childNodes))e(n)}},i=document.createElement("div");return i.appendChild(s),e(s),s instanceof Element&&s.matches(".footnotes, section.footnotes")&&s.setAttribute("epub:type","footnotes"),Array.from(i.childNodes).map(t=>new XMLSerializer().serializeToString(t)).join("").replace(/ xmlns="http:\/\/www\.w3\.org\/1999\/xhtml"/g,"")}chapterXhtml(a,s){const e=a.nodes.map(i=>this.serialize(i)).join(`
`);return`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="${d(s)}" xml:lang="${d(s)}">
<head>
<meta charset="utf-8"/>
<title>${d(a.title)}</title>
<link rel="stylesheet" type="text/css" href="style.css"/>
</head>
<body>
<section epub:type="chapter">
${e}
</section>
</body>
</html>
`}nav(a,s){const e=this.chapters.map(i=>{const t=i.headings.filter(r=>r.level===2),n=t.length?`
<ol>${t.map(r=>`<li><a href="${i.href}#${d(r.id)}">${d(r.text)}</a></li>`).join("")}</ol>`:"";return`<li><a href="${i.href}">${d(i.title)}</a>${n}</li>`}).join(`
`);return`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="${d(s)}" xml:lang="${d(s)}">
<head><meta charset="utf-8"/><title>${d(a)}</title></head>
<body>
<nav epub:type="toc" id="toc"><h1>Contents</h1>
<ol>
${e}
</ol>
</nav>
</body>
</html>
`}ncx(a,s){let e=0;const i=this.chapters.map(t=>`<navPoint id="nav-${++e}" playOrder="${e}"><navLabel><text>${d(t.title)}</text></navLabel><content src="${t.href}"/></navPoint>`).join(`
    `);return`<?xml version="1.0" encoding="UTF-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
  <head><meta name="dtb:uid" content="${a}"/><meta name="dtb:depth" content="1"/><meta name="dtb:totalPageCount" content="0"/><meta name="dtb:maxPageNumber" content="0"/></head>
  <docTitle><text>${d(s)}</text></docTitle>
  <navMap>
    ${i}
  </navMap>
</ncx>
`}}async function L(p,a,s){const e=await b(p,a,{includeProperties:s.includeProperties,width:720});try{return await new N(p,e.notes,s).build()}finally{e.dispose()}}export{L as exportEpub};
