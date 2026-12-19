const animals=[["🦌","Deer"],["🦝","Raccoons"],["🦨","Skunks"],["🐾","Opossums"],["🦊","Foxes"],["🐿️","Squirrels"],["🐢","Turtles"],["🐇","Rabbits"],["🦔","Porcupines"],["🦃","Turkeys"],["🐺","Coyotes"],["🐻","Bears"],["🐈","Cats"],["🐕","Dogs"],["🐦","Birds"],["🦡","Other wildlife"]];
let players=[makePlayer("Player 1"),makePlayer("Player 2")],actual=animals.map(()=>0),active=0,phase="setup";
function makePlayer(name){return{name,guesses:animals.map(()=>0)}}
const $=id=>document.getElementById(id);
function score(p){return p.guesses.reduce((s,g,i)=>s+Math.max(0,10-Math.abs(g-actual[i])),0)}
function rankings(){return players.map((p,i)=>({...p,index:i,points:score(p)})).sort((a,b)=>b.points-a.points)}
function render(){
 $("playerCount").textContent=players.length;$("totalSeen").textContent=actual.reduce((a,b)=>a+b,0);
 $("leaderName").textContent=rankings()[0]?.name||"—";$("phase").textContent=phase.toUpperCase();
 $("players").innerHTML=players.map((p,i)=>`<div class="row" style="margin:7px 0"><input aria-label="Player ${i+1} name" data-name="${i}" value="${esc(p.name)}" ${phase!=="setup"?"disabled":""}>${phase==="setup"?`<button class="danger" data-remove="${i}" ${players.length<=2?"disabled":""}>×</button>`:""}</div>`).join("");
 $("addPlayer").disabled=phase!=="setup"||players.length>=8;$("start").disabled=phase!=="setup";
 $("playerTabs").innerHTML=players.map((p,i)=>`<button class="${i===active?"":"secondary"}" data-tab="${i}">${esc(p.name)}</button>`).join("");
 $("predictions").innerHTML=animals.map(([emoji,name],i)=>`<div class="species"><div><div class="animal">${emoji} Dead ${name}</div><div class="hint">Prediction</div></div><input type="number" min="0" step="1" data-guess="${i}" value="${players[active].guesses[i]}" ${phase!=="setup"?"disabled":""}></div>`).join("");
 $("counter").innerHTML=animals.map(([emoji,name],i)=>`<div class="species"><div><div class="animal">${emoji} Dead ${name}</div><div class="hint">Confirmed sightings</div></div><div class="row"><b style="min-width:20px;text-align:center">${actual[i]}</b><button class="secondary" data-minus="${i}" ${phase!=="playing"||!actual[i]?"disabled":""}>−</button><button data-plus="${i}" ${phase!=="playing"?"disabled":""}>＋</button></div></div>`).join("");
 $("leaderboard").innerHTML=rankings().map((p,i)=>`<div class="row between card ${i===0?"leader":""}" style="margin:8px 0;padding:11px"><div>${["🥇","🥈","🥉"][i]||"🏅"} <b>${esc(p.name)}</b><div class="hint">${i===0?"Current leader":"Place "+(i+1)}</div></div><div class="score">${p.points} pts</div></div>`).join("");
 $("finish").disabled=phase!=="playing";
 $("winner").innerHTML=phase==="finished"?`<div class="card leader" style="text-align:center"><div style="font-size:2.5rem">🏆</div><div class="eyebrow">ROAD TRIP CHAMPION</div><h2>${esc(rankings()[0].name)}</h2><div class="score">${rankings()[0].points} points</div>${rankings().length>1&&rankings()[0].points===rankings()[1].points?"<p>It's a tie — shared championship!</p>":""}<button id="newGame">Start another trip</button></div>`:"";
 document.querySelectorAll("[data-name]").forEach(el=>el.onchange=()=>{players[+el.dataset.name].name=el.value.trim()||`Player ${+el.dataset.name+1}`;render()});
 document.querySelectorAll("[data-remove]").forEach(el=>el.onclick=()=>{players.splice(+el.dataset.remove,1);active=0;render()});
 document.querySelectorAll("[data-tab]").forEach(el=>el.onclick=()=>{active=+el.dataset.tab;render()});
 document.querySelectorAll("[data-guess]").forEach(el=>el.onchange=()=>{players[active].guesses[+el.dataset.guess]=Math.max(0,Math.floor(+el.value||0));render()});
 document.querySelectorAll("[data-plus]").forEach(el=>el.onclick=()=>{actual[+el.dataset.plus]++;render()});
 document.querySelectorAll("[data-minus]").forEach(el=>el.onclick=()=>{actual[+el.dataset.minus]=Math.max(0,actual[+el.dataset.minus]-1);render()});
 $("newGame")?.addEventListener("click",()=>{players=players.map(p=>makePlayer(p.name));actual=animals.map(()=>0);active=0;phase="setup";render()});
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
$("addPlayer").onclick=()=>{if(players.length<8){players.push(makePlayer(`Player ${players.length+1}`));render()}};
$("start").onclick=()=>{phase="playing";render()};
$("finish").onclick=()=>{phase="finished";render()};
$("tripName").addEventListener("change",e=>document.title=`${e.target.value} · Roadkill Rally`);
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
let installPrompt;$("install").addEventListener("click",async()=>{if(installPrompt){installPrompt.prompt();installPrompt=null}else alert("Use your browser menu and choose Add to Home Screen or Install app.")});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;$("install").style.display="block"});
render();