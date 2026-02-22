// ================== GAME SETUP ==================
const colors = ["red","blue","green","yellow","purple","orange","cyan","pink","lime","brown"];
const roles = ["mafia","noisemaker","engineer","crewmate"];
const numPlayers = 20; // 19 AI + 1 player
const players = [];
const tasks = [];
let gameOver = false;

// Player movement
let you;

// ================== CREATE PLAYERS ==================
for(let i=0;i<numPlayers;i++){
  let color = colors[i%colors.length];
  let role = roles[Math.floor(Math.random()*roles.length)];
  let p = {
    id:i,
    x: Math.random()*800+50,
    y: Math.random()*500+50,
    vx: (Math.random()-0.5)*2,
    vy: (Math.random()-0.5)*2,
    color,
    role,
    alive:true,
    state:"wandering",
    suspicion:{}, // dynamic suspicion
    personality: ["aggressive","calm","paranoid","follower"][Math.floor(Math.random()*4)],
    memory:{lastKnownBody:null},
    element:null,
    taskTarget:null
  };
  let div = document.createElement("div");
  div.className="player";
  div.style.background = color;
  div.style.left = p.x+"px";
  div.style.top = p.y+"px";
  div.innerText = role[0].toUpperCase();
  document.body.appendChild(div);
  p.element = div;
  players.push(p);
}

you = players[0]; // first player is real user

// ================== CREATE TASKS ==================
for(let i=0;i<10;i++){
  let task = document.createElement("div");
  task.className="task";
  task.style.left = (Math.random()*700+50)+"px";
  task.style.top = (Math.random()*400+50)+"px";
  task.onclick = ()=> alert("Task Completed!");
  document.getElementById("tasks-container").appendChild(task);
  tasks.push(task);
}

// ================== KEYBOARD CONTROLS ==================
document.addEventListener("keydown",e=>{
  if(gameOver) return;
  if(e.key==="w") you.y-=5;
  if(e.key==="s") you.y+=5;
  if(e.key==="a") you.x-=5;
  if(e.key==="d") you.x+=5;
  if(e.key==="k") tryKill();
  if(e.key==="S" || e.key==="s") trySabotage();
});

// ================== GAME FUNCTIONS ==================
function tryKill(){
  if(you.role!=="mafia") return alert("Not Mafia!");
  players.forEach(p=>{
    if(p.alive && p!==you){
      let dist = Math.hypot(p.x-you.x,p.y-you.y);
      if(dist<60){ p.alive=false; p.element.classList.add("dead"); checkNoisemaker(p); }
    }
  });
}

function trySabotage(){
  if(you.role!=="mafia" && you.role!=="engineer") return;
  alert("Sabotage triggered!");
}

function checkNoisemaker(deadPlayer){
  if(deadPlayer.role==="noisemaker"){
    triggerNoise(deadPlayer.x, deadPlayer.y,15);
  }
}

function triggerNoise(x,y,duration){
  let ping = document.createElement("div");
  ping.style.position="absolute";
  ping.style.left = x+"px";
  ping.style.top = y+"px";
  ping.style.width="60px";
  ping.style.height="60px";
  ping.style.border="3px solid yellow";
  ping.style.borderRadius="50%";
  ping.style.boxShadow="0 0 20px 10px yellow";
  document.body.appendChild(ping);
  setTimeout(()=>ping.remove(),duration*1000);
  // AI memory update
  players.forEach(p=>{ if(p.alive) p.memory.lastKnownBody={x,y,timer:duration}; });
}

// ================== AI LOGIC ==================
function aiBehavior(){
  players.forEach(p=>{
    if(!p.alive || p===you) return;

    // Wandering
    if(p.state==="wandering"){
      p.x += p.vx;
      p.y += p.vy;
      if(p.x<0||p.x>window.innerWidth-50) p.vx*=-1;
      if(p.y<0||p.y>window.innerHeight-50) p.vy*=-1;
    }

    // Tasks
    if(!p.taskTarget) p.taskTarget = tasks[Math.floor(Math.random()*tasks.length)];
    if(p.taskTarget){
      let tx = parseInt(p.taskTarget.style.left);
      let ty = parseInt(p.taskTarget.style.top);
      let dx = tx-p.x, dy=ty-p.y;
      let dist = Math.hypot(dx,dy);
      if(dist<5) p.taskTarget=null; // complete task
      else { p.x += dx/dist; p.y += dy/dist; }
    }

    // Mafia AI simple kill logic
    if(p.role==="mafia"){
      let targets = players.filter(pl=>pl.alive && pl!==p);
      if(targets.length>0){
        let nearest = targets.reduce((a,b)=>{
          return Math.hypot(a.x-p.x,a.y-p.y)<Math.hypot(b.x-p.x,b.y-p.y)?a:b;
        });
        let dist = Math.hypot(nearest.x-p.x,nearest.y-p.y);
        if(dist<50) nearest.alive=false, nearest.element.classList.add("dead"), checkNoisemaker(nearest);
      }
    }

    // Memory decay
    if(p.memory.lastKnownBody) p.memory.lastKnownBody.timer-=0.016;
    if(p.memory.lastKnownBody && p.memory.lastKnownBody.timer<=0) p.memory.lastKnownBody=null;
  });
}

// ================== UPDATE LOOP ==================
function update(){
  players.forEach(p=>{
    p.element.style.left=p.x+"px";
    p.element.style.top=p.y+"px";
  });
  aiBehavior();
  requestAnimationFrame(update);
}

update();