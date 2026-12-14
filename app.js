const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const today=()=>new Date().toISOString().slice(0,10);
const fresh=()=>({days:{},sessions:[],note:""});
let db=load();
function load(){try{return JSON.parse(localStorage.getItem("sportTrackerV1"))||fresh()}catch{return fresh()}}
function save(){localStorage.setItem("sportTrackerV1",JSON.stringify(db));render()}
function day(){if(!db.days[today()])db.days[today()]={meals:[],exercises:[],water:0,sleep:"",habits:[]};return db.days[today()]}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),1900)}
function go(id){$$(".view").forEach(v=>v.classList.toggle("active",v.id===id));$$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===id));window.scrollTo({top:0,behavior:"smooth"});render()}
$$(".nav-item").forEach(b=>b.addEventListener("click",()=>go(b.dataset.view)));
$$("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
const habits=["Позавтракал(а)","Пообедал(а)","Поужинал(а)","Сделал(а) разминку"];
function render(){
 const d=day();$("#todayLabel").textContent=new Intl.DateTimeFormat("ru-RU",{weekday:"long",day:"numeric",month:"long"}).format(new Date()).toUpperCase();
 $("#mealCount").textContent=d.meals.length;$("#workoutCount").textContent=d.exercises.length;$("#waterTotal").textContent=d.water+" мл";$("#waterBig").textContent=d.water+" мл";$("#sleepTotal").textContent=d.sleep?d.sleep+" ч":"—";
 $("#foodTotal").textContent=d.meals.length+" записей";$("#exerciseTotal").textContent=d.exercises.length+" упражнений";
 $("#habits").innerHTML=habits.map((h,i)=>`<label class="habit"><input type="checkbox" data-habit="${i}" ${d.habits.includes(i)?"checked":""}>${h}</label>`).join("");
 $("#habitProgress").textContent=d.habits.length+" / "+habits.length;
 $("#foodList").className="entry-list"+(d.meals.length?"":" empty");
 $("#foodList").innerHTML=d.meals.length?d.meals.map((m,i)=>`<div class="entry"><div class="entry-emoji">${m.photo?"📷":"🍽️"}</div><div class="entry-main"><b>${esc(m.name)}</b><small>${esc(m.type)} · ${m.time}</small>${m.photo?'<small> · Фото прикреплено</small>':""}</div><button class="delete" data-del-meal="${i}">×</button></div>`).join(""):"Пока записей нет.";
 $("#exerciseList").className="entry-list"+(d.exercises.length?"":" empty");
 $("#exerciseList").innerHTML=d.exercises.length?d.exercises.map((e,i)=>`<div class="entry"><div class="entry-emoji">🏋️</div><div class="entry-main"><b>${esc(e.name)}</b><small>${e.sets} подхода × ${e.reps} повторений ${e.note?" · "+esc(e.note):""}</small></div><button class="delete" data-del-ex="${i}">×</button></div>`).join(""):"Пока упражнений нет.";
 const keys=Object.keys(db.days).filter(k=>{let x=db.days[k];return x.meals.length||x.exercises.length||x.water||x.habits.length}).sort().reverse();
 $("#daysActive").textContent=keys.length;$("#sessionsTotal").textContent=db.sessions.length;
 $("#historyList").className="entry-list"+(keys.length?"":" empty");
 $("#historyList").innerHTML=keys.slice(0,14).map(k=>{let x=db.days[k];return `<div class="history-row"><b>${new Date(k+"T12:00:00").toLocaleDateString("ru-RU",{day:"numeric",month:"short"})}</b><span>${x.meals.length} приёмов · ${x.exercises.length} упражнений</span></div>`}).join("")||"История появится после первых записей.";
 $("#progressNote").value=db.note||"";
 $$("[data-habit]").forEach(c=>c.addEventListener("change",()=>{let i=+c.dataset.habit;d.habits=c.checked?[...new Set([...d.habits,i])]:d.habits.filter(x=>x!==i);save()}));
 $$("[data-del-meal]").forEach(b=>b.addEventListener("click",()=>{d.meals.splice(+b.dataset.delMeal,1);save();toast("Запись удалена")}));
 $$("[data-del-ex]").forEach(b=>b.addEventListener("click",()=>{d.exercises.splice(+b.dataset.delEx,1);save();toast("Упражнение удалено")}));
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
let photoData="";
$("#foodPhoto").addEventListener("change",e=>{const f=e.target.files[0];if(!f){photoData="";$("#photoPreview").hidden=true;return}if(f.size>1500000){toast("Фото больше 1,5 МБ — выбери поменьше");e.target.value="";return}const r=new FileReader();r.onload=()=>{photoData=r.result;$("#photoPreview").src=photoData;$("#photoPreview").hidden=false};r.readAsDataURL(f)});
$("#foodForm").addEventListener("submit",e=>{e.preventDefault();const d=day();d.meals.push({type:$("#mealType").value,name:$("#foodName").value.trim(),photo:photoData,time:new Date().toLocaleTimeString("ru-RU",{hour:"2-digit",minute:"2-digit"})});e.target.reset();photoData="";$("#photoPreview").hidden=true;save();toast("Приём пищи сохранён")});
$("#exerciseForm").addEventListener("submit",e=>{e.preventDefault();day().exercises.push({name:$("#exerciseName").value.trim(),sets:+$("#exerciseSets").value,reps:+$("#exerciseReps").value,note:$("#exerciseNote").value.trim()});e.target.reset();$("#exerciseSets").value=3;$("#exerciseReps").value=8;save();toast("Упражнение добавлено")});
$$("[data-water]").forEach(b=>b.addEventListener("click",()=>{day().water+=+b.dataset.water;save()}));
$("#resetWater").addEventListener("click",()=>{day().water=0;save()});
$("#finishWorkout").addEventListener("click",()=>{const d=day();if(!d.exercises.length){toast("Сначала добавь упражнения");return}db.sessions.push({date:today(),count:d.exercises.length});save();toast("Тренировка отмечена! Отличная работа 💪")});
$("#saveNote").addEventListener("click",()=>{db.note=$("#progressNote").value;save();$("#noteStatus").textContent="Заметка сохранена";toast("Сохранено")});
$("#exportData").addEventListener("click",()=>{const blob=new Blob([JSON.stringify(db,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="sport-tracker-backup.json";a.click();URL.revokeObjectURL(a.href)});
$("#importData").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{const x=JSON.parse(await f.text());if(!x.days||!Array.isArray(x.sessions))throw Error();db=x;save();toast("Данные импортированы")}catch{toast("Не удалось прочитать файл")}e.target.value=""});
$("#clearData").addEventListener("click",()=>{if(confirm("Точно удалить все записи? Это нельзя отменить.")){db=fresh();save();toast("Данные удалены")}});
let deferredPrompt;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("#installBtn").hidden=false});
$("#installBtn").addEventListener("click",async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$("#installBtn").hidden=true});
if("serviceWorker"in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
render();