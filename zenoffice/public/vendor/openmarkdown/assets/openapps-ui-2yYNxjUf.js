const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./esm-ZDSEP2UJ-DWTd06RU.js","./chunk-ZXSO2W27-ClXdVWHc.js","./chunk-QZDAJQEK-Mlfr7zBz.js","./nip46-PMGLFUAT-JQ1gna2m.js","./pure-F6KPRDZ5-B50iYWff.js"])))=>i.map(i=>d[i]);
import{_ as ie}from"./preload-helper-DMGCcr4D.js";var at=Object.defineProperty,nt=Object.getOwnPropertyDescriptor,De=e=>{throw TypeError(e)},l=(e,t,r,s)=>{for(var i=s>1?void 0:s?nt(t,r):t,a=e.length-1,n;a>=0;a--)(n=e[a])&&(i=(s?n(t,r,i):n(i))||i);return s&&i&&at(t,r,i),i},je=(e,t,r)=>t.has(e)||De("Cannot "+r),G=(e,t,r)=>(je(e,t,"read from private field"),t.get(e)),We=(e,t,r)=>t.has(e)?De("Cannot add the same private member more than once"):t instanceof WeakSet?t.add(e):t.set(e,r),qe=(e,t,r,s)=>(je(e,t,"write to private field"),t.set(e,r),r),w=class extends Error{code;status;balance;detail;constructor(e,t,r=0,s,i){super(t),this.name="OpenAppsError",this.code=e,this.status=r,this.balance=s,this.detail=i}get isAuthError(){return this.code==="unauthorized"}},ot={400:"bad_request",401:"unauthorized",402:"insufficient_balance",404:"not_found",409:"conflict",429:"rate_limited"};function lt(e,t){let r=t&&typeof t=="object"?t.error:void 0,s=r&&typeof r=="object"?r:void 0,i=s?.code??ot[e]??"internal",a=s?.message??`request failed with status ${e}`,n;if(i==="insufficient_balance"){let d=/-?\d+/.exec(a);d&&(n=Number(d[0]))}return new w(i,a,e,n,s)}function ae(e=null){let t=e;return{get:()=>t,set:r=>{t=r}}}function ct(e="openapps.session"){let t=null;try{t=typeof localStorage<"u"?localStorage:null,t?.setItem(e,t.getItem(e)??""),t?.getItem(e)===""&&t.removeItem(e)}catch{t=null}if(!t)return ae();let r=t;return{get(){let s=r.getItem(e);if(!s)return null;try{let i=JSON.parse(s);return i.accessToken&&i.refreshToken?i:null}catch{return null}},set(s){s?r.setItem(e,JSON.stringify(s)):r.removeItem(e)}}}function dt(){try{return typeof localStorage<"u"?ct():ae()}catch{return ae()}}var ht=new Set(["confirmed","failed","expired"]),ut=class{baseUrl;#r;#s;#o;#l;#i=null;#a=null;constructor(e){this.baseUrl=e.baseUrl.replace(/\/+$/,""),this.#r=e.appKey,this.#s=e.store??dt();let t=e.fetch??globalThis.fetch;if(!t)throw new w("network","no fetch implementation available; pass one via options.fetch");this.#o=(r,s)=>t(r,s),this.#l=e.onAuthChange}get session(){return this.#s.get()}get isLoggedIn(){return this.#s.get()!==null}#t(e){this.#s.set(e),this.#l?.(e)}adoptSession(e,t){this.#t({accessToken:e,refreshToken:t})}clearSession(){this.#t(null)}async#e(e,t={}){let r=t.auth??"none";if(r!=="none"&&!this.#s.get())throw new w("unauthorized","not logged in");if(r==="app+bearer"&&!this.#r)throw new w("unauthorized","this call needs an app key; construct OpenApps with { appKey }");return this.#n(e,t,r,!0)}async#n(e,t,r,s){let i=`${this.baseUrl}${e}`;if(t.query){let c=new URLSearchParams;for(let[m,p]of Object.entries(t.query))p!==void 0&&c.set(m,String(p));let g=c.toString();g&&(i+=`?${g}`)}let a={accept:"application/json"};t.body!==void 0&&(a["content-type"]="application/json"),r!=="none"&&(a.authorization=`Bearer ${this.#s.get()?.accessToken??""}`),r==="app+bearer"&&this.#r&&(a["x-openapps-app-key"]=this.#r);let n;try{n=await this.#o(i,{method:t.method??"GET",headers:a,body:t.body===void 0?void 0:JSON.stringify(t.body),signal:t.signal})}catch(c){throw c instanceof Error&&c.name==="AbortError"?c:new w("network",c instanceof Error?c.message:"network request failed")}if(n.status===401&&r!=="none"&&s&&await this.#d())return this.#n(e,t,r,!1);let d=await this.#c(n);if(!n.ok){let c=lt(n.status,d);throw c.code==="unauthorized"&&r!=="none"&&this.#t(null),c}return d}async#c(e){if(e.status===204)return null;let t=await e.text();if(!t)return null;try{return JSON.parse(t)}catch{throw new w(e.ok?"internal":"network",`expected JSON, got: ${t.slice(0,200)}`,e.status)}}#d(){if(this.#i)return this.#i;let e=this.#s.get();return e?(this.#i=(async()=>{try{let t=await this.#n("/v1/auth/refresh",{method:"POST",body:{refresh_token:e.refreshToken}},"none",!1),r={accessToken:t.access_token,refreshToken:t.refresh_token};return this.#t(r),r}catch{return this.#t(null),null}finally{this.#i=null}})(),this.#i):Promise.resolve(null)}auth={methods:async e=>(await this.#e("/v1/auth/methods",{signal:e})).methods,challenge:(e,t,r)=>this.#e("/v1/auth/challenge",{method:"POST",body:{namespace:e,address:t},signal:r}),verify:async(e,t,r={})=>{let s=await this.#e("/v1/auth/verify",{method:"POST",body:{challenge_id:e,proof:t,referral_code:r.referralCode},signal:r.signal});return this.#t({accessToken:s.access_token,refreshToken:s.refresh_token}),s},googleStartUrl:(e,t)=>{let r=new URLSearchParams;e&&r.set("return_to",e),t&&r.set("ref",t);let s=r.toString();return`${this.baseUrl}/v1/auth/oidc/google/start${s?`?${s}`:""}`},completeRedirect:(e={})=>{let t=gt(e,"code");return t?this.#a?this.#a:(this.#a=(async()=>{try{let r=await this.#e("/v1/auth/oidc/exchange",{method:"POST",body:{code:t},signal:e.signal});return this.#t({accessToken:r.access_token,refreshToken:r.refresh_token}),e.hash===void 0&&e.url===void 0&&typeof history<"u"&&typeof location<"u"&&history.replaceState({},"",location.pathname+location.search),r}finally{this.#a=null}})(),this.#a):Promise.resolve(null)},me:e=>this.#e("/v1/me",{auth:"bearer",signal:e}),logout:async e=>{try{await this.#e("/v1/auth/logout",{method:"POST",auth:"bearer",signal:e})}finally{this.#t(null)}},linkChallenge:(e,t,r)=>this.#e("/v1/auth/link/challenge",{method:"POST",auth:"bearer",body:{namespace:e,address:t},signal:r}),linkVerify:(e,t,r={})=>this.#e("/v1/auth/link/verify",{method:"POST",auth:"bearer",body:{challenge_id:e,proof:t,merge:r.merge??!1},signal:r.signal}),googleLinkStart:async(e,t={})=>(await this.#e("/v1/auth/link/oidc/google/start",{method:"POST",auth:"bearer",body:{return_to:e,merge:t.merge??!1},signal:t.signal})).auth_url,completeLinkRedirect:(e={})=>{let t=Ge(e),r=t.get("linked"),s=t.get("link_conflict"),i=t.get("link_blocked"),a=t.get("link_error");if(!r&&!s&&!i&&!a)return null;if(e.hash===void 0&&e.url===void 0&&typeof history<"u"&&history.replaceState({},"",location.pathname+location.search),a)return{status:"error",message:a};if(i){let n=(t.get("clashes")??"").split(",").filter(Boolean),d=n.map(c=>({google:"Google",eip155:"wallet",nostr:"Nostr"})[c]??c).join(" and ");return{status:"blocked",namespaces:n,message:`That Google account belongs to another account which also has a ${d} sign-in, and so does this one. Disconnect it from the other account first.`}}return s?{status:"conflict",namespace:s,balance:Number(t.get("balance")??0)}:{status:"linked",namespace:r,merged:t.get("merged")==="1",credits:Number(t.get("credits")??0)}},unlink:(e,t)=>this.#e(`/v1/auth/link/${encodeURIComponent(e)}`,{method:"DELETE",auth:"bearer",signal:t})};credits={balance:async e=>(await this.#e("/v1/credits/balance",{auth:"bearer",signal:e})).balance,deduct:(e,t,r,s)=>this.#e("/v1/credits/deduct",{method:"POST",auth:"app+bearer",body:{amount:e,reason:t,idempotency_key:r},signal:s}),history:(e={})=>this.#e("/v1/credits/history",{auth:"bearer",query:{cursor:e.cursor,limit:e.limit},signal:e.signal})};payments={packages:e=>this.#e("/v1/payments/packages",{signal:e}),stripeCheckout:(e,t={})=>this.#e("/v1/payments/stripe/checkout",{method:"POST",auth:"bearer",body:{package_id:e,return_to:t.returnTo===null?void 0:t.returnTo??pt()},signal:t.signal}),ethDepositAddress:(e,t)=>this.#e("/v1/payments/eth/deposit-address",{method:"POST",auth:"bearer",body:{package_id:e},signal:t}),lightningInvoice:(e,t)=>this.#e("/v1/payments/lightning/invoice",{method:"POST",auth:"bearer",body:{package_id:e},signal:t}),list:e=>this.#e("/v1/payments/topups",{auth:"bearer",signal:e}),get:(e,t)=>this.#e(`/v1/payments/topups/${encodeURIComponent(e)}`,{auth:"bearer",signal:t}),waitFor:async(e,t={})=>{let r=t.intervalMs??2e3,s=Date.now()+(t.timeoutMs??900*1e3);for(;;){t.signal?.throwIfAborted();try{let i=await this.payments.get(e,t.signal);if(t.onPoll?.(i),ht.has(i.status))return i}catch(i){if(i instanceof w&&i.code!=="network"||!(i instanceof w))throw i}if(Date.now()+r>s)throw new w("timeout",`top-up ${e} was still pending after the timeout`);await ft(r,t.signal)}}};referral={code:(e,t)=>this.#e("/v1/referral/code",{auth:"bearer",query:{app:e},signal:t}),apply:(e,t)=>this.#e("/v1/referral/apply",{method:"POST",auth:"bearer",body:{code:e},signal:t}),earnings:e=>this.#e("/v1/referral/earnings",{auth:"bearer",signal:e}),referees:e=>this.#e("/v1/referral/referees",{auth:"bearer",signal:e})}};function pt(){if(!(typeof location>"u"))return`${location.origin}${location.pathname}${location.search}`}function Ge(e){if(e.url!==void 0){let r=e.url,s=r.indexOf("#"),i=r.indexOf("?"),a=s>=0?r.slice(s+1):"",n=i>=0&&(s<0||i<s)?r.slice(i+1,s>=0?s:void 0):"",d=new URLSearchParams(a),c=new URLSearchParams(n);return{get:g=>d.get(g)??c.get(g)}}let t=e.hash??(typeof location>"u"?"":location.hash);return new URLSearchParams(t.replace(/^#/,""))}function gt(e,t){return Ge(e).get(t)}function ft(e,t){return new Promise((r,s)=>{let i=setTimeout(()=>{t?.removeEventListener("abort",a),r()},e),a=()=>{clearTimeout(i),s(t?.reason??new Error("aborted"))};t?.addEventListener("abort",a,{once:!0})})}var ue="openapps.referral";function mt(){try{let e=localStorage.getItem(ue);if(!e)return null;let t=JSON.parse(e);return typeof t?.code!="string"||typeof t?.at!="number"?null:{code:t.code,at:t.at}}catch{return null}}function Be(){if(!(typeof location>"u"))try{return new URLSearchParams(location.search).get("ref")??void 0}catch{return}}function bt(){let e=Be();if(e)try{localStorage.setItem(ue,JSON.stringify({code:e,at:Date.now()}))}catch{}}function yt(){let e=mt();if(e){if(Date.now()-e.at>2592e6){M();return}return e.code}}function M(){try{localStorage.removeItem(ue)}catch{}}var J=null;function vt(e){return J=new ut(e),bt(),$(),J}function ur(){return J}function wt(e,t){if(e)return e;if(J)return J;if(t)return vt({baseUrl:t});throw new Error("no OpenApps client: call configure({ baseUrl }) or set base-url on the element")}var ne=new Set;function $t(e){return ne.add(e),()=>ne.delete(e)}function $(){for(let e of ne)e()}var Z=globalThis,pe=Z.ShadowRoot&&(Z.ShadyCSS===void 0||Z.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ge=Symbol(),_e=new WeakMap,Fe=class{constructor(e,t,r){if(this._$cssResult$=!0,r!==ge)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(pe&&e===void 0){let r=t!==void 0&&t.length===1;r&&(e=_e.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),r&&_e.set(t,e))}return e}toString(){return this.cssText}},kt=e=>new Fe(typeof e=="string"?e:e+"",void 0,ge),O=(e,...t)=>{let r=e.length===1?e[0]:t.reduce((s,i,a)=>s+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+e[a+1],e[0]);return new Fe(r,e,ge)},xt=(e,t)=>{if(pe)e.adoptedStyleSheets=t.map(r=>r instanceof CSSStyleSheet?r:r.styleSheet);else for(let r of t){let s=document.createElement("style"),i=Z.litNonce;i!==void 0&&s.setAttribute("nonce",i),s.textContent=r.cssText,e.appendChild(s)}},Ce=pe?e=>e:e=>e instanceof CSSStyleSheet?(t=>{let r="";for(let s of t.cssRules)r+=s.cssText;return kt(r)})(e):e,{is:_t,defineProperty:Ct,getOwnPropertyDescriptor:St,getOwnPropertyNames:At,getOwnPropertySymbols:Et,getPrototypeOf:Ot}=Object,ee=globalThis,Se=ee.trustedTypes,Pt=Se?Se.emptyScript:"",Nt=ee.reactiveElementPolyfillSupport,B=(e,t)=>e,X={toAttribute(e,t){switch(t){case Boolean:e=e?Pt:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let r=e;switch(t){case Boolean:r=e!==null;break;case Number:r=e===null?null:Number(e);break;case Object:case Array:try{r=JSON.parse(e)}catch{r=null}}return r}},fe=(e,t)=>!_t(e,t),Ae={attribute:!0,type:String,converter:X,reflect:!1,useDefault:!1,hasChanged:fe};Symbol.metadata??=Symbol("metadata"),ee.litPropertyMetadata??=new WeakMap;var I=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=Ae){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let r=Symbol(),s=this.getPropertyDescriptor(e,r,t);s!==void 0&&Ct(this.prototype,e,s)}}static getPropertyDescriptor(e,t,r){let{get:s,set:i}=St(this.prototype,e)??{get(){return this[t]},set(a){this[t]=a}};return{get:s,set(a){let n=s?.call(this);i?.call(this,a),this.requestUpdate(e,n,r)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??Ae}static _$Ei(){if(this.hasOwnProperty(B("elementProperties")))return;let e=Ot(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(B("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(B("properties"))){let t=this.properties,r=[...At(t),...Et(t)];for(let s of r)this.createProperty(s,t[s])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[r,s]of t)this.elementProperties.set(r,s)}this._$Eh=new Map;for(let[t,r]of this.elementProperties){let s=this._$Eu(t,r);s!==void 0&&this._$Eh.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let r=new Set(e.flat(1/0).reverse());for(let s of r)t.unshift(Ce(s))}else e!==void 0&&t.push(Ce(e));return t}static _$Eu(e,t){let r=t.attribute;return r===!1?void 0:typeof r=="string"?r:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let r of t.keys())this.hasOwnProperty(r)&&(e.set(r,this[r]),delete this[r]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return xt(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,r){this._$AK(e,r)}_$ET(e,t){let r=this.constructor.elementProperties.get(e),s=this.constructor._$Eu(e,r);if(s!==void 0&&r.reflect===!0){let i=(r.converter?.toAttribute!==void 0?r.converter:X).toAttribute(t,r.type);this._$Em=e,i==null?this.removeAttribute(s):this.setAttribute(s,i),this._$Em=null}}_$AK(e,t){let r=this.constructor,s=r._$Eh.get(e);if(s!==void 0&&this._$Em!==s){let i=r.getPropertyOptions(s),a=typeof i.converter=="function"?{fromAttribute:i.converter}:i.converter?.fromAttribute!==void 0?i.converter:X;this._$Em=s;let n=a.fromAttribute(t,i.type);this[s]=n??this._$Ej?.get(s)??n,this._$Em=null}}requestUpdate(e,t,r,s=!1,i){if(e!==void 0){let a=this.constructor;if(s===!1&&(i=this[e]),r??=a.getPropertyOptions(e),!((r.hasChanged??fe)(i,t)||r.useDefault&&r.reflect&&i===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,r))))return;this.C(e,t,r)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:r,reflect:s,wrapped:i},a){r&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),i!==!0||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||r||(t=void 0),this._$AL.set(e,t)),s===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,i]of this._$Ep)this[s]=i;this._$Ep=void 0}let r=this.constructor.elementProperties;if(r.size>0)for(let[s,i]of r){let{wrapped:a}=i,n=this[s];a!==!0||this._$AL.has(s)||n===void 0||this.C(s,void 0,i,n)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(r=>r.hostUpdate?.()),this.update(t)):this._$EM()}catch(r){throw e=!1,this._$EM(),r}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};I.elementStyles=[],I.shadowRootOptions={mode:"open"},I[B("elementProperties")]=new Map,I[B("finalized")]=new Map,Nt?.({ReactiveElement:I}),(ee.reactiveElementVersions??=[]).push("2.1.2");var me=globalThis,Ee=e=>e,Q=me.trustedTypes,Oe=Q?Q.createPolicy("lit-html",{createHTML:e=>e}):void 0,Je="$lit$",E=`lit$${Math.random().toFixed(9).slice(2)}$`,Ve="?"+E,Tt=`<${Ve}>`,T=document,V=()=>T.createComment(""),K=e=>e===null||typeof e!="object"&&typeof e!="function",be=Array.isArray,Lt=e=>be(e)||typeof e?.[Symbol.iterator]=="function",re=`[ 	
\f\r]`,D=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Pe=/-->/g,Ne=/>/g,P=RegExp(`>|${re}(?:([^\\s"'>=/]+)(${re}*=${re}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Te=/'/g,Le=/"/g,Ke=/^(?:script|style|textarea|title)$/i,Ye=e=>(t,...r)=>({_$litType$:e,strings:t,values:r}),o=Ye(1),ye=Ye(2),z=Symbol.for("lit-noChange"),h=Symbol.for("lit-nothing"),Ue=new WeakMap,N=T.createTreeWalker(T,129);function Ze(e,t){if(!be(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return Oe!==void 0?Oe.createHTML(t):t}var Ut=(e,t)=>{let r=e.length-1,s=[],i,a=t===2?"<svg>":t===3?"<math>":"",n=D;for(let d=0;d<r;d++){let c=e[d],g,m,p=-1,C=0;for(;C<c.length&&(n.lastIndex=C,m=n.exec(c),m!==null);)C=n.lastIndex,n===D?m[1]==="!--"?n=Pe:m[1]!==void 0?n=Ne:m[2]!==void 0?(Ke.test(m[2])&&(i=RegExp("</"+m[2],"g")),n=P):m[3]!==void 0&&(n=P):n===P?m[0]===">"?(n=i??D,p=-1):m[1]===void 0?p=-2:(p=n.lastIndex-m[2].length,g=m[1],n=m[3]===void 0?P:m[3]==='"'?Le:Te):n===Le||n===Te?n=P:n===Pe||n===Ne?n=D:(n=P,i=void 0);let A=n===P&&e[d+1].startsWith("/>")?" ":"";a+=n===D?c+Tt:p>=0?(s.push(g),c.slice(0,p)+Je+c.slice(p)+E+A):c+E+(p===-2?d:A)}return[Ze(e,a+(e[r]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),s]},oe=class Xe{constructor({strings:t,_$litType$:r},s){let i;this.parts=[];let a=0,n=0,d=t.length-1,c=this.parts,[g,m]=Ut(t,r);if(this.el=Xe.createElement(g,s),N.currentNode=this.el.content,r===2||r===3){let p=this.el.content.firstChild;p.replaceWith(...p.childNodes)}for(;(i=N.nextNode())!==null&&c.length<d;){if(i.nodeType===1){if(i.hasAttributes())for(let p of i.getAttributeNames())if(p.endsWith(Je)){let C=m[n++],A=i.getAttribute(p).split(E),Y=/([.?@])?(.*)/.exec(C);c.push({type:1,index:a,name:Y[2],strings:A,ctor:Y[1]==="."?It:Y[1]==="?"?Rt:Y[1]==="@"?zt:te}),i.removeAttribute(p)}else p.startsWith(E)&&(c.push({type:6,index:a}),i.removeAttribute(p));if(Ke.test(i.tagName)){let p=i.textContent.split(E),C=p.length-1;if(C>0){i.textContent=Q?Q.emptyScript:"";for(let A=0;A<C;A++)i.append(p[A],V()),N.nextNode(),c.push({type:2,index:++a});i.append(p[C],V())}}}else if(i.nodeType===8)if(i.data===Ve)c.push({type:2,index:a});else{let p=-1;for(;(p=i.data.indexOf(E,p+1))!==-1;)c.push({type:7,index:a}),p+=E.length-1}a++}}static createElement(t,r){let s=T.createElement("template");return s.innerHTML=t,s}};function H(e,t,r=e,s){if(t===z)return t;let i=s!==void 0?r._$Co?.[s]:r._$Cl,a=K(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e),i._$AT(e,r,s)),s!==void 0?(r._$Co??=[])[s]=i:r._$Cl=i),i!==void 0&&(t=H(e,i._$AS(e,t.values),i,s)),t}var Mt=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:r}=this._$AD,s=(e?.creationScope??T).importNode(t,!0);N.currentNode=s;let i=N.nextNode(),a=0,n=0,d=r[0];for(;d!==void 0;){if(a===d.index){let c;d.type===2?c=new ve(i,i.nextSibling,this,e):d.type===1?c=new d.ctor(i,d.name,d.strings,this,e):d.type===6&&(c=new Ht(i,this,e)),this._$AV.push(c),d=r[++n]}a!==d?.index&&(i=N.nextNode(),a++)}return N.currentNode=T,s}p(e){let t=0;for(let r of this._$AV)r!==void 0&&(r.strings!==void 0?(r._$AI(e,r,t),t+=r.strings.length-2):r._$AI(e[t])),t++}},ve=class Qe{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,r,s,i){this.type=2,this._$AH=h,this._$AN=void 0,this._$AA=t,this._$AB=r,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,r=this._$AM;return r!==void 0&&t?.nodeType===11&&(t=r.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,r=this){t=H(this,t,r),K(t)?t===h||t==null||t===""?(this._$AH!==h&&this._$AR(),this._$AH=h):t!==this._$AH&&t!==z&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Lt(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==h&&K(this._$AH)?this._$AA.nextSibling.data=t:this.T(T.createTextNode(t)),this._$AH=t}$(t){let{values:r,_$litType$:s}=t,i=typeof s=="number"?this._$AC(t):(s.el===void 0&&(s.el=oe.createElement(Ze(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(r);else{let a=new Mt(i,this),n=a.u(this.options);a.p(r),this.T(n),this._$AH=a}}_$AC(t){let r=Ue.get(t.strings);return r===void 0&&Ue.set(t.strings,r=new oe(t)),r}k(t){be(this._$AH)||(this._$AH=[],this._$AR());let r=this._$AH,s,i=0;for(let a of t)i===r.length?r.push(s=new Qe(this.O(V()),this.O(V()),this,this.options)):s=r[i],s._$AI(a),i++;i<r.length&&(this._$AR(s&&s._$AB.nextSibling,i),r.length=i)}_$AR(t=this._$AA.nextSibling,r){for(this._$AP?.(!1,!0,r);t!==this._$AB;){let s=Ee(t).nextSibling;Ee(t).remove(),t=s}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},te=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,r,s,i){this.type=1,this._$AH=h,this._$AN=void 0,this.element=e,this.name=t,this._$AM=s,this.options=i,r.length>2||r[0]!==""||r[1]!==""?(this._$AH=Array(r.length-1).fill(new String),this.strings=r):this._$AH=h}_$AI(e,t=this,r,s){let i=this.strings,a=!1;if(i===void 0)e=H(this,e,t,0),a=!K(e)||e!==this._$AH&&e!==z,a&&(this._$AH=e);else{let n=e,d,c;for(e=i[0],d=0;d<i.length-1;d++)c=H(this,n[r+d],t,d),c===z&&(c=this._$AH[d]),a||=!K(c)||c!==this._$AH[d],c===h?e=h:e!==h&&(e+=(c??"")+i[d+1]),this._$AH[d]=c}a&&!s&&this.j(e)}j(e){e===h?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},It=class extends te{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===h?void 0:e}},Rt=class extends te{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==h)}},zt=class extends te{constructor(e,t,r,s,i){super(e,t,r,s,i),this.type=5}_$AI(e,t=this){if((e=H(this,e,t,0)??h)===z)return;let r=this._$AH,s=e===h&&r!==h||e.capture!==r.capture||e.once!==r.once||e.passive!==r.passive,i=e!==h&&(r===h||s);s&&this.element.removeEventListener(this.name,this,r),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},Ht=class{constructor(e,t,r){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=r}get _$AU(){return this._$AM._$AU}_$AI(e){H(this,e)}},Dt=me.litHtmlPolyfillSupport;Dt?.(oe,ve),(me.litHtmlVersions??=[]).push("3.3.3");var jt=(e,t,r)=>{let s=r?.renderBefore??t,i=s._$litPart$;if(i===void 0){let a=r?.renderBefore??null;s._$litPart$=i=new ve(t.insertBefore(V(),a),a,void 0,r??{})}return i._$AI(e),i},we=globalThis,F=class extends I{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=jt(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return z}};F._$litElement$=!0,F.finalized=!0,we.litElementHydrateSupport?.({LitElement:F});var Wt=we.litElementPolyfillSupport;Wt?.({LitElement:F});(we.litElementVersions??=[]).push("4.2.2");var L=e=>(t,r)=>{r!==void 0?r.addInitializer(()=>{customElements.define(e,t)}):customElements.define(e,t)},qt={attribute:!0,type:String,converter:X,reflect:!1,hasChanged:fe},Gt=(e=qt,t,r)=>{let{kind:s,metadata:i}=r,a=globalThis.litPropertyMetadata.get(i);if(a===void 0&&globalThis.litPropertyMetadata.set(i,a=new Map),s==="setter"&&((e=Object.create(e)).wrapped=!0),a.set(r.name,e),s==="accessor"){let{name:n}=r;return{set(d){let c=t.get.call(this);t.set.call(this,d),this.requestUpdate(n,c,e,!0,d)},init(d){return d!==void 0&&this.C(n,void 0,e,d),d}}}if(s==="setter"){let{name:n}=r;return function(d){let c=this[n];t.call(this,d),this.requestUpdate(n,c,e,!0,d)}}throw Error("Unsupported decorator location: "+s)};function b(e){return(t,r)=>typeof r=="object"?Gt(e,t,r):((s,i,a)=>{let n=i.hasOwnProperty(a);return i.constructor.createProperty(a,s),n?Object.getOwnPropertyDescriptor(i,a):void 0})(e,t,r)}function u(e){return b({...e,state:!0,attribute:!1})}var y=class extends F{constructor(){super(...arguments),this.error=null,this.busy=!1}#r;connectedCallback(){super.connectedCallback(),this.#r=$t(()=>this.onSessionChange())}disconnectedCallback(){this.#r?.(),super.disconnectedCallback()}onSessionChange(){this.requestUpdate()}get sdk(){return wt(this.client,this.baseUrl)}get sdkOrNull(){try{return this.sdk}catch{return null}}async run(e){this.error=null,this.busy=!0;try{return await e()}catch(t){if(t instanceof Error&&t.name==="AbortError")return;this.error=Bt(t);return}finally{this.busy=!1}}emit(e,t){this.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0,composed:!0}))}static{this.baseStyles=O`
    :host {
      /* Fallback palette: the design system's light values, inlined. */
      --fb-card: #ffffff;
      --fb-subtle: #f8f8f7;
      --fb-hairline: #deded9;
      --fb-strong: #020202;
      --fb-body: #3d3d3d;
      --fb-muted: #656565;
      --fb-faint: #7c7c7c;
      --fb-brand: #00c896;
      --fb-selected: #e6f9f3;
      --fb-danger: #b3261e;

      display: block;
      font: var(--type-body, 400 15px/1.45 "Geist", system-ui, sans-serif);
      letter-spacing: var(--tracking-body, -0.005em);
      color: var(--text-body, var(--fb-body));
    }

    /* Only the *fallbacks* follow the OS. Once tokens are linked, dark mode
       is the host's decision via the oa-auto / oa-dark classes, and a
       component running its own media query would sit stubbornly light
       inside a host that had deliberately forced dark. */
    @media (prefers-color-scheme: dark) {
      :host {
        --fb-card: #1a1a1a;
        --fb-subtle: #1a1a1a;
        --fb-hairline: rgba(255, 255, 255, 0.1);
        --fb-strong: #ffffff;
        --fb-body: rgba(255, 255, 255, 0.7);
        --fb-muted: rgba(255, 255, 255, 0.6);
        --fb-faint: rgba(255, 255, 255, 0.4);
        --fb-selected: #10312a;
        --fb-danger: #ff4d4d;
      }
    }

    /* ---- The SDK frame ----
       One card, capped at --sdk-max. It never assumes a page, so it drops
       into a modal, a settings pane, a phone screen or a route unchanged. */
    .panel {
      width: 100%;
      max-width: var(--sdk-max, 420px);
      background: var(--surface-card, var(--fb-card));
      border: var(--border-width, 1px) solid
        var(--border-hairline, var(--fb-hairline));
      border-radius: var(--radius-xl, 16px);
      box-shadow: var(--shadow-md, 0 4px 12px rgba(0, 0, 0, 0.08));
      overflow: hidden;
      box-sizing: border-box;
    }

    .panel.wide {
      max-width: var(--sdk-wide, 560px);
    }

    .head {
      display: grid;
      gap: 8px;
      padding: 24px 24px 0;
    }

    .title {
      margin: 0;
      font: var(--weight-medium, 500) var(--text-xl, 24px) / 1.2
        var(--font-display, "Geist", system-ui, sans-serif);
      letter-spacing: var(--tracking-heading, -0.02em);
      color: var(--text-strong, var(--fb-strong));
    }

    .desc {
      margin: 0;
      font: var(--type-body, 400 15px/1.45 "Geist", system-ui, sans-serif);
      color: var(--text-muted, var(--fb-muted));
    }

    .body {
      display: grid;
      gap: 14px;
      padding: 24px;
    }

    /* A labelled rule, for "or" between a provider row and the rest. */
    .divider {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .divider::before,
    .divider::after {
      content: "";
      flex: 1;
      height: 1px;
      background: var(--border-hairline, var(--fb-hairline));
    }

    .caption {
      margin: 0;
      font: var(--type-caption, 400 12px/1.35 "Geist", system-ui, sans-serif);
      color: var(--text-faint, var(--fb-faint));
    }

    .eyebrow {
      font: var(--type-eyebrow, 500 12px/1.2 "Geist", system-ui, sans-serif);
      letter-spacing: var(--tracking-caps, 0.08em);
      text-transform: uppercase;
      color: var(--text-faint, var(--fb-faint));
    }

    /* The O monogram on a squircle. No logo was ever supplied, so the mark
       is typographic by design: legible at 16px, works in one colour, and
       re-skins from the --logo-* tokens without redrawing anything. */
    .mark {
      display: grid;
      place-items: center;
      width: 30px;
      height: 30px;
      border-radius: var(--logo-tile-radius, 0.22em);
      background: var(--logo-tile-bg, var(--fb-strong));
      color: var(--logo-tile-fg, var(--fb-brand));
      font: var(--weight-medium, 500) 18px / 1
        var(--font-display, "Geist", system-ui, sans-serif);
      letter-spacing: var(--logo-tracking, -0.04em);
      user-select: none;
    }

    /* A value the user is meant to copy: an address, an invoice, a link.
       Shared because three elements render one and a fourth will. */
    .payload {
      display: block;
      overflow-wrap: anywhere;
      padding: 0.6em;
      border: var(--border-width, 1px) solid
        var(--border-hairline, var(--fb-hairline));
      border-radius: var(--radius-lg, 12px);
      background: var(--bg-subtle, var(--fb-subtle));
      font: var(--type-mono, 400 13px/1.5 ui-monospace, monospace);
      color: var(--text-body, var(--fb-body));
    }

    /* ---- Badge ----
       A read-only status pill. Never given a click handler: a badge that
       does something is a control wearing a status's clothes. */
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 22px;
      padding: 0 8px;
      border-radius: var(--radius-full, 999px);
      font: var(--weight-medium, 500) var(--text-xs, 12px) / 1
        var(--font-sans, "Geist", system-ui, sans-serif);
      white-space: nowrap;
      background: var(--bg-sunken, #f2f2f2);
      color: var(--text-muted, var(--fb-muted));
    }

    .badge.success {
      background: var(--success-bg, #e6f9f3);
      color: var(--success-fg, #0b8a68);
    }

    .badge.danger {
      background: var(--danger-bg, #fdecea);
      color: var(--danger-fg, var(--fb-danger));
    }

    .badge.brand {
      background: var(--brand-soft, #e6f9f3);
      color: var(--text-brand, var(--fb-brand));
    }

    /* Inherits the pill's colour, so a tone change carries the dot with it. */
    .badge .dot {
      width: 5px;
      height: 5px;
      border-radius: var(--radius-full, 999px);
      background: currentColor;
    }

    /* ---- Field ----
       Label, control, hint. Focus is a near-black border plus the offset
       ring — never a coloured glow, and never a removed outline. */
    .field {
      display: grid;
      gap: 6px;
    }

    .field label {
      font: var(--type-ui, 500 13px/1.3 "Geist", system-ui, sans-serif);
      color: var(--text-strong, var(--fb-strong));
    }

    .field input {
      width: 100%;
      box-sizing: border-box;
      min-height: var(--control-h-md, 36px);
      padding: 0 12px;
      border: var(--border-width, 1px) solid
        var(--border-hairline, var(--fb-hairline));
      border-radius: var(--radius-md, 8px);
      background: var(--surface-card, var(--fb-card));
      color: var(--text-strong, var(--fb-strong));
      font: var(--type-body, 400 15px/1.45 "Geist", system-ui, sans-serif);
      letter-spacing: inherit;
    }

    .field input::placeholder {
      color: var(--text-faint, var(--fb-faint));
    }

    .field input:focus-visible {
      border-color: var(--text-strong, var(--fb-strong));
      box-shadow: var(--focus-ring, 0 0 0 2px #f2f2f2, 0 0 0 4px #020202);
    }

    .field .hint {
      font: var(--type-caption, 400 12px/1.35 "Geist", system-ui, sans-serif);
      color: var(--text-faint, var(--fb-faint));
    }

    /* Anything numeric — balances, prices, per-unit rates, ledger amounts. */
    .mono {
      font-family: var(--font-mono, "Geist Mono", ui-monospace, monospace);
      font-variant-numeric: tabular-nums;
    }

    /* ---- Controls ----
       Height comes from the platform tokens, which re-point themselves under
       a pointer:coarse media query, so touch targets clear 44px with no
       mobile-specific variant here. */
    button {
      font: var(--type-ui, 500 13px/1.3 "Geist", system-ui, sans-serif);
      letter-spacing: inherit;
      cursor: pointer;
      min-height: var(--control-h-md, 36px);
      padding: 0 14px;
      border-radius: var(--radius-md, 8px);
      border: var(--border-width, 1px) solid
        var(--border-hairline, var(--fb-hairline));
      background: var(--surface-card, var(--fb-card));
      color: var(--text-strong, var(--fb-strong));
      transition: var(--transition-control, all 120ms cubic-bezier(0.2, 0, 0, 1));
    }

    button:hover:not([disabled]) {
      background: var(--surface-hover, rgba(0, 0, 0, 0.04));
    }

    /* The whole press feedback is half a pixel. Nothing scales. */
    button:active:not([disabled]) {
      transform: translateY(0.5px);
    }

    button.primary {
      background: var(--brand, var(--fb-brand));
      border-color: var(--brand, var(--fb-brand));
      color: var(--brand-contrast, #020202);
    }

    button.primary:hover:not([disabled]) {
      background: var(--brand-soft, #1ad3a5);
    }

    button.ghost {
      background: transparent;
      border-color: transparent;
    }

    button.block {
      width: 100%;
      justify-content: center;
    }

    button[disabled] {
      opacity: 0.45;
      cursor: not-allowed;
    }

    /* A ring, never a glow, and never removed. */
    :focus-visible {
      outline: none;
      box-shadow: var(--focus-ring, 0 0 0 2px #f2f2f2, 0 0 0 4px #020202);
    }

    a {
      color: var(--text-link, var(--fb-strong));
      text-decoration: none;
      text-underline-offset: 3px;
    }

    a:hover {
      text-decoration: underline;
    }

    .error {
      color: var(--danger-fg, var(--fb-danger));
      font: var(--type-caption, 400 12px/1.35 "Geist", system-ui, sans-serif);
      margin-top: 0.5em;
    }

    .muted {
      color: var(--text-muted, var(--fb-muted));
    }
  `}};l([b({type:String,attribute:"base-url"})],y.prototype,"baseUrl",2),l([b({attribute:!1})],y.prototype,"client",2),l([u()],y.prototype,"error",2),l([u()],y.prototype,"busy",2);function Bt(e){if(e instanceof w)switch(e.code){case"unauthorized":return"Please sign in again.";case"insufficient_balance":return e.balance===void 0?"Not enough credits.":`Not enough credits — you have ${e.balance}.`;case"rate_limited":return"Too many attempts. Please wait a moment and try again.";case"network":return"Could not reach the server. Check your connection.";case"timeout":return"This is taking longer than expected. It may still complete.";default:return e.message}return e instanceof Error?e.message:String(e)}var Ft=ye`<svg viewBox="0 0 18 18" width="16" height="16" aria-hidden="true" focusable="false"><path fill="#4285F4" d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.258h2.909c1.702-1.567 2.683-3.874 2.683-6.614z"/><path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.181l-2.909-2.258c-.806.54-1.837.859-3.047.859-2.344 0-4.328-1.583-5.036-3.71H.957v2.332A8.997 8.997 0 0 0 9 18z"/><path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"/><path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.346l2.582-2.582C13.463.892 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"/></svg>`,Me=ye`<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><g fill="#627EEA"><path d="M12 1.5 5.75 12.02 12 15.73V1.5z" opacity=".55"/><path d="M12 1.5v14.23l6.25-3.71L12 1.5z" opacity=".85"/><path d="M12 17.06 5.75 13.35 12 22.5v-5.44z" opacity=".55"/><path d="M12 22.5v-5.44l6.25-3.71L12 22.5z" opacity=".85"/></g></svg>`,Jt=ye`<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path fill="#9C59FF" d="M3 23.9C2.7 23.6 2.8 22.7 3.3 22.1C3.4 21.9 3.4 21.9 3.2 21.9C3 22 2.9 21.9 2.9 21.6C3 21.3 3.4 21 3.9 20.9C4.4 20.8 4.4 20.8 5.2 19.5C5.7 18.9 6.3 18.1 6.5 17.7C6.9 17.2 7 17 7.1 16.8C7.2 16.3 7.4 16 7.9 15.8C8.5 15.6 10.4 13.8 10.2 13.6C10.2 13.6 10 13.6 9.7 13.5C8.7 13.3 7.5 12.8 6.9 12.4C6.6 12.2 6.6 12.2 6.4 12.2C5.6 12.3 4.9 12.5 4.4 12.8C3.8 13.1 3.8 13.2 3.7 13.1C3.6 13 3.6 12.4 3.8 12C3.8 11.9 3.8 11.9 3.7 11.9C3.6 11.9 3.4 12 3.1 12.3C2.7 12.8 2.6 12.8 2.5 12.6C2.3 12.4 2.4 12.1 2.5 11.7C2.6 11.2 2.6 11.2 2.5 11.2C2.4 11.3 2.2 11.4 2 11.4C1.6 11.6 1.5 11.6 1.5 11.4C1.5 10.7 2.3 9.7 3 9.3C3.7 8.9 4.9 8.8 5.2 9C5.3 9.1 5.6 9.2 5.6 9.2C5.6 9.2 5.6 9.1 5.5 9C5.4 8.8 5.4 8.6 5.5 8.6C5.5 8.6 5.9 8.6 6.3 8.6C7.6 8.6 8.1 8.4 9.4 7.8C10.9 7.1 11.1 7 11.7 6.8C12.5 6.5 12.9 6.4 13.9 6.4C15.4 6.3 16 6.5 17.4 7.3C18 7.7 18.1 7.7 18.4 7.6C18.7 7.6 18.8 7.6 19.1 7.6C19.7 7.7 20 7.7 20.4 7.5C21.1 7.1 21.4 6.5 21.3 5.7C21.3 5 21.1 4.7 20.2 4.1C19.1 3.2 18.7 2.5 18.7 1.5C18.7 0.9 18.8 0.6 19.1 0.3C19.5 -0.1 19.9 -0.1 20.6 0.4C21 0.6 21.2 0.7 21.8 0.9C22.6 1.2 22.7 1.2 22.2 1.3C21.8 1.3 21.8 1.3 22.1 1.4C22.7 1.6 22.6 1.7 21.7 1.7C21.1 1.7 20.9 1.7 20.6 1.8C20.1 1.9 20 2 20.1 2.2C20.1 2.5 20.2 2.6 20.9 3.1C22.1 4.1 22.5 4.8 22.5 6C22.4 7.5 21.5 8.7 19.8 9.8C19.2 10.1 19.2 10.1 19.2 10.7C19.2 11.9 19 12.5 18.3 13.1C17.5 13.7 16.6 13.9 15.1 14L14.3 14L14.2 14.2C14.1 14.2 14.1 14.3 14.1 14.4C14.1 14.4 13.8 14.6 13.5 14.8C13.2 15 12.6 15.8 12.9 15.7C12.9 15.7 13.4 15.5 14 15.3C17 14.4 16.7 14.5 17.2 14.5C17.8 14.5 17.8 14.5 18.4 15.4C19 16.3 19.1 16.5 19 16.6C19 16.8 18.5 16.6 18 16.1C17.7 15.8 17.6 15.8 17.7 16.1C17.7 16.4 17.6 16.5 17.4 16.4C17.3 16.3 17.2 16.2 17.1 15.8L17.1 15.5L16.9 15.5C16.6 15.5 16.6 15.5 14.5 16.2C13.3 16.6 12.9 16.7 12.7 16.9C12 17.2 11.5 17 11.5 16.3C11.5 16.1 11.9 14.9 12.1 14.8C12.1 14.8 12.3 14.4 12.2 14.4C12.2 14.4 11.9 14.5 11.6 14.6L11 14.8L10 15.6C9 16.4 9 16.4 8.9 16.6C8.8 17 8.5 17.3 8.1 17.4C7.9 17.5 7.8 17.7 6.9 18.8C5.9 20.1 5.3 20.9 4.9 21.6C4.8 21.8 4.5 22.1 4.3 22.4C3.7 22.9 3.6 23.1 3.3 23.6C3.1 24 3.1 24 3 23.9Z"/></svg>`,f=class extends Error{constructor(e){super(e),this.name="WalletError"}};function et(){return typeof window>"u"?[]:[{where:"window.nostr",provider:window.nostr},{where:"window.okxwallet.nostr",provider:window.okxwallet?.nostr}]}function Vt(e){let t=e;return!!t&&typeof t.getPublicKey=="function"&&typeof t.signEvent=="function"}function tt(){for(let{provider:e}of et())if(Vt(e))return e;return null}async function rt(e=2e3){let t=Date.now()+e;for(;;){let r=tt();if(r)return r;let s=t-Date.now();if(s<=0)return null;await new Promise(i=>setTimeout(i,Math.min(100,s)))}}function st(){return et().map(e=>e.where)}function $e(e){if(!e)return"wallet";let t=e;return t.isOkxWallet?"OKX Wallet":t.isCoinbaseWallet?"Coinbase Wallet":t.isMetaMask?"MetaMask":"wallet"}function ke(){if(typeof window>"u")return null;for(let e of[window.ethereum,window.okxwallet])if(e&&typeof e.request=="function")return e;return null}function Kt(){if(typeof window>"u")return[];let e=new Set,t=[];for(let r of[window.ethereum,window.okxwallet])!r||typeof r.request!="function"||e.has(r)||(e.add(r),t.push({name:$e(r),provider:r}));return t}async function it(){if(typeof window>"u")return[];let e=new Map,t=r=>{let s=r.detail,i=s?.provider,a=s?.info;if(!i||typeof i.request!="function")return;let n=a?.uuid??a?.name??String(e.size);e.has(n)||e.set(n,{name:a?.name??$e(i),provider:i})};return window.addEventListener("eip6963:announceProvider",t),window.dispatchEvent(new Event("eip6963:requestProvider")),await new Promise(r=>setTimeout(r,0)),window.removeEventListener("eip6963:announceProvider",t),e.size>0?[...e.values()]:Kt()}function Yt(){return ke()!==null}function Zt(){return tt()!==null}function pr(){let e=[];return Yt()&&e.push("eip155"),Zt()&&e.push("nostr"),e}async function Xt(e,t){let r;try{r=JSON.parse(e)}catch{throw new f("server sent an unreadable Nostr challenge")}let{nip19:s,finalizeEvent:i}=await ie(()=>import("./esm-ZDSEP2UJ-DWTd06RU.js"),__vite__mapDeps([0,1,2]),import.meta.url),a;try{let n=s.decode(t.trim());if(n.type!=="nsec")throw new f(`that is an ${n.type} key — sign-in needs the secret key, which starts with nsec1`);a=n.data}catch(n){throw n instanceof f?n:new f("that does not look like a valid nsec1… key")}try{let n=i({kind:r.kind,content:r.content,tags:r.tags,created_at:r.created_at??Math.floor(Date.now()/1e3)},a);return{type:"nostr_event",event:JSON.stringify(n)}}finally{a.fill(0)}}async function le(e){let t=e??ke();if(!t)throw new f("no Ethereum wallet found in this browser");let r=$e(t);try{let a=await t.request({method:"eth_accounts"}),n=Array.isArray(a)?a[0]:void 0;if(typeof n=="string"&&n)return n}catch{}let s;try{s=await t.request({method:"eth_requestAccounts"})}catch(a){throw new f(xe(a,`${r} rejected the connection`))}let i=Array.isArray(s)?s[0]:void 0;if(typeof i!="string"||!i)throw new f("wallet returned no accounts");return i}async function ce(e,t,r){let s=r??ke();if(!s)throw new f("no Ethereum wallet found in this browser");try{let i=await s.request({method:"personal_sign",params:[e,t]});if(typeof i!="string")throw new f("wallet returned no signature");return{type:"signature",signature:i}}catch(i){throw i instanceof f?i:new f(xe(i,"signature was rejected"))}}async function de(e){let t=await rt();if(!t)throw new f(`no Nostr signer answered (looked at ${st().join(", ")})`);let r;try{r=JSON.parse(e)}catch{throw new f("server sent an unreadable Nostr challenge")}r.created_at??=Math.floor(Date.now()/1e3);try{let s=await t.signEvent(r);return{type:"nostr_event",event:JSON.stringify(s)}}catch(s){throw new f(xe(s,"signing was rejected"))}}var Qt=6e4;async function er(e,t,r={}){let s;try{s=JSON.parse(e)}catch{throw new f("server sent an unreadable Nostr challenge")}let[{BunkerSigner:i,parseBunkerInput:a},{generateSecretKey:n}]=await Promise.all([ie(()=>import("./nip46-PMGLFUAT-JQ1gna2m.js"),__vite__mapDeps([3,1,2]),import.meta.url),ie(()=>import("./pure-F6KPRDZ5-B50iYWff.js"),__vite__mapDeps([4,2]),import.meta.url)]),d=await a(t.trim()).catch(()=>null);if(!d)throw new f("that is not a bunker:// address or a NIP-05 name — copy the connection string from your signer app");let c=i.fromBunker(n(),d,{onauth:g=>r.onAuthUrl?.(g)});try{let g=await tr((async()=>(await c.connect(),c.signEvent({kind:s.kind,content:s.content,tags:s.tags,created_at:s.created_at??Math.floor(Date.now()/1e3)})))(),r.timeoutMs??Qt,"the signer did not respond — check it is running and try again");return{type:"nostr_event",event:JSON.stringify(g)}}catch(g){throw g instanceof f?g:new f(g instanceof Error?g.message:"the remote signer refused")}finally{await c.close().catch(()=>{})}}function tr(e,t,r){return new Promise((s,i)=>{let a=setTimeout(()=>i(new f(r)),t);e.then(n=>{clearTimeout(a),s(n)},n=>{clearTimeout(a),i(n)})})}function xe(e,t){if(e==null)return t;if(typeof e=="string")return Ie(e)?t:e;if(typeof e=="object"){let s=e;if(s.code===4001)return t;if(s.code===-32002)return"Your wallet already has a request waiting. Open the wallet, finish or dismiss it, then try again.";let i=s.message??s.reason;if(i)return Ie(i)?t:i;if(s.code!==void 0)return`${t} (code ${s.code})`}let r=String(e);return r&&r!=="[object Object]"?r:t}function Ie(e){return/\b(reject|denied|declin|cancel)/i.test(e)}var v=class extends y{constructor(){super(...arguments),this.me=null,this.enabled=null,this.signerTimeout=2e3,this.variant="inline",this.heading="Sign in to OpenApps",this.description="One account for every app in the suite. Optional — the apps work without it.",this.mark="O",this.wallets=null,this.nostrFallback="none",this.nostrHint=null,this.authUrl=null}connectedCallback(){super.connectedCallback(),this.load()}onSessionChange(){this.load()}async load(){let e=await this.run(()=>this.sdk.auth.completeRedirect());if(e&&(M(),this.emit("openapps-login",e),$()),this.enabled||(this.enabled=await this.run(()=>this.sdk.auth.methods())??null),!this.sdk.isLoggedIn){this.me=null;return}this.me=await this.run(()=>this.sdk.auth.me())??null}async beginWalletLogin(){let e=await it();if(e.length>1){this.wallets=e;return}await this.loginWithWallet(e[0])}async loginWithWallet(e){this.wallets=null,await this.run(async()=>{let t=await le(e?.provider),r=await this.sdk.auth.challenge("eip155",t),s=await ce(r.message,t,e?.provider),i=await this.sdk.auth.verify(r.challenge_id,s,{referralCode:j()});M(),this.emit("openapps-login",i),$()})}async loginWithNostr(){if(!await rt(this.signerTimeout)){this.nostrFallback="bunker",this.nostrHint=`No signer extension answered. Checked ${st().join(" and ")}. On a phone, or without an extension, connect a remote signer below.`;return}await this.run(async()=>{let e=await this.sdk.auth.challenge("nostr"),t=await de(e.message),r=await this.sdk.auth.verify(e.challenge_id,t,{referralCode:j()});M(),this.emit("openapps-login",r),$()})}async loginWithBunker(e){e.preventDefault();let t=this.renderRoot.querySelector("#bunker")?.value.trim()??"";t&&(this.authUrl=null,await this.run(async()=>{let r=await this.sdk.auth.challenge("nostr"),s=await er(r.message,t,{onAuthUrl:a=>{this.authUrl=a}}),i=await this.sdk.auth.verify(r.challenge_id,s,{referralCode:j()});this.nostrFallback="none",this.authUrl=null,M(),this.emit("openapps-login",i),$()}))}async loginWithNsec(e){e.preventDefault();let t=this.renderRoot.querySelector("#nsec"),r=t?.value.trim()??"";r&&await this.run(async()=>{try{let s=await this.sdk.auth.challenge("nostr"),i=await Xt(s.message,r),a=await this.sdk.auth.verify(s.challenge_id,i,{referralCode:j()});this.nostrFallback="none",M(),this.emit("openapps-login",a),$()}finally{t&&(t.value="")}})}loginWithGoogle(){let e=`${location.origin}${location.pathname}${location.search}`;window.location.href=this.sdk.auth.googleStartUrl(e,j())}async logout(){await this.run(()=>this.sdk.auth.logout()),this.me=null,this.emit("openapps-logout",null),$()}render(){if(this.me)return this.renderSignedIn(this.me);let e=this.enabled?.google??!1,t=this.enabled?.eip155??!1,r=this.enabled?.nostr??!1;if(this.enabled&&!e&&!t&&!r)return this.frame(o`
        <p class="muted">This server has no login methods configured.</p>
        ${this.error?o`<p class="error" role="alert">${this.error}</p>`:h}
      `);let s=this.variant==="panel"?"block":"";return this.frame(o`
      <div class="stack">
        ${e?o`<button
              class="provider ${s}"
              ?disabled=${this.busy}
              @click=${this.loginWithGoogle}
            >
              ${Ft}<span>Continue with Google</span>
            </button>`:h}
        ${t&&this.wallets?this.wallets.map(i=>o`<button
                class="provider ${s}"
                ?disabled=${this.busy}
                @click=${()=>this.loginWithWallet(i)}
              >
                ${Me}<span>Continue with ${i.name}</span>
              </button>`):t?o`<button
                class="provider ${s}"
                ?disabled=${this.busy}
                @click=${()=>this.beginWalletLogin()}
              >
                ${Me}<span>Continue with a wallet</span>
              </button>`:h}
        ${r?o`
              <button
                class="provider ${s}"
                ?disabled=${this.busy}
                @click=${this.loginWithNostr}
              >
                ${Jt}<span>Continue with Nostr</span>
              </button>
              ${this.renderNostrFallback()}
            `:h}
        ${this.error?o`<p class="error" role="alert">${this.error}</p>`:h}
      </div>
    `)}frame(e){return this.variant!=="panel"?e:o`
      <div class="panel">
        <div class="head">
          <span class="mark" aria-hidden="true">${this.mark}</span>
          <h1 class="title">${this.heading}</h1>
          ${this.description?o`<p class="desc">${this.description}</p>`:h}
        </div>
        <div class="body">${e}</div>
      </div>
    `}renderNostrFallback(){return this.nostrFallback==="bunker"?this.renderBunkerForm():this.nostrFallback==="nsec"?this.renderNsecForm():o`
      <button
        class="link"
        ?disabled=${this.busy}
        @click=${()=>{this.nostrFallback="bunker",this.nostrHint=null}}
      >
        No extension? Use a remote signer
      </button>
    `}renderBunkerForm(){return o`
      <form class="nsec" @submit=${this.loginWithBunker}>
        ${this.nostrHint?o`<p class="muted small">${this.nostrHint}</p>`:h}
        <p class="muted small">
          Paste the connection string from your signer — Amber, nsec.app, or your
          own bunker. It looks like <code>bunker://…</code>, or you can use a
          NIP-05 name. <strong>Your key never leaves the signer</strong>; only the
          request to sign travels, and you approve it there.
        </p>
        <div class="field">
          <label for="bunker">Remote signer</label>
          <input
            id="bunker"
            type="text"
            placeholder="bunker://… or you@example.com"
            autocomplete="off"
            autocapitalize="off"
            autocorrect="off"
            spellcheck="false"
            ?disabled=${this.busy}
          />
          <span class="hint">
            A bunker URI, or the NIP-05 address your signer is reachable at.
          </span>
        </div>
        ${this.authUrl?o`<p class="muted small">
              Your signer needs approval:
              <a href=${this.authUrl} target="_blank" rel="noreferrer noopener"
                >open it</a
              >, then come back.
            </p>`:h}
        <div class="row">
          <button class="primary" type="submit" ?disabled=${this.busy}>
            ${this.busy?"Waiting for your signer…":"Connect signer"}
          </button>
          <button
            type="button"
            ?disabled=${this.busy}
            @click=${()=>this.nostrFallback="none"}
          >
            Cancel
          </button>
        </div>
        <button
          class="link"
          type="button"
          ?disabled=${this.busy}
          @click=${()=>{this.nostrFallback="nsec",this.nostrHint=null}}
        >
          I only have a private key
        </button>
      </form>
    `}renderNsecForm(){return o`
      <form class="nsec" @submit=${this.loginWithNsec}>
        ${this.nostrHint?o`<p class="muted small">${this.nostrHint}</p>`:h}
        <p class="warn">
          <strong>Only do this on a key you can afford to lose.</strong>
          An <code>nsec</code> is your whole Nostr identity — it cannot be changed
          without abandoning the account, and any script on this page can read it
          while you paste it. A signer extension exists so a website never sees
          your key.
        </p>
        <div class="field">
          <label for="nsec">Secret key</label>
          <input
            id="nsec"
            type="password"
            placeholder="nsec1…"
            autocomplete="off"
            autocapitalize="off"
            autocorrect="off"
            spellcheck="false"
            ?disabled=${this.busy}
          />
        </div>
        <p class="muted small">
          The key is used in this browser to sign one message. It is not sent to
          the server and not saved anywhere.
        </p>
        <div class="row">
          <button class="primary" type="submit" ?disabled=${this.busy}>
            Sign in
          </button>
          <button type="button" ?disabled=${this.busy} @click=${()=>this.nostrFallback="none"}>
            Cancel
          </button>
        </div>
      </form>
    `}renderSignedIn(e){let t=e.display_name??e.linked_accounts[0]?.caip10??e.id;return o`
      <div class="row">
        <span class="identity" title=${t}>${rr(t)}</span>
        <button ?disabled=${this.busy} @click=${this.logout}>Sign out</button>
      </div>
      ${this.error?o`<p class="error" role="alert">${this.error}</p>`:h}
    `}};v.styles=[y.baseStyles,O`
      /* Mark on the left, label centred in the space that remains — so the
         three labels line up with each other rather than each sitting a
         different distance from its own icon. */
      button.provider {
        display: flex;
        align-items: center;
        gap: 10px;
        text-align: left;
      }
      button.provider svg {
        flex: none;
      }
      button.provider.block span {
        flex: 1;
        text-align: center;
        /* Balance the mark so the label is centred on the button, not on
           the space beside the mark. */
        margin-right: 26px;
      }
      .stack {
        display: flex;
        flex-direction: column;
        gap: 0.5em;
      }
      .row {
        display: flex;
        align-items: center;
        gap: 0.75em;
      }
      .identity {
        font-variant-numeric: tabular-nums;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      button.link {
        border: none;
        background: none;
        color: var(--text-muted, var(--fb-muted));
        text-decoration: underline;
        padding: 0.1em 0;
        font-size: 0.85em;
        text-align: left;
      }
      .nsec {
        display: flex;
        flex-direction: column;
        gap: 0.5em;
        border: 1px solid var(--border-hairline, var(--fb-hairline));
        border-radius: var(--radius-lg, 12px);
        padding: 0.8em;
      }
      /* Everything else comes from .field. Only the family is overridden:
         a key is a literal, and mono carries literals. */
      .nsec input {
        font-family: var(--font-mono, "Geist Mono", ui-monospace, monospace);
      }
      /* Semantic tokens, so a host forcing dark gets the dark warning —
         the hardcoded pair here used its own media query and so ignored
         the host entirely. */
      .warn {
        font-size: 0.8rem;
        margin: 0;
        padding: 0.5em 0.6em;
        border-radius: var(--radius-lg, 12px);
        background: var(--warning-bg, #fef3c7);
        color: var(--warning-fg, #92400e);
      }
      .small {
        font-size: 0.78rem;
      }
      .row {
        display: flex;
        gap: 0.5em;
      }
    `],l([u()],v.prototype,"me",2),l([u()],v.prototype,"enabled",2),l([b({type:Number,attribute:"signer-timeout"})],v.prototype,"signerTimeout",2),l([b({type:String})],v.prototype,"variant",2),l([b({type:String})],v.prototype,"heading",2),l([b({type:String})],v.prototype,"description",2),l([b({type:String})],v.prototype,"mark",2),l([u()],v.prototype,"wallets",2),l([u()],v.prototype,"nostrFallback",2),l([u()],v.prototype,"nostrHint",2),l([u()],v.prototype,"authUrl",2),v=l([L("openapps-login")],v);function rr(e,t=10,r=6){return e.length<=t+r+1?e:`${e.slice(0,t)}…${e.slice(-r)}`}function j(){return Be()??yt()}var se={google:"Google",eip155:"Wallet",nostr:"Nostr"},S=class extends y{constructor(){super(...arguments),this.me=null,this.enabled=null,this.pending=null,this.notice=null,this.blocked=null,this.wallets=null}connectedCallback(){super.connectedCallback(),this.load()}onSessionChange(){this.load()}async load(){if(await Promise.resolve(),this.handleLinkRedirect(),this.enabled||(this.enabled=await this.run(()=>this.sdk.auth.methods())??null),!this.sdk.isLoggedIn){this.me=null;return}this.me=await this.run(()=>this.sdk.auth.me())??null}linked(e){return(this.me?.linked_accounts??[]).some(t=>t.namespace===e)}get connectable(){return["eip155","nostr"].filter(e=>this.enabled?.[e]&&!this.linked(e))}get canConnectGoogle(){return(this.enabled?.google??!1)&&!this.linked("google")}async connectGoogle(e=!1){await this.run(async()=>{let t=`${location.origin}${location.pathname}${location.search}`,r=await this.sdk.auth.googleLinkStart(t,{merge:e});window.location.href=r})}handleLinkRedirect(){let e;try{e=this.sdk.auth.completeLinkRedirect()}catch{return}if(e)switch(e.status){case"linked":this.notice=e.merged?`Accounts combined — ${e.credits.toLocaleString()} credits moved across.`:"Google connected.",this.emit("openapps-identity-linked",e),$();break;case"conflict":this.pending={namespace:"google",other:{id:"",balance:e.balance}};break;case"blocked":this.blocked=e.message;break;case"error":this.error=e.message;break}}async beginEthereumConnect(){this.blocked=null;let e=await it();if(e.length>1){this.wallets=e;return}await this.connect("eip155",e[0])}async connect(e,t){this.blocked=null,this.wallets=null,await this.run(async()=>{let r=e==="eip155"?await le(t?.provider):void 0,s=await this.sdk.auth.linkChallenge(e,r),i=e==="eip155"?await ce(s.message,r,t?.provider):await de(s.message);try{let a=await this.sdk.auth.linkVerify(s.challenge_id,i);this.afterLink(a)}catch(a){if(a instanceof w&&(a.detail?.code==="merge_blocked_by_duplicate_namespace"||a.detail?.code==="namespace_already_linked")){this.blocked=a.message;return}if(a instanceof w&&a.detail?.code==="identity_belongs_to_another_account"){this.pending={namespace:e,other:a.detail.other_account};return}throw a}})}async confirmMerge(){let e=this.pending;if(e){if(e.namespace==="google"){this.pending=null,await this.connectGoogle(!0);return}await this.run(async()=>{let t=e.namespace==="eip155"?await le():void 0,r=await this.sdk.auth.linkChallenge(e.namespace,t),s=e.namespace==="eip155"?await ce(r.message,t):await de(r.message),i=await this.sdk.auth.linkVerify(r.challenge_id,s,{merge:!0});this.pending=null,this.afterLink(i)})}}afterLink(e){this.notice=e.merged?`Accounts combined — ${(e.credits_transferred??0).toLocaleString()} credits moved across.`:"Connected.",this.emit("openapps-identity-linked",e),$(),this.load()}async unlink(e){await this.run(async()=>{await this.sdk.auth.unlink(e),this.notice="Disconnected.",this.emit("openapps-identity-unlinked",{caip10:e}),await this.load()})}render(){if(!this.sdkOrNull)return o`<p class="muted">Loading…</p>`;if(!this.sdk.isLoggedIn)return o`<p class="muted">Sign in to manage your account.</p>`;if(!this.me)return o`<p class="muted">Loading…</p>`;if(this.pending)return this.renderMergePrompt(this.pending);let e=this.me.linked_accounts;return o`
      <div class="card">
        <div class="head">
          <div>
            <div class="muted small">Account</div>
            <code class="id">${this.me.id}</code>
          </div>
          <div class="right">
            <div class="balance">${this.me.balance.toLocaleString()}</div>
            <div class="muted small">credits</div>
          </div>
        </div>

        <h3>Sign-in methods</h3>
        <ul class="identities">
          ${e.map(t=>o`
              <li>
                <span class="tag">${se[t.namespace]??t.namespace}</span>
                <code title=${t.caip10}
                  >${sr(t.label??t.caip10)}</code
                >
                ${e.length>1?o`<button
                      class="link"
                      ?disabled=${this.busy}
                      @click=${()=>this.unlink(t.caip10)}
                    >
                      Disconnect
                    </button>`:o`<span class="muted small">only method</span>`}
              </li>
            `)}
        </ul>

        ${this.connectable.length||this.canConnectGoogle?o`
              <h3>Add another</h3>
              <div class="row">
                ${this.canConnectGoogle?o`<button ?disabled=${this.busy} @click=${()=>this.connectGoogle()}>
                      Connect Google
                    </button>`:h}
                ${this.connectable.map(t=>t==="eip155"&&this.wallets?this.wallets.map(r=>o`
                          <button ?disabled=${this.busy} @click=${()=>this.connect(t,r)}>
                            Connect ${r.name}
                          </button>
                        `):o`
                        <button
                          ?disabled=${this.busy}
                          @click=${()=>t==="eip155"?this.beginEthereumConnect():this.connect(t)}
                        >
                          Connect ${se[t]}
                        </button>
                      `)}
              </div>
              <p class="muted small">
                Connecting a method that is already on another account will offer to
                combine them, so you keep one balance and one history.
              </p>
            `:o`<p class="muted small">Every available method is connected.</p>`}

        ${this.blocked?o`<p class="warn" role="alert">${this.blocked}</p>`:h}
        ${this.notice?o`<p class="notice">${this.notice}</p>`:h}
        ${this.error?o`<p class="error" role="alert">${this.error}</p>`:h}
      </div>

    `}renderMergePrompt(e){return o`
      <div class="card">
        <h3>Combine two accounts?</h3>
        <p>
          That ${se[e.namespace]??e.namespace} identity already
          belongs to another account holding
          <strong>${e.other.balance.toLocaleString()} credits</strong>.
        </p>
        <p class="muted small">
          Combining moves its credits, payment history and referral earnings onto
          this account, and signs it out everywhere. It cannot be undone.
        </p>
        <div class="row">
          <button class="primary" ?disabled=${this.busy} @click=${this.confirmMerge}>
            Combine them
          </button>
          <button ?disabled=${this.busy} @click=${()=>this.pending=null}>
            Cancel
          </button>
        </div>
        ${this.error?o`<p class="error" role="alert">${this.error}</p>`:h}
    `}};S.styles=[y.baseStyles,O`
      .card {
        border: 1px solid var(--border-hairline, var(--fb-hairline));
        border-radius: var(--radius-lg, 12px);
        padding: 1rem 1.1rem;
        background: var(--surface-card, var(--fb-card));
      }
      .head {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 1rem;
        border-bottom: 1px solid var(--border-hairline, var(--fb-hairline));
        padding-bottom: 0.75rem;
      }
      .right {
        text-align: right;
      }
      .balance {
        font-size: 1.5rem;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
      }
      .id {
        font-size: 0.8rem;
        overflow-wrap: anywhere;
      }
      h3 {
        font-size: 0.9rem;
        margin: 1rem 0 0.5rem;
      }
      .identities {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 0.4rem;
      }
      .identities li {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        font-size: 0.9rem;
      }
      .identities code {
        flex: 1;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .tag {
        font-size: 0.7rem;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        border: 1px solid var(--border-hairline, var(--fb-hairline));
        border-radius: 999px;
        padding: 0.1em 0.6em;
      }
      button.link {
        border: none;
        background: none;
        color: var(--text-muted, var(--fb-muted));
        text-decoration: underline;
        padding: 0;
        font-size: 0.85em;
      }
      .row {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
      }
      .small {
        font-size: 0.8rem;
      }
      .notice {
        font-size: 0.85rem;
        margin-top: 0.6rem;
      }
      /* Semantic tokens rather than a hardcoded pair with its own media
         query: that combination ignored the host entirely, so a page
         forcing dark kept a bright yellow warning. */
      .warn {
        font-size: 0.85rem;
        margin-top: 0.6rem;
        padding: 0.5em 0.7em;
        border-radius: var(--radius-lg, 12px);
        background: var(--warning-bg, #fef3c7);
        color: var(--warning-fg, #92400e);
      }
    `],l([u()],S.prototype,"me",2),l([u()],S.prototype,"enabled",2),l([u()],S.prototype,"pending",2),l([u()],S.prototype,"notice",2),l([u()],S.prototype,"blocked",2),l([u()],S.prototype,"wallets",2),S=l([L("openapps-account")],S);function sr(e,t=18,r=8){return e.length<=t+r+1?e:`${e.slice(0,t)}…${e.slice(-r)}`}var q,U=class extends y{constructor(){super(...arguments),this.pollSeconds=0,this.label="Credits",this.balance=null,We(this,q)}connectedCallback(){super.connectedCallback(),this.refresh(),this.pollSeconds>0&&qe(this,q,setInterval(()=>{this.refresh()},this.pollSeconds*1e3))}disconnectedCallback(){G(this,q)&&clearInterval(G(this,q)),super.disconnectedCallback()}onSessionChange(){this.refresh()}async refresh(){let e=this.sdkOrNull;if(!e?.isLoggedIn){this.balance=null;return}let t=await this.run(()=>e.credits.balance());t!==void 0&&(this.balance=t)}render(){return this.sdkOrNull?this.sdk.isLoggedIn?o`
      <span class="wrap">
        <span class="label muted">${this.label}</span>
        <span class="value" aria-live="polite"
          >${this.balance===null?"…":this.balance.toLocaleString()}</span
        >
      </span>
      ${this.error?o`<span class="error" role="alert">${this.error}</span>`:h}
    `:o`<span class="muted">Not signed in</span>`:o`<span class="muted">…</span>`}};q=new WeakMap,U.styles=[y.baseStyles,O`
      :host {
        display: inline-block;
      }
      .wrap {
        display: inline-flex;
        align-items: baseline;
        gap: 0.4em;
      }
      .label {
        font: var(--type-eyebrow, 500 12px/1.2 "Geist", system-ui, sans-serif);
        letter-spacing: var(--tracking-caps, 0.08em);
        text-transform: uppercase;
        color: var(--text-faint, var(--fb-faint));
      }
      /* A balance is a quantity, so it is set in mono. Tabular figures also
         stop the number jittering sideways as it ticks over on poll. */
      .value {
        font-family: var(--font-mono, "Geist Mono", ui-monospace, monospace);
        font-variant-numeric: tabular-nums;
        font-weight: var(--weight-medium, 500);
        color: var(--text-strong, var(--fb-strong));
      }
    `],l([b({type:Number,attribute:"poll-seconds"})],U.prototype,"pollSeconds",2),l([b({type:String})],U.prototype,"label",2),l([u()],U.prototype,"balance",2),U=l([L("openapps-credits")],U);var k=class extends y{constructor(){super(...arguments),this.pageSize=25,this.appId="",this.noSummary=!1,this.entries=[],this.cursor=null,this.complete=!1,this.loaded=!1}connectedCallback(){super.connectedCallback(),this.refresh()}onSessionChange(){this.refresh()}async refresh(){this.entries=[],this.cursor=null,this.complete=!1,this.loaded=!1,await this.loadMore()}async loadMore(){let e=this.sdkOrNull;if(!e?.isLoggedIn){this.loaded=!0;return}let t=await this.run(()=>e.credits.history({cursor:this.cursor??void 0,limit:this.pageSize}));this.loaded=!0,t&&(this.entries=[...this.entries,...t.entries],this.cursor=t.next_cursor,this.complete=t.next_cursor===null)}get visible(){return this.appId?this.entries.filter(e=>e.app_id===this.appId):this.entries}get spending(){let e=new Map;for(let t of this.visible){if(t.amount>=0)continue;let r=he(t),s=e.get(r);s?(s.credits+=-t.amount,s.count+=1):e.set(r,{label:r,credits:-t.amount,count:1})}return[...e.values()].sort((t,r)=>r.credits-t.credits)}render(){if(!this.sdkOrNull)return o`<p class="muted">Loading…</p>`;if(!this.sdk.isLoggedIn)return o`<p class="muted">Sign in to see where your credits went.</p>`;if(!this.loaded)return o`<p class="muted">Loading…</p>`;let e=this.visible;if(e.length===0)return o`
        <p class="muted">
          Nothing yet. Credits you buy and spend both appear here, with what
          each one was for.
        </p>
        ${this.error?o`<p class="error" role="alert">${this.error}</p>`:h}
      `;let t=this.noSummary?[]:this.spending,r=t.reduce((s,i)=>s+i.credits,0);return o`
      ${t.length?o`
            <div class="summary">
              <div class="eyebrow">
                ${this.complete?"Spent, all time":"Spent, recent activity"}
              </div>
              <ul class="groups">
                ${t.map(s=>o`
                    <li>
                      <span class="what" title=${s.label}>${s.label}</span>
                      <span class="times muted"
                        >${s.count===1?"once":`${s.count}×`}</span
                      >
                      <span class="mono amount">${s.credits.toLocaleString()}</span>
                      <!-- The bar is proportional to the largest row, not to
                           the total: with one dominant item every other bar
                           would round to nothing and the comparison people
                           actually want — this against that — disappears. -->
                      <span
                        class="bar"
                        style=${`--w:${Math.round(s.credits/t[0].credits*100)}%`}
                      ></span>
                    </li>
                  `)}
              </ul>
              <p class="caption">
                ${r.toLocaleString()} credits across ${e.length}
                ${e.length===1?"entry":"entries"}${this.complete?"":" so far"}.
              </p>
            </div>
          `:h}

      <div class="eyebrow rule">Activity</div>
      <ul class="entries">
        ${e.map(s=>o`
            <li>
              <span class="when muted">${ir(s.created_at)}</span>
              <span class="what" title=${Re(s)}
                >${Re(s)}</span
              >
              <span class="mono amount ${s.amount<0?"debit":"credit"}">
                ${s.amount>0?"+":"−"}${Math.abs(s.amount).toLocaleString()}
              </span>
              <span class="mono after muted" title="Balance after"
                >${s.balance_after.toLocaleString()}</span
              >
            </li>
          `)}
      </ul>

      ${this.cursor!==null?o`<button
            class="block"
            ?disabled=${this.busy}
            @click=${()=>{this.loadMore()}}
          >
            ${this.busy?"Loading…":"Show earlier"}
          </button>`:h}
      ${this.error?o`<p class="error" role="alert">${this.error}</p>`:h}
    `}};k.styles=[y.baseStyles,O`
      ul {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      .summary {
        display: grid;
        gap: 8px;
        margin-bottom: 18px;
      }
      /* Label, count, amount — then the bar spanning the full width beneath,
         so a long feature name never squeezes the figure it belongs to. */
      .groups li {
        display: grid;
        grid-template-columns: 1fr auto auto;
        align-items: baseline;
        gap: 8px;
        padding: 5px 0;
      }
      .groups .bar {
        grid-column: 1 / -1;
        height: 3px;
        border-radius: var(--radius-full, 999px);
        background: var(--brand-soft, #e6f9f3);
        width: var(--w, 0%);
        min-width: 2px;
      }
      .times {
        font: var(--type-caption, 400 12px/1.35 "Geist", system-ui, sans-serif);
      }
      .rule {
        display: block;
        padding-top: 12px;
        border-top: var(--border-width, 1px) solid
          var(--border-hairline, var(--fb-hairline));
      }
      .entries li {
        display: grid;
        grid-template-columns: auto 1fr auto auto;
        align-items: baseline;
        gap: 10px;
        padding: 7px 0;
        border-bottom: var(--border-width, 1px) solid
          var(--border-hairline, var(--fb-hairline));
      }
      .entries li:last-child {
        border-bottom: none;
      }
      .when {
        font: var(--type-caption, 400 12px/1.35 "Geist", system-ui, sans-serif);
        white-space: nowrap;
      }
      /* A feature name is arbitrary text from whichever app charged; it
         truncates rather than pushing the amount off the panel. */
      .what {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        color: var(--text-strong, var(--fb-strong));
        font: var(--type-ui, 500 13px/1.3 "Geist", system-ui, sans-serif);
      }
      .amount {
        font-weight: var(--weight-medium, 500);
        color: var(--text-strong, var(--fb-strong));
      }
      /* Spending is the ordinary case here, so it stays in the body colour;
         only money arriving is worth a tone. Colouring every debit red would
         make a working account look like a page of errors. */
      .amount.credit {
        color: var(--success-fg, #0b8a68);
      }
      .after {
        font: var(--type-caption, 400 12px/1.35 "Geist", system-ui, sans-serif);
        min-width: 3.5em;
        text-align: right;
      }
      button.block {
        margin-top: 12px;
      }
    `],l([b({type:Number,attribute:"page-size"})],k.prototype,"pageSize",2),l([b({type:String,attribute:"app-id"})],k.prototype,"appId",2),l([b({type:Boolean,attribute:"no-summary"})],k.prototype,"noSummary",2),l([u()],k.prototype,"entries",2),l([u()],k.prototype,"cursor",2),l([u()],k.prototype,"complete",2),l([u()],k.prototype,"loaded",2),k=l([L("openapps-history")],k);function he(e){let t=e.app_name??e.app_id??null,r=e.ref_id??null;return t&&r?`${t} · ${r}`:t||r||"Spent"}function Re(e){switch(e.kind){case"debit":return he(e);case"topup":return"Credits purchased";case"referral_bonus":return"Referral bonus";case"adjustment":return e.ref_id?`Adjustment — ${e.ref_id}`:"Adjustment";case"refund":return e.amount<0?"Payment reversed":"Refund";default:return he(e)}}function ir(e){let t=new Date(e*1e3);return Number.isNaN(t.getTime())?"":t.toLocaleDateString(void 0,{month:"short",day:"numeric"})}function ze(e){return new Date(e*1e3).toLocaleDateString(void 0,{day:"numeric",month:"short"})}var x=class extends y{constructor(){super(...arguments),this.appId="",this.info=null,this.earnings=null,this.referees=null,this.tab="link",this.copied=!1}connectedCallback(){super.connectedCallback(),this.load()}onSessionChange(){this.load()}async load(){let e=this.sdkOrNull;if(!e?.isLoggedIn){this.info=null,this.earnings=null,this.referees=null;return}this.info=await this.run(()=>e.referral.code(this.appId||void 0))??null,this.earnings=await this.run(()=>e.referral.earnings())??null,this.referees=await this.run(()=>e.referral.referees())??null}updated(e){e.has("appId")&&this.load()}get link(){if(this.info?.invite_url)return this.info.invite_url;let e=this.inviteUrl??(typeof location>"u"?"":`${location.origin}${location.pathname}`);if(!this.info)return e;let t=e.includes("?")?"&":"?";return`${e}${t}ref=${encodeURIComponent(this.info.code)}`}async copy(){try{await navigator.clipboard.writeText(this.link),this.copied=!0,setTimeout(()=>this.copied=!1,2e3)}catch{this.error="Could not copy. Select the link and copy it manually."}}render(){if(!this.sdkOrNull)return o`<p class="muted">Loading…</p>`;if(!this.sdk.isLoggedIn)return o`<p class="muted">Sign in to get your invite link.</p>`;if(!this.info)return o`<p class="muted">${this.error??"Loading…"}</p>`;let e=this.referees?.referees??[],t=this.earnings?.entries??[],r=[["link","Your link"],["referees",`Referees${e.length?` (${e.length})`:""}`],["earnings",`Earnings${t.length?` (${t.length})`:""}`]];return o`
      <div class="stack">
        <div class="tabs" role="tablist">
          ${r.map(([s,i])=>o`
              <button
                role="tab"
                aria-selected=${this.tab===s}
                class="tab ${this.tab===s?"on":""}"
                @click=${()=>this.tab=s}
              >
                ${i}
              </button>
            `)}
        </div>
        ${this.tab==="link"?this.renderLink():this.tab==="referees"?this.renderReferees(e):this.renderEarnings(t)}
        ${this.error?o`<p class="error" role="alert">${this.error}</p>`:h}
      </div>
    `}renderLink(){let e=this.earnings?.total??0,t=this.earnings?.entries.length??0;return o`
      <p class="desc">
        Share this link. When someone signs up through it and buys credits,
        you earn <strong>${this.info?.bonus_percent}%</strong> of what they
        buy, as credits.
      </p>
      <code class="payload">${this.link}</code>
      <div class="row">
        <button @click=${this.copy}>${this.copied?"Copied":"Copy link"}</button>
        <span class="muted mono">${this.info?.code}</span>
      </div>
      <div class="earned">
        <span class="eyebrow">Earned</span>
        <span class="total mono">${e.toLocaleString()}</span>
        <span class="caption">
          ${t===0?"No referred purchases yet.":`credits from ${t} purchase${t===1?"":"s"}`}
        </span>
      </div>
    `}renderReferees(e){return e.length===0?o`<p class="muted">
        Nobody has signed up through your link yet.
      </p>`:o`
      <p class="caption">
        Handles only — signing up through a link does not share someone's
        identity with you.
      </p>
      <div class="list">
        ${e.map(t=>o`
            <div class="item">
              <span class="mono handle">${t.handle}</span>
              <span class="grow caption">
                joined ${ze(t.joined_at)} ·
                ${t.purchases===0?"no purchases yet":`${t.purchases} purchase${t.purchases===1?"":"s"}`}
              </span>
              <span class="mono amount ${t.earned>0?"good":""}">
                ${t.earned>0?`+${t.earned.toLocaleString()}`:"—"}
              </span>
            </div>
          `)}
      </div>
    `}renderEarnings(e){return e.length===0?o`<p class="muted">
        No referral earnings yet. A bonus is credited when a referee's
        purchase settles.
      </p>`:o`
      <p class="caption">
        Each row is one bonus, credited in the same transaction as the
        referee's purchase — so this list and your balance cannot disagree.
      </p>
      <div class="list">
        ${e.map(t=>o`
            <div class="item">
              <span class="mono date">${ze(t.created_at)}</span>
              <span class="grow caption">
                ${t.referee??"unknown"}
                ${t.referee_credits?o` bought ${t.referee_credits.toLocaleString()} credits`:h}
              </span>
              <span class="mono amount good">+${t.amount.toLocaleString()}</span>
            </div>
          `)}
      </div>
    `}};x.styles=[y.baseStyles,O`
      .stack {
        display: grid;
        gap: 12px;
      }
      .row {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .tabs {
        display: flex;
        gap: 4px;
        border-bottom: var(--border-width, 1px) solid
          var(--border-hairline, var(--fb-hairline));
      }
      /* Underline tabs sitting on the hairline, with a 2px near-black
         indicator — not a filled pill, and never a coloured bar. The
         indicator is drawn on the tab itself and pulled down over the rule
         so the selected tab reads as continuous with its panel. */
      .tab {
        border: none;
        border-bottom: 2px solid transparent;
        border-radius: 0;
        background: transparent;
        color: var(--text-muted, var(--fb-muted));
        margin-bottom: -1px;
        padding: 0 10px;
      }
      .tab.on {
        border-bottom-color: var(--text-strong, var(--fb-strong));
        color: var(--text-strong, var(--fb-strong));
      }
      .tab:hover:not(.on) {
        color: var(--text-strong, var(--fb-strong));
        background: transparent;
      }
      .list {
        display: grid;
        border: var(--border-width, 1px) solid
          var(--border-hairline, var(--fb-hairline));
        border-radius: var(--radius-lg, 12px);
        overflow: hidden;
      }
      .item {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 14px;
      }
      .item + .item {
        border-top: var(--border-width, 1px) solid
          var(--border-hairline, var(--fb-hairline));
      }
      .grow {
        flex: 1;
      }
      .date,
      .handle {
        font-size: var(--text-2xs, 11px);
        color: var(--text-faint, var(--fb-faint));
        min-width: 3.4em;
      }
      .amount {
        font-size: var(--text-sm, 13px);
        font-weight: var(--weight-medium, 500);
        color: var(--text-muted, var(--fb-muted));
      }
      .amount.good {
        color: var(--success-fg, #0b8a68);
      }
      .earned {
        display: grid;
        gap: 4px;
        padding: 14px 16px;
        border: var(--border-width, 1px) solid
          var(--border-hairline, var(--fb-hairline));
        border-radius: var(--radius-lg, 12px);
        background: var(--surface-card, var(--fb-card));
      }
      /* A balance is a quantity, so it is mono — same rule as the credit
         badge and the ledger. */
      .total {
        font-size: var(--text-3xl, 40px);
        font-weight: var(--weight-medium, 500);
        line-height: 1;
        letter-spacing: var(--tracking-display, -0.035em);
        color: var(--text-strong, var(--fb-strong));
      }
    `],l([b({type:String,attribute:"app-id"})],x.prototype,"appId",2),l([b({type:String,attribute:"invite-url"})],x.prototype,"inviteUrl",2),l([u()],x.prototype,"info",2),l([u()],x.prototype,"earnings",2),l([u()],x.prototype,"referees",2),l([u()],x.prototype,"tab",2),l([u()],x.prototype,"copied",2),x=l([L("openapps-referral")],x);var W=class extends y{constructor(){super(...arguments),this.label="Sign out",this.signedIn=!1}connectedCallback(){super.connectedCallback(),this.refresh()}refresh(){this.signedIn=this.sdkOrNull?.isLoggedIn??!1}onSessionChange(){this.refresh()}async signOut(){await this.run(()=>this.sdk.auth.logout()),this.signedIn=!1,this.emit("openapps-logout",null),$()}render(){return this.signedIn?o`
      <button ?disabled=${this.busy} @click=${this.signOut}>${this.label}</button>
      ${this.error?o`<p class="error" role="alert">${this.error}</p>`:h}
    `:h}};W.styles=[y.baseStyles,O`
      /* Full width and quiet. Nobody opens an account screen in order to
         sign out, and it is the one control there that ends a session —
         so it should be easy to find and hard to hit by accident. */
      button {
        display: block;
        width: 100%;
        font-size: 0.875rem;
        padding: 9px 12px;
        border-radius: var(--radius-md, 8px);
        border: 1px solid var(--border-hairline, var(--fb-hairline));
        background: transparent;
        color: var(--text-muted, var(--fb-muted));
        cursor: pointer;
      }
      button:hover:not(:disabled) {
        color: var(--text-strong, var(--fb-strong));
        border-color: var(--text-muted, var(--fb-muted));
      }
    `],l([b({type:String})],W.prototype,"label",2),l([u()],W.prototype,"signedIn",2),W=l([L("openapps-signout")],W);var R,_=class extends y{constructor(){super(...arguments),this.rails="",this.returnTo="",this.packages=null,this.selected=null,this.instruction=null,this.topup=null,this.waiting=!1,We(this,R)}connectedCallback(){super.connectedCallback(),this.load()}disconnectedCallback(){G(this,R)?.abort(),super.disconnectedCallback()}onSessionChange(){if(!this.packages){this.load();return}this.requestUpdate()}async load(){if(!this.sdkOrNull)return;let e=await this.run(()=>this.sdk.payments.packages());e&&(this.packages=e)}get offeredRails(){if(!this.packages)return[];let e=["stripe","ethereum","lightning"].filter(r=>this.packages?.rails?.[r]),t=this.rails.split(",").map(r=>r.trim()).filter(Boolean);return t.length?e.filter(r=>t.includes(r)):e}async start(e){let t=this.selected;t&&await this.run(async()=>{let r;switch(e){case"stripe":{let s=await this.sdk.payments.stripeCheckout(t.id,{returnTo:this.returnTo==="none"?null:this.returnTo||void 0});this.instruction={kind:"redirect"},!this.dispatchEvent(new CustomEvent("openapps-checkout",{detail:{url:s.checkout_url,packageId:t.id},cancelable:!0,bubbles:!0,composed:!0}))||(window.location.href=s.checkout_url);return}case"ethereum":{let s=await this.sdk.payments.ethDepositAddress(t.id);r=s.topup_id,this.instruction={kind:"address",chain:s.chain,address:s.address,amount:s.expected_amount};break}case"lightning":{let s=await this.sdk.payments.lightningInvoice(t.id);r=s.topup_id,this.instruction={kind:"invoice",bolt11:s.bolt11,amountMsat:s.amount_msat};break}}this.watch(r,nr[e])})}async watch(e,t){G(this,R)?.abort();let r=new AbortController;qe(this,R,r),this.waiting=!0;try{let s=await this.sdk.payments.waitFor(e,{timeoutMs:t,signal:r.signal,onPoll:i=>{this.topup=i}});this.topup=s,s.status==="confirmed"&&(this.emit("openapps-topup",s),$())}catch(s){s instanceof Error&&s.name==="AbortError"||(this.error=dr(s))}finally{this.waiting=!1}}reset(){G(this,R)?.abort(),this.selected=null,this.instruction=null,this.topup=null,this.error=null}render(){return this.sdkOrNull?this.sdk.isLoggedIn?this.packages?this.instruction?this.renderInstruction(this.instruction):this.selected?this.renderRails(this.selected):this.renderPackages(this.packages.packages??[]):o`<p class="muted">${this.error??"Loading packages…"}</p>`:o`<p class="muted">Sign in to buy credits.</p>`:o`<p class="muted">Loading…</p>`}renderPackages(e){return e.length===0?o`<p class="muted">No credit packages are configured.</p>`:o`
      <div class="grid">
        ${e.map(t=>o`
            <button class="package" @click=${()=>this.selected=t}>
              <span class="credits">
                ${t.credits.toLocaleString()} credits
              </span>
              <span class="perunit caption">${lr(t)}</span>
              <span class="price">${He(t.usd_price)}</span>
            </button>
          `)}
      </div>
      ${this.error?o`<p class="error" role="alert">${this.error}</p>`:h}
    `}renderRails(e){let t=this.offeredRails;return o`
      <p>
        <strong>${e.credits.toLocaleString()} credits</strong> —
        ${He(e.usd_price)}
      </p>
      <div class="stack">
        ${t.map(r=>o`
            <button class="primary" ?disabled=${this.busy} @click=${()=>this.start(r)}>
              ${ar[r]}
            </button>
          `)}
        ${t.length===0?o`<p class="muted">No payment methods are enabled.</p>`:h}
        <button @click=${this.reset}>Back</button>
      </div>
      ${this.error?o`<p class="error" role="alert">${this.error}</p>`:h}
    `}renderInstruction(e){let t=this.topup?.status??"pending";return t==="confirmed"?o`
        <span class="badge success"><span class="dot"></span>Confirmed</span>
        <p class="ok">Payment confirmed — credits added.</p>
        <button @click=${this.reset}>Buy more</button>
      `:t==="failed"||t==="expired"?o`
        <span class="badge danger"><span class="dot"></span>${t==="failed"?"Failed":"Expired"}</span>
        <p class="error" role="alert">This top-up ${t}. Nothing was charged.</p>
        <button @click=${this.reset}>Try again</button>
      `:o`
      ${e.kind==="redirect"?o`<p class="muted">Redirecting to checkout…</p>`:h}
      ${e.kind==="address"?o`
            <p>Send exactly <strong>${cr(e.amount,6)}</strong> USDC or
            USDT on <code>${e.chain}</code> to:</p>
            <code class="payload">${e.address}</code>
          `:h}
      ${e.kind==="invoice"?o`
            <p>Pay this Lightning invoice
            (<strong>${Math.ceil(e.amountMsat/1e3).toLocaleString()} sats</strong>):</p>
            <code class="payload">${e.bolt11}</code>
          `:h}
      ${e.kind!=="redirect"?o`
            <div class="row">
              <button @click=${()=>this.copy(or(e))}>Copy</button>
              <button @click=${this.reset}>Cancel</button>
            </div>
            ${this.renderWaiting()}
          `:h}
      ${this.error?o`<p class="error" role="alert">${this.error}</p>`:h}
    `}renderWaiting(){if(!this.waiting)return o`<p class="muted" aria-live="polite">Not watching for payment.</p>`;let e=this.topup?.confirmations;if(e===void 0)return o`<p class="muted" aria-live="polite">Waiting for payment…</p>`;let t=this.topup?.confirmations_required;if(t==null)return o`
        <p class="muted" aria-live="polite">
          Payment received — waiting for the network to finalise it.
        </p>
      `;let r=Math.min(e,t);return o`
      <p class="muted" aria-live="polite">
        Payment received — confirming (${r} of ${t}).
      </p>
      <progress
        class="confirms"
        max=${t}
        value=${r}
        aria-label="Confirmations"
      ></progress>
    `}async copy(e){try{await navigator.clipboard.writeText(e)}catch{this.error="Could not copy — select the text and copy it manually."}}};R=new WeakMap,_.styles=[y.baseStyles,O`
      /* Packs stack as rows rather than tiles: the numbers line up down the
         right edge, which is what makes three prices comparable at a glance. */
      .grid {
        display: grid;
        gap: 8px;
      }
      .package {
        display: flex;
        align-items: center;
        gap: 14px;
        min-height: auto;
        padding: 14px 16px;
        text-align: left;
        border-radius: var(--radius-lg, 12px);
      }
      .package:hover:not([disabled]) {
        border-color: var(--border-strong, var(--fb-hairline));
      }
      .credits {
        flex: 1;
        font: var(--weight-medium, 500) var(--text-base, 15px) / 1.2
          var(--font-sans, "Geist", system-ui, sans-serif);
        color: var(--text-strong, var(--fb-strong));
      }
      /* Money is always mono — balances, prices, per-unit rates, ledger
         amounts. Tabular figures keep the column aligned across packs. */
      .price {
        font-family: var(--font-mono, "Geist Mono", ui-monospace, monospace);
        font-variant-numeric: tabular-nums;
        font-size: var(--text-md, 17px);
        color: var(--text-strong, var(--fb-strong));
      }
      .perunit {
        font-family: var(--font-mono, "Geist Mono", ui-monospace, monospace);
        font-size: var(--text-2xs, 11px);
        color: var(--text-faint, var(--fb-faint));
      }
      .stack {
        display: flex;
        flex-direction: column;
        gap: 0.5em;
      }
      .row {
        display: flex;
        gap: 0.5em;
        margin-top: 0.5em;
      }
      .ok {
        font-weight: 600;
      }
      .confirms {
        display: block;
        width: 100%;
        height: 0.4em;
        margin-top: 0.35em;
        border: none;
        border-radius: 999px;
        overflow: hidden;
        background: var(--surface-card, var(--fb-card));
        accent-color: var(--brand, var(--fb-brand));
      }
      /* WebKit ignores accent-color on <progress>, so colour it directly. */
      .confirms::-webkit-progress-bar {
        background: var(--surface-card, var(--fb-card));
      }
      .confirms::-webkit-progress-value {
        background: var(--brand, var(--fb-brand));
      }
    `],l([b({type:String})],_.prototype,"rails",2),l([b({type:String,attribute:"return-to"})],_.prototype,"returnTo",2),l([u()],_.prototype,"packages",2),l([u()],_.prototype,"selected",2),l([u()],_.prototype,"instruction",2),l([u()],_.prototype,"topup",2),l([u()],_.prototype,"waiting",2),_=l([L("openapps-buy")],_);var ar={stripe:"Pay by card",ethereum:"Pay with USDC / USDT",lightning:"Pay with Lightning"},nr={stripe:void 0,lightning:void 0,ethereum:1800*1e3};function or(e){return e.kind==="address"?e.address:e.kind==="invoice"?e.bolt11:""}function He(e){return`$${(e/100).toFixed(2)}`}function lr(e){if(e.credits<=0)return"";let t=e.usd_price/e.credits;return`${t<1?t.toFixed(2):t.toFixed(1)}¢ each`}function cr(e,t){let r=10**t;return(e/r).toFixed(t).replace(/\.?0+$/,"")}function dr(e){let t=e instanceof Error?e.message:String(e);return t.includes("still pending")?"Still waiting on the network. Your credits will appear once the payment settles.":t}export{S as OpenAppsAccount,_ as OpenAppsBuy,U as OpenAppsCredits,y as OpenAppsElement,k as OpenAppsHistory,v as OpenAppsLogin,x as OpenAppsReferral,W as OpenAppsSignout,f as WalletError,pr as availableNamespaces,bt as captureReferral,M as clearReferral,vt as configure,le as connectEthereum,tt as findNostrProvider,ur as getClient,$ as notify,$t as onChange,Be as referralInUrl,de as signNostr,er as signNostrWithBunker,Xt as signNostrWithSecretKey,ce as signSiwe,yt as storedReferral,rt as waitForNostrProvider};
