// === Bee War — Lógica principal del juego ===
// Cargar AL FINAL — depende de audio.js (sfx, arcadeMusic) y sprites.js (createSprites)
// Desarrollado por XOPS7VARGAS - PROTOTIPO

var game;
var VIC={GOLD:0xffd700,ELECTRIC_YELLOW:0xffee00,ORANGE:0xff4500,BLOOD_RED:0xcc0000,PURPLE:0x8800cc,CYAN:0x00ffcc,ELECTRIC_BLUE:0x0088ff,WHITE:0xffffff,DARK_BG:0x050508,METALLIC:0xa0a0a0,SHADOW:0x222222,BEE_YELLOW:0xffaa00,BEE_ORANGE:0xff6600};
var bee={hp:100,mhp:100,e:100,me:100,sh:50,msh:50,inv:0,sD:0,stD:0,lvl:1,xp:0,xpN:30,wp:0,pw:1,pwMax:8,face:1,shield:false,carrying:0,prevX:80,prevY:640,slow:0,hungerTimer:0,stageAdvancing:false,puzzlePowers:0};
var pollenColorSeq=[],pollenColorIndex=0,pollenColorCounts=[];
var score=0,stage=1,frame=0,wave=0,waveTimer=0,hitStop=0;
var ens=[],pol=[],bs=[],es=[],obs=[],handSprite,clouds=[],popups=[],puzzleElements=[];
var beeSprite,hive,bossSprite;
var shakeIntensity=0,collectedPol=0,totalPol=0;
var lv={},curs,keys,scene;
var audioCtx;
var handActive=false,handTimer=0,handX=0,handY=0,handState=0,handSpeed=0;
var bgGraphics,groundGraphics,bgOverlayGraphics,vignetteGraphics;
var gateSegments=[],gateProgress=-1,bossSpawned=false;
var screenFlash=0,enemySpawned=0,enemiesRemaining=0,gamePaused=false;
var POLLEN_COLORS=[0xff4444,0x44ff44,0x4488ff,0xffcc00,0xff44ff,0x00ffcc,0xff8800,0x8888ff];
var POLLEN_COLOR_NAMES=['#ff4444','#44ff44','#4488ff','#ffcc00','#ff44ff','#00ffcc','#ff8800','#8888ff'];
var cam={x:100,y:640,targetX:100,targetY:600,shakeX:0,shakeY:0,shakeRot:0,shakeTimer:0,zoom:1,zoomTarget:1,offsetX:0,offsetY:0,flashR:255,flashG:0,flashB:0,flashIntensity:0};
var particles=[];
var MAX_PARTICLES=150;

var levels=[
    {w:3200,h:800,n:'STAGE 1 - MEADOW',ec:30,pl:18,hx:2950,ht:'hive1',obstacles:38,handTime:300,types:['wasp','thief'],bg:'meadow',waves:5,
      puzzle:{type:'key',items:1,sequence:[0],reward:'pw',hint:'🔑 Find the golden key to unlock the gate!'}},
    {w:3600,h:800,n:'STAGE 2 - FOREST',ec:38,pl:22,hx:3350,ht:'hive2',obstacles:44,handTime:240,types:['wasp','hornet','thief'],bg:'forest',waves:6,
      puzzle:{type:'switches',items:2,sequence:[0,1],reward:'spread',hint:'🔘 Find and press BOTH switches!'}},
    {w:3800,h:800,n:'STAGE 3 - CAVE',ec:44,pl:20,hx:3550,ht:'hive3',obstacles:50,handTime:180,types:['wasp','hornet','spider','thief'],bg:'cave',waves:7,
      puzzle:{type:'memory',items:4,sequence:[0,1,2,3,4,5,6,7,8,9],reward:'speed',hint:'💎 Remember the crystal pattern and shoot them in order!'}},
    {w:4200,h:800,n:'STAGE 4 - CANYON',ec:50,pl:26,hx:3950,ht:'hive4',obstacles:56,handTime:130,types:['hornet','spider','mantis','thief'],bg:'canyon',waves:8,
      puzzle:{type:'relics',items:3,sequence:[0,1,2],reward:'shield',hint:'🏺 Find and collect the 3 ancient relics!'}},
    {w:3000,h:800,n:'★ VS OSO ★',ec:0,pl:0,hx:1500,ht:'hive5',obstacles:28,handTime:0,types:[],boss:true,bg:'garden',waves:1,
      puzzle:null}
  ];


function updateHUD(){
  var hpP=Math.max(0,bee.hp/bee.mhp);
  var fill=document.getElementById('hp-fill');
  fill.style.width=Math.ceil(hpP*100)+'%';
  if(hpP>.5){fill.style.background='linear-gradient(180deg,#00ff44,#00cc33,#009922)';fill.style.boxShadow='0 0 8px rgba(0,255,68,0.6),inset 0 0 6px rgba(255,255,255,0.2)';}
  else if(hpP>.25){fill.style.background='linear-gradient(180deg,#ffcc00,#ff9900,#cc6600)';fill.style.boxShadow='0 0 8px rgba(255,204,0,0.6),inset 0 0 6px rgba(255,255,255,0.2)';}
  else{fill.style.background='linear-gradient(180deg,#ff4444,#cc0000,#880000)';fill.style.boxShadow='0 0 12px rgba(255,0,0,0.7),inset 0 0 6px rgba(255,255,255,0.2)';fill.style.animation='hpPulse 0.5s ease-in-out infinite';}
  var enP=Math.max(0,bee.e/bee.me);
  var enFill=document.getElementById('en-fill');
  enFill.style.width=Math.ceil(enP*100)+'%';
  // Show numeric energy value next to bar
  var enPct = Math.ceil(enP * 100);
  // Animate energy bar glow based on level
  var enBarEl = document.getElementById('en-bar');
  if(enBarEl){
    if(enPct < 20){
      enBarEl.style.boxShadow = 'inset 0 0 10px rgba(0,0,0,0.8), 0 0 0 1px #000, 0 0 20px rgba(255,0,0,0.7), 0 0 40px rgba(255,0,0,0.3)';
      enFill.style.background = 'linear-gradient(180deg,#ff4444,#cc0000)';
      if(frame % 15 < 8) enFill.style.opacity = '0.5'; else enFill.style.opacity = '1';
    } else if(enPct < 40){
      enBarEl.style.boxShadow = 'inset 0 0 10px rgba(0,0,0,0.8), 0 0 0 1px #000, 0 0 15px rgba(255,100,0,0.5)';
      enFill.style.background = 'linear-gradient(180deg,#ffaa00,#dd6600)';
      enFill.style.opacity = '1';
    } else {
      enBarEl.style.boxShadow = 'inset 0 0 10px rgba(0,0,0,0.8), 0 0 0 1px #000, 0 0 12px rgba(0,170,255,0.4)';
      enFill.style.background = 'linear-gradient(180deg,#00ffdd,#0088ff)';
      enFill.style.opacity = '1';
    }
  }
  // Energy numeric display
  var enLabelEl = document.getElementById('en-label');
  if(enLabelEl){
    if(enPct < 15) enLabelEl.textContent = '⚠️ENERGY ' + Math.ceil(bee.e) + '/' + bee.me;
    else enLabelEl.textContent = '⚡ENERGY ' + Math.ceil(bee.e) + '/' + bee.me;
  }
  document.getElementById('wpn-text').textContent='LV'+bee.pw;
  document.getElementById('score-text').textContent=score;
  document.getElementById('lvl-text').textContent=bee.lvl;
  document.getElementById('pol-text').textContent='✿'+collectedPol+'/'+totalPol;
  document.getElementById('carry-text').textContent=bee.carrying;
  // Mostrar secuencia de colores de polen como bolitas
  var colorSeqEl=document.getElementById('pollen-color-seq');
  var labelEl = document.getElementById('pol-order-label');
  if(colorSeqEl && pollenColorSeq.length > 0){
    if(pollenColorIndex >= pollenColorSeq.length) {
      // ALL POLLEN collected — show FULL POLLEN message
      colorSeqEl.innerHTML = '<span style="color:#ffd700;font-size:9px;text-shadow:0 0 12px #ffd700,0 0 24px rgba(255,215,0,0.3);letter-spacing:2px">★ FULL POLLEN ★</span>';
      if(labelEl) {
        labelEl.textContent = '';
      }
    } else {
      var html='';
      for(var ci=0; ci<pollenColorSeq.length; ci++){
        var cv=pollenColorSeq[ci];
        var hexColor='#'+cv.toString(16).padStart(6,'0');
        var isCurrent=ci===pollenColorIndex;
        var isDone=ci<pollenColorIndex;
        var cls='pol-dot';
        cls+=isDone?' pol-dot-done':(isCurrent?' pol-dot-current':' pol-dot-next');
        // For current dot: inline box-shadow with the actual color
        var extraStyle = '';
        if(isCurrent) {
          extraStyle = ';transform:scale(1.4);box-shadow:0 0 8px '+hexColor+',0 0 16px '+hexColor;
        }
        html+='<span class="'+cls+'" style="background:'+hexColor+extraStyle+'"></span>';
      }
      colorSeqEl.innerHTML=html;
      // Update arrow label with current color
      if(labelEl && pollenColorIndex < pollenColorSeq.length){
        var curHex = '#'+pollenColorSeq[pollenColorIndex].toString(16).padStart(6,'0');
        labelEl.textContent = '→';
        labelEl.style.color = curHex;
        labelEl.style.textShadow = '0 0 8px '+curHex+', 0 0 16px '+curHex;
      }
    }
  }
  // Puzzle progress indicator
  if(lv.puzzleState && !lv.puzzleState.solved && lv.puzzleState.items > 0){
    var pProg = lv.puzzleState.progress || 0;
    var pTotal = lv.puzzleState.items;
    var pStr = '';
    for(var pi=0; pi<pTotal; pi++){
      pStr += (pi < pProg) ? '●' : '○';
    }
    document.getElementById('puzzle-progress').textContent = '🧩' + pStr;
  } else if(lv.puzzleState && lv.puzzleState.solved){
    document.getElementById('puzzle-progress').textContent = '🧩✓';
  }
  // Energy warning pulsing
  var hpBarEl = document.getElementById('hp-bar');
  var enLabelEl = document.getElementById('en-label');
  if(hpP < 0.2){
    if(hpBarEl) hpBarEl.style.boxShadow = 'inset 0 0 10px rgba(0,0,0,0.8), 0 0 0 1px #000, 0 0 15px rgba(255,0,0,0.5)';
    if(enLabelEl){
      if(frame % 20 < 10) enLabelEl.textContent = '⚠ ENERGY ⚠';
      else enLabelEl.textContent = '⚡ ENERGY ⚡';
    }
  } else {
    if(hpBarEl) hpBarEl.style.boxShadow = 'inset 0 0 10px rgba(0,0,0,0.8), 0 0 0 1px #000';
    if(enLabelEl) enLabelEl.textContent = '⚡ENERGY';
  }
  // (puzzle progress already updated in the block above)
  // Level completion timer
  if(bee.levelTimer !== undefined && bee.levelTimer > 0 && !lv.puzzleState.solved){
    bee.levelTimer--;
  }
}

function scorePopup(x,y,text,color){
  if(popups.length>25){var old=popups.shift();if(old&&old.active)old.destroy();}
  var t=scene.add.text(x,y-20,text,{fontSize:'10px',fill:color||'#ffd700',fontFamily:'"Press Start 2P",monospace',stroke:'#000',strokeThickness:2});
  t.setDepth(50);t.vy=-0.7-Math.random()*0.4;t.life=150+Math.floor(Math.random()*60);popups.push(t);
}

function spawnParticles(x,y,count,config){
  config=config||{};
  for(var i=0;i<count;i++){
    if(particles.length>=MAX_PARTICLES){var old=particles.shift();if(old&&old.active)old.destroy();}
    var p=scene.add.graphics();p.setDepth(config.depth||15);
    var size=2+Math.random()*3;
    p.fillStyle(config.color||0xff6600,1);p.fillRect(-size/2,-size/2,size,size);
    p.x=x;p.y=y;
    var angle=config.angle!==undefined?config.angle+(Math.random()-0.5)*(config.spread||0.5):Math.random()*Math.PI*2;
    var spd=(config.speed||3)*(0.5+Math.random()*0.5);
    p.vx=Math.cos(angle)*spd;p.vy=Math.sin(angle)*spd;
    p.life=config.life||25+Math.random()*15;p.maxLife=p.life;
    p.gravity=config.gravity||0.08;p.friction=config.friction||0.96;
    particles.push(p);
  }
}
function spawnExplosion(x,y,size){
  size=size||1;
  spawnParticles(x,y,Math.floor(8*size),{speed:5*size,life:20+size*8,gravity:0.1,friction:0.92,color:0xff6600});
  spawnParticles(x,y,Math.floor(12*size),{speed:7*size,life:15+size*6,gravity:0.15,friction:0.95,color:0xffaa00});
  spawnParticles(x,y,Math.floor(4*size),{angle:-Math.PI/2,spread:1.5,speed:2*size,life:30+size*10,gravity:-0.05,friction:0.97,color:0x555555});
  shakeIntensity=Math.max(shakeIntensity,8*size);
  hitStop=Math.floor(3*size);
  triggerFlash(255,100,0,0.6*size);
}
function triggerFlash(r,g,b,intensity){
  cam.flashR=r;cam.flashG=g;cam.flashB=b;cam.flashIntensity=intensity;
}
function updateParticles(){
  for(var i=particles.length-1;i>=0;i--){
    var p=particles[i];if(!p||!p.active){particles.splice(i,1);continue;}
    p.x+=p.vx||0;p.y+=p.vy||0;p.vy+=p.gravity||0;p.vx*=p.friction||0.96;p.vy*=p.friction||0.96;
    p.life--;var ratio=p.life/p.maxLife;p.setAlpha(ratio);p.setScale(ratio);
    if(p.life<=0){p.destroy();particles.splice(i,1);}
  }
}

var powerUps=[];
function spawnPowerUp(x,y){
  var types=['pw','hp','en','sh'];
  var t=types[Math.floor(Math.random()*types.length)];
  var g=scene.add.graphics();g.x=x;g.y=y;g.setDepth(8);g.setVisible(true);
  g.lineStyle(2,t==='pw'?0x00ffcc:t==='hp'?0xff4444:t==='en'?0x0088ff:0x8888ff);
  g.strokeCircle(0,0,10);
  g.lineStyle(1,0xffffff,0.6);
  if(t==='pw'){g.moveTo(-5,-5);g.lineTo(5,5);g.moveTo(5,-5);g.lineTo(-5,5);}
  else if(t==='hp'){g.moveTo(0,-6);g.lineTo(0,6);}
  else if(t==='en'){g.moveTo(0,-6);g.lineTo(0,0);g.lineTo(4,4);}
  else{g.strokeRect(-5,-5,10,10);}
  g.t=t;g.life=180;g.pulse=0;g.alive=true;
  powerUps.push(g);
}
function updatePowerUps(){
  for(var i=powerUps.length-1;i>=0;i--){
    var p=powerUps[i];if(!p||!p.alive){powerUps.splice(i,1);continue;}
    p.pulse+=0.15;p.y+=Math.sin(p.pulse)*0.3;
    p.life--;var a=p.life/180;
    p.setAlpha(a*0.5+a*0.5*Math.sin(p.pulse*2));
    if(p.life<=0){p.destroy();powerUps.splice(i,1);continue;}
    if(Math.abs(p.x-bee.x)<22&&Math.abs(p.y-bee.y)<22){
      if(p.t==='pw'){bee.pw=Math.min(bee.pwMax,bee.pw+1);scorePopup(p.x,p.y,'PW+','#0ff');sfx('levelup');}
      else if(p.t==='hp'){bee.hp=Math.min(bee.mhp,bee.hp+30);scorePopup(p.x,p.y,'+30HP','#f44');sfx('pol');}
      else if(p.t==='en'){bee.e=Math.min(bee.me,bee.e+40);scorePopup(p.x,p.y,'+40EN','#0af');sfx('pol');}
      else if(p.t==='sh'){bee.sh=Math.min(bee.msh,bee.sh+20);scorePopup(p.x,p.y,'+20SH','#88f');sfx('shield');}
      p.destroy();p.alive=false;powerUps.splice(i,1);continue;
    }
  }
}

function isColliding(x1,y1,w1,h1,x2,y2,w2,h2){
  return x1<x2+w2&&x1+w1>x2&&y1<y2+h2&&y1+h1>y2;
}

function checkObstacleCollision(nx,ny){
  for(var i=0;i<obs.length;i++){
    var o=obs[i];
    if(!o.active)continue;
    if(isColliding(nx-10,ny-10,20,20,o.x-o.w/2,o.y-o.h/2,o.w,o.h))return true;
  }
  return false;
}

function drawBackground(){
  if(!bgGraphics) {
    bgGraphics=scene.add.graphics();
    bgGraphics.setDepth(0);
  }
  bgGraphics.clear();
  var bg=lv.bg||'meadow';
  var cx=bee.x;
  var cw=lv.w, ch=lv.h;
  
  if(bg==='meadow'){
    // Sky gradient — vibrant dawn with purple-to-orange
    var skyGrad = bgGraphics.createLinearGradient ? null : null;
    bgGraphics.fillGradientStyle(0x0f1538, 0x0f1538, 0xd45200, 0xd45200, 1, 1, 1, 1);
    bgGraphics.fillRect(scene.cameras.main.scrollX, scene.cameras.main.scrollY, 960, 540);
    
    // Distant mountains (parallax layer 4 — slowest)
    var x4 = -cx * 0.05;
    bgGraphics.fillStyle(0x6a3030, 0.25);
    for(var i=-2; i<30; i++) {
      var px = i * 140 + ((x4 % 140) + 140) % 140;
      var h = 80 + Math.sin(i * 2.7) * 40 + Math.sin(i * 1.3) * 25;
      bgGraphics.fillTriangle(px - 60, ch * 0.65, px, ch * 0.65 - h, px + 60, ch * 0.65);
    }
    
    // Mountains (parallax layer 3)
    var x3 = -cx * 0.12;
    bgGraphics.fillStyle(0x5a1a0a, 0.35);
    for(var i=-2; i<25; i++) {
      var px = i * 160 + ((x3 % 160) + 160) % 160;
      var h = 100 + Math.sin(i * 3.1) * 50 + Math.sin(i * 1.7) * 20;
      bgGraphics.fillTriangle(px - 80, ch * 0.68, px, ch * 0.68 - h, px + 80, ch * 0.68);
    }
    
    // Hills (parallax layer 2)
    var x2 = -cx * 0.25;
    bgGraphics.fillStyle(0x1a5a0a, 0.5);
    for(var i=-2; i<20; i++) {
      var px = i * 200 + ((x2 % 200) + 200) % 200;
      bgGraphics.fillCircle(px, ch * 0.72, 120 + Math.sin(i * 2.3) * 30);
      bgGraphics.fillRect(px - 120, ch * 0.72, 240, ch * 0.28);
    }
    
    // Ground foliage (parallax layer 1 — fastest)
    var x1 = -cx * 0.45;
    bgGraphics.fillStyle(0x0c3d0c, 0.7);
    for(var i=-2; i<15; i++) {
      var px = i * 280 + ((x1 % 280) + 280) % 280;
      bgGraphics.fillCircle(px, ch * 0.68, 70 + Math.sin(i * 1.9) * 20);
    }
    
    // Distant sun (animated elements handled by updateBackgroundAnim)
    var sunX = 700 - cx * 0.03;
    bgGraphics.fillStyle(0xff6600, 0.2);
    bgGraphics.fillCircle(sunX, 80, 90);
    bgGraphics.fillStyle(0xffaa00, 0.5);
    bgGraphics.fillCircle(sunX, 80, 55);
    bgGraphics.fillStyle(0xffeecc, 0.85);
    bgGraphics.fillCircle(sunX, 80, 30);
  }
  else if(bg==='forest'){
    // Deep night forest
    bgGraphics.fillGradientStyle(0x020210, 0x020210, 0x0a0830, 0x0a0830, 1, 1, 1, 1);
    bgGraphics.fillRect(scene.cameras.main.scrollX, scene.cameras.main.scrollY, 960, 540);
    
    // Moon (animated stars handled by updateBackgroundAnim)
    var moonX = 300 - cx * 0.02;
    bgGraphics.fillStyle(0x6699ff, 0.15);
    bgGraphics.fillCircle(moonX, 70, 70);
    bgGraphics.fillStyle(0xccddff, 0.85);
    bgGraphics.fillCircle(moonX, 70, 35);
    
    // Back trees (parallax slow)
    var x3 = -cx * 0.08;
    bgGraphics.fillStyle(0x0a0a1e, 0.4);
    for(var i=-2; i<25; i++) {
      var px = i * 130 + ((x3 % 130) + 130) % 130;
      var tw = 30 + Math.sin(i*2.1)*15;
      bgGraphics.fillTriangle(px - tw, ch*0.6, px, ch*0.25 + Math.sin(i)*15, px + tw, ch*0.6);
      bgGraphics.fillRect(px - 3, ch*0.6, 6, ch*0.1);
    }
    
    // Mid trees
    var x2 = -cx * 0.2;
    bgGraphics.fillStyle(0x0e1528, 0.6);
    for(var i=-2; i<18; i++) {
      var px = i * 180 + ((x2 % 180) + 180) % 180;
      var tw = 40 + Math.sin(i*1.7)*20;
      bgGraphics.fillTriangle(px - tw, ch*0.65, px, ch*0.32 + Math.sin(i*1.3)*12, px + tw, ch*0.65);
    }
    
    // Near trees (big, dark silhouettes)
    var x1 = -cx * 0.5;
    bgGraphics.fillStyle(0x051015, 0.85);
    for(var i=-2; i<12; i++) {
      var px = i * 260 + ((x1 % 260) + 260) % 260;
      bgGraphics.fillTriangle(px - 80, ch*0.75, px, ch*0.32, px + 80, ch*0.75);
      bgGraphics.fillRect(px - 5, ch*0.75, 10, ch*0.25);
    }
    
    // Glowing fireflies / spores
    for(var ff=0; ff<12; ff++) {
      var ffx = (ff * 290 + frame * 0.6 + Math.sin(frame * 0.01 + ff) * 50) % cw;
      var ffy = ch * 0.3 + Math.sin(frame * 0.04 + ff * 1.7) * 100;
      var ffg = 0.3 + Math.sin(frame * 0.08 + ff) * 0.3;
      bgGraphics.fillStyle(0x88ff00, ffg);
      bgGraphics.fillCircle(ffx, ffy, 2);
    }
  }
  else if(bg==='cave'){
    // Pitch black cave with lava glow
    bgGraphics.fillStyle(0x020205, 1);
    bgGraphics.fillRect(scene.cameras.main.scrollX, scene.cameras.main.scrollY, 960, 540);
    
    // Lava base color (animated lava handled by updateBackgroundAnim)
    bgGraphics.fillStyle(0x1a0a05, 0.4);
    bgGraphics.fillRect(0, ch - 35, cw, 35);
    
    // Stalactites from ceiling
    var x2 = -cx * 0.2;
    bgGraphics.fillStyle(0x0e0e12, 0.85);
    for(var i=-2; i<20; i++) {
      var px = i * 140 + ((x2 % 140) + 140) % 140;
      var sh = 20 + Math.sin(i*3.7)*15 + Math.sin(i*1.3)*10;
      bgGraphics.beginPath();
      bgGraphics.moveTo(px - 15, 0);
      bgGraphics.lineTo(px, sh);
      bgGraphics.lineTo(px + 15, 0);
      bgGraphics.closePath(); bgGraphics.fill();
    }
    
    // Crystal formations (static, decorative — animated glow in updateBackgroundAnim)
    var x1 = -cx * 0.4;
    for(var ci=0; ci<15; ci++) {
      var px = ci * 200 + ((x1 % 200) + 200) % 200;
      var py = ch * 0.5 + Math.sin(ci*2.3) * 60;
      bgGraphics.fillStyle([0x003333, 0x330033, 0x003366][ci%3], 0.4);
      bgGraphics.beginPath();
      var cSize = 6 + Math.sin(ci*1.7)*3;
      bgGraphics.moveTo(px, py - cSize*2);
      bgGraphics.lineTo(px + cSize, py + cSize);
      bgGraphics.lineTo(px - cSize, py + cSize);
      bgGraphics.closePath(); bgGraphics.fill();
    }
  }
  else if(bg==='canyon'){
    // Desert canyon at sunset
    bgGraphics.fillGradientStyle(0x2a0a0a, 0x2a0a0a, 0xd4622a, 0xd4622a, 1, 1, 1, 1);
    bgGraphics.fillRect(scene.cameras.main.scrollX, scene.cameras.main.scrollY, 960, 540);
    
    // Sun
    var sunX = 800 - cx * 0.04;
    bgGraphics.fillStyle(0xcc2200, 0.3);
    bgGraphics.fillCircle(sunX, 110, 100);
    bgGraphics.fillStyle(0xff6600, 0.6);
    bgGraphics.fillCircle(sunX, 110, 65);
    bgGraphics.fillStyle(0xffcc00, 0.9);
    bgGraphics.fillCircle(sunX, 110, 45);
    
    // Far mesas
    var x3 = -cx * 0.06;
    bgGraphics.fillStyle(0x6a2010, 0.3);
    for(var i=-2; i<20; i++) {
      var px = i * 160 + ((x3 % 160) + 160) % 160;
      bgGraphics.fillRect(px - 40, ch * 0.5, 80, ch * 0.5);
      bgGraphics.fillRect(px - 50, ch * 0.48, 100, 10);
    }
    
    // Mid cliffs
    var x2 = -cx * 0.15;
    bgGraphics.fillStyle(0x8a3010, 0.5);
    for(var i=-2; i<15; i++) {
      var px = i * 220 + ((x2 % 220) + 220) % 220;
      bgGraphics.fillRect(px - 40, ch * 0.55, 80, ch * 0.45);
      bgGraphics.fillCircle(px, ch * 0.55, 50);
    }
    
    // Near canyon walls
    var x1 = -cx * 0.35;
    bgGraphics.fillStyle(0x7a2a10, 0.75);
    for(var i=-2; i<10; i++) {
      var px = i * 320 + ((x1 % 320) + 320) % 320;
      bgGraphics.fillRect(px - 30, ch * 0.58, 60, ch * 0.42);
      bgGraphics.fillTriangle(px - 50, ch * 0.58, px, ch * 0.42, px + 50, ch * 0.58);
    }
    
    // Tumbleweed and heat shimmer handled by updateBackgroundAnim
  }
  else if(bg==='garden'){
    // Final boss stage: ethereal twilight garden
    bgGraphics.fillGradientStyle(0x1a0a2a, 0x1a0a2a, 0x8a4488, 0x8a4488, 1, 1, 1, 1);
    bgGraphics.fillRect(scene.cameras.main.scrollX, scene.cameras.main.scrollY, 960, 540);
    
    // Aurora borealis handled by updateBackgroundAnim
    
    // Distant pillars
    var x2 = -cx * 0.1;
    bgGraphics.fillStyle(0x22113a, 0.4);
    for(var i=-2; i<15; i++) {
      var px = i * 200 + ((x2 % 200) + 200) % 200;
      bgGraphics.fillRect(px + 30, ch*0.3, 30, ch*0.7);
      bgGraphics.fillRect(px + 40, ch*0.25, 10, 15);
    }
    
    // Mid gardens (hedges)
    var x1 = -cx * 0.3;
    bgGraphics.fillStyle(0x1a0a3a, 0.6);
    for(var i=-2; i<12; i++) {
      var px = i * 280 + ((x1 % 280) + 280) % 280;
      bgGraphics.fillCircle(px, ch*0.65, 70 + Math.sin(i*1.7)*20);
      bgGraphics.fillRect(px - 70, ch*0.65, 140, ch*0.35);
    }
    
    // Floating magical light orbs and falling petals handled by updateBackgroundAnim
  }
}

function drawGround(){
  if(!groundGraphics)groundGraphics=scene.add.graphics();
  groundGraphics.clear();
  var bg=lv.bg||'meadow';
  var gc1,gc2,gc3,gc4;
  if(bg==='meadow'){gc1=0x07350f;gc2=0x0c4217;gc3=0x32cd32;gc4=0x55ee55;}
  else if(bg==='forest'){gc1=0x061a0c;gc2=0x0d2a15;gc3=0x00ff88;gc4=0x44ffaa;}
  else if(bg==='cave'){gc1=0x0a0a12;gc2=0x1a1a28;gc3=0xff4400;gc4=0xff6600;}
  else if(bg==='canyon'){gc1=0x3a1204;gc2=0x6a2410;gc3=0xb34d1b;gc4=0xdd8844;}
  else{gc1=0x0c031c;gc2=0x1a0a3a;gc3=0xff8bc0;gc4=0xffaadd;}    // Borde metálico base estilo arcade
  groundGraphics.fillStyle(0x222222, 1);
  groundGraphics.fillRect(0, lv.h - 24, lv.w, 24);    // Borde dorado
  groundGraphics.fillStyle(0xffd700, 1);
  groundGraphics.fillRect(0, lv.h - 24, lv.w, 3);
  // Dark ground base
  groundGraphics.fillStyle(gc1, 1);
  groundGraphics.fillRect(0, lv.h - 21, lv.w, 21);    // Textura de suelo con franjas alternadas
  for(var i=0; i<lv.w; i+=32){
    var shade = (i/32)%2===0 ? gc2 : gc1;
    groundGraphics.fillStyle(shade, 0.7);
    groundGraphics.fillRect(i, lv.h - 21, 32, 21);
    
    // Top edge highlights
    if ((i/32) % 4 === 0) {
      groundGraphics.fillStyle(gc4, 0.4);
      groundGraphics.fillRect(i, lv.h - 21, 32, 2);
    }
  }
  
  // Grass/ground top detail
  groundGraphics.fillStyle(gc3, 0.6);
  groundGraphics.fillRect(0, lv.h - 21, lv.w, 2);
  
  // Small decorative elements (flowers, rocks, grass blades)
  for(var d=0; d<lv.w; d+=60){
    var decoType = (d/60) % 3;
    if(decoType === 0){
      // Small grass
      groundGraphics.fillStyle(gc3, 0.3);
      groundGraphics.fillRect(d + 12, lv.h - 18, 1, 5);
      groundGraphics.fillRect(d + 15, lv.h - 20, 1, 7);
    } else if(decoType === 1){
      // Tiny flower dot
      groundGraphics.fillStyle(gc4, 0.4);
      groundGraphics.fillCircle(d + 25, lv.h - 16, 1.5);
      groundGraphics.fillStyle(gc3, 0.3);
      groundGraphics.fillRect(d + 24, lv.h - 14, 1, 4);
    }
  }
  
  // Lava glow is now animated in updateBackgroundAnim()
}

function updateBackgroundAnim(){
  if(!bgOverlayGraphics){
    bgOverlayGraphics = scene.add.graphics();
    bgOverlayGraphics.setDepth(0.1);
  }
  bgOverlayGraphics.clear();
  var bg = lv.bg || 'meadow';
  var cw = lv.w, ch = lv.h;
  var cx = bee.x;
  
  if(bg === 'meadow'){
    // Sun rays rotation — more dynamic
    var sunX = 700 - cx * 0.03;
    bgOverlayGraphics.lineStyle(1, 0xffaa00, 0.08);
    for(var ri=0; ri<12; ri++){
      var a = ri/12 * Math.PI*2 + frame*0.002 + Math.sin(frame*0.001)*0.2;
      bgOverlayGraphics.beginPath(); bgOverlayGraphics.moveTo(sunX, 80);
      bgOverlayGraphics.lineTo(sunX + Math.cos(a)*160 + Math.sin(frame*0.003+ri)*20, 80 + Math.sin(a)*160);
      bgOverlayGraphics.stroke();
    }
    // Animated fireflies — more and with trail effect
    for(var ff=0; ff<15; ff++) {
      var ffx = (ff * 247 + frame * 0.3 + Math.sin(frame * 0.007 + ff * 1.3) * 100) % cw;
      var ffy = ch * 0.25 + Math.sin(frame * 0.04 + ff * 2.1) * 80 + Math.sin(frame * 0.01 + ff) * 30;
      var ffg = 0.35 + Math.sin(frame * 0.08 + ff * 0.7) * 0.35;
      // Glow aura
      bgOverlayGraphics.fillStyle(0xffff88, ffg * 0.3);
      bgOverlayGraphics.fillCircle(ffx, ffy, 5);
      // Core
      bgOverlayGraphics.fillStyle(0xffff66, ffg);
      bgOverlayGraphics.fillCircle(ffx, ffy, 2);
    }
    // Floating pollen / seeds drifting in wind
    for(var sd=0; sd<10; sd++) {
      var sx = (sd * 310 + frame * 0.5 + Math.sin(sd * 2.3) * 120) % cw;
      var sy = ch * 0.45 + Math.sin(frame * 0.03 + sd * 1.7) * 100 + sd * 12;
      var sAlpha = 0.2 + Math.sin(frame * 0.05 + sd) * 0.15;
      bgOverlayGraphics.fillStyle(0xffffff, sAlpha);
      bgOverlayGraphics.fillCircle(sx, sy, 1);
    }
    // Distant butterflies (tiny fluttering dots)
    for(var bf=0; bf<4; bf++) {
      var bx = (bf * 450 + frame * 0.2 + Math.sin(bf * 1.9) * 80 + Math.sin(frame * 0.02) * 40) % cw;
      var by = ch * 0.2 + Math.sin(frame * 0.06 + bf * 2.5) * 50 + Math.sin(frame * 0.03 + bf) * 20;
      var bAlpha = 0.3 + Math.sin(frame * 0.1 + bf) * 0.2;
      bgOverlayGraphics.fillStyle(0xff88cc, bAlpha);
      bgOverlayGraphics.fillCircle(bx, by, 1.2);
      // Wing flutter
      var wingOff = Math.sin(frame * 0.15 + bf) * 2;
      bgOverlayGraphics.fillStyle(0xffaadd, bAlpha * 0.5);
      bgOverlayGraphics.fillCircle(bx + wingOff, by - 1, 0.8);
      bgOverlayGraphics.fillCircle(bx - wingOff, by + 1, 0.8);
    }
  }
  else if(bg === 'forest'){
    // Twinkling stars — more and varied colors
    for(var s=0; s<40; s++){
      var sx = (s * 131 + frame * 0.03 + Math.sin(s*3.7)*60) % 960;
      var sy = (s * 89 + Math.cos(s*2.3)*30) % 200;
      var sa = 0.2 + Math.sin(frame*0.02 + s * 0.7) * 0.5;
      var sColor = s % 5 === 0 ? 0x8888ff : (s % 5 === 2 ? 0xffaa88 : 0xffffff);
      bgOverlayGraphics.fillStyle(sColor, sa);
      bgOverlayGraphics.fillCircle(sx, sy, 0.5 + Math.abs(Math.sin(s + frame*0.01)) * 1.2);
    }
    // Volumetric moonlight rays
    var moonX = 300 - cx * 0.02;
    bgOverlayGraphics.lineStyle(2, 0x4488ff, 0.04);
    for(var mr=0; mr<8; mr++){
      var ma = mr/8 * Math.PI * 2 + frame * 0.001 + 0.5;
      var mEnd = 100 + Math.sin(frame*0.002 + mr) * 20;
      bgOverlayGraphics.beginPath();
      bgOverlayGraphics.moveTo(moonX + Math.cos(ma)*35, 70 + Math.sin(ma)*35);
      bgOverlayGraphics.lineTo(moonX + Math.cos(ma)*(35+mEnd), 70 + Math.sin(ma)*(35+mEnd));
      bgOverlayGraphics.stroke();
    }
    // Glowing fireflies / spores — more and varied
    for(var ff=0; ff<18; ff++) {
      var ffx = (ff * 247 + frame * 0.5 + Math.sin(frame * 0.008 + ff * 1.3) * 60) % cw;
      var ffy = ch * 0.2 + Math.sin(frame * 0.035 + ff * 1.7) * 120 + Math.sin(frame * 0.012 + ff) * 40;
      var ffg = 0.25 + Math.sin(frame * 0.065 + ff * 0.9) * 0.35;
      var fColor = ff % 3 === 0 ? 0x88ff00 : (ff % 3 === 1 ? 0x00ffaa : 0xaaff88);
      // Glow aura
      bgOverlayGraphics.fillStyle(fColor, ffg * 0.25);
      bgOverlayGraphics.fillCircle(ffx, ffy, 4);
      bgOverlayGraphics.fillStyle(fColor, ffg);
      bgOverlayGraphics.fillCircle(ffx, ffy, 1.5);
    }
    // Fog/mist wisps
    for(var fg=0; fg<6; fg++) {
      var fgx = (fg * 350 + frame * 0.15 + Math.sin(fg * 1.1) * 80) % cw;
      var fgy = ch * 0.55 + Math.sin(frame * 0.01 + fg * 1.3) * 40;
      bgOverlayGraphics.fillStyle(0x223355, 0.08 + Math.sin(frame * 0.02 + fg) * 0.05);
      bgOverlayGraphics.fillCircle(fgx, fgy, 30 + Math.sin(fg * 0.7) * 10);
    }
    // Falling leaves
    for(var lf=0; lf<5; lf++) {
      var lfx = (lf * 270 + frame * 0.6 + Math.sin(lf * 1.3) * 100) % cw;
      var lfy = (lf * 90 + frame * 0.3 + Math.sin(frame * 0.015 + lf) * 30) % ch;
      bgOverlayGraphics.fillStyle(0x44aa44, 0.3 + Math.sin(frame * 0.04 + lf) * 0.15);
      bgOverlayGraphics.fillEllipse(lfx, lfy, 4, 2);
    }
  }
  else if(bg === 'cave'){
    // Lava glow pulse — more intense and varied
    var lavaGlow = 0.25 + Math.sin(frame * 0.025) * 0.2;
    bgOverlayGraphics.fillStyle(0x441100, lavaGlow);
    bgOverlayGraphics.fillRect(0, ch - 90, cw, 90);
    
    // Lava surface with waves
    bgOverlayGraphics.fillStyle(0xff3300, 0.6);
    bgOverlayGraphics.fillRect(0, ch - 35, cw, 10);
    bgOverlayGraphics.fillStyle(0xffaa00, 0.4);
    bgOverlayGraphics.fillRect(0, ch - 32, cw, 4);
    for(var lx=0; lx<cw; lx+=12){
      var lh = Math.sin(frame * 0.06 + lx * 0.12) * 3 + Math.sin(frame * 0.04 + lx * 0.05) * 2;
      bgOverlayGraphics.fillStyle(0xffcc00, 0.5);
      bgOverlayGraphics.fillRect(lx, ch - 35 + lh, 12, 3);
      // Lava bubble pop
      if(Math.sin(frame * 0.08 + lx * 0.3) > 0.85 && Math.random() < 0.01) {
        bgOverlayGraphics.fillStyle(0xffaa00, 0.6);
        bgOverlayGraphics.fillCircle(lx + 6, ch - 38 + lh, 2);
      }
    }
    // Floating embers — more and rising
    for(var em=0; em<25; em++) {
      var ex = (em * 145 + frame * 0.4 + Math.sin(em * 2.1) * 70) % cw;
      var ey = (ch - 35) - (em * 25 + frame * 0.3 + Math.sin(frame * 0.015 + em) * 50) % (ch - 80);
      var eBright = 0.3 + Math.sin(frame * 0.05 + em * 1.3) * 0.5;
      // Ember trail
      bgOverlayGraphics.fillStyle(0xff8800, eBright * 0.2);
      bgOverlayGraphics.fillCircle(ex, ey + 3, 2);
      // Ember core
      bgOverlayGraphics.fillStyle(0xff6600, eBright);
      bgOverlayGraphics.fillCircle(ex, ey, 1.5 + Math.sin(em + frame * 0.03) * 0.5);
    }
    // Crystal glow — more colorful with aura
    for(var ci=0; ci<15; ci++) {
      var px = ci * 200 + ((-cx * 0.4) % 200 + 200) % 200;
      var py = ch * 0.45 + Math.sin(ci*2.3) * 70;
      var cColor = [0x00ffcc, 0xff00ff, 0x0088ff][ci%3];
      var cGlow = 0.25 + Math.sin(frame * 0.035 + ci * 0.7) * 0.25;
      // Outer aura
      bgOverlayGraphics.fillStyle(cColor, cGlow * 0.2);
      bgOverlayGraphics.fillCircle(px, py, 8);
      // Core
      bgOverlayGraphics.fillStyle(cColor, cGlow * 0.6);
      bgOverlayGraphics.fillCircle(px, py, 3);
      // Bright center
      bgOverlayGraphics.fillStyle(0xffffff, cGlow * 0.3);
      bgOverlayGraphics.fillCircle(px, py, 1.5);
    }
    // Rising smoke columns from lava
    for(var sm=0; sm<5; sm++) {
      var smx = (sm * 350 + 100 + Math.sin(frame * 0.003 + sm) * 80) % cw;
      var smy = ch - 35 - (frame * 0.2 + sm * 50) % (ch * 0.6);
      var smAlpha = 0.06 + Math.sin(frame * 0.02 + sm * 0.5) * 0.04;
      bgOverlayGraphics.fillStyle(0x332211, smAlpha);
      bgOverlayGraphics.fillCircle(smx, smy, 6 + Math.sin(frame * 0.01 + sm) * 2);
    }
  }
  else if(bg === 'canyon'){
    // Heat shimmer — more particles
    for(var h=0; h<15; h++) {
      var hx = (h * 280 + frame * 0.5 + Math.sin(h * 1.3) * 100) % cw;
      var hy = ch * 0.2 + Math.sin(frame * 0.025 + h * 2.1) * 80 + Math.sin(frame * 0.01 + h) * 30;
      var hAlpha = 0.12 + Math.sin(frame * 0.045 + h * 0.8) * 0.1;
      var hSize = 1 + Math.sin(h * 0.5 + frame * 0.02) * 0.5;
      bgOverlayGraphics.fillStyle(0xffaa44, hAlpha);
      bgOverlayGraphics.fillCircle(hx, hy, hSize);
    }
    // Sun glow at horizon
    var sunX = 800 - cx * 0.04;
    bgOverlayGraphics.fillStyle(0xff6600, 0.08 + Math.sin(frame * 0.02) * 0.04);
    bgOverlayGraphics.fillCircle(sunX, 110, 120);
    
    // Tumbleweed — animated with bounce
    var twX = (frame * 0.7) % cw;
    var twY = ch * 0.6 + Math.sin(frame * 0.04) * 30 + Math.abs(Math.sin(frame * 0.08)) * 15;
    bgOverlayGraphics.fillStyle(0xcc8844, 0.5);
    bgOverlayGraphics.fillCircle(twX, twY, 7);
    bgOverlayGraphics.fillStyle(0xaa6622, 0.35);
    bgOverlayGraphics.fillCircle(twX-3, twY-2, 4);
    bgOverlayGraphics.fillCircle(twX+5, twY+1, 3);
    
    // Sand particles blowing across
    for(var sd=0; sd<20; sd++) {
      var sdx = (sd * 180 + frame * 0.8 + Math.sin(sd * 1.7) * 80) % cw;
      var sdy = ch * 0.3 + Math.sin(sd * 2.3 + frame * 0.01) * 150;
      var sdAlpha = 0.1 + Math.sin(frame * 0.03 + sd * 0.6) * 0.1;
      bgOverlayGraphics.fillStyle(0xcc9944, sdAlpha);
      bgOverlayGraphics.fillRect(sdx, sdy, 1.5, 1);
    }
    // Distant vulture silhouettes
    for(var vt=0; vt<2; vt++) {
      var vx = (vt * 550 + frame * 0.1 + Math.sin(vt * 1.3) * 60) % cw;
      var vy = 50 + Math.sin(frame * 0.015 + vt * 2.1) * 20;
      bgOverlayGraphics.fillStyle(0x1a0a05, 0.4);
      bgOverlayGraphics.fillEllipse(vx - 4, vy, 4, 2);
      bgOverlayGraphics.fillEllipse(vx + 4, vy, 4, 2);
      bgOverlayGraphics.fillRect(vx - 1, vy - 2, 2, 4);
    }
  }
  else if(bg === 'garden'){
    // Aurora borealis — enhanced colors and movement
    for(var a=0; a<6; a++){
      var ax = (a * 180 - cx * 0.025) % 960;
      if(ax < 0) ax += 960;
      var aColor = [0x00ff88, 0xff00ff, 0x4488ff, 0xff4488, 0x88ff00, 0xffaa00][a];
      var aAlpha = 0.06 + Math.sin(frame * 0.008 + a * 1.5 + Math.sin(frame * 0.003)) * 0.05;
      bgOverlayGraphics.fillStyle(aColor, aAlpha);
      bgOverlayGraphics.beginPath();
      for(var ai=0; ai<24; ai+=2){
        var apx = ax + ai * 22 + Math.sin(frame * 0.005 + a * 0.7) * 15;
        var apy = 30 + Math.sin(frame * 0.007 + a + ai * 0.25 + Math.sin(frame * 0.004)) * 50 + ai * 3;
        if(ai === 0) bgOverlayGraphics.moveTo(apx, apy);
        else bgOverlayGraphics.lineTo(apx, apy);
      }
      bgOverlayGraphics.lineTo(ax + 280, 0); bgOverlayGraphics.lineTo(ax, 0);
      bgOverlayGraphics.closePath(); bgOverlayGraphics.fill();
    }
    // Floating magical orbs — more and with sparkle trails
    for(var o=0; o<20; o++) {
      var ox = (o * 210 + frame * 0.15 + Math.sin(o * 1.7 + frame * 0.005) * 80) % cw;
      var oy = ch * 0.15 + Math.sin(frame * 0.02 + o * 2.3) * 100 + Math.sin(frame * 0.008 + o) * 40;
      var oGlow = 0.3 + Math.sin(frame * 0.05 + o * 0.8) * 0.35;
      var oColor = [0xff88cc, 0x88ffcc, 0xccccff, 0xffcc88, 0x88ccff][o%5];
      // Outer glow
      bgOverlayGraphics.fillStyle(oColor, oGlow * 0.3);
      bgOverlayGraphics.fillCircle(ox, oy, 7 + Math.sin(o)*2);
      // Inner glow
      bgOverlayGraphics.fillStyle(oColor, oGlow * 0.6);
      bgOverlayGraphics.fillCircle(ox, oy, 3 + Math.sin(o)*1);
      // Bright core
      bgOverlayGraphics.fillStyle(0xffffff, oGlow * 0.4);
      bgOverlayGraphics.fillCircle(ox, oy, 1.5);
      // Sparkle trail
      for(var st=0; st<2; st++) {
        var stx = ox + (Math.random()-0.5)*15;
        var sty = oy + (Math.random()-0.5)*10;
        bgOverlayGraphics.fillStyle(oColor, oGlow * 0.15);
        bgOverlayGraphics.fillCircle(stx, sty, 1);
      }
    }
    // Falling petals — more and with rotation
    for(var p=0; p<12; p++) {
      var ppx = (p * 280 + frame * 0.5 + Math.sin(p * 2.1) * 80 + Math.sin(frame * 0.01 + p) * 40) % cw;
      var ppy = (p * 70 + frame * 0.3 + Math.sin(frame * 0.015 + p * 0.7) * 30) % ch;
      var pRot = Math.sin(frame * 0.04 + p) * 0.5;
      bgOverlayGraphics.fillStyle(0xff8bc0, 0.45);
      // Petal with rotation effect
      bgOverlayGraphics.fillEllipse(ppx + pRot * 2, ppy, 3 + Math.sin(p)*0.5, 1.5);
      // Tiny glow
      bgOverlayGraphics.fillStyle(0xffaadd, 0.15);
      bgOverlayGraphics.fillCircle(ppx, ppy, 3);
    }
    // Glowing runes on the ground
    for(var rn=0; rn<8; rn++) {
      var rx = (rn * 350 + 100) % cw;
      var ry = ch * 0.75 + Math.sin(frame * 0.02 + rn * 1.3) * 5;
      var rAlpha = 0.2 + Math.sin(frame * 0.04 + rn * 0.7) * 0.15;
      var rColor = [0x8844ff, 0xff4488, 0x44ff88][rn%3];
      bgOverlayGraphics.fillStyle(rColor, rAlpha);
      bgOverlayGraphics.fillRect(rx, ry, 8, 2);
      bgOverlayGraphics.fillRect(rx + 2, ry - 2, 4, 6);
    }
  }
}

function spawnEnemy(){
  var eTypes=lv.types||['wasp'];
  if(eTypes.length===0) return;
  var etype=eTypes[Math.floor(Math.random()*eTypes.length)];
  // Spawnear desde bordes aleatorios
  var dir=Math.random();
  var ex,ey;
  if(dir<0.4){ // izquierda o derecha
    var side=Math.random()<0.5?'left':'right';
    ex=side==='left'?-20:lv.w+20;
    ey=40+Math.random()*(lv.h-120);
  }else if(dir<0.7){ // arriba
    ex=50+Math.random()*(lv.w-100);
    ey=-20;
  }else{ // abajo
    ex=50+Math.random()*(lv.w-100);
    ey=lv.h+20;
  }
  var e=scene.add.image(ex,ey,etype);e.setDepth(4);
  scene.physics.add.existing(e);
  e.body.setMaxVelocity(240);
  var sBonus=1+(stage-1)*0.35+Math.floor(frame/1800)*0.08; // dificultad sube con el tiempo
  e.hp=Math.floor((etype==='hornet'?14+stage*5:etype==='spider'?12+stage*4:etype==='mantis'?20+stage*6:8+stage*2)*sBonus);
  e.mhp=e.hp;
  e.dmg=Math.floor((etype==='hornet'?16+stage*3:etype==='spider'?14+stage*2:etype==='mantis'?26+stage*4:10+stage*2)*sBonus);
  e.spd=Math.floor((etype==='hornet'?120+stage*15:etype==='spider'?85+stage*8:etype==='mantis'?110+stage*12:95+stage*8)*sBonus);
  e.wa=Math.random()*Math.PI*2;e.stT=20+Math.random()*30;e.etype=etype;e.size=etype==='mantis'?24:etype==='hornet'?20:etype==='spider'?18:16;
  // ALL enemies can attack! Set shoot timer
  e.shootTimer = 40 + Math.floor(Math.random() * 25) - stage * 2;
  if(e.shootTimer < 25) e.shootTimer = 25;
  e.lastDirX = 0; e.lastDirY = 0;
  ens.push(e);
}

function doPatrolSpawn(){
  if(!bee||!ens)return;
  if(!lv.types||lv.types.length===0)return;
  var count=1+Math.floor(Math.random()*2);
  for(var i=0;i<count;i++){
    var side=Math.random()<0.5?'left':'right';
    var ex=side==='left'?-20:lv.w+20;
    var ey=40+Math.random()*(lv.h-120);
    if(!lv.types)continue;
    var etype=lv.types[Math.floor(Math.random()*lv.types.length)];
    var e=scene.add.image(ex,ey,etype);e.setDepth(4);
    scene.physics.add.existing(e);
    e.body.setMaxVelocity(320);
    var sBonus=1+(stage-1)*0.4;
    e.hp=Math.floor((etype==='hornet'?14+stage*8:etype==='spider'?12+stage*6:etype==='mantis'?20+stage*10:8+stage*3)*sBonus);
    e.mhp=e.hp;
    e.dmg=Math.floor((etype==='hornet'?16+stage*6:etype==='spider'?14+stage*4:etype==='mantis'?26+stage*8:10+stage*3)*sBonus);
    e.spd=Math.floor((etype==='hornet'?120+stage*20:etype==='spider'?85+stage*15:etype==='mantis'?110+stage*18:95+stage*12)*sBonus);
    e.wa=Math.random()*Math.PI*2;e.stT=20+Math.random()*30;e.etype=etype;e.size=etype==='mantis'?24:etype==='hornet'?20:etype==='spider'?18:16;
    e.shootTimer = 40 + Math.floor(Math.random() * 20) - stage * 2;
    if(e.shootTimer < 25) e.shootTimer = 25;
    e.lastDirX = 0; e.lastDirY = 0;
    ens.push(e);
  }
}

function initLevel(){
  bgGraphics=null;groundGraphics=null;bgOverlayGraphics=null;
  ens.forEach(function(e){if(e&&e.active)e.destroy();});
  pol.forEach(function(p){if(p&&p.active)p.destroy();});
  bs.forEach(function(b){if(b&&b.active)b.destroy();});
  es.forEach(function(e){if(e&&e.active)e.destroy();});
  obs.forEach(function(o){if(o&&o.active)o.destroy();});
  clouds.forEach(function(c){if(c&&c.active)c.destroy();});
  popups.forEach(function(t){if(t&&t.active)t.destroy();});
  if(bossSprite&&bossSprite.active)bossSprite.destroy();
  if(hive&&hive.active)hive.destroy();
  if(handSprite&&handSprite.active)handSprite.destroy();
  puzzleElements.forEach(function(p){if(p&&p.active)p.destroy();});
  gateSegments.forEach(function(g){if(g&&g.active)g.destroy();});
  ens=[];pol=[];bs=[];es=[];obs=[];bossSprite=null;bossSpawned=false;handSprite=null;clouds=[];popups=[];powerUps.forEach(function(p){if(p)p.destroy();});powerUps=[];puzzleElements=[];gateSegments=[];gateProgress=-1;
  collectedPol=0;handActive=false;handTimer=0;handState=0;enemySpawned=0;bee.stageAdvancing=false;bee.dead=false;if(scene){scene.spawnTimer=0;scene.patrolTimer=0;}
  lv=levels[stage-1];totalPol=lv.pl;
  scene.cameras.main.setBounds(0,0,lv.w,lv.h);
  scene.cameras.main.centerOn(100,lv.h-100);
  bee.hp=bee.mhp;bee.e=bee.me;bee.sh=bee.msh;bee.xp=0;bee.inv=0;bee.x=80;bee.y=lv.h-80;bee.carrying=0;bee.shield=false;bee.sD=0;bee.stD=0;bee.pw=1;
  beeSprite.setPosition(bee.x,bee.y);
  drawBackground();drawGround();
  hive=scene.add.image(lv.hx,lv.h-35,lv.ht||'hive');hive.setDepth(1);
  scene.physics.add.existing(hive,true);
  
  // === COLMENA SIGN ===
  // Floating glow text above the hive
  var colmenaText = scene.add.text(lv.hx, lv.h - 75, 'HIVE', {
    fontSize: '10px',
    fill: '#ffd700',
    fontFamily: '"Press Start 2P", monospace',
    stroke: '#000000',
    strokeThickness: 3,
    shadow: {
      offsetX: 0, offsetY: 0,
      color: '#ffd700',
      blur: 12,
      fill: true
    }
  });
  colmenaText.setOrigin(0.5, 0.5);
  colmenaText.setDepth(1.5);
  colmenaText.pulseOffset = Math.random() * Math.PI * 2;
  // Store reference for animation in update
  hive.colmenaLabel = colmenaText;
  var movingCount = Math.floor(lv.obstacles * 0.2); // 20% of obstacles move
  for(var i=0;i<lv.obstacles;i++){
    var ox=100+Math.random()*(lv.w-200),oy=40+Math.random()*(lv.h-150);
    if(Math.abs(ox-80)<80&&Math.abs(oy-(lv.h-80))<80)continue;
    if(Math.abs(ox-lv.hx)<100&&Math.abs(oy-(lv.h-35))<100)continue;
    var types=['rock','tree','bush','flower'];
    if(lv.bg==='cave')types=['rock','stalactite','stalactite'];
    if(lv.bg==='canyon')types=['cactus','rock','bones','cactus'];
    var tp=types[Math.floor(Math.random()*types.length)];
    var o=scene.add.image(ox,oy,tp);o.setDepth(2);
    var ow=tp==='tree'?32:tp==='cactus'?22:tp==='rock'?28:tp==='bush'?24:tp==='stalactite'?18:tp==='bones'?26:tp==='flower'?18:16;
    var oh=tp==='tree'?56:tp==='cactus'?54:tp==='rock'?22:tp==='bush'?22:tp==='stalactite'?44:tp==='bones'?14:tp==='flower'?18:16;
    o.w=ow;o.h=oh;o.type=tp;
    scene.physics.add.existing(o,true);
    // Moving obstacles (patrol horizontally)
    if(i < movingCount) {
      o.isMoving = true;
      o.moveDir = Math.random() < 0.5 ? 1 : -1;
      o.moveRange = 60 + Math.random() * 100;
      o.originX = ox;
      o.moveSpeed = 0.3 + Math.random() * 0.5;
    }
    obs.push(o);
  }
  for(i=0;i<lv.pl;i++){
    var px=100+Math.random()*(lv.w-200),py=60+Math.random()*(lv.h-180);
    for(var j=0;j<ens.length;j++){if(Math.abs(px-ens[j].x)<60&&Math.abs(py-ens[j].y)<60){px=100+Math.random()*(lv.w-200);py=60+Math.random()*(lv.h-180);j=-1;}}
    var p=scene.add.image(px,py,'pollen');p.setDepth(3);p.setAlpha(0.7+Math.random()*0.3);
    p.bobOffset=Math.random()*Math.PI*2;
    pol.push(p);
  }
  // Generar secuencia de 4 colores de polen
  pollenColorSeq = [];
  pollenColorIndex = 0;
  pollenColorCounts = [0,0,0,0];
  var NUM_PCOLORS = 4;
  if(lv.pl > 0) {
    // Tomar los primeros 4 colores y barajarlos
    var colorPool = POLLEN_COLORS.slice(0, NUM_PCOLORS);
    for(var si=colorPool.length-1; si>0; si--){
      var rj=Math.floor(Math.random()*(si+1));
      var tmp=colorPool[si];colorPool[si]=colorPool[rj];colorPool[rj]=tmp;
    }
    pollenColorSeq = colorPool;
    
    // Asignar cada polen a uno de los 4 colores (distribución uniforme)
    var assignments = [];
    for(var pi=0; pi<pol.length; pi++){
      assignments.push(pi % NUM_PCOLORS);
    }
    // Barajar asignaciones
    for(var si=assignments.length-1; si>0; si--){
      var rj=Math.floor(Math.random()*(si+1));
      var tmp=assignments[si];assignments[si]=assignments[rj];assignments[rj]=tmp;
    }
    // Aplicar colores a cada polen con textura pre-coloreada
    for(var pi=0; pi<pol.length; pi++){
      var pp=pol[pi];
      pp.colorValue = pollenColorSeq[assignments[pi]];
      pp.colorIndex = assignments[pi];
      // Usar el índice REAL en POLLEN_COLORS para elegir la textura correcta
      var texIdx = POLLEN_COLORS.indexOf(pp.colorValue);
      pp.setTexture('pollen_c' + texIdx);
      pollenColorCounts[assignments[pi]]++;
    }
  }
  if(lv.bg==='meadow'||lv.bg==='garden'){
    for(i=0;i<10;i++){var clx=Math.random()*lv.w;var cl=scene.add.image(clx,-50,'cloud');cl.setDepth(0);cl.op=0.3+Math.random()*0.4;clouds.push(cl);}
  }
  
  // === SPAWN PUZZLE GATE BARRIERS ===
  // Barriers block the path to the hive until puzzle is solved
  if(lv.puzzle && lv.puzzle.items > 0 && !lv.boss){
    var gateCount = lv.puzzle.items;
    var gateY = lv.h - 70; // Above the hive, blocks approach
    // Place gates in a row blocking the path to the hive from the left
    var isHiveRight = lv.hx > lv.w * 0.4;
    for(var gi=0; gi<gateCount; gi++){
      var offset = isHiveRight ? -(gi * 50 + 40) : (gi * 50 + 40);
      var gx = lv.hx + offset;
      if(gx < 40 || gx > lv.w - 40) continue; // Don't place off-screen
      var g = scene.add.image(gx, gateY, 'gate_seg'); g.setDepth(3);
      g.gateIndex = gi;
      g.w = 40; g.h = 80; // For collision detection
      g.type = 'gate';
      gateSegments.push(g);
      obs.push(g); // Add to obstacles so bee can't pass through!
    }
  }
  // === SPAWN PUZZLE ELEMENTS ===
  bee.puzzlePowers = bee.puzzlePowers || 0;
  lv.puzzleState = {progress:0,solved:false,items:lv.puzzle?lv.puzzle.items:0,type:lv.puzzle?lv.puzzle.type:null};
  if(lv.puzzle && lv.puzzle.type){
    var pz = lv.puzzle;
    var pzCount = pz.items;
    var pzSpacing = lv.w / (pzCount + 1);
    for(var pi=0; pi<pzCount; pi++){
      var px = pzSpacing * (pi + 1) + (Math.random()-0.5)*60;
      var py = 60 + Math.random() * (lv.h - 180);
      if(pi === 0) py = lv.h * 0.2 + Math.random() * 20;
      else if(pi === pzCount-1) py = lv.h * 0.5 + Math.random() * 30;
      else py = lv.h * 0.15 + Math.random() * (lv.h * 0.5);
      // Avoid obstacles
      for(var oj=0; oj<obs.length; oj++){
        if(Math.abs(px-obs[oj].x) < 80 && Math.abs(py-obs[oj].y) < 80){
          px = pzSpacing * (pi + 1) + (Math.random()-0.5)*80;
          py = 80 + Math.random() * (lv.h - 200);
          oj = -1;
        }
      }
      var texName = '';
      if(pz.type === 'flowers'){
        var colors = ['pflower_r','pflower_y','pflower_b'];
        texName = colors[pi % colors.length];
      } else if(pz.type === 'beacons'){
        texName = 'pbeacon';
      } else if(pz.type === 'crystals' || pz.type === 'memory'){
        texName = 'pcrystal_' + (pi % 4);
      } else if(pz.type === 'altars'){
        texName = 'paltar';
      } else if(pz.type === 'dance'){
        var arrowTex = ['parrow_u','parrow_d','parrow_l','parrow_r'];
        texName = arrowTex[pi % arrowTex.length];
      } else if(pz.type === 'key'){
        texName = 'key';
      } else if(pz.type === 'switches'){
        texName = 'switch_off';
      } else if(pz.type === 'relics'){
        texName = 'relic';
      }
      if(texName){
        var pe = scene.add.image(px, py, texName); pe.setDepth(4);
        pe.puzzleIndex = pi;
        pe.puzzleSolved = false;
        pe.pulse = Math.random() * Math.PI * 2;
        if(pz.type === 'altars') pe.hoverTime = 0;
        if(pz.type === 'dance') pe.passed = false;
        if(pz.type === 'switches') pe.hoverTime = 0;
        if(pz.type === 'memory') pe.flashState = 0;
        puzzleElements.push(pe);
      }
    }
  }

  handSprite=scene.add.image(-200,-200,'hand_f1');handSprite.setDepth(100);handSprite.setAlpha(0);
  enemiesRemaining=lv.ec;
  if(lv.boss){
    setTimeout(function(){
      var bsp=scene.add.image(lv.w/2,100,'boss_f1');bsp.setDepth(5);
      scene.physics.add.existing(bsp);
      bsp.hp=1000+stage*400;bsp.mhp=bsp.hp;bsp.t=0;bsp.ty=120;bsp.size=48;
      bossSprite=bsp;bossSpawned=true;
      scorePopup(lv.w/2,100,'BOSS!','#f00');
      sfx('wave');
    },2500);
  }
  document.getElementById('stage-text').textContent=lv.n;  
  if(lv.puzzle && lv.puzzle.type === 'key') document.getElementById('puzzle-progress').textContent = '🔑🔒';
  else if(lv.puzzle && lv.puzzle.type === 'switches') document.getElementById('puzzle-progress').textContent = '🔘0/'+lv.puzzle.items;
  else if(lv.puzzle && lv.puzzle.type === 'memory') document.getElementById('puzzle-progress').textContent = '💎R1';
  else if(lv.puzzle && lv.puzzle.type === 'relics') document.getElementById('puzzle-progress').textContent = '🏺0/'+lv.puzzle.items;
  else document.getElementById('puzzle-progress').textContent = lv.puzzle?'🔒'+lv.puzzle.items:'—';
  bee.levelTimer = 3600; // ~60 seconds per level max before hunger gets bad
  updateHUD();
}

function die(){    // MUERTE PERMANENTE: Sin energía = game over, reinicia desde nivel 1
  if(bee.dead) return;
  bee.dead = true;
  sfx('explode');sfx('wrong',0.5);if(arcadeMusic)arcadeMusic.stop();shakeIntensity=30;screenFlash=10;hitStop=8;triggerFlash(255,0,0,1.0);
  cam.zoomTarget=0.8;
  var self=scene;
  setTimeout(function(){
    try{
      arcadeMusic.stop();
      // Efecto de game over
      cam.zoomTarget=1.5;
      document.getElementById('msg').innerHTML='<span style="font-size:28px;color:#ff0000;text-shadow:0 0 30px #ff0000,0 0 60px #ff0000,4px 4px 0 #660000">GAME OVER</span><br><br>PUNTUACIÓN: '+score+'<br><br><span style="font-size:10px;color:#aaa">[PRESIONA START PARA CONTINUAR]</span>';
      document.getElementById('overlay').classList.remove('hidden');
    }catch(e){}
  },800);
}

function completePuzzle(){
  if(!lv.puzzleState || lv.puzzleState.solved) return;
  lv.puzzleState.solved = true;
  bee.puzzlePowers = (bee.puzzlePowers || 0) + 1;
  sfx('puzzle');
  triggerFlash(0,255,128,0.8);
  cam.zoomTarget = 1.1;
  shakeIntensity = 8;
  
  // Grant reward based on puzzle type
  var reward = lv.puzzle.reward || 'pw';
  var rewardText = '';
  if(reward === 'pw'){
    bee.pw = Math.min(bee.pwMax, bee.pw + 1);
    rewardText = '⚡ WEAPON +1!';
  } else if(reward === 'spread'){
    if(bee.wp < 2) bee.wp = 2;
    rewardText = '🔥 SPREAD SHOT!';
  } else if(reward === 'speed'){
    rewardText = '💨 SPEED BOOST!';
    // Speed boost handled by checking bee.puzzlePowers
  } else if(reward === 'shield'){
    bee.shield = true;
    bee.sh = bee.msh;
    rewardText = '🛡️ SHIELD UP!';
  } else if(reward === 'ultimate'){
    if(bee.wp < 3) bee.wp = 3;
    bee.pw = Math.min(bee.pwMax, bee.pw + 2);
    rewardText = '💥 ULTIMATE WEAPON!';
  }      // Explosión de partículas
  puzzleElements.forEach(function(pe){
    if(pe && pe.active){
      spawnExplosion(pe.x, pe.y, 0.8);
      pe.destroy();
    }
  });
  
  scorePopup(lv.w/2, lv.h/2 - 40, '★ PUZZLE SOLVED! ★', '#00ff88');
  scorePopup(lv.w/2, lv.h/2, rewardText, '#ffd700');
  score += 1000;
  bee.hp = Math.min(bee.mhp, bee.hp + 25);
}

function nextStage(){
  if(stage>=5){
    arcadeMusic.stop();
    document.getElementById('msg').innerHTML='<span style="font-size:24px;color:#ffd700;text-shadow:0 0 30px #ffd700,0 0 60px #ff4500,4px 4px 0 #8b0000">CONGRATULATIONS!</span><br><span style="font-size:16px;color:#00ff88;text-shadow:0 0 20px #00ff88">YOU WIN!</span><br><br>PUNTUACIÓN FINAL: '+score+'<br><br><span style="font-size:9px;color:#aaa">★ ¡HAS VENCIDO AL OSO MECÁNICO! ★</span>';
    document.getElementById('overlay').classList.remove('hidden');
  }else{
    var prevStage=stage;
    // Mostrar NIVEL SUPERADO
    document.getElementById('msg').innerHTML='<span style="font-size:22px;color:#00ff88;text-shadow:0 0 30px #00ff88,0 0 60px #00cc66,4px 4px 0 #004422">★ NIVEL SUPERADO! ★</span><br><br>PUNTUACIÓN: '+score+'<br><br><span style="font-size:9px;color:#888">Cargando siguiente nivel...</span>';
    document.getElementById('overlay').classList.remove('hidden');
    setTimeout(function(){
      stage=prevStage+1;
      arcadeMusic.updateStage();
      document.getElementById('overlay').classList.add('hidden');
      initLevel();
    },2000);
  }
}

var MainScene=new Phaser.Scene({key:'Main'});
MainScene.create=function(){
  scene=this;
  createSprites();
  beeSprite=this.add.image(100,200,'bee_f1');beeSprite.setDepth(10);beeSprite.setScale(0.82);
  this.physics.add.existing(beeSprite);
  curs=this.input.keyboard.createCursorKeys();
  keys={W:this.input.keyboard.addKey('W'),A:this.input.keyboard.addKey('A'),S:this.input.keyboard.addKey('S'),D:this.input.keyboard.addKey('D'),Z:this.input.keyboard.addKey('Z'),X:this.input.keyboard.addKey('X'),C:this.input.keyboard.addKey('C'),SHIFT:this.input.keyboard.addKey('SHIFT'),ONE:this.input.keyboard.addKey('ONE'),TWO:this.input.keyboard.addKey('TWO'),THREE:this.input.keyboard.addKey('THREE'),FOUR:this.input.keyboard.addKey('FOUR'),SPACE:this.input.keyboard.addKey('SPACE'),ENTER:this.input.keyboard.addKey('ENTER')};
  shadowGraphics = this.add.graphics();
  shadowGraphics.setDepth(2.5);
  colorIndicator = this.add.graphics();
  colorIndicator.setDepth(9);
  
  // Vignette overlay
  vignetteGraphics = this.add.graphics();
  vignetteGraphics.setDepth(95);
  vignetteGraphics.setScrollFactor(0);
  initLevel();
};
MainScene.update=function(){
  // === PAUSE TOGGLE: Enter key (before overlay check so we can unpause) ===
  if(Phaser.Input.Keyboard.JustDown(keys.ENTER)){
    if(gamePaused) {
      // Unpause
      gamePaused = false;
      document.getElementById('overlay').classList.remove('paused');
      document.getElementById('overlay').classList.add('hidden');
      document.getElementById('msg').innerHTML = '';
      return;
    } else if(document.getElementById('overlay').classList.contains('hidden')) {
      // Game is running — pause it
      gamePaused = true;
      document.getElementById('overlay').classList.add('paused');
      document.getElementById('overlay').classList.remove('hidden');
      document.getElementById('msg').innerHTML = '<span style="font-size:28px;color:#ffd700;text-shadow:0 0 30px #ffd700,0 0 60px #ff4500">⏸ PAUSED</span><br><br><span style="font-size:9px;color:#aaa">[PRESS ENTER TO CONTINUE]</span>';
      return;
    }
    // Overlay visible but game not paused (start/game-over) — do nothing, fall through to early return
  }
  if(!document.getElementById('overlay').classList.contains('hidden'))return;
  frame++;
  if(hitStop>0){hitStop--;updateParticles();return;}
  cam.zoom+=(cam.zoomTarget-cam.zoom)*0.15;
  if(Math.abs(cam.zoom-cam.zoomTarget)<0.01)cam.zoomTarget=1;
  var dx=bee.x-(bee.prevX||bee.x),dy=bee.y-(bee.prevY||bee.y);
  bee.prevX=bee.x;bee.prevY=bee.y;
  cam.offsetX=dx*6;cam.offsetY=dy*5;
  cam.targetX=bee.x+cam.offsetX;cam.targetY=bee.y-40+cam.offsetY;
  var lerp=0.12;
  cam.x+=(cam.targetX-cam.x)*lerp;cam.y+=(cam.targetY-cam.y)*lerp;
  if(cam.shakeTimer>0){
    cam.shakeTimer--;
    var si=shakeIntensity*Math.pow(0.88,cam.shakeTimer);
    cam.shakeX=(Math.random()-0.5)*si*1.8;cam.shakeY=(Math.random()-0.5)*si*1.8;cam.shakeRot=(Math.random()-0.5)*si*0.012;
  }else{cam.shakeX=0;cam.shakeY=0;cam.shakeRot=0;shakeIntensity=0;}
  scene.cameras.main.centerOn(cam.x+cam.shakeX,cam.y+cam.shakeY);
  scene.cameras.main.rotation=cam.shakeRot;
  scene.cameras.main.setZoom(cam.zoom);
  if(cam.flashIntensity>0){scene.cameras.main.flash(40,cam.flashR*cam.flashIntensity,cam.flashG*cam.flashIntensity,cam.flashB*cam.flashIntensity,false);cam.flashIntensity*=0.82;if(cam.flashIntensity<0.05)cam.flashIntensity=0;}
  if(shakeIntensity>0.5&&cam.shakeTimer<=0){scene.cameras.main.shake(16,shakeIntensity*0.002);shakeIntensity*=0.85;}
  if(screenFlash>0){screenFlash--;}
  if(keys.ONE.isDown)bee.wp=0;
  if(keys.TWO.isDown)bee.wp=1;
  if(keys.THREE.isDown)bee.wp=2;
  if(keys.FOUR.isDown)bee.wp=3;
  var mx=0,my=0;
  if(curs.left.isDown||keys.A.isDown)mx=-1;
  if(curs.right.isDown||keys.D.isDown)mx=1;
  if(curs.up.isDown||keys.W.isDown)my=-1;
  if(curs.down.isDown||keys.S.isDown)my=1;
  if(mx!==0)bee.face=mx;
  var flying=keys.SPACE.isDown&&bee.e>0;
  if(!bee.dashT) bee.dashT = 0;
  if(Phaser.Input.Keyboard.JustDown(keys.C) && bee.e >= 20 && bee.dashT <= 0){
    bee.e -= 20;
    bee.dashT = 12;
    bee.dashX = mx;
    bee.dashY = my;
    if(bee.dashX === 0 && bee.dashY === 0) {
      bee.dashX = bee.face;
    }
    sfx('laser');
  }

  var spd = flying ? 7 : 4.5;
  if(bee.slow>0) spd *= 0.45;  // Ralentizado por miel!
  if (bee.dashT > 0) {
    bee.dashT--;
    spd = 16.5;
    mx = bee.dashX;
    my = bee.dashY;
    bee.inv = 12;
    spawnParticles(bee.x - bee.face*12, bee.y + (Math.random()-0.5)*10, 2, {
      angle: bee.face > 0 ? Math.PI : 0, speed: 4, life: 10, color: 0x00ffff, depth: 8
    });
  }

  var nx=bee.x+mx*spd,ny=bee.y+my*spd;
  if(!checkObstacleCollision(nx,bee.y))bee.x=nx;
  if(!checkObstacleCollision(bee.x,ny))bee.y=ny;
  if(flying){bee.e=Math.max(0,bee.e-.6);}else{bee.e=Math.min(bee.me,bee.e+.12);}
  // Sin energía = muerte (permadeath) — drena HP más rápido
  if(bee.e <= 0) {
    if(frame % 30 === 0) sfx('energy');
    triggerFlash(255,0,0,0.4);
    if(bee.hp > 0) bee.hp -= 2 + stage * 0.8;
    if(bee.hp <= 0) {
      die();
      return;
    }
  }
  if(bee.slow>0){
    bee.slow--;
    // Golden sticky particle effect when slowed
    if(bee.slow % 8 === 0) {
      spawnParticles(bee.x + (Math.random()-0.5)*20, bee.y + (Math.random()-0.5)*20, 1, {color:0xffcc00, speed:1, life:20, gravity:-0.02, depth:9});
    }
  }
  
  // === HUNGER SYSTEM: Passive HP drain ===
  // Bee must regularly deliver pollen to the hive or its HP depletes!
  bee.hungerTimer = (bee.hungerTimer || 0) + 1;
  var hungerInterval = Math.max(25, 75 - stage * 10); // Faster drain each stage
  if(bee.hungerTimer >= hungerInterval) {
    bee.hungerTimer = 0;
    var drain = 0.8 + stage * 0.35;
    if(bee.carrying > 0) drain *= 0.3; // Carrying pollen nourishes the bee
    if(hive && hive.active && Math.abs(bee.x - lv.hx) < 200) drain *= 0.2; // Near hive = safe zone
    if(bee.shield) drain *= 0.6; // Shield also protects from hunger slightly
    bee.hp = Math.max(0, bee.hp - drain);
    // Feedback visual de hambre
    if(bee.hp < bee.mhp * 0.3 && bee.hp > 0 && bee.hungerTimer % 3 === 0) {
      var hungerMsg = bee.carrying > 0 ? '🍯 Hurry to hive!' : '🍯 HUNGRY! Find pollen!';
      if(frame % 90 === 0) scorePopup(bee.x, bee.y - 50, hungerMsg, '#ff8800');
      if(frame % 60 === 0) spawnParticles(bee.x + (Math.random()-0.5)*16, bee.y + (Math.random()-0.5)*16, 2, {color:0xff6600, speed:1.5, life:15, gravity:-0.03, depth:9});
    }
    // Advertencia de HP crítico
    if(bee.hp < bee.mhp * 0.15 && bee.hp > 0 && frame % 120 === 0) {
      scorePopup(bee.x, bee.y - 60, '⚠️ STARVING! ⚠️', '#ff0000');
      triggerFlash(255,0,0,0.4);
    }
  }
  
  if (lv.bg === 'meadow') {
    var windPush = Math.sin(frame * 0.04) * 0.65;
    bee.x += windPush;
  } else if (lv.bg === 'forest') {
    obs.forEach(function(o) {
      if (Math.abs(bee.x - o.x) < 45 && Math.abs(bee.y - o.y) < 45) {
        bee.x -= mx * spd * 0.45;
        bee.y -= my * spd * 0.45;
      }
    });
  } else if (lv.bg === 'canyon') {
    bee.y += 0.38;
  }
  
  bee.x=Math.max(15,Math.min(lv.w-15,bee.x));bee.y=Math.max(15,Math.min(lv.h-25,bee.y));
  
  var bf = 1 + Math.floor((frame / 4) % 4);
  beeSprite.setTexture('bee_f' + bf);
  
  var bobY=Math.sin(frame*0.12)*2;
  beeSprite.x=bee.x;beeSprite.y=bee.y+bobY;beeSprite.setFlipX(bee.face<0);
  
  if(shadowGraphics){
    shadowGraphics.clear();
    shadowGraphics.fillStyle(0x000000, 0.42);
    shadowGraphics.fillEllipse(bee.x, lv.h - 18, 16, 5);
    
    ens.forEach(function(e) {
      if(e.active) {
        shadowGraphics.fillStyle(0x000000, 0.38);
        shadowGraphics.fillEllipse(e.x, lv.h - 18, e.size * 0.7, 3.5);
      }
    });

    if(bossSprite && bossSprite.active) {
      shadowGraphics.fillStyle(0x000000, 0.42);
      shadowGraphics.fillEllipse(bossSprite.x, lv.h - 18, bossSprite.size * 0.7, 6);
    }
    
    if(bee.shield){
      var pulse = 0.8 + Math.sin(frame * 0.16) * 0.16;
      shadowGraphics.lineStyle(3, 0x00f3ff, pulse * 0.85);
      shadowGraphics.strokeCircle(bee.x, bee.y, 25);
      shadowGraphics.fillStyle(0x00aaff, pulse * 0.18);
      shadowGraphics.fillCircle(bee.x, bee.y, 25);
    }
    
  }
  
  // === COLOR ORDER INDICATOR above the bee ===
  // Pulsating colored arrow showing which pollen color to collect next
  if(colorIndicator){
    colorIndicator.clear();
    if(pollenColorSeq.length > 0 && pollenColorIndex < pollenColorSeq.length){
      var curCol = pollenColorSeq[pollenColorIndex];
      var colR = (curCol >> 16) & 0xff;
      var colG = (curCol >> 8) & 0xff;
      var colB = curCol & 0xff;
      var pulseCol = 0.5 + 0.5 * Math.sin(frame * 0.1);
      var arrowY = bee.y - 32 + Math.sin(frame * 0.06) * 4;
      // Outer glow aura
      colorIndicator.fillStyle(Phaser.Display.Color.GetColor(colR, colG, colB), pulseCol * 0.2);
      colorIndicator.fillCircle(bee.x, arrowY + 5, 16);
      // Downward-pointing triangle arrow
      colorIndicator.fillStyle(Phaser.Display.Color.GetColor(colR, colG, colB), pulseCol * 0.85);
      colorIndicator.beginPath();
      colorIndicator.moveTo(bee.x, arrowY + 8);
      colorIndicator.lineTo(bee.x - 8, arrowY - 3);
      colorIndicator.lineTo(bee.x + 8, arrowY - 3);
      colorIndicator.closePath();
      colorIndicator.fill();
      // Bright white core dot
      colorIndicator.fillStyle(0xffffff, pulseCol * 0.7);
      colorIndicator.fillCircle(bee.x, arrowY, 3);
      // Small text label "→" above the triangle
      colorIndicator.fillStyle(0xffffff, pulseCol * 0.5);
      colorIndicator.fillRect(bee.x - 2, arrowY - 14, 4, 4);
      colorIndicator.fillRect(bee.x + 4, arrowY - 12, 8, 2);
    }
  }

  if(bee.sh<bee.msh)bee.sh+=.2;
  // Auto-shield visual pulse
  if(bee.shield) {
    spawnParticles(bee.x + (Math.random()-0.5)*30, bee.y + (Math.random()-0.5)*30, 1, {color:0x00aaff, speed:0.5, life:12, gravity:0, depth:9});
  }
  if(Phaser.Input.Keyboard.JustDown(keys.SHIFT)&&bee.sh>0){bee.shield=!bee.shield;sfx('shield');}
  if(bee.sD>0)bee.sD--;
  if(Phaser.Input.Keyboard.JustDown(keys.Z)&&bee.sD<=0){
    sfx('sht');cam.shakeTimer=3;cam.shakeX=(Math.random()-0.5)*4;cam.shakeY=(Math.random()-0.5)*4;bee.sD=bee.wp===2?10:bee.wp===3?14:6;var d=(12+bee.lvl*3)*bee.pw;
    // Dirección de disparo: flechas UP/DOWN cambian la dirección
    var sdx = bee.face, sdy = 0;
    if(curs.up.isDown) { sdx = 0; sdy = -1; }
    else if(curs.down.isDown) { sdx = 0; sdy = 1; }
    if(bee.wp===0){
      var b=this.add.image(bee.x+sdx*16,bee.y+sdy*16,'bullet');
      b.vx=sdx*15;b.vy=sdy*15;b.dmg=d;b.setDepth(5);bs.push(b);
    }
    else if(bee.wp===1){sfx('laser');
      var b=this.add.image(bee.x+sdx*18,bee.y+sdy*18,'laser');
      b.vx=sdx*20;b.vy=sdy*20;b.dmg=d*2;b.setDepth(5);bs.push(b);
    }
    else if(bee.wp===2){sfx('missile');
      for(var i=-1;i<=1;i++){
        var spX=-sdy*i*8,spY=sdx*i*8; // perpendicular a la dirección
        var b=this.add.image(bee.x+sdx*14+spX,bee.y+sdy*14+spY,'missile');
        b.vx=sdx*13+spX*0.5;b.vy=sdy*13+spY*0.5;b.dmg=d*1.5;b.setDepth(5);bs.push(b);
      }
    }
    else if(bee.wp===3){
      for(var j=0;j<5;j++){
        var off=j-2,spX=-sdy*off*8,spY=sdx*off*8;
        var b=this.add.image(bee.x+sdx*14+spX,bee.y+sdy*14+spY,'wave');
        b.vx=sdx*(10+j*2)+spX*0.5;b.vy=sdy*(10+j*2)+spY*0.5;b.dmg=d*(1+j*.2);b.setDepth(5);bs.push(b);
      }
    }
  }
  if(bee.stD>0)bee.stD--;
  if(Phaser.Input.Keyboard.JustDown(keys.X)&&bee.stD<=0&&!flying){
    bee.stD=18;sfx('sht');cam.shakeTimer=5;cam.shakeRot=(Math.random()-0.5)*0.03;cam.zoomTarget=1.08;hitStop=3;triggerFlash(255,80,0,0.8);
    var hC=0;
    ens.forEach(function(e){if(!e.active)return;if(Math.abs(e.x-bee.x)<50&&Math.abs(e.y-bee.y)<50){e.hp-=(12+bee.lvl*2)*bee.pw;if(e.hp>0)shakeIntensity=Math.max(shakeIntensity,4);if(e.hp<=0){hC++;spawnExplosion(e.x,e.y,1.2);if(Math.random()<0.25){spawnPowerUp(e.x,e.y);}score+=e.mhp*15;bee.xp+=8;scorePopup(e.x,e.y,'+'+e.mhp*15,'#ff0');e.destroy();}}});
    if(hC>=3){cam.zoomTarget=1.15;hitStop=5;triggerFlash(255,200,0,1.0);}
  }
  if(bee.xp>=bee.xpN){bee.xp=0;bee.lvl=Math.min(5,bee.lvl+1);bee.xpN=bee.lvl*30;sfx('levelup');scorePopup(bee.x,bee.y,'LEVEL UP!','#0ff');cam.zoomTarget=1.1;}
  if(bee.inv>0)bee.inv--;
  beeSprite.setAlpha((bee.inv>0&&frame%6<3)?.4:1);
  clouds.forEach(function(cl){if(!cl.active)return;cl.y+=0.3;cl.x-=0.2;if(cl.y>lv.h+50){cl.y=-50;cl.x=Math.random()*lv.w;}cl.setAlpha(cl.op);});
  popups.forEach(function(t,i){if(!t.active)return;t.y+=t.vy;t.life--;    t.setAlpha(Math.min(1, t.life/60));if(t.life<=0)t.destroy();});
  // Spawn continuo de enemigos — 1 cada ~2-3 segundos (mucho más mesurado)
  if(!this.spawnTimer)this.spawnTimer=0;
  this.spawnTimer++;
  var maxOnScreen = Math.min(4 + Math.floor(stage/2), 8);
  var spawnInterval = Math.max(140, 220 - stage * 12);
  if(this.spawnTimer >= spawnInterval){
    this.spawnTimer = 0;
    // Contar enemigos activos en pantalla (excluir hazards ambientales)
    var activeCount = 0;
    ens.forEach(function(e){if(e.active && e.etype !== 'mine') activeCount++;});
    if(activeCount < maxOnScreen && lv.types && lv.types.length > 0){
      var count = 1; // Siempre 1 enemigo a la vez
      for(var si=0; si<count; si++){
        if(activeCount + si >= maxOnScreen) break;
        spawnEnemy();
      }
    }
  }
  // Patrullas spawn ocasional — muy reducidas
  if(!this.patrolTimer)this.patrolTimer=0;
  this.patrolTimer++;
  var patrolInterval = Math.max(700, 1000 - stage * 60);
  if(this.patrolTimer>=patrolInterval){this.patrolTimer=0;doPatrolSpawn();}
  ens.forEach(function(e){
    if(!e.active)return;
    e.wa+=.8;e.stT--;
    var dx=bee.x-e.x,dy=bee.y-e.y,d=Math.sqrt(dx*dx+dy*dy)||1;
    var facing=dx>0?1:-1;

    var ef = 1 + Math.floor((frame / 6) % 2);
    if(e.etype === 'spider') {
      ef = 1 + Math.floor((frame / 4) % 4);
    } else if(e.etype === 'thief') {
      ef = 1 + Math.floor((frame / 5) % 2);
    }
    if(scene.textures.exists(e.etype + '_f' + ef)) {
      e.setTexture(e.etype + '_f' + ef);
    }

    if (e.etype === 'spider') {
      // Spider shoots web projectiles that slow the player
      if (d < 250) {
        e.x += (dx/d)*e.spd*0.02*60; e.y += (dy/d)*e.spd*0.02*60;
        if (e.stT <= 0) {
          e.stT = 80 + Math.floor(Math.random() * 30);
          // Web projectile (slowing bullet)
          var web = scene.add.image(e.x, e.y, 'eBullet');
          web.setTint(0xaa88ff);
          web.vx = (dx/d) * 4.5; web.vy = (dy/d) * 4.5;
          web.dmg = e.dmg * 0.3; web.setDepth(4);
          web.isWeb = true; // Mark as web for slowing effect
          es.push(web);
          sfx('laser', 0.3);
        }
      } else {
        e.x += facing*e.spd*0.015; e.y += Math.sin(e.wa)*0.8;
      }
    }
    else if (e.etype === 'wasp') {
      // Wasp: Aggressive, tries to steal pollen from bee
      if (d < 260) {
        // Move towards bee faster
        e.x += (dx/d)*e.spd*0.028*60; e.y += (dy/d)*e.spd*0.028*60 + Math.sin(frame*0.18)*3;
        // STEAL POLLEN on contact!
        if (d < 22 && bee.inv <= 0 && !bee.shield && bee.carrying > 0) {
          var stolen = Math.min(bee.carrying, 1 + Math.floor(Math.random() * 2)); // Steal 1-2 pollen
          bee.carrying -= stolen;
          e.stealing = (e.stealing || 0) + stolen;
          scorePopup(e.x, e.y-20, '🌼x' + stolen + ' stolen!', '#ff4444');
          sfx('hurt', 0.5);
          bee.inv = 15;
          shakeIntensity = 6;
          // Green glow on wasp to show stolen pollen
          e.setTint(0xffcc00);
        }
        // If wasp has stolen pollen, make it try to flee
        if (e.stealing > 0) {
          // Flee from player
          e.x += (dx/d)*-e.spd*0.015; e.y += (dy/d)*-e.spd*0.015;
          // If wasp is killed, it drops pollen
        }
      } else {
        e.x += facing*e.spd*0.015; e.y += Math.sin(e.wa)*1.5;
      }
    }
    else if (e.etype === 'thief') {
      // Thief bee: extremely fast, specifically targets pollen on ground and player's carried pollen
      if (!e.targetPollen) {
        // Find nearest ground pollen — PRIORITIZE current color!
        var nearestP = null, nearestPD = 9999;
        var nearestFutureP = null, nearestFuturePD = 9999;
        pol.forEach(function(p){
          if(!p.active) return;
          var pd = Math.sqrt((p.x - e.x)*(p.x - e.x) + (p.y - e.y)*(p.y - e.y));
          // Prioritize pollen of the CURRENT color
          if(p.colorIndex === pollenColorIndex && pd < nearestPD) {
            nearestPD = pd;
            nearestP = p;
          }
          // Also track nearest non-current as fallback
          if(p.colorIndex !== pollenColorIndex && pd < nearestFuturePD) {
            nearestFuturePD = pd;
            nearestFutureP = p;
          }
        });
        // Only target current-color pollen (never future colors — prevents softlock)
        if(nearestP && nearestPD < 500) {
          e.targetPollen = nearestP;
        }
      }
      if (d < 300 && bee.carrying > 0) {
        // If player has pollen, prioritize stealing
        e.x += (dx/d)*e.spd*0.035*60; e.y += (dy/d)*e.spd*0.035*60;
        if (d < 20 && bee.inv <= 0 && !bee.shield && bee.carrying > 0) {
          var stolen = Math.min(bee.carrying, 1 + Math.floor(Math.random() * 3));
          bee.carrying -= stolen;
          e.stealing = (e.stealing || 0) + stolen;
          scorePopup(e.x, e.y-20, '🌼x' + stolen + ' taken!', '#ff00ff');
          sfx('hurt', 0.6);
          bee.inv = 20;
          shakeIntensity = 8;
          e.setTint(0xff8800);
        }
        if (e.stealing > 0) {
          // Flee with stolen pollen
          e.x += (dx/d)*-e.spd*0.02; e.y += (dy/d)*-e.spd*0.02;
        }
      } else if (e.targetPollen && e.targetPollen.active) {
        var tp = e.targetPollen;
        var tpd = Math.abs(e.x - tp.x) + Math.abs(e.y - tp.y);
        var tdx = tp.x - e.x, tdy = tp.y - e.y, td = Math.sqrt(tdx*tdx+tdy*tdy)||1;
        e.x += (tdx/td) * e.spd * 0.028; e.y += (tdy/td) * e.spd * 0.028;
        if (tpd < 25) {
          // Steal the ground pollen — ONLY if it's the current color (prevents softlock)
          if(tp.colorIndex !== undefined && tp.colorIndex >= 0 && tp.colorIndex < pollenColorCounts.length && tp.colorIndex === pollenColorIndex) {
            pollenColorCounts[tp.colorIndex]--;
            if(pollenColorCounts[tp.colorIndex] <= 0 && pollenColorIndex === tp.colorIndex) {
              pollenColorIndex++;
            }
            totalPol = Math.max(0, totalPol - 1);
            tp.destroy();
            e.stealing = (e.stealing || 0) + 1;
            e.targetPollen = null;
            scorePopup(e.x, e.y-20, '✿ stolen!', '#ff00ff');
            sfx('pol', 0.4);
            e.setTint(0xffaa00);
          } else {
            // Non-current pollen: the thief bumps into it but can't steal it (protected)
            e.targetPollen = null;
          }
        }
      } else {
        e.targetPollen = null;
        e.x += facing*e.spd*0.02; e.y += Math.sin(e.wa)*1.5;
      }
    }
    else if (e.etype === 'hornet') {
      // Hornet: Tactical - flanks player, uses spread shots, retreats at low HP
      if (d < 280) {
        if (d > 130) {
          // Orbit/flank: move perpendicular to bee
          var perpX = -dy/d, perpY = dx/d;
          e.x += perpX * e.spd * 0.01 * 60 + (dx/d) * e.spd * 0.008 * 60;
          e.y += perpY * e.spd * 0.01 * 60 + (dy/d) * e.spd * 0.008 * 60;
        }
        // Retreat when low HP
        if (e.hp < e.mhp * 0.3) {
          e.x += (dx/d)*-e.spd*0.015; e.y += (dy/d)*-e.spd*0.015;
        }
        if (e.stT <= 0) {
          e.stT = 90 + Math.floor(Math.random() * 30);
          // Fire spread of 3 bullets
          for (var bi = -1; bi <= 1; bi++) {
            var ndx = bee.x - e.x, ndy = bee.y - e.y, nd = Math.sqrt(ndx*ndx+ndy*ndy)||1;
            var angle = Math.atan2(ndy, ndx) + bi * 0.18;
            var b = scene.add.image(e.x, e.y, 'eBullet');
            b.vx = Math.cos(angle) * 6.5; b.vy = Math.sin(angle) * 6.5;
            b.dmg = e.dmg * 0.35; b.setDepth(4);
            es.push(b);
          }
          sfx('laser', 0.45);
        }
      } else {
        e.x += facing*e.spd*0.012; e.y += Math.sin(e.wa)*1.0;
      }
    }
    else if (e.etype === 'mantis') {
      // Mantis: Aggressive, dodges bullets, shoots energy waves
      if (d < 300) {
        e.x += (dx/d)*e.spd*0.022*60; e.y += (dy/d)*e.spd*0.022*60;
        
        // Dodge nearby bullets
        var bulletClose = false;
        bs.forEach(function(b) {
          if (b.active && Math.abs(b.x - e.x) < 65 && Math.abs(b.y - e.y) < 65) {
            bulletClose = true;
          }
        });
        if (bulletClose && e.stT % 30 === 0) {
          e.y += (Math.random() < 0.5 ? -50 : 50);
          e.x += (Math.random() < 0.5 ? -45 : 45);
          sfx('shield', 0.35);
        }

        if (e.stT <= 0) {
          e.stT = 45 + Math.floor(Math.random() * 10);
          var b = scene.add.image(e.x, e.y, 'wave');
          b.setTint(0x00ff88);
          b.vx = (dx/d) * 7; b.vy = (dy/d) * 7; b.dmg = e.dmg * 0.75; b.setDepth(4);
          es.push(b);
          sfx('laser', 0.5);
        }
      } else {
        e.x += facing*e.spd*0.015; e.y += Math.sin(e.wa)*1.2;
      }
    }
    else if (e.etype === 'mine') {
      // Falling stage hazard
    }

    // === UNIVERSAL ENEMY ATTACK ===
    // All enemies shoot projectiles at the bee periodically
    e.shootTimer = (e.shootTimer || 0) - 1;
    if(e.shootTimer <= 0 && d < 480 && e.etype !== 'mine') {
      e.shootTimer = 50 + Math.floor(Math.random() * 25) - stage * 2;
      if(e.shootTimer < 30) e.shootTimer = 30;
      var aSpeed = 4 + Math.random() * 2.5 + stage * 0.35;
      var aSpread = (Math.random() - 0.5) * 0.25;
      var angle = Math.atan2(bee.y - e.y, bee.x - e.x) + aSpread;
      var eb = scene.add.image(e.x, e.y, 'eBullet');
      eb.vx = Math.cos(angle) * aSpeed;
      eb.vy = Math.sin(angle) * aSpeed;
      eb.dmg = e.dmg * 0.35 + stage * 0.8;
      eb.setDepth(4);
      es.push(eb);
      // Visual muzzle flash
      spawnParticles(e.x + Math.cos(angle)*10, e.y + Math.sin(angle)*10, 2, {color:0xff6600, speed:2, life:5, gravity:0, depth:4.5, friction:0.8});
      // Audio (not too frequent)
      if(frame % 4 === 0) sfx('laser', 0.15);
      // Track direction for animation hint
      e.lastDirX = Math.cos(angle);
      e.lastDirY = Math.sin(angle);
    }

    e.x=Math.max(15,Math.min(lv.w-15,e.x));e.y=Math.max(25,Math.min(lv.h-35,e.y));
    if(bee.inv<=0&&d<e.size+8 && e.etype !== 'mine'){
      var dmgMult = bee.shield ? 0.25 : 1.0;
      bee.e=Math.max(0,bee.e-e.dmg*0.55*dmgMult);bee.hp-=e.dmg*0.15*dmgMult;bee.inv=25;sfx('hurt');shakeIntensity=10;screenFlash=3;if(bee.shield){spawnParticles(e.x,(bee.y+e.y)/2,6,{color:0x00ccff,speed:3,life:10,depth:12,gravity:0});}if(bee.e<=0)die();
    }
  },this);
  bs.forEach(function(b){
    if(!b||!b.active)return;
    b.x+=b.vx||0;b.y+=b.vy||0;
    var hit=false;
    ens.forEach(function(e){if(hit||!e.active)return;if(Math.abs(b.x-e.x)<e.size+5&&Math.abs(b.y-e.y)<e.size+5){e.hp-=b.dmg;if(e.hp>0)shakeIntensity=Math.max(shakeIntensity,4);if(e.hp<=0){sfx('explode');spawnExplosion(e.x,e.y,1.0);if(Math.random()<0.25){spawnPowerUp(e.x,e.y);}score+=e.mhp*15;bee.xp+=8;scorePopup(e.x,e.y,'+'+e.mhp*15,'#ff0');// Recover stolen pollen!
          if(e.stealing && e.stealing > 0) {
            bee.carrying += e.stealing;
            scorePopup(e.x, e.y-30, '✿ +'+e.stealing+' recovered!', '#44ff44');
            sfx('pol', 0.5);
            for(var si=0; si<e.stealing; si++) {
              spawnParticles(e.x + (Math.random()-0.5)*20, e.y + (Math.random()-0.5)*10, 3, {color:0xffd700, speed:2, life:20, gravity:-0.05, depth:8});
            }
          }
          e.destroy();sfx('hit');shakeIntensity=8;}b.destroy();hit=true;}});
    if(bossSprite&&!hit&&bossSprite.active&&Math.abs(b.x-bossSprite.x)<55&&Math.abs(b.y-bossSprite.y)<60){bossSprite.hp-=b.dmg;if(bossSprite.hp<=0){sfx('explode');score+=8000;scorePopup(bossSprite.x,bossSprite.y,'+8000','#f00');bossSprite.destroy();bossSprite=null;sfx('hit');}b.destroy();hit=true;}
    if(b.active&&(b.x<0||b.x>lv.w||b.y<0||b.y>lv.h))b.destroy();
  });
  es.forEach(function(b){
    if(!b||!b.active)return;
    b.x+=b.vx||0;b.y+=b.vy||0;
    // Honey slow effect
    if(b.isHoney) {
      b.timer = (b.timer || 0) + 1;
      b.setAlpha(Math.max(0.2, 1 - b.timer * 0.015));
      if(b.timer > 120) { b.destroy(); return; }
    }
    // Cleanup orphaned shockwave and stray projectiles
    if(b.texture && b.texture.key === 'shockwave') {
      b.timer = (b.timer || 0) + 1;
      b.setScale(1 + b.timer * 0.03);
      b.setAlpha(Math.max(0, 1 - b.timer * 0.02));
      if(b.timer > 50) { b.destroy(); return; }
    }
    if(bee.inv<=0&&Math.abs(b.x-bee.x)<26&&Math.abs(b.y-bee.y)<26){
      var dmgMult = bee.shield ? 0.25 : 1.0;
      if(b.isHoney) {
        // La miel ralentiza y drena energía
        bee.slow = Math.min(120, bee.slow + 60);
        bee.e = Math.max(0, bee.e - b.dmg * 0.6 * dmgMult);
        spawnParticles(bee.x, bee.y, 4, {color:0xffcc00, speed:2, life:15, depth:8});
        scorePopup(bee.x, bee.y-20, '🧈 SLOW!', '#ffcc00');
      } else {
        bee.e = Math.max(0, bee.e - b.dmg * dmgMult);
        sfx('hurt');
        spawnParticles(bee.x, bee.y, 5, {color:0xff3300, speed:3, life:10, depth:9, gravity:0});
        scorePopup(bee.x, bee.y-20, '-'+Math.ceil(b.dmg*dmgMult)+'EN', '#ff4400');
      }
      // Efecto visual al bloquear con escudo
      if(bee.shield) {
        spawnParticles(b.x, b.y, 8, {color:0x00ccff, speed:4, life:12, depth:12, gravity:0});
        scorePopup(bee.x, bee.y-25, '🛡️ Block!', '#00ccff');
      }
      bee.inv=20;shakeIntensity=18;screenFlash=3;b.destroy();if(bee.e<=0)die();
    }
    if(b.active&&(b.x<-60||b.x>lv.w+60||b.y<-60||b.y>lv.h+60))b.destroy();
  });
  updatePowerUps();
  // Environmental hazards become more frequent in later stages
  var hazardFreq = Math.max(25, 90 - stage * 16);
  var hazardChance = Math.min(0.95, 0.4 + stage * 0.12);
  if(frame % hazardFreq === 0 && Math.random() < hazardChance) {
    if(lv.bg === 'cave') {
      var hx = bee.x + (Math.random()-0.5)*300;
      var mine = this.add.image(hx, 20, 'stalactite'); mine.setScale(0.5);
      this.physics.add.existing(mine); mine.etype = 'mine'; mine.hp = 1; mine.mhp = 1; mine.dmg = 15; mine.size = 10; mine.spd = 0; mine.stT = 0; mine.active = true;
      mine.body.setVelocityY(220);
      ens.push(mine);
      sfx('hand', 0.4);
    }
    else if(lv.bg === 'canyon') {
      var hx = bee.x + (Math.random()-0.5)*350;
      var boulder = this.add.image(hx, -20, 'rock'); boulder.setScale(0.7);
      this.physics.add.existing(boulder); boulder.etype = 'mine'; boulder.hp = 1; boulder.mhp = 1; boulder.dmg = 20; boulder.size = 12; boulder.spd = 0; boulder.stT = 0; boulder.active = true;
      boulder.body.setVelocityY(180); boulder.body.setVelocityX((Math.random()-0.5)*120);
      ens.push(boulder);
      sfx('hand', 0.4);
    }
    else if(lv.bg === 'forest') {
      var hx = bee.x + (Math.random()-0.5)*250;
      var spore = this.add.image(hx, lv.h - 50, 'flower'); spore.setTint(0xaaff00); spore.setScale(0.8);
      this.physics.add.existing(spore); spore.etype = 'mine'; spore.hp = 1; spore.mhp = 1; spore.dmg = 12; spore.size = 8; spore.spd = 0; spore.stT = 0; spore.active = true;
      spore.body.setVelocityY(-140);
      ens.push(spore);
    }
  }
  // Moving obstacles
  obs.forEach(function(o){
    if(!o.active || !o.isMoving) return;
    var move = Math.sin(frame * 0.018 * o.moveSpeed + o.originX * 0.01) * o.moveDir;
    o.x = o.originX + move * o.moveRange * 0.3;
  });
  // === PUZZLE INTERACTION ===
  if(lv.puzzleState && !lv.puzzleState.solved && puzzleElements.length > 0){
    puzzleElements.forEach(function(pe){
      if(!pe.active) return;
      pe.pulse += 0.06;
      pe.y += Math.sin(pe.pulse) * 0.3;
      // Hint glow pattern
      pe.setAlpha(0.85 + 0.15 * Math.sin(pe.pulse * 2));
      
      var distToBee = Math.abs(pe.x - bee.x) + Math.abs(pe.y - bee.y);
      var progress = lv.puzzleState.progress;
      var seq = lv.puzzle.sequence;
      
      if(lv.puzzle.type === 'flowers'){
        // Collect flowers in sequence
        if(distToBee < 24 && !pe.puzzleSolved){
          var expectedIdx = seq[progress];
          if(pe.puzzleIndex === expectedIdx){
            // Correct!
            pe.puzzleSolved = true;
            pe.setAlpha(0.3);
            bee.carrying++;
            score += 100;
            scorePopup(pe.x, pe.y-20, '✓!', '#00ff44');
            sfx('chime');
            lv.puzzleState.progress++;
            spawnParticles(pe.x, pe.y, 8, {color:0x00ff44, speed:3, life:20, depth:10});
            if(lv.puzzleState.progress >= seq.length){
              completePuzzle();
            }
          } else {
            // Wrong! Reset
            pe.puzzleSolved = false;
            pe.setAlpha(1);
            sfx('wrong');
            triggerFlash(255,0,0,0.3);
            shakeIntensity = 5;
            // Reset all
            puzzleElements.forEach(function(p){p.puzzleSolved=false;p.setAlpha(1);});
            lv.puzzleState.progress = 0;
            scorePopup(pe.x, pe.y-30, '✗ Wrong order!', '#ff0000');
            bee.hp = Math.max(0, bee.hp - 5);
          }
        }
      } else if(lv.puzzle.type === 'beacons'){
        // Light beacons by bumping into them
        if(distToBee < 28 && !pe.puzzleSolved){ // bump into beacons to light them
          var expectedIdx = seq[progress];
          if(pe.puzzleIndex === expectedIdx){
            pe.puzzleSolved = true;
            pe.setTexture('pbeacon_on');
            scorePopup(pe.x, pe.y-25, '✦ Lit!', '#00ccff');
            sfx('chime');
            lv.puzzleState.progress++;
            spawnParticles(pe.x, pe.y, 10, {color:0x00ccff, speed:3, life:25, depth:10});
            // Spawn enemies on successful beacon light
            for(var ei=0; ei<2; ei++){
              var ex = lv.bg==='forest'?Math.random()*lv.w:pe.x+(Math.random()-0.5)*200;
              var ey = -20;
              if(lv.types && lv.types.length > 0){
                var etype = lv.types[Math.floor(Math.random()*lv.types.length)];
                var e = scene.add.image(ex, ey, etype); e.setDepth(4);
                scene.physics.add.existing(e);
                e.body.setMaxVelocity(240);
                e.hp = 8+stage*3; e.mhp = e.hp;
                e.dmg = 10+stage*2; e.spd = 80+stage*5;
                e.wa = Math.random()*Math.PI*2; e.stT = 20+Math.random()*30; e.etype = etype; e.size = 16;
                ens.push(e);
              }
            }
            if(lv.puzzleState.progress >= seq.length){
              completePuzzle();
            }
          } else {
            sfx('wrong');
            shakeIntensity = 4;
            puzzleElements.forEach(function(p){p.puzzleSolved=false;p.setTexture('pbeacon');});
            lv.puzzleState.progress = 0;
            scorePopup(pe.x, pe.y-25, '✗ Wrong!', '#ff0000');
          }
        }
      } else if(lv.puzzle.type === 'crystals'){
        // Shoot crystals in sequence (check if bullet is near)
        if(!pe.puzzleSolved){
          for(var bi=0; bi<bs.length; bi++){
            var b = bs[bi];
            if(b && b.active && Math.abs(b.x-pe.x) < 20 && Math.abs(b.y-pe.y) < 20){
              var expectedIdx = seq[progress];
              if(pe.puzzleIndex === expectedIdx){
                pe.puzzleSolved = true;
                pe.setTint(0xffffff);
                pe.setScale(1.3);
                scorePopup(pe.x, pe.y-20, '♫ Ring!', '#00ffcc');
                sfx('chime');
                lv.puzzleState.progress++;
                spawnParticles(pe.x, pe.y, 12, {color:0x00ffcc, speed:4, life:20, depth:10});
                b.destroy();
                if(lv.puzzleState.progress >= seq.length){
                  completePuzzle();
                }
              } else {
                sfx('wrong');
                shakeIntensity = 5;
                triggerFlash(255,0,0,0.3);
                puzzleElements.forEach(function(p){p.puzzleSolved=false;p.setTint(0x555555);p.setScale(1);});
                lv.puzzleState.progress = 0;
                scorePopup(pe.x, pe.y-25, '✗ Wrong note!', '#ff0000');
                b.destroy();
              }
              break;
            }
          }
        }
      } else if(lv.puzzle.type === 'altars'){
        // Hover over altars to activate
        if(distToBee < 35 && !pe.puzzleSolved){
          pe.hoverTime = (pe.hoverTime || 0) + 1;
          // Show progress ring
          var alpha = 0.5 + 0.5 * Math.sin(pe.hoverTime * 0.3);
          pe.setAlpha(alpha);
          if(pe.hoverTime > 60){ // ~1 second
            var expectedIdx = seq[progress];
            if(pe.puzzleIndex === expectedIdx){
              pe.puzzleSolved = true;
              pe.setTexture('paltar_on');
              scorePopup(pe.x, pe.y-25, '🌀 Active!', '#ffaa00');
              sfx('chime');
              lv.puzzleState.progress++;
              spawnParticles(pe.x, pe.y, 8, {color:0xffaa00, speed:2, life:30, depth:10});
              if(lv.puzzleState.progress >= seq.length){
                completePuzzle();
              }
            } else {
              sfx('wrong');
              shakeIntensity = 4;
              puzzleElements.forEach(function(p){p.puzzleSolved=false;p.setTexture('paltar');p.hoverTime=0;});
              lv.puzzleState.progress = 0;
              scorePopup(pe.x, pe.y-25, '✗ Wrong altar!', '#ff0000');
            }
          }
        } else if(pe.hoverTime > 0 && pe.hoverTime < 60 && !pe.puzzleSolved){
          pe.hoverTime = Math.max(0, pe.hoverTime - 3);
          pe.setAlpha(1);
        }
      } else if(lv.puzzle.type === 'dance'){
        // Garden dance: move through checkpoints in direction sequence
        if(!pe.passed && distToBee < 28){
          var expectedDir = seq[progress];
          pe.prevX = pe.x; pe.prevY = pe.y;
          // Simplified: just passing through the checkpoint in any direction counts
          if(bee.carrying > 0){
            pe.passed = true;
            pe.setAlpha(0.4);
            scorePopup(pe.x, pe.y-20, '💃 Pass!', '#ffd700');
            sfx('chime');
            lv.puzzleState.progress++;
            spawnParticles(pe.x, pe.y, 6, {color:0xffd700, speed:2, life:20, depth:10});
            if(lv.puzzleState.progress >= seq.length){
              completePuzzle();
            }
          }
        }
      } else if(lv.puzzle.type === 'key'){
        // STAGE 1: Find the golden key to unlock the gate
        if(distToBee < 26 && !pe.puzzleSolved){
          pe.puzzleSolved = true;
          pe.destroy();
          sfx('chime');
          score += 200;
          spawnExplosion(pe.x, pe.y, 0.8);
          scorePopup(pe.x, pe.y-30, '🔑 KEY FOUND!', '#ffd700');
          triggerFlash(255,215,0,0.6);
          lv.puzzleState.progress = 1;
          completePuzzle();
        }
      } else if(lv.puzzle.type === 'switches'){
        // STAGE 2: Press both switches
        if(!pe.puzzleSolved && distToBee < 32){
          pe.hoverTime = (pe.hoverTime || 0) + 1;
          // Glow while pressing
          pe.setTexture('switch_on');
          pe.setTint(0xccffcc);
          spawnParticles(pe.x + (Math.random()-0.5)*16, pe.y + (Math.random()-0.5)*16, 1, {color:0x44ff44, speed:1, life:10, gravity:0, depth:6});
          if(pe.hoverTime >= 50){ // ~0.8 seconds
            pe.puzzleSolved = true;
            pe.setTint(0xffffff);
            sfx('chime');
            score += 150;
            spawnExplosion(pe.x, pe.y, 0.5);
            scorePopup(pe.x, pe.y-25, '🔘 Activated!', '#44ff44');
            lv.puzzleState.progress++;
            // Check if all switches are activated
            var allActivated = true;
            puzzleElements.forEach(function(sp){ if(!sp.puzzleSolved) allActivated = false; });
            if(allActivated){
              completePuzzle();
            }
          }
        } else if(!pe.puzzleSolved && distToBee >= 32){
          if(pe.hoverTime > 0) pe.hoverTime = Math.max(0, pe.hoverTime - 3);
          if(pe.hoverTime === 0) pe.setTexture('switch_off');
        }
        // Mostrar progreso en HUD
        var swCount = 0;
        puzzleElements.forEach(function(sp){ if(sp.puzzleSolved) swCount++; });
        document.getElementById('puzzle-progress').textContent = '🔘'+swCount+'/'+lv.puzzle.items;
      } else if(lv.puzzle.type === 'memory'){
        // STAGE 3: Simon Says — remember and repeat the crystal pattern
        // Initialize memory puzzle state
        if(!lv.puzzleState.memoryInitialized){
          lv.puzzleState.memoryInitialized = true;
          lv.puzzleState.memoryRound = 1;
          lv.puzzleState.memoryPhase = 'showing';
          lv.puzzleState.memoryShowIndex = 0;
          lv.puzzleState.memoryShowTimer = 0;
          lv.puzzleState.memorySequence = [];
          lv.puzzleState.memoryInputIndex = 0;
          // Generate sequence for round 1
          var seqLen = 2 + lv.puzzleState.memoryRound; // Round 1 = 3, Round 2 = 4, Round 3 = 5
          for(var si=0; si<seqLen; si++){
            lv.puzzleState.memorySequence.push(Math.floor(Math.random() * lv.puzzle.items));
          }
          lv.puzzleState.memoryRoundMax = 3;
        }
        
        // Crystal glow pattern while idle
        pe.setAlpha(0.6 + 0.4 * Math.sin(pe.pulse * 0.5 + pe.puzzleIndex));
        
        if(lv.puzzleState.memoryPhase === 'showing'){
          // Showing the sequence — crystals flash one at a time
          lv.puzzleState.memoryShowTimer--;
          if(lv.puzzleState.memoryShowTimer <= 0){
            if(lv.puzzleState.memoryShowIndex < lv.puzzleState.memorySequence.length){
              var crystalToShow = lv.puzzleState.memorySequence[lv.puzzleState.memoryShowIndex];
              if(pe.puzzleIndex === crystalToShow){
                // Flash this crystal
                pe.setAlpha(1);
                pe.setScale(1.5);
                pe.setTint(0xffffff);
                spawnParticles(pe.x, pe.y, 4, {color:0x00ffcc, speed:3, life:10, depth:10});
                sfx('chime');
              }
              lv.puzzleState.memoryShowIndex++;
              lv.puzzleState.memoryShowTimer = 25;
            } else {
              // Done showing, switch to waiting for input
              lv.puzzleState.memoryPhase = 'waiting';
              lv.puzzleState.memoryInputIndex = 0;
              puzzleElements.forEach(function(p){ p.setScale(1); p.setTint(0xffffff); });
            }
          }
        } else if(lv.puzzleState.memoryPhase === 'waiting'){
          // Waiting for player to shoot crystals
          if(distToBee < 30 && !pe.puzzleSolved){
            // Player is near this crystal — check if they shoot it
            var isShooting = keys.Z.isDown;
            if(isShooting){
              var expectedCrystal = lv.puzzleState.memorySequence[lv.puzzleState.memoryInputIndex];
              if(pe.puzzleIndex === expectedCrystal){
                // Correct!
                pe.setAlpha(1);
                pe.setScale(1.3);
                pe.setTint(0x00ff88);
                sfx('chime');
                spawnParticles(pe.x, pe.y, 6, {color:0x00ff88, speed:3, life:15, depth:10});
                lv.puzzleState.memoryInputIndex++;
                
                if(lv.puzzleState.memoryInputIndex >= lv.puzzleState.memorySequence.length){
                  // ¡Ronda completa!
                  lv.puzzleState.memoryRound++;
                  if(lv.puzzleState.memoryRound > lv.puzzleState.memoryRoundMax){
                    // All rounds complete! Puzzle solved!
                    completePuzzle();
                  } else {
                    // Next round
                    score += 300;
                    scorePopup(pe.x, pe.y-40, '✨ Round '+lv.puzzleState.memoryRound+'!', '#00ff88');
                    sfx('levelup');
                    triggerFlash(0,255,128,0.5);
                    lv.puzzleState.memoryPhase = 'showing';
                    lv.puzzleState.memoryShowIndex = 0;
                    lv.puzzleState.memoryShowTimer = 30;
                    lv.puzzleState.memorySequence = [];
                    var nextLen = 1 + lv.puzzleState.memoryRound; // Round 2 = 4, Round 3 = 5
                    for(var si=0; si<nextLen; si++){
                      lv.puzzleState.memorySequence.push(Math.floor(Math.random() * lv.puzzle.items));
                    }
                    puzzleElements.forEach(function(p){ p.setScale(1); p.setTint(0xffffff); });
                    document.getElementById('puzzle-progress').textContent = '💎R'+lv.puzzleState.memoryRound;
                  }
                }
              } else {
                // Wrong! Reset round
                sfx('wrong');
                triggerFlash(255,0,0,0.4);
                shakeIntensity = 6;
                puzzleElements.forEach(function(p){ p.setScale(1); p.setTint(0xffffff); });
                lv.puzzleState.memoryPhase = 'showing';
                lv.puzzleState.memoryShowIndex = 0;
                lv.puzzleState.memoryShowTimer = 20;
                lv.puzzleState.memorySequence = [];
                var retryLen = 1 + lv.puzzleState.memoryRound;
                for(var si=0; si<retryLen; si++){
                  lv.puzzleState.memorySequence.push(Math.floor(Math.random() * lv.puzzle.items));
                }
                scorePopup(bee.x, bee.y-30, '✗ Wrong! Try again!', '#ff0000');
              }
            }
          }
        }
      } else if(lv.puzzle.type === 'relics'){
        // STAGE 4: Collect all 3 ancient relics
        if(distToBee < 26 && !pe.puzzleSolved){
          pe.puzzleSolved = true;
          pe.destroy();
          sfx('chime');
          score += 250;
          spawnExplosion(pe.x, pe.y, 0.7);
          scorePopup(pe.x, pe.y-25, '🏺 Relic found!', '#ff88ff');
          triggerFlash(200,100,255,0.4);
          lv.puzzleState.progress++;
          document.getElementById('puzzle-progress').textContent = '🏺'+lv.puzzleState.progress+'/'+lv.puzzle.items;
          // Spawn enemies when finding a relic
          for(var ri=0; ri<3; ri++){
            if(lv.types && lv.types.length > 0){
              var etype = lv.types[Math.floor(Math.random()*lv.types.length)];
              var ex = pe.x + (Math.random()-0.5)*200;
              var ey = -20;
              var e = scene.add.image(ex, ey, etype); e.setDepth(4);
              scene.physics.add.existing(e);
              e.body.setMaxVelocity(240);
              e.hp = 10+stage*4; e.mhp = e.hp;
              e.dmg = 12+stage*3; e.spd = 85+stage*6;
              e.wa = Math.random()*Math.PI*2; e.stT = 20+Math.random()*30; e.etype = etype; e.size = 16;
              ens.push(e);
            }
          }
          if(lv.puzzleState.progress >= lv.puzzle.items){
            completePuzzle();
          }
        }
      }
    });
  }

  // === GATE DESTRUCTION: destroy gate segments as puzzle progresses ===
  if(lv.puzzleState && !lv.puzzleState.solved && gateSegments.length > 0) {
    var pProgress = lv.puzzleState.progress || 0;
    if(pProgress > gateProgress) {
      // Destroy one extra gate segment for each puzzle step completed
      for(var gd = gateProgress + 1; gd <= pProgress && gd <= gateSegments.length; gd++) {
        var segIdx = gateSegments.length - gd; // Destroy from farthest from hive inward
        if(gateSegments[segIdx] && gateSegments[segIdx].active) {
          // Explosion effect
          spawnParticles(gateSegments[segIdx].x, gateSegments[segIdx].y, 12, {color:0xffd700, speed:4, life:20, depth:5});
          spawnParticles(gateSegments[segIdx].x, gateSegments[segIdx].y, 8, {color:0xffffff, speed:3, life:15, depth:5, gravity:0.5});
          sfx('hit');
          // Remove from obs array too
          for(var oi=obs.length-1; oi>=0; oi--){
            if(obs[oi] === gateSegments[segIdx]){
              obs.splice(oi, 1);
              break;
            }
          }
          gateSegments[segIdx].destroy();
          gateSegments[segIdx] = null;
        }
      }
      gateProgress = pProgress;
    }
  }

  // === PUZZLE HINT TEXT ===
  if(lv.puzzle && lv.puzzle.hint && !lv.puzzleState.solved && puzzleElements.length > 0 && frame % 300 < 150){
    // Show hint near the camera view
    if(frame % 300 === 0){
      scorePopup(bee.x, bee.y - lv.h * 0.3, lv.puzzle.hint, '#aa88ff');
    }
  }

  pol.forEach(function(p){
    if(!p.active)return;
    // Bob animation más notorio: flota y gira visiblemente
    p.y+=Math.sin(frame*0.08+p.bobOffset)*1.2;
    p.x+=Math.cos(frame*0.05+p.bobOffset)*0.6;
    // Pulsación de brillo más intensa
    if(p.colorValue !== undefined) {
      var pulse = 0.6 + 0.4 * Math.sin(frame * 0.1 + p.bobOffset);
      p.setAlpha(pulse);
      p.setScale(1 + 0.12 * Math.sin(frame * 0.07 + p.bobOffset * 1.5));
    }
    if(Math.abs(p.x-bee.x)<22&&Math.abs(p.y-bee.y)<22){
      if(pollenColorSeq.length > 0 && p.colorIndex !== undefined && p.colorIndex === pollenColorIndex) {
        // ¡Color correcto! Recolectar en orden de color
        bee.carrying++;
        bee.hp=Math.min(bee.mhp,bee.hp+3);
        pollenColorCounts[pollenColorIndex]--;
        p.destroy();
        sfx('pol');
        scorePopup(p.x,p.y,'✓ +1','#'+p.colorValue.toString(16).padStart(6,'0'));
        spawnParticles(p.x,p.y,6,{color:p.colorValue,speed:2.5,life:15,depth:10});
        score += 50 + stage * 10;
        // Si ya no quedan polen de este color, avanzar al siguiente
        if(pollenColorCounts[pollenColorIndex] <= 0) {
          pollenColorIndex++;
          if(pollenColorIndex >= pollenColorSeq.length) {
            scorePopup(p.x,p.y-30,'★ ALL POLLEN! ★','#ffd700');
          } else {
            var nextColorHex = '#'+pollenColorSeq[pollenColorIndex].toString(16).padStart(6,'0');
            scorePopup(p.x,p.y-30,'→ Next color!',nextColorHex);
            sfx('chime');
          }
        }
      } else if(pollenColorSeq.length > 0 && pollenColorIndex < pollenColorSeq.length) {
        // Color equivocado: penalización
        sfx('wrong');
        triggerFlash(255,0,0,0.3);
        shakeIntensity=5;
        bee.e=Math.max(0,bee.e-5);
        bee.inv=15;
        scorePopup(p.x,p.y,'✗ Wrong order!','#ff0000');
        spawnParticles(p.x,p.y,4,{color:0xff0000,speed:2,life:10,depth:10});
      }
    }
  });
  // Animate COLMENA sign pulsing
  if(hive && hive.active && hive.colmenaLabel){
    var cl = hive.colmenaLabel;
    var cPulse = 0.7 + 0.3 * Math.sin(frame * 0.06 + cl.pulseOffset);
    cl.setAlpha(cPulse);
    cl.setScale(0.95 + 0.08 * Math.sin(frame * 0.04 + cl.pulseOffset));
    cl.y = (lv.h - 75) + Math.sin(frame * 0.05 + cl.pulseOffset) * 2;
  }
  
  if(hive&&hive.active&&bee.carrying>0&&Math.abs(bee.x-lv.hx)<50&&Math.abs(bee.y-(lv.h-35))<50){
    var pts=bee.carrying*700*(1+bee.lvl*.3);
    score+=pts;bee.hp=Math.min(bee.mhp,bee.hp+bee.carrying*12);
    collectedPol+=bee.carrying;scorePopup(hive.x,hive.y-30,'+'+pts,'#0f0');
    bee.carrying=0;sfx('deliver');
    if(collectedPol>=totalPol&&!(bossSprite&&bossSprite.active)){
      if(!bee.stageAdvancing){
        bee.stageAdvancing=true;
        scorePopup(lv.w/2,lv.h/2-40,'★ ALL POLLEN COLLECTED! ★','#ffd700');
        sfx('levelup');cam.zoomTarget=1.12;triggerFlash(255,215,0,0.7);
        setTimeout(function(){bee.stageAdvancing=false;nextStage();},2000);
      }
    }
  }
  handTimer++;
  if(handTimer>=Math.max(80, lv.handTime - stage * 15)&&!handActive){
    handActive=true;handState=0;handTimer=0;
    handX=bee.x+(Math.random()>0.5?1:-1)*(180+Math.random()*180);
    handY=-170;handSpeed=6+stage*1.5;
    handSprite.setPosition(handX,handY);handSprite.setAlpha(1);handSprite.setScale(1.3);
    sfx('hand');
  }
  if(handActive){
    var handF = (handState === 1) ? 2 : 1;
    handSprite.setTexture('hand_f' + handF);
    if(handState===0){handY+=handSpeed*3;handSprite.setPosition(handX,handY);if(handY>bee.y-50)handState=1;}
    else if(handState===1){handSpeed+=0.5;handY+=handSpeed;handSprite.setPosition(handX,handY);handSprite.setScale(1.5);
      if(Math.abs(handX-bee.x)<55&&Math.abs(handY-bee.y)<65&&bee.inv<=0){bee.e=Math.max(0,bee.e-(25+stage*4));bee.hp-=10+stage*2;bee.inv=60;sfx('hurt');shakeIntensity=22;screenFlash=5;bee.x+=(bee.x<handX?-120:120);bee.y+=(bee.y<handY?-90:90);if(bee.e<=0||bee.hp<=0)die();}
      if(handY>lv.h+80){handActive=false;handSprite.setAlpha(0);handTimer=0;handSprite.setScale(1);}
    }
  }
  if(bossSprite&&bossSprite.active){
    bossSprite.t++;
    var hpRatio=bossSprite.hp/bossSprite.mhp;
    var bdx=bee.x-bossSprite.x,bdy=bee.y-bossSprite.y,bd=Math.sqrt(bdx*bdx+bdy*bdy)||1;
    
    // Phase logic: HP > 0.66 = Phase 1, 0.33-0.66 = Phase 2, < 0.33 = Phase 3 (enraged)
    var phase = hpRatio > 0.66 ? 1 : (hpRatio > 0.33 ? 2 : 3);
    var speedMult = phase === 3 ? 1.5 : phase === 2 ? 1.2 : 1;
    
    // ANIMATION: select Oso frame based on current state
    var targetFrame = 1; // idle
    if(phase === 3) {
      targetFrame = 4; // enraged
    } else if(bossSprite.attackState === 'swipe' && bossSprite.t % 20 < 12) {
      targetFrame = 2; // swipe
    } else if(bossSprite.attackState === 'roar' && bossSprite.t % 40 < 20) {
      targetFrame = 3; // roar
    }
    bossSprite.setTexture('boss_f' + targetFrame);
    
    // MOVEMENT: bear advances on the bee, bobs up and down
    if(bd > 130) {
      bossSprite.x += (bdx/bd) * 1.4 * speedMult;
    }
    bossSprite.y = 80 + Math.sin(bossSprite.t * 0.03) * (phase === 3 ? 50 : 30);
    bossSprite.x = Math.max(60, Math.min(lv.w - 60, bossSprite.x));
    bossSprite.size = phase === 3 ? 52 : 48;
    
    // ATTACK PATTERN: cycles between honey, swipe, roar, bullet spray
    if(!bossSprite.nextAttack) bossSprite.nextAttack = 0;
    if(!bossSprite.attackState) bossSprite.attackState = 'idle';
    
    if(bossSprite.t >= bossSprite.nextAttack) {
      var attacks = [];
      if(phase === 1) {
        attacks = ['honey', 'honey', 'bullet'];
      } else if(phase === 2) {
        attacks = ['honey', 'swipe', 'bullet', 'roar'];
      } else {
        attacks = ['honey', 'swipe', 'bullet', 'roar', 'bullet', 'swipe', 'honey'];
      }
      var chosenAttack = attacks[Math.floor(Math.random() * attacks.length)];
      bossSprite.attackState = chosenAttack;
      var cooldown = 0;
      
      if(chosenAttack === 'honey') {
        // HONEY ATTACK: sticky globs that slow the bee
        var honeyCount = phase === 3 ? 6 : phase === 2 ? 4 : 3;
        for(var hi = 0; hi < honeyCount; hi++) {
          var honeyAngle = Math.atan2(bdy + (Math.random()-0.5)*80, bdx + (Math.random()-0.5)*80);
          var honey = this.add.image(bossSprite.x, bossSprite.y, 'honey');
          honey.vx = Math.cos(honeyAngle) * (3 + Math.random() * 2.5);
          honey.vy = Math.sin(honeyAngle) * (3 + Math.random() * 2.5);
          honey.dmg = phase === 3 ? 18 : 12;
          honey.isHoney = true;
          honey.timer = 0;
          honey.setDepth(4);
          es.push(honey);
        }
        cooldown = phase === 3 ? 22 : 38;
        sfx('laser', 0.45);
      }
      else if(chosenAttack === 'swipe') {
        // SWIPE ATTACK: melee claw swipe with camera shake
        cooldown = phase === 3 ? 18 : 32;
        cam.zoomTarget = 1.08;
        triggerFlash(255, 160, 0, 0.5);
        shakeIntensity = 14;
        sfx('hurt', 0.6);
        if(bd < 160) {
          bee.e = Math.max(0, bee.e - (phase === 3 ? 18 : 12));
          bee.hp -= phase === 3 ? 16 : 10;
          bee.inv = 20;
          sfx('hurt');
          shakeIntensity = 22;
          screenFlash = 6;
          if(bee.e <= 0 || bee.hp <= 0) die();
        }
      }
      else if(chosenAttack === 'roar') {
        // ROAR ATTACK: shockwave ring + knockback
        cooldown = phase === 3 ? 32 : 50;
        cam.zoomTarget = 1.12;
        triggerFlash(255, 80, 0, 0.6);
        shakeIntensity = 16;
        sfx('explode', 0.5);
        // Radial shockwave
        for(var ri = 0; ri < 10; ri++) {
          var rAngle = (ri / 10) * Math.PI * 2 + Math.random() * 0.2;
          var shock = this.add.image(bossSprite.x, bossSprite.y, 'shockwave');
          shock.vx = Math.cos(rAngle) * (4.5 + Math.random());
          shock.vy = Math.sin(rAngle) * (4.5 + Math.random());
          shock.dmg = phase === 3 ? 14 : 10;
          shock.setDepth(4);
          es.push(shock);
        }
        // Knockback
        if(bd < 200) {
          bee.x += (bdx/bd) * -35;
          bee.y += (bdy/bd) * -35;
          bee.inv = 12;
          sfx('hurt', 0.4);
        }
      }
      else { // bullet spray
        var bulletCount = phase === 3 ? 10 : phase === 2 ? 7 : 5;
        for(var bi = 0; bi < bulletCount; bi++) {
          var bAngle = Math.atan2(bdy, bdx) + (Math.random() - 0.5) * 0.9;
          var eb = this.add.image(bossSprite.x, bossSprite.y, 'eBullet');
          eb.vx = Math.cos(bAngle) * (4.5 + Math.random() * 2);
          eb.vy = Math.sin(bAngle) * (4.5 + Math.random() * 2);
          eb.dmg = phase === 3 ? 16 : 12;
          eb.setDepth(4);
          es.push(eb);
        }
        cooldown = phase === 3 ? 16 : 28;
        sfx('laser', 0.35);
      }
      
      bossSprite.nextAttack = bossSprite.t + cooldown + Math.floor(Math.random() * 10);
    } else {
      // Reset to idle between attacks
      if(bossSprite.t % 12 === 0 && bossSprite.attackState !== 'idle') {
        bossSprite.attackState = 'idle';
      }
    }
    
    // CONTACT DAMAGE
    if(bee.inv<=0&&bd<55){
      var bDmgMult = bee.shield ? 0.2 : 1.0;
      bee.e=Math.max(0,bee.e-(hpRatio<0.5?20:15)*bDmgMult);
      bee.hp-=hpRatio<0.5?16*bDmgMult:12*bDmgMult;
      bee.inv=30;
      sfx('hurt');
      shakeIntensity=22;
      screenFlash=6;
      if(bee.shield) spawnParticles((bee.x+bossSprite.x)/2,(bee.y+bossSprite.y)/2,10,{color:0x00ccff,speed:4,life:14,depth:12,gravity:0});
      if(bee.e<=0||bee.hp<=0)die();
    }
  }
  // BOSS STAGE: avanzar cuando el jefe es derrotado (solo si ya apareció)
  if(totalPol === 0 && bossSpawned && (!bossSprite || !bossSprite.active) && !bee.stageAdvancing) {
    bee.stageAdvancing = true;
    scorePopup(lv.w/2, lv.h/2, '★ VICTORY! ★', '#ffd700');
    sfx('levelup');
    cam.zoomTarget = 1.15;
    triggerFlash(0, 255, 128, 0.8);
    setTimeout(function(){ 
      try {
        if(bee.stageAdvancing) {
          bee.stageAdvancing = false; 
          nextStage(); 
        }
      } catch(e) { 
        /* safety */ 
      }
    }, 2000);
  }
  
  // === ANIMATE BACKGROUND OVERLAY (fireflies, stars, lava, etc.) ===
  if(frame % 3 === 0) updateBackgroundAnim();

  // === VIGNETTE EFFECT ===
  // Dark edges for cinematic feel (setScrollFactor(0) → use 0,0 screen coords)
  if(vignetteGraphics && scene){
    vignetteGraphics.clear();
    var vww = scene.cameras.main.width;
    var vhh = scene.cameras.main.height;
    // Draw dark gradient borders around the screen
    var vAlpha = 0.65;
    // Top bar
    vignetteGraphics.fillStyle(0x000000, vAlpha);
    vignetteGraphics.fillRect(0, 0, vww, 50);
    // Bottom bar
    vignetteGraphics.fillStyle(0x000000, vAlpha);
    vignetteGraphics.fillRect(0, vhh - 50, vww, 50);
    // Left bar
    vignetteGraphics.fillStyle(0x000000, vAlpha);
    vignetteGraphics.fillRect(0, 0, 30, vhh);
    // Right bar
    vignetteGraphics.fillStyle(0x000000, vAlpha);
    vignetteGraphics.fillRect(vww - 30, 0, 30, vhh);
  }

  // === FALLBACK: if stageAdvancing is stuck and conditions are met, force it ===
  // Level 4→5: collectedPol >= totalPol, bossSprite is null, no boss in level
  if(collectedPol >= totalPol && totalPol > 0 && !bossSprite && !lv.boss && !bee.stageAdvancing && frame % 120 === 0) {
    // Red de seguridad: si el jugador entregó todo el polen pero nextStage no se disparó
    scorePopup(lv.w/2, lv.h/2 - 40, '★ DELIVER POLLEN TO HIVE! ★', '#ffd700');
  }
  updateHUD();
};

var config={type:Phaser.CANVAS,width:960,height:540,backgroundColor:'#0a0a0a',pixelArt:true,physics:{default:'arcade',arcade:{gravity:{y:0}}},scene:[MainScene],scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH}};

function startGame(){
  // Ocultar cargador inicial con fundido
  var bootLoader=document.getElementById('boot-loader');
  if(bootLoader){bootLoader.style.opacity='0';setTimeout(function(){bootLoader.style.display='none';},400);}
  if(window._loaderInterval)clearInterval(window._loaderInterval);
  
  initAudio();
  sfx('intro');
  score=0;stage=1;bee.lvl=1;bee.xp=0;bee.xpN=30;bee.wp=0;bee.pw=1;bee.carrying=0;bee.hp=bee.mhp;bee.e=bee.me;bee.dead=false;
  document.getElementById('msg').textContent='';
  document.getElementById('overlay').classList.add('hidden');
  arcadeMusic.stop();
  setTimeout(function(){ arcadeMusic.start(); }, 600);
  if(!game){game=new Phaser.Game(config);}else{try{game.scene.getScene('Main').scene.restart();}catch(e){game.destroy(true);game=new Phaser.Game(config);}}
}
document.getElementById('startBtn').onclick=startGame;

// Hide the loading screen once all scripts are loaded and ready
(function(){
  var bootLoader=document.getElementById('boot-loader');
  if(bootLoader){
    bootLoader.style.opacity='0';
    setTimeout(function(){bootLoader.style.display='none';},400);
  }
  if(window._loaderInterval)clearInterval(window._loaderInterval);
})();

