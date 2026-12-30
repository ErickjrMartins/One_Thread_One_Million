'use strict';
function AssetURL(path){return window.GAME_ASSETS?.[path]||path;}
const I18n=(()=>{
 const names={en:'English',pt:'Português',de:'Deutsch',fr:'Français',zh:'简体中文',ja:'日本語',es:'Español'};
 const locales={en:'en-US',pt:'pt-BR',de:'de-DE',fr:'fr-FR',zh:'zh-CN',ja:'ja-JP',es:'es-ES'};
 const key='fashionFactoryLanguage01',records=[],formatters=new Map(),missing=new Set();
 const supported=code=>Object.hasOwn(names,code);
 let lang='en';try{const saved=GamePlatform.storage().getItem(key);lang=supported(saved)?saved:(navigator.languages||[navigator.language]).map(s=>String(s).split('-')[0]).find(supported)||'en';}catch{}
 function t(source,params={}){
  const entry=LANGUAGE_DATA[source];if(!entry&&source)missing.add(source);
  const value=lang==='pt'?source:entry?.[lang]??source;
  return String(value??'').replace(/\{(\w+)\}/g,(all,name)=>{const v=params[name];return v===undefined?all:String(typeof v==='function'?v():v);});
 }
 function number(value,options={maximumFractionDigits:0}){const id=lang+JSON.stringify(options);if(!formatters.has(id))formatters.set(id,new Intl.NumberFormat(locales[lang],options));return formatters.get(id).format(value);}
 function money(value){return 'R$ '+number(Math.floor(value));}
 function name(object){const original=object.name;Object.defineProperty(object,'name',{enumerable:true,configurable:true,get:()=>t(original)});}
 function nodeLabel(node){
  if(!node)return '';
  if(String(node.id).startsWith('delivery_'))return t('ENTREGADOR DA LOJA VIRTUAL');
  const equipment={rack:'ESTOQUE',machine:'COSTURA',display:'EXPOSITOR',extraDisplay:'EXPOSITOR EXTRA'};
  if(equipment[node.kind]&&node.type){const p=PRODUCTS.find(p=>p.id===node.type);return t(equipment[node.kind])+' • '+(p?.name||'');}
  const fixed={checkout:'BALCÃO',helper:'AJUDANTE',helper2:'AJUDANTE 2',cashier:'ATENDENTE DO CAIXA'};
  return t(fixed[node.kind]||fixed[node.id]||node.label||'');
 }
 function refreshDOM(){
  document.documentElement.lang=lang==='pt'?'pt-BR':lang==='zh'?'zh-Hans':lang;
  for(const r of records){if(!r.node.isConnected)continue;if(r.attr)r.node.setAttribute(r.attr,t(r.source));else r.node.nodeValue=t(r.source);}
  document.querySelectorAll('[data-language-select]').forEach(el=>{el.value=lang;el.setAttribute('aria-label',t('Idioma'));});
 }
 function setLanguage(code){if(!supported(code))return false;lang=code;try{GamePlatform.storage().setItem(key,lang);}catch{}refreshDOM();api.onChange?.();return true;}
 function init(){
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let node;
  while(node=walker.nextNode()){
   if(node.parentElement?.closest('script,style,option'))continue;
   const source=node.nodeValue.trim();if(LANGUAGE_DATA[source])records.push({node,source});
  }
  for(const el of document.querySelectorAll('[aria-label],[title],[alt]'))for(const attr of ['aria-label','title','alt']){const source=el.getAttribute(attr);if(LANGUAGE_DATA[source])records.push({node:el,attr,source});}
  document.querySelectorAll('[data-language-select]').forEach(el=>{
   for(const [code,label]of Object.entries(names)){const opt=document.createElement('option');opt.value=code;opt.textContent=label;opt.lang=code;el.append(opt);}
   el.addEventListener('change',()=>setLanguage(el.value));el.addEventListener('keydown',e=>e.stopPropagation());el.addEventListener('focus',()=>{if(typeof stopInputs==='function')stopInputs();});
  });refreshDOM();
 }
 function addTranslations(entries) {
  const order=Object.keys(names).filter(code=>code!=='pt');
  for(const [key, values] of Object.entries(entries)) {
   if(values.length!==order.length||values.some(value=>!value))throw new Error('Incomplete translation: '+key);
   LANGUAGE_DATA[key]={...LANGUAGE_DATA[key],...Object.fromEntries(order.map((code,i)=>[code,values[i]]))};
  }
 }
 const api={t,number,money,name,addTranslations,nodeLabel,setLanguage,init,refreshDOM,missing,names,get lang(){return lang;},get locale(){return locales[lang];},onChange:null};return api;
})();
function tr(source,params){return I18n.t(source,params);}
I18n.init();
