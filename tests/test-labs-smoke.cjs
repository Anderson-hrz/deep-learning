"use strict";
// Lightweight DOM/Canvas doubles for runtime event testing. Not a visual/real-browser test.
const assert=require("node:assert/strict");
const voids=new Set(["input","br","img","hr","meta","link"]);
function match(el,s){
 if(s[0]==="#")return el.id===s.slice(1);
 if(s[0]===".")return (el.attrs.class||"").split(/\s+/).includes(s.slice(1));
 const a=s.match(/^\[([^=\]]+)(?:="([^"]*)")?\]$/);if(a)return a[1] in el.attrs&&(a[2]===undefined||el.attrs[a[1]]===a[2]);
 return el.tagName.toLowerCase()===s;
}
class E {
 constructor(tag,attrs={}){this.tagName=tag.toUpperCase();this.attrs=attrs;this.children=[];this.parent=null;this.style={};this.dataset={};for(const k of Object.keys(attrs))if(k.startsWith("data-"))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,a)=>a.toUpperCase())]=attrs[k];this.id=attrs.id||"";this.type=attrs.type||"";this.disabled="disabled" in attrs;this.hidden="hidden" in attrs;this.width=500;this.height=200;this.isConnected=true;this._value=attrs.value;this._text="";this._html=""}
 set innerHTML(t){this._html=String(t);this.children=[];const stack=[this];for(const tok of this._html.matchAll(/<\/?[a-zA-Z][^>]*>|[^<]+/g)){const v=tok[0];if(v.startsWith("</")){if(stack.length>1)stack.pop()}else if(v.startsWith("<")){const m=v.match(/^<([\w-]+)([^>]*)>/);if(!m)continue;const attrs={};for(const a of m[2].matchAll(/([\w:-]+)(?:="([^"]*)")?/g))attrs[a[1]]=a[2]??"";const child=new E(m[1],attrs);stack.at(-1).appendChild(child);if(!voids.has(m[1]))stack.push(child)}else stack.at(-1)._text+=v}}
 get innerHTML(){return this._html}
 set textContent(t){this._text=String(t)}get textContent(){return this._text+this.children.map(c=>c.textContent).join("")}
 get value(){if(this._value!==undefined)return String(this._value);if(this.tagName==="SELECT"){const s=this.children.find(c=>"selected" in c.attrs)||this.children[0];return s?.attrs.value||""}return ""}
 set value(t){this._value=String(t)}
 appendChild(c){c.parent=this;this.children.push(c);return c}
 setAttribute(k,v){this.attrs[k]=String(v)}
 querySelectorAll(s){return this.children.flatMap(c=>[...(match(c,s)?[c]:[]),...c.querySelectorAll(s)])}
 querySelector(s){
  const [parent,child]=s.split(" ");
  if(child)return this.querySelector(parent)?.querySelector(child)||null;
  return this.querySelectorAll(s)[0]||null
 }
 closest(s){let e=this;while(e&&!match(e,s))e=e.parent;return e}
 getBoundingClientRect(){return {width:500,height:Number(this.dataset.height)||200,left:0,top:0}}
 getContext(){return new Proxy({}, {get(o,k){if(k in o)return o[k];return ()=>{}},set(o,k,v){o[k]=v;return true}})}
 addEventListener(){}removeEventListener(){}click(){this.onclick?.({target:this})}
}
global.window=global;window.devicePixelRatio=1;window.addEventListener=()=>{};window.removeEventListener=()=>{};
global.document={createElement:tag=>new E(tag),documentElement:new E("html")};global.getComputedStyle=()=>({getPropertyValue:()=>"#555"});global.ResizeObserver=class{observe(){}disconnect(){}};
require("../assets/labs.js");require("../assets/labs-aprendizado.js");require("../assets/labs-consolidacao.js");
const mount=id=>{const root=new E("main"),lab=new E("div",{"data-lab":id});root.appendChild(lab);PortalLabs.mount(root);return lab};
{
 const lab=mount("chain-graph");
 const next=lab.querySelector('[data-act="next"]'), x=lab.querySelector("#cx"), kind=lab.querySelector("#ckind");
 const formula=()=>lab.querySelector(".step-formula").textContent;
 for(let i=0;i<6;i++)next.click();
 assert.match(formula(),/6,00 × 2 = 12,0000/);
 x.value=0;
 x.oninput();
 assert.match(formula(),/2,00 × 2 = 4,0000/);
 kind.value="branch";
 kind.onchange();
 assert.equal(lab.querySelector(".stage").textContent,"Passo 1 de 7");
 x.value=-1.5;
 x.oninput();
 for(let i=0;i<5;i++)next.click();
 assert.match(formula(),/Via u:.*= -3,00.*Via v:.*= 3/);
 next.click();
 assert.match(formula(),/-3,00 \+ 3 = 0,0000/);
 lab.querySelector('[data-act="reset"]').click();
 assert.equal(kind.value,"chain");
 assert.equal(x.value,"1");
 PortalLabs.cleanup();
 console.log("chain-graph: forward, reverse, change of input, branch cancellation and reset OK");
}
const button=(lab,k)=>lab.querySelector('[data-cv="'+k+'"]');
for(const id of ["split-organizer","generalization-view","configuration-compare","final-playground"]){
 const lab=mount(id);
 if(id==="split-organizer"){assert.ok(button(lab,"step").disabled);for(let i=0;i<3;i++)button(lab,"split-next").click()}
 assert.ok(!button(lab,"step").disabled);assert.ok(button(lab,"test").disabled);
 button(lab,"step").click();assert.ok(!button(lab,"freeze").disabled);
 if(id==="final-playground"){
  const depth=lab.querySelector("#cvfinaldepth");depth.value=2;lab.querySelector(".lab-controls").oninput({target:depth});assert.ok(button(lab,"freeze").disabled);button(lab,"step").click();
  const layer=lab.querySelector("#cvfinalil");layer.value=2;layer.onchange({target:layer});
  assert.ok(lab.querySelector("#cvfinalik"));
 }
 button(lab,"freeze").click();assert.ok(button(lab,"step").disabled);assert.ok(!button(lab,"test").disabled);
 button(lab,"test").click();assert.ok(button(lab,"test").disabled);
 assert.ok(lab.querySelector(".lab-extra").textContent.includes("Acurácia de teste"));
 button(lab,"reset").click();assert.ok(button(lab,"test").disabled);
 PortalLabs.cleanup();
 console.log(id,"mount, step, freeze, test, reset: OK (DOM/Canvas doubles)");
}
