"use strict";
const levels=[
 {name:"Collège",symbol:"√",description:"Calcul · algèbre · géométrie"},
 {name:"Tronc commun",symbol:"ℝ",description:"Sciences"},
 {name:"1re Bac SM",symbol:"f",description:"Sciences mathématiques"},
 {name:"2e Bac SM",symbol:"∫",description:"Sciences mathématiques"},
 {name:"ECT 1",symbol:"∀",description:"Prépa commerciale · 1re année"},
 {name:"ECT 2",symbol:"Σ",description:"Prépa commerciale · 2e année"},
 {name:"CPGE",symbol:"ℙ",description:"Ressources communes ECT / ECG"}
];
const byId=id=>document.getElementById(id);
let docs=[],active="";
const norm=s=>s.toLocaleLowerCase("fr").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
function chooseLevel(level,scroll=true){active=level;render();if(scroll)byId("ressources").scrollIntoView({behavior:"smooth"});}
function element(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;}
function renderFilters(){
 const panel=byId("level-filters");panel.replaceChildren();
 for(const level of ["",...levels.map(l=>l.name)]){
  const b=element("button",active===level?"active":"",level||"Tous les niveaux");
  b.type="button";b.setAttribute("aria-pressed",String(active===level));
  b.append(element("span","",String(docs.filter(d=>!level||d.level===level).length)));
  b.addEventListener("click",()=>chooseLevel(level,false));panel.append(b);
 }
}
function render(){
 renderFilters();const terms=norm(byId("search").value.trim());const kind=byId("kind").value;
 const filtered=docs.filter(d=>(!active||d.level===active)&&(!kind||d.kind===kind)&&(!terms||norm([d.title,d.chapter,d.kind,d.level].join(" ")).includes(terms)));
 byId("result-info").textContent=filtered.length+" document"+(filtered.length===1?"":"s")+(active?" · "+active:"");
 const target=byId("documents");target.replaceChildren();
 if(!filtered.length){target.append(element("p","empty","Aucun document ne correspond à cette recherche."));return;}
 const groups=new Map();
 for(const level of levels.map(l=>l.name))for(const d of filtered.filter(p=>p.level===level)){
  const label=(active?"":level+" · ")+d.chapter;
  if(!groups.has(label))groups.set(label,[]);
  groups.get(label).push(d);
 }
 for(const [group,list] of groups){
  const section=element("section","topic-group");const heading=element("h3","topic-heading",group);
  heading.append(element("span","",list.length+" PDF"));section.append(heading);
  for(const d of list){
   const row=element("article","document-row");row.append(element("span","pdf-icon","PDF"));
   const text=element("div","doc-info");text.append(element("h4","doc-title",d.title),element("div","doc-meta",d.kind+(d.pages?" · "+d.pages+" page"+(d.pages===1?"":"s"):"")));row.append(text);
   const buttons=element("div","doc-actions");const open=element("a","", "Consulter");open.href=d.file;open.target="_blank";open.rel="noopener";open.setAttribute("aria-label","Consulter "+d.title);
   const download=element("a","download","Télécharger ↓");download.href=d.file;download.download="";download.setAttribute("aria-label","Télécharger "+d.title);buttons.append(open,download);row.append(buttons);section.append(row);
  }
  target.append(section);
 }
}
async function start(){
 try {
  const response=await fetch("documents.json");if(!response.ok)throw Error("Documents");docs=await response.json();
  const grid=byId("level-grid");
  for(const l of levels){const card=element("button","level-card");card.type="button";card.append(element("span","symbol",l.symbol),element("strong","",l.name),element("small","",l.description),element("span","arrow","→"));card.addEventListener("click",()=>chooseLevel(l.name));grid.append(card);}
  for(const type of ["Cours","Fiche","Formulaire","Exercices","Devoir","Corrigé"]){const option=element("option","",type);option.value=type;byId("kind").append(option);}
  byId("search").addEventListener("input",render);byId("kind").addEventListener("change",render);
  byId("reset").addEventListener("click",()=>{byId("kind").value="";byId("search").value="";chooseLevel("",false);});render();
 }catch(e){byId("documents").append(element("p","empty","La bibliothèque est temporairement indisponible. Veuillez actualiser la page."));}
}
start();
