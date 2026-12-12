const $ = (id) => document.getElementById(id);
const form = $("decisionForm");
const decision = $("decision");
const button = $("analyzeBtn");
const loading = $("loading");
const errorBox = $("errorBox");
const results = $("results");
const historyPanel = $("historyPanel");
const HISTORY_KEY = "futuremind-ai-history-v1";

$("year").textContent = new Date().getFullYear();
decision.addEventListener("input", () => $("charCount").textContent = `${decision.value.length} / 1200`);

function getHistory(){try{return JSON.parse(localStorage.getItem(HISTORY_KEY)||"[]")}catch{return []}}
function saveHistory(item){const items=getHistory();items.unshift(item);localStorage.setItem(HISTORY_KEY,JSON.stringify(items.slice(0,12)));renderHistory()}
function safeText(tag, value){const el=document.createElement(tag);el.textContent=String(value??"");return el}
function renderList(id, values, ordered=false){
  const target=$(id);target.innerHTML="";const list=document.createElement(ordered?"ol":"ul");
  (Array.isArray(values)?values:[]).forEach(v=>{const li=document.createElement("li");li.textContent=String(v);list.appendChild(li)});
  if(!list.children.length){const li=document.createElement("li");li.textContent="No details provided.";list.appendChild(li)}
  target.replaceWith(list);list.id=id;
}
function renderScenarios(items){
  const target=$("scenarios");target.innerHTML="";
  (items||[]).forEach((s)=>{
    const card=document.createElement("article");card.className="scenario-card";
    card.appendChild(safeText("h3",s.type||"Possible path"));
    card.appendChild(safeText("p",s.outlook||"No outlook provided."));
    const h4a=safeText("h4","What could influence it");card.appendChild(h4a);
    const drivers=document.createElement("ul");(s.drivers||[]).forEach(x=>drivers.appendChild(safeText("li",x)));if(!drivers.children.length)drivers.appendChild(safeText("li","Not specified"));card.appendChild(drivers);
    const h4b=safeText("h4","What to watch for");card.appendChild(h4b);
    const watch=document.createElement("ul");(s.watchFor||[]).forEach(x=>watch.appendChild(safeText("li",x)));if(!watch.children.length)watch.appendChild(safeText("li","Not specified"));card.appendChild(watch);
    target.appendChild(card);
  });
}
function showAnalysis(data, save=true){
  const a=data.analysis||data;
  $("summary").textContent=a.summary||"";
  renderScenarios(a.scenarios);
  renderList("risks",a.risks);renderList("opportunities",a.opportunities);
  renderList("assumptions",a.assumptions);renderList("unknowns",a.unknowns);
  renderList("nextSteps",a.nextSteps,true);
  $("caution").textContent=a.caution||"These are possibilities, not guarantees. Use your own judgement and seek trusted advice for important decisions.";
  results.classList.remove("hidden");errorBox.classList.add("hidden");
  if(save)saveHistory({decision:decision.value.trim(),date:new Date().toLocaleString(),analysis:a});
}
form.addEventListener("submit",async(e)=>{
  e.preventDefault();const text=decision.value.trim();
  if(text.length<12){errorBox.textContent="Please describe your decision in at least 12 characters.";errorBox.classList.remove("hidden");return}
  button.disabled=true;button.querySelector("span").textContent="Thinking…";loading.classList.remove("hidden");errorBox.classList.add("hidden");results.classList.add("hidden");
  try{
    const res=await fetch("/api/analyze",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({decision:text,timeframe:$("timeframe").value,priority:$("priority").value})});
    const data=await res.json().catch(()=>({error:"The server returned an unreadable response."}));
    if(!res.ok)throw new Error(data.error||"The analysis could not be completed.");
    showAnalysis(data);
    results.scrollIntoView({behavior:"smooth",block:"start"});
  }catch(err){errorBox.textContent=err.message||"Unable to connect. Please try again.";errorBox.classList.remove("hidden")}
  finally{loading.classList.add("hidden");button.disabled=false;button.querySelector("span").textContent="Explore possibilities"}
});
function renderHistory(){
  const target=$("historyList");target.innerHTML="";const items=getHistory();
  if(!items.length){target.appendChild(safeText("p","No saved explorations on this device yet."));return}
  items.forEach((item,index)=>{
    const row=document.createElement("div");row.className="history-item";
    const left=document.createElement("div");left.appendChild(safeText("p",item.decision));left.appendChild(safeText("small",item.date));
    const open=document.createElement("button");open.className="ghost-btn";open.type="button";open.textContent="View";
    open.addEventListener("click",()=>{decision.value=item.decision;$("charCount").textContent=`${item.decision.length} / 1200`;showAnalysis({analysis:item.analysis},false);historyPanel.classList.add("hidden");results.scrollIntoView({behavior:"smooth"})});
    row.append(left,open);target.appendChild(row);
  });
}
$("historyToggle").addEventListener("click",()=>{renderHistory();historyPanel.classList.toggle("hidden");historyPanel.scrollIntoView({behavior:"smooth",block:"start"})});
$("closeHistory").addEventListener("click",()=>historyPanel.classList.add("hidden"));
$("clearHistory").addEventListener("click",()=>{if(confirm("Clear all saved explorations from this browser?")){localStorage.removeItem(HISTORY_KEY);renderHistory()}});
$("newAnalysis").addEventListener("click",()=>{results.classList.add("hidden");decision.focus();window.scrollTo({top:0,behavior:"smooth"})});
$("printReport").addEventListener("click",()=>window.print());
async function checkHealth(){
  try{const r=await fetch("/api/health");const d=await r.json();const status=$(".status");
    if(d.aiConfigured){status.classList.add("ready");$("statusText").textContent="AI engine connected"}
    else{status.classList.add("offline");$("statusText").textContent="AI setup pending"}
  }catch{$(".status").classList.add("offline");$("statusText").textContent="Server unavailable"}
}
checkHealth();