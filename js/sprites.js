// Bee War — Generación de sprites
// Cargar DESPUÉS de audio.js, ANTES de game.js
// Desarrollado por XOPS7VARGAS - PROTOTIPO

function createSprites(){
  var tex=scene.textures;
  if(tex.exists('bee_f1'))return;
  
  function mkTex(key,w,h,draw){
    var c=document.createElement('canvas');
    c.width=w;
    c.height=h;
    var cx=c.getContext('2d');
    cx.imageSmoothingEnabled = false;
    draw(cx);
    tex.addImage(key,c);
  }
  
  // Función auxiliar: dibuja contorno negro estilo arcade
  // Sin shadowBlur para evitar pixelado borroso
  function drawOutline(ctx, w, h, drawBody) {
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1.5;
    drawBody(ctx, true);
    ctx.lineWidth = 2.5;
    drawBody(ctx, false);
  }

  // 1. ABEJA — Sprite brillante de alto contraste, 4 frames (88x68 px)
  for (var f = 1; f <= 4; f++) {
    (function(frameIndex){
      mkTex('bee_f' + frameIndex, 88, 68, function(ctx){
        var c = ctx;
        c.save();
        c.translate(8, 8); // Margen extra para que ningún efecto de glow se recorte
        
        // === DOBLES TOBERAS (parte trasera) — Llama brillante ===
        var flameLen = 9 + (frameIndex % 3) * 4 + Math.sin(frameIndex*1.7)*3;
        var flameGrad = c.createRadialGradient(8, 22, 1, 6, 22, flameLen+5);
        flameGrad.addColorStop(0, '#ffffff');
        flameGrad.addColorStop(0.15, '#ffdd00');
        flameGrad.addColorStop(0.4, '#ff6600');
        flameGrad.addColorStop(0.7, '#cc0033');
        flameGrad.addColorStop(1, 'rgba(80,0,0,0)');
        c.fillStyle = flameGrad;
        c.beginPath(); c.arc(7, 20, flameLen, 0, Math.PI*2); c.fill();
        c.beginPath(); c.arc(7, 30, flameLen*0.7, 0, Math.PI*2); c.fill();
        
        // === EXHAUST NOZZLES (chrome) ===
        var nozGrad = c.createLinearGradient(10, 16, 16, 34);
        nozGrad.addColorStop(0, '#ffffff');
        nozGrad.addColorStop(0.4, '#aaaaaa');
        nozGrad.addColorStop(1, '#333333');
        c.fillStyle = nozGrad;
        c.fillRect(10, 16, 7, 6); c.fillRect(10, 27, 7, 5);
        c.strokeStyle = '#ff6600'; c.lineWidth = 1.2; // Hot ring
        c.strokeRect(10, 16, 7, 6); c.strokeRect(10, 27, 7, 5);
        
        // === BODY — Bright bumblebee with black racing stripes ===
        // Abdomen (rear) — bright gold/yellow
        var abdGrad = c.createRadialGradient(24, 22, 3, 28, 24, 14);
        abdGrad.addColorStop(0, '#ffee44');
        abdGrad.addColorStop(0.3, '#ffcc00');
        abdGrad.addColorStop(0.7, '#e69900');
        abdGrad.addColorStop(1, '#cc8800');
        c.fillStyle = abdGrad;
        c.beginPath(); c.ellipse(28, 24, 14, 12, 0, 0, Math.PI*2); c.fill();
        
        // Bold black racing stripes on abdomen
        c.fillStyle = '#111111';
        c.fillRect(22, 12, 4, 24);
        c.fillRect(32, 13, 3, 22);
        
        // Thorax (front) — brighter gold
        var thorGrad = c.createRadialGradient(42, 22, 2, 42, 24, 11);
        thorGrad.addColorStop(0, '#ffdd44');
        thorGrad.addColorStop(0.5, '#ddaa00');
        thorGrad.addColorStop(1, '#aa7700');
        c.fillStyle = thorGrad;
        c.beginPath(); c.ellipse(42, 24, 10, 11, 0, 0, Math.PI*2); c.fill();
        
        // === BLACK LEATHER VEST (over thorax, half-sleeve) ===
        c.fillStyle = '#1a1a1a';
        c.beginPath(); c.ellipse(42, 24, 10, 11, 0, 0, Math.PI*2); c.fill();
        // Yellow chest emblem (lightning bolt)
        c.fillStyle = '#ffcc00';
        c.beginPath(); c.moveTo(39, 16); c.lineTo(45, 16); c.lineTo(43, 22);
        c.lineTo(47, 22); c.lineTo(39, 32); c.lineTo(41, 24); c.lineTo(37, 24);
        c.closePath(); c.fill();
        // Vest zipper (bold silver)
        c.strokeStyle = '#cccccc'; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(42, 14); c.lineTo(42, 34); c.stroke();
        
        // === AVIATOR SUNGLASSES — Big, bright, visible ===
        // Dark tinted lenses (bigger)
        var lensGrad = c.createLinearGradient(50, 17, 62, 27);
        lensGrad.addColorStop(0, '#001a33');
        lensGrad.addColorStop(0.5, '#003366');
        lensGrad.addColorStop(1, '#001020');
        c.fillStyle = lensGrad;
        // Left lens (bigger)
        c.beginPath(); c.ellipse(54, 22, 6, 4.5, -0.05, 0, Math.PI*2); c.fill();
        // Right lens (bigger)
        c.beginPath(); c.ellipse(64, 22, 6, 4.5, 0.05, 0, Math.PI*2); c.fill();
        
        // Lens reflection — bright cyan/magenta (very visible)
        c.fillStyle = 'rgba(0,255,255,0.35)';
        c.beginPath(); c.ellipse(53, 20, 3, 1.8, -0.2, 0, Math.PI*2); c.fill();
        c.fillStyle = 'rgba(255,0,255,0.3)';
        c.beginPath(); c.ellipse(63, 20, 3, 1.8, 0.2, 0, Math.PI*2); c.fill();
        // Bright white specular highlight
        c.fillStyle = 'rgba(255,255,255,0.5)';
        c.beginPath(); c.ellipse(54, 20, 1.5, 1, -0.1, 0, Math.PI*2); c.fill();
        c.beginPath(); c.ellipse(64, 20, 1.5, 1, 0.1, 0, Math.PI*2); c.fill();
        
        // Sunglasses frame (gold, thicker)
        c.strokeStyle = '#ffd700'; c.lineWidth = 2;
        c.beginPath(); c.ellipse(54, 22, 6, 4.8, -0.05, 0, Math.PI*2); c.stroke();
        c.beginPath(); c.ellipse(64, 22, 6, 4.8, 0.05, 0, Math.PI*2); c.stroke();
        // Bridge
        c.strokeStyle = '#ffd700'; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(59, 20); c.lineTo(59, 22); c.stroke();
        c.beginPath(); c.moveTo(59, 21); c.lineTo(61, 21); c.stroke();
        // Thick arms
        c.beginPath(); c.moveTo(48, 21); c.lineTo(44, 19); c.stroke();
        c.beginPath(); c.moveTo(70, 21); c.lineTo(74, 19); c.stroke();
        
        // === COOL SMIRK (wider, more visible) ===
        c.strokeStyle = '#000000'; c.lineWidth = 1.8;
        c.beginPath();
        c.arc(59, 28, 4, 0.15, Math.PI - 0.15, false);
        c.stroke();
        // Smirk dimple / cheek
        c.fillStyle = '#111111';
        c.beginPath(); c.arc(64, 26, 1.5, 0, Math.PI*2); c.fill();
        
        // === ANTENNAE with bright glowing tips ===
        c.strokeStyle = '#ffffff'; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(54, 18); c.quadraticCurveTo(58, 6, 62, 3); c.stroke();
        c.beginPath(); c.moveTo(64, 18); c.quadraticCurveTo(68, 6, 72, 2); c.stroke();
        // Antenna tip glow (bright neon pink with white core)
        c.fillStyle = '#ffffff';
        c.beginPath(); c.arc(62, 3, 1.5, 0, Math.PI*2); c.fill();
        c.beginPath(); c.arc(72, 2, 1.5, 0, Math.PI*2); c.fill();
        c.fillStyle = '#ff00aa';
        c.beginPath(); c.arc(62, 3, 3, 0, Math.PI*2); c.fill();
        c.beginPath(); c.arc(72, 2, 3, 0, Math.PI*2); c.fill();
        c.fillStyle = 'rgba(255,0,170,0.3)';
        c.beginPath(); c.arc(62, 3, 6, 0, Math.PI*2); c.fill();
        c.beginPath(); c.arc(72, 2, 6, 0, Math.PI*2); c.fill();
        
        // === STINGER (bold, glowing) ===
        var stingerGrad = c.createLinearGradient(15, 20, 3, 26);
        stingerGrad.addColorStop(0, '#888888');
        stingerGrad.addColorStop(1, '#222222');
        c.fillStyle = stingerGrad;
        c.beginPath();
        c.moveTo(15, 22); c.lineTo(3, 21); c.lineTo(3, 25); c.lineTo(15, 24);
        c.closePath(); c.fill();
        // Energy tip glow
        var stGlow = c.createRadialGradient(3, 23, 0.5, 3, 23, 4);
        stGlow.addColorStop(0, '#ffffff');
        stGlow.addColorStop(0.5, '#ff00ff');
        stGlow.addColorStop(1, 'rgba(255,0,255,0)');
        c.fillStyle = stGlow;
        c.beginPath(); c.arc(3, 23, 4, 0, Math.PI*2); c.fill();
        
        // === LEGS (3 pairs, bold black) ===
        c.strokeStyle = '#111111'; c.lineWidth = 2;
        var legAngle = Math.sin(frameIndex * 1.2) * 3;
        // Back legs
        c.beginPath(); c.moveTo(20, 32); c.lineTo(17, 38+legAngle); c.lineTo(14, 43+legAngle); c.stroke();
        c.beginPath(); c.moveTo(20, 34); c.lineTo(17, 40-legAngle); c.lineTo(14, 45-legAngle); c.stroke();
        // Mid legs
        c.beginPath(); c.moveTo(30, 34); c.lineTo(29, 40+legAngle*0.7); c.lineTo(26, 45+legAngle*0.7); c.stroke();
        c.beginPath(); c.moveTo(30, 35); c.lineTo(29, 42-legAngle*0.7); c.lineTo(26, 47-legAngle*0.7); c.stroke();
        // Front legs
        c.beginPath(); c.moveTo(42, 33); c.lineTo(41, 39+legAngle*0.5); c.lineTo(40, 43+legAngle*0.5); c.stroke();
        c.beginPath(); c.moveTo(42, 34); c.lineTo(41, 40-legAngle*0.5); c.lineTo(40, 44-legAngle*0.5); c.stroke();
        // Combat boots (bold, yellow soles)
        c.fillStyle = '#1a1a1a';
        c.fillRect(11, 42+legAngle, 5, 3); c.fillRect(11, 44-legAngle, 5, 3);
        c.fillRect(23, 44+legAngle*0.7, 5, 3); c.fillRect(23, 46-legAngle*0.7, 5, 3);
        c.fillRect(37, 42+legAngle*0.5, 5, 3); c.fillRect(37, 43-legAngle*0.5, 5, 3);
        // Yellow soles (bold)
        c.fillStyle = '#ffcc00';
        c.fillRect(11, 44+legAngle, 5, 1.5); c.fillRect(11, 46-legAngle, 5, 1.5);
        
        // === HOLOGRAPHIC ENERGY WINGS (bigger, brighter) ===
        var wingYOff = 0;
        if(frameIndex===1){ wingYOff=-8; }
        else if(frameIndex===2){ wingYOff=-1; }
        else if(frameIndex===3){ wingYOff=7; }
        else{ wingYOff=2; }
        
        // Outer wing (magenta, more opaque)
        c.fillStyle = 'rgba(255,0,200,0.35)';
        c.strokeStyle = '#ff00cc';
        c.lineWidth = 1.5;
        c.beginPath();
        c.ellipse(24, 8+wingYOff, 15, 13, -0.15, 0, Math.PI*2);
        c.fill(); c.stroke();
        // Inner wing (cyan, more opaque)
        c.fillStyle = 'rgba(0,255,255,0.3)';
        c.beginPath();
        c.ellipse(34, 7+wingYOff, 13, 11, 0.1, 0, Math.PI*2);
        c.fill(); c.stroke();
        
        // === BOLD BODY OUTLINE ===
        c.strokeStyle = '#000000'; c.lineWidth = 2.5;
        c.beginPath(); c.ellipse(28, 24, 14, 12, 0, 0, Math.PI*2); c.stroke();
        c.beginPath(); c.ellipse(42, 24, 10, 11, 0, 0, Math.PI*2); c.stroke();
        // Head outline (thick, encompasses sunglasses)
        c.strokeStyle = '#000000'; c.lineWidth = 2;
        c.beginPath(); c.ellipse(59, 23, 10, 8, 0, 0, Math.PI*2); c.stroke();
        
        c.restore();
      });
    })(f);
  }

  // 2. Cyber-Wasp Scout (2 Frames flapping)
  for (var f = 1; f <= 2; f++) {
    (function(frameIndex){
      mkTex('wasp_f' + frameIndex, 42, 34, function(ctx){
        drawOutline(ctx, 42, 34, function(c, isOutline){
          if (isOutline) {
            c.beginPath();
            c.ellipse(21, 17, 13, 9, 0, 0, Math.PI*2);
            c.closePath(); c.stroke();
            return;
          }
          // Charcoal metal gradient body
          var bodyGrad = c.createLinearGradient(10, 10, 32, 24);
          bodyGrad.addColorStop(0, '#555555');
          bodyGrad.addColorStop(0.4, '#2d2d2d');
          bodyGrad.addColorStop(1, '#0e0e0e');
          c.fillStyle = bodyGrad;
          c.beginPath();
          c.ellipse(21, 17, 12, 8, 0, 0, Math.PI*2);
          c.fill();
          
          // Crimson glowing cyber visor
          c.fillStyle = '#ff0033';
          c.beginPath();
          c.ellipse(30, 14, 4, 3, 0.2, 0, Math.PI*2);
          c.fill();
          
          // Dark stripes
          c.fillStyle = '#111';
          c.fillRect(16, 10, 3, 14);
          c.fillRect(22, 10, 3, 14);
          
          // Neon green energy wings
          c.fillStyle = 'rgba(0, 255, 100, 0.55)';
          c.strokeStyle = '#00ff66';
          c.lineWidth = 1;
          var wingY = (frameIndex === 1) ? -4 : 4;
          c.beginPath();
          c.ellipse(16, 11 + wingY, 7, 9 * (frameIndex===1?1:0.8), -0.25, 0, Math.PI*2);
          c.fill(); c.stroke();
          
          // Small steel leg claws
          c.fillStyle = '#222';
          c.fillRect(18, 25, 2, 4);
          c.fillRect(24, 25, 2, 4);
        });
      });
    })(f);
  }

  // 3. Cyber-Hornet Gunner (2 Frames flapping, Gatling Stinger)
  for (var f = 1; f <= 2; f++) {
    (function(frameIndex){
      mkTex('hornet_f' + frameIndex, 46, 40, function(ctx){
        drawOutline(ctx, 46, 40, function(c, isOutline){
          if (isOutline) {
            c.beginPath();
            c.ellipse(22, 20, 14, 11, 0, 0, Math.PI*2);
            c.rect(4, 16, 8, 8); // Gatling gun
            c.closePath(); c.stroke();
            return;
          }
          // Heavy industrial gold armor gradient
          var bodyGrad = c.createLinearGradient(12, 10, 32, 30);
          bodyGrad.addColorStop(0, '#ff9900');
          bodyGrad.addColorStop(0.5, '#cc6600');
          bodyGrad.addColorStop(1, '#221100');
          c.fillStyle = bodyGrad;
          c.beginPath();
          c.ellipse(22, 20, 13, 10, 0, 0, Math.PI*2);
          c.fill();
          
          // Orange thermal hazard bands
          c.fillStyle = '#ff4500';
          c.fillRect(16, 11, 3, 18);
          c.fillRect(22, 10, 3, 20);
          c.fillRect(28, 11, 3, 18);
          
          // Heavy metal stinger gatling barrel
          var steelGrad = c.createLinearGradient(4, 16, 12, 24);
          steelGrad.addColorStop(0, '#aaaaaa');
          steelGrad.addColorStop(0.5, '#444444');
          steelGrad.addColorStop(1, '#111111');
          c.fillStyle = steelGrad;
          c.fillRect(4, 16, 8, 8);
          c.fillStyle = '#ffaa00'; // Hot barrel tip
          c.fillRect(4, 19, 2, 2);
          
          // Industrial golden energy wings
          c.fillStyle = 'rgba(255, 170, 0, 0.5)';
          c.strokeStyle = '#ffaa00';
          c.lineWidth = 1;
          var wingY = (frameIndex === 1) ? -5 : 3;
          c.beginPath();
          c.ellipse(19, 12 + wingY, 8, 10 * (frameIndex===1?1.1:0.7), -0.2, 0, Math.PI*2);
          c.fill(); c.stroke();
          
          // Heavy steel legs
          c.fillStyle = '#111';
          c.fillRect(16, 30, 2, 6);
          c.fillRect(24, 30, 2, 6);
        });
      });
    })(f);
  }

  // 4. Spider Mech Stalker (4 Frames crawl movement)
  for (var f = 1; f <= 4; f++) {
    (function(frameIndex){
      mkTex('spider_f' + frameIndex, 38, 30, function(ctx){
        drawOutline(ctx, 38, 30, function(c, isOutline){
          if (isOutline) {
            c.beginPath();
            c.ellipse(19, 15, 10, 8, 0, 0, Math.PI*2);
            // Draw spider legs outline
            c.closePath(); c.stroke();
            return;
          }
          // Obsidian metallic sphere core
          var bodyGrad = c.createRadialGradient(16, 12, 2, 19, 15, 10);
          bodyGrad.addColorStop(0, '#555566');
          bodyGrad.addColorStop(0.6, '#181822');
          bodyGrad.addColorStop(1, '#050508');
          c.fillStyle = bodyGrad;
          c.beginPath();
          c.ellipse(19, 15, 9, 7, 0, 0, Math.PI*2);
          c.fill();
          
          // Pulsing purple core on the back
          var coreGrad = c.createRadialGradient(19, 15, 1, 19, 15, 4);
          coreGrad.addColorStop(0, '#ff00ff');
          coreGrad.addColorStop(0.8, '#8800cc');
          coreGrad.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = coreGrad;
          c.beginPath();
          c.ellipse(19, 15, 4, 3, 0, 0, Math.PI*2);
          c.fill();
          
          // Multiple glowing red cyber-eyes
          c.fillStyle = '#ff0000';
          c.beginPath(); c.arc(25, 12, 1.8, 0, Math.PI*2); c.fill();
          c.beginPath(); c.arc(27, 15, 1.5, 0, Math.PI*2); c.fill();
          c.beginPath(); c.arc(24, 17, 1.2, 0, Math.PI*2); c.fill();
          
          // Specular glint
          c.fillStyle = '#ffffff';
          c.fillRect(16, 10, 2, 1);
          
          // 8 mechanical crawling legs
          c.strokeStyle = '#22222a';
          c.lineWidth = 2;
          
          // Alternate leg extensions based on crawl frame
          var phase = (frameIndex === 1) ? 1 : (frameIndex === 2) ? 0.3 : (frameIndex === 3) ? -1 : -0.3;
          
          // Left legs
          c.beginPath();
          c.moveTo(14, 15); c.lineTo(6, 10 - phase * 4); c.lineTo(2, 16 - phase * 2);
          c.moveTo(14, 15); c.lineTo(5, 15 + phase * 3); c.lineTo(1, 22 + phase * 2);
          c.moveTo(14, 15); c.lineTo(7, 20 - phase * 3); c.lineTo(3, 27 - phase * 1);
          // Right legs
          c.moveTo(24, 15); c.lineTo(32, 10 + phase * 4); c.lineTo(36, 16 + phase * 2);
          c.moveTo(24, 15); c.lineTo(33, 15 - phase * 3); c.lineTo(37, 22 - phase * 2);
          c.moveTo(24, 15); c.lineTo(31, 20 + phase * 3); c.lineTo(35, 27 + phase * 1);
          c.stroke();
        });
      });
    })(f);
  }

  // 5. Cyber-Mantis Slasher (2 Frames animated energy blades)
  for (var f = 1; f <= 2; f++) {
    (function(frameIndex){
      mkTex('mantis_f' + frameIndex, 40, 54, function(ctx){
        drawOutline(ctx, 40, 54, function(c, isOutline){
          if (isOutline) {
            c.beginPath();
            c.ellipse(20, 25, 10, 16, 0, 0, Math.PI*2);
            c.ellipse(20, 10, 6, 6, 0, 0, Math.PI*2);
            c.closePath(); c.stroke();
            return;
          }
          // Emerald carbon green plate gradients
          var bodyGrad = c.createLinearGradient(12, 12, 28, 45);
          bodyGrad.addColorStop(0, '#00ff66');
          bodyGrad.addColorStop(0.4, '#008833');
          bodyGrad.addColorStop(1, '#05220a');
          c.fillStyle = bodyGrad;
          
          // Thorax/Head
          c.beginPath();
          c.ellipse(20, 10, 6, 5, 0, 0, Math.PI*2);
          c.fill();
          
          // Abdomen
          c.beginPath();
          c.ellipse(20, 28, 9, 15, 0, 0, Math.PI*2);
          c.fill();
          
          // Glowing yellow mechanical visors
          c.fillStyle = '#ffea00';
          c.beginPath(); c.arc(16, 9, 2, 0, Math.PI*2); c.fill();
          c.beginPath(); c.arc(24, 9, 2, 0, Math.PI*2); c.fill();
          
          // Translucent magenta wings
          c.fillStyle = 'rgba(255, 0, 180, 0.45)';
          c.strokeStyle = '#ff00aa';
          c.lineWidth = 1;
          var wingY = (frameIndex === 1) ? -6 : 3;
          c.beginPath();
          c.ellipse(15, 22 + wingY, 6, 12 * (frameIndex===1?1.05:0.85), -0.15, 0, Math.PI*2);
          c.ellipse(25, 22 + wingY, 6, 12 * (frameIndex===1?1.05:0.85), 0.15, 0, Math.PI*2);
          c.fill(); c.stroke();
          
          // Giant cyber cyan plasma sabers!
          var bladeState = (frameIndex === 1) ? 0 : 1; // 0 = raised, 1 = slashed forward
          c.strokeStyle = '#00f3ff';
          c.lineWidth = 3.5;
          c.beginPath();
          if (bladeState === 0) {
            // Blades raised ready to slash
            c.moveTo(12, 22); c.lineTo(4, 12); c.lineTo(2, 4);
            c.moveTo(28, 22); c.lineTo(36, 12); c.lineTo(38, 4);
          } else {
            // Blades striking downward/forward
            c.moveTo(12, 22); c.lineTo(6, 32); c.lineTo(2, 42);
            c.moveTo(28, 22); c.lineTo(34, 32); c.lineTo(38, 42);
          }
          c.stroke();
          
          // Inner glowing core of the plasma blades
          c.strokeStyle = '#ffffff';
          c.lineWidth = 1.2;
          c.stroke();
        });
      });
    })(f);
  }

  // 6. Thief Bee - Fast, glowing purple, steals pollen (2 Frames)
  for (var f = 1; f <= 2; f++) {
    (function(frameIndex){
      mkTex('thief_f' + frameIndex, 36, 30, function(ctx){
        drawOutline(ctx, 36, 30, function(c, isOutline){
          if (isOutline) {
            c.beginPath();
            c.ellipse(18, 15, 10, 7, 0, 0, Math.PI*2);
            c.closePath(); c.stroke();
            return;
          }
          // Dark violet metallic body
          var bodyGrad = c.createLinearGradient(8, 8, 28, 22);
          bodyGrad.addColorStop(0, '#aa44ff');
          bodyGrad.addColorStop(0.4, '#6622aa');
          bodyGrad.addColorStop(1, '#220844');
          c.fillStyle = bodyGrad;
          c.beginPath();
          c.ellipse(18, 15, 10, 7, 0, 0, Math.PI*2);
          c.fill();
          // Glowing cyan visor (thief mask style)
          c.fillStyle = '#00ffee';
          c.beginPath();
          c.ellipse(26, 12, 4, 2.5, 0.2, 0, Math.PI*2);
          c.fill();
          // Stolen pollen glow (golden sack on back)
          var sackGlow = c.createRadialGradient(14, 12, 1, 14, 12, 6);
          sackGlow.addColorStop(0, '#FFD700');
          sackGlow.addColorStop(0.5, '#FF8C00');
          sackGlow.addColorStop(1, 'rgba(255,140,0,0)');
          c.fillStyle = sackGlow;
          c.beginPath(); c.arc(14, 12, 6, 0, Math.PI*2); c.fill();
          // Magenta energy wings
          c.fillStyle = 'rgba(255, 0, 200, 0.5)';
          c.strokeStyle = '#ff00aa';
          c.lineWidth = 1;
          var wingY = (frameIndex === 1) ? -5 : 3;
          c.beginPath();
          c.ellipse(13, 10 + wingY, 6, 8 * (frameIndex===1?0.9:0.8), -0.2, 0, Math.PI*2);
          c.fill(); c.stroke();
          // Legs
          c.fillStyle = '#220844';
          c.fillRect(14, 22, 2, 4);
          c.fillRect(20, 22, 2, 4);
        });
      });
    })(f);
  }

  // 7. Stage 2 Mid-Boss: Cyber Hornet Behemoth (2 Frames heavy industrial hover)
  for (var f = 1; f <= 2; f++) {
    (function(frameIndex){
      mkTex('midboss1_f' + frameIndex, 64, 64, function(ctx){
        drawOutline(ctx, 64, 64, function(c, isOutline){
          if (isOutline) {
            c.beginPath();
            c.ellipse(32, 32, 22, 18, 0, 0, Math.PI*2);
            c.rect(10, 24, 12, 16); // Dual Gatlings
            c.rect(42, 24, 12, 16);
            c.closePath(); c.stroke();
            return;
          }
          // Heavy steel plates with brass gradients
          var bodyGrad = c.createLinearGradient(16, 16, 48, 48);
          bodyGrad.addColorStop(0, '#ffd700');
          bodyGrad.addColorStop(0.3, '#d4af37');
          bodyGrad.addColorStop(0.7, '#8b6508');
          bodyGrad.addColorStop(1, '#2c1e00');
          c.fillStyle = bodyGrad;
          c.beginPath();
          c.ellipse(32, 32, 20, 16, 0, 0, Math.PI*2);
          c.fill();
          
          // Industrial warning stripes (black/yellow)
          c.fillStyle = '#111111';
          c.fillRect(24, 18, 4, 28);
          c.fillRect(32, 16, 4, 32);
          c.fillRect(40, 18, 4, 28);
          
          // Glowing green core reactor
          var coreG = c.createRadialGradient(32, 32, 2, 32, 32, 8);
          coreG.addColorStop(0, '#ffffff');
          coreG.addColorStop(0.4, '#00ff66');
          coreG.addColorStop(1, 'rgba(0,255,100,0)');
          c.fillStyle = coreG;
          c.beginPath(); c.ellipse(32, 32, 8, 8, 0, 0, Math.PI*2); c.fill();
          
          // Twin side mounted autocannons
          c.fillStyle = '#333333';
          c.fillRect(10, 24, 8, 16);
          c.fillRect(46, 24, 8, 16);
          c.fillStyle = '#ff2200'; // Hot muzzles
          c.fillRect(10, 31, 2, 2);
          c.fillRect(52, 31, 2, 2);
          
          // Heavy metal mechanical wings
          c.strokeStyle = '#555555';
          c.lineWidth = 3;
          var wingY = (frameIndex === 1) ? -8 : 6;
          c.beginPath();
          c.moveTo(24, 20); c.lineTo(10, 6 + wingY); c.lineTo(2, 14 + wingY);
          c.moveTo(40, 20); c.lineTo(54, 6 + wingY); c.lineTo(62, 14 + wingY);
          c.stroke();
        });
      });
    })(f);
  }

  // 7. Stage 4 Mid-Boss: Scorpio Titan (2 Frames tail pulsing)
  for (var f = 1; f <= 2; f++) {
    (function(frameIndex){
      mkTex('midboss2_f' + frameIndex, 70, 70, function(ctx){
        drawOutline(ctx, 70, 70, function(c, isOutline){
          if (isOutline) {
            c.beginPath();
            c.ellipse(35, 42, 18, 14, 0, 0, Math.PI*2); // main body
            c.moveTo(35, 28); c.quadraticCurveTo(20, 10, 35, 4); // Tail curve
            c.closePath(); c.stroke();
            return;
          }
          // Obsidian armor with iron trim
          var bodyGrad = c.createLinearGradient(20, 28, 50, 56);
          bodyGrad.addColorStop(0, '#555566');
          bodyGrad.addColorStop(0.5, '#22222b');
          bodyGrad.addColorStop(1, '#0a0a0f');
          c.fillStyle = bodyGrad;
          c.beginPath();
          c.ellipse(35, 42, 17, 13, 0, 0, Math.PI*2);
          c.fill();
          
          // Tail articulation joints
          c.strokeStyle = '#22222b';
          c.lineWidth = 4.5;
          c.beginPath();
          c.moveTo(35, 29);
          c.quadraticCurveTo(20, 12, 35, 6);
          c.stroke();
          
          // Heavy plasma laser stinger bulb
          var bulbColor = (frameIndex === 1) ? '#ff0055' : '#ffea00';
          var coreG = c.createRadialGradient(35, 6, 1, 35, 6, 8);
          coreG.addColorStop(0, '#ffffff');
          coreG.addColorStop(0.5, bulbColor);
          coreG.addColorStop(1, 'rgba(255,0,0,0)');
          c.fillStyle = coreG;
          c.beginPath(); c.arc(35, 6, 8, 0, Math.PI*2); c.fill();
          
          // Heavy industrial front pincers
          c.strokeStyle = '#44444c';
          c.lineWidth = 3.5;
          c.beginPath();
          c.moveTo(25, 42); c.quadraticCurveTo(10, 48, 12, 58); // Left claw
          c.moveTo(45, 42); c.quadraticCurveTo(60, 48, 58, 58); // Right claw
          c.stroke();
        });
      });
    })(f);
  }

  // 8. GIGANTIC BEAR BOSS "Ursa Mechanica" (4 Frames - idle, swipe, roar, enraged)
  // Neo Geo style: mechanical armor plates, glowing honey pot belly, cyber claws
  for (var f = 1; f <= 4; f++) {
    (function(frameIndex){
      mkTex('boss_f' + frameIndex, 110, 120, function(ctx){
        drawOutline(ctx, 110, 120, function(c, isOutline){
          if (isOutline) {
            c.beginPath();
            c.ellipse(55, 60, 36, 46, 0, 0, Math.PI*2); // Massive bear body
            c.ellipse(55, 20, 20, 18, 0, 0, Math.PI*2); // Head
            c.closePath(); c.stroke();
            return;
          }
          
          // === FUR + ARMOR PLATED BODY ===
          var bodyGrad = c.createRadialGradient(40, 35, 10, 55, 60, 46);
          bodyGrad.addColorStop(0, '#8B4513'); // Brown fur center
          bodyGrad.addColorStop(0.4, '#5C3317'); // Dark brown
          bodyGrad.addColorStop(0.7, '#3A1F0D'); // Deep brown
          bodyGrad.addColorStop(1, '#1A0E05'); // Almost black edges
          c.fillStyle = bodyGrad;
          c.beginPath();
          c.ellipse(55, 60, 34, 44, 0, 0, Math.PI*2);
          c.fill();
          
          // === MECHANICAL ARMOR PLATES (Neo Geo style riveted steel) ===
          // Shoulder pauldrons
          var armorGrad = c.createLinearGradient(22, 30, 88, 80);
          armorGrad.addColorStop(0, '#888899');
          armorGrad.addColorStop(0.3, '#555566');
          armorGrad.addColorStop(0.7, '#333344');
          armorGrad.addColorStop(1, '#111122');
          c.fillStyle = armorGrad;
          // Left shoulder plate
          c.beginPath(); c.ellipse(30, 42, 16, 12, 0.2, 0, Math.PI*2); c.fill();
          // Right shoulder plate
          c.beginPath(); c.ellipse(80, 42, 16, 12, -0.2, 0, Math.PI*2); c.fill();
          // Chest plate
          c.fillStyle = '#444455';
          c.beginPath(); c.ellipse(55, 55, 18, 14, 0, 0, Math.PI*2); c.fill();
          
          // Rivet details on armor
          c.fillStyle = '#aaaabb';
          var rivets = [[22,35],[22,48],[38,35],[38,48],[72,35],[72,48],[88,35],[88,48]];
          rivets.forEach(function(r){ c.beginPath(); c.arc(r[0],r[1],2,0,Math.PI*2); c.fill(); });
          
          // === GLOWING HONEY POT BELLY (golden, pulsing) ===
          var honeyGlow = 0.7 + Math.sin(frameIndex * 1.2) * 0.3;
          var honeyGrad = c.createRadialGradient(55, 68, 3, 55, 68, 16);
          honeyGrad.addColorStop(0, '#FFFFFF');
          honeyGrad.addColorStop(0.2, '#FFD700');
          honeyGrad.addColorStop(0.6, '#FF8C00');
          honeyGrad.addColorStop(1, 'rgba(139,69,19,'+honeyGlow+')');
          c.fillStyle = honeyGrad;
          c.beginPath(); c.ellipse(55, 68, 14, 12, 0, 0, Math.PI*2); c.fill();
          // Honey drip details
          c.fillStyle = '#FFD700';
          c.fillRect(52, 78, 3, 6);
          c.fillRect(58, 80, 3, 4);
          
          // === BEAR HEAD ===
          var headGrad = c.createRadialGradient(50, 15, 5, 55, 20, 20);
          headGrad.addColorStop(0, '#8B4513');
          headGrad.addColorStop(0.6, '#5C3317');
          headGrad.addColorStop(1, '#2A1508');
          c.fillStyle = headGrad;
          c.beginPath(); c.ellipse(55, 20, 18, 16, 0, 0, Math.PI*2); c.fill();
          
          // Snout / Muzzle
          c.fillStyle = '#A06230';
          c.beginPath(); c.ellipse(55, 24, 10, 7, 0, 0, Math.PI*2); c.fill();
          c.fillStyle = '#1A0E05';
          c.beginPath(); c.ellipse(55, 22, 6, 4, 0, 0, Math.PI*2); c.fill(); // Nose
          
          // Glowing cyber eyes (red, menacing)
          var eyeGlow = c.createRadialGradient(47, 15, 1, 47, 15, 5);
          eyeGlow.addColorStop(0, '#FFFFFF');
          eyeGlow.addColorStop(0.4, '#FF0000');
          eyeGlow.addColorStop(1, 'rgba(255,0,0,0)');
          c.fillStyle = eyeGlow;
          c.beginPath(); c.arc(47, 15, 5, 0, Math.PI*2); c.fill();
          var eyeGlow2 = c.createRadialGradient(63, 15, 1, 63, 15, 5);
          eyeGlow2.addColorStop(0, '#FFFFFF');
          eyeGlow2.addColorStop(0.4, '#FF0000');
          eyeGlow2.addColorStop(1, 'rgba(255,0,0,0)');
          c.fillStyle = eyeGlow2;
          c.beginPath(); c.arc(63, 15, 5, 0, Math.PI*2); c.fill();
          // Pupils
          c.fillStyle = '#FF0000';
          c.beginPath(); c.arc(47, 15, 2, 0, Math.PI*2); c.fill();
          c.beginPath(); c.arc(63, 15, 2, 0, Math.PI*2); c.fill();
          
          // Cyber ears (metal capped)
          c.fillStyle = '#555566';
          c.beginPath(); c.arc(42, 6, 7, 0, Math.PI*2); c.fill();
          c.beginPath(); c.arc(68, 6, 7, 0, Math.PI*2); c.fill();
          c.fillStyle = '#8B4513';
          c.beginPath(); c.arc(42, 6, 4, 0, Math.PI*2); c.fill();
          c.beginPath(); c.arc(68, 6, 4, 0, Math.PI*2); c.fill();
          
          // === CYBER CLAWS (sharp metal, extended based on frame) ===
          c.strokeStyle = '#CCCCDD';
          c.lineWidth = 5;
          c.shadowColor = '#00AAFF';
          c.shadowBlur = 8;
          
          if (frameIndex === 1) {
            // Idle - claws retracted
            c.beginPath(); c.moveTo(28,52); c.lineTo(14,58); c.stroke();
            c.beginPath(); c.moveTo(82,52); c.lineTo(96,58); c.stroke();
          } else if (frameIndex === 2) {
            // Swipe pose - claws extended, one arm forward
            c.beginPath(); c.moveTo(20,50); c.lineTo(4,42); c.stroke(); // Left swipe
            c.beginPath(); c.moveTo(22,56); c.lineTo(6,56); c.stroke();
            c.beginPath(); c.moveTo(24,62); c.lineTo(8,70); c.stroke();
            c.beginPath(); c.moveTo(90,50); c.lineTo(106,42); c.stroke(); // Right swipe
            c.beginPath(); c.moveTo(88,56); c.lineTo(104,56); c.stroke();
            c.beginPath(); c.moveTo(86,62); c.lineTo(102,70); c.stroke();
          } else if (frameIndex === 3) {
            // Roar - both arms raised
            c.beginPath(); c.moveTo(28,38); c.lineTo(14,24); c.stroke();
            c.beginPath(); c.moveTo(30,44); c.lineTo(16,34); c.stroke();
            c.beginPath(); c.moveTo(82,38); c.lineTo(96,24); c.stroke();
            c.beginPath(); c.moveTo(80,44); c.lineTo(94,34); c.stroke();
          } else {
            // Enraged - wild pose, both arms sweeping
            c.beginPath(); c.moveTo(18,40); c.lineTo(2,28); c.stroke();
            c.beginPath(); c.moveTo(20,50); c.lineTo(4,42); c.stroke();
            c.beginPath(); c.moveTo(92,40); c.lineTo(108,28); c.stroke();
            c.beginPath(); c.moveTo(90,50); c.lineTo(106,42); c.stroke();
          }
          c.shadowBlur = 0;
          
          // === ROAR MOUTH (open on roar frames) ===
          if (frameIndex >= 3) {
            c.fillStyle = '#FF2200';
            c.beginPath(); c.ellipse(55, 27, 6, 3, 0, 0, Math.PI*2); c.fill();
            // Teeth
            c.fillStyle = '#FFFFFF';
            c.fillRect(50, 25, 2, 3);
            c.fillRect(54, 25, 2, 3);
            c.fillRect(58, 25, 2, 3);
          }
          
          // === MECHANICAL LEGS ===
          c.strokeStyle = '#444455';
          c.lineWidth = 4;
          c.beginPath();
          c.moveTo(42, 92); c.lineTo(38, 108); // Left leg
          c.moveTo(68, 92); c.lineTo(72, 108); // Right leg
          c.stroke();
          // Steel boots
          c.fillStyle = '#555566';
          c.fillRect(32, 108, 14, 8);
          c.fillRect(62, 108, 14, 8);
          
          // === HONEY PUDDLE AURA (ground effect) ===
          c.fillStyle = 'rgba(255,215,0,' + (0.1 + Math.sin(frameIndex*1.5)*0.08) + ')';
          c.beginPath(); c.ellipse(55, 116, 30, 6, 0, 0, Math.PI*2); c.fill();
        });
      });
    })(f);
  }

  // 9. Doom Claw hydraulic gripper (2 Frames open/closed)
  for (var f = 1; f <= 2; f++) {
    (function(frameIndex){
      mkTex('hand_f' + frameIndex, 120, 150, function(ctx){
        drawOutline(ctx, 120, 150, function(c, isOutline){
          if (isOutline) {
            c.beginPath();
            c.rect(40, 50, 40, 70); // main hydraulic shaft
            c.closePath(); c.stroke();
            return;
          }
          // Metallic dark steel shaft with specular shading
          var metalGrad = c.createLinearGradient(40, 50, 80, 120);
          metalGrad.addColorStop(0, '#777777');
          metalGrad.addColorStop(0.3, '#ffffff');
          metalGrad.addColorStop(0.6, '#333333');
          metalGrad.addColorStop(1, '#111111');
          c.fillStyle = metalGrad;
          c.fillRect(40, 50, 40, 60);
          
          // Yellow/Black Hazard Stripes
          c.fillStyle = '#ffd700';
          c.fillRect(40, 60, 40, 10);
          c.fillRect(40, 80, 40, 10);
          c.fillRect(40, 100, 40, 10);
          c.fillStyle = '#111111';
          c.fillRect(40, 70, 40, 10);
          c.fillRect(40, 90, 40, 10);
          
          // Heavy steel claw joints
          c.fillStyle = '#222226';
          c.beginPath(); c.arc(40, 110, 8, 0, Math.PI*2); c.fill();
          c.beginPath(); c.arc(80, 110, 8, 0, Math.PI*2); c.fill();
          
          // Grab claws open or closed
          c.strokeStyle = '#444448';
          c.lineWidth = 6.5;
          c.beginPath();
          if (frameIndex === 1) {
            // Claw fingers open wide
            c.moveTo(35, 110); c.quadraticCurveTo(15, 120, 10, 138); // Left open claw
            c.moveTo(85, 110); c.quadraticCurveTo(105, 120, 110, 138); // Right open claw
            c.moveTo(60, 110); c.lineTo(60, 142); // Middle plunger claw
          } else {
            // Claw fingers tightly closed / crushing
            c.moveTo(35, 110); c.quadraticCurveTo(45, 130, 52, 142); // Left gripping claw
            c.moveTo(85, 110); c.quadraticCurveTo(75, 130, 68, 142); // Right gripping claw
            c.moveTo(60, 110); c.lineTo(60, 135);
          }
          c.stroke();
          
          // Electric Sparks (Neon cyan/yellow lightning jumping between claws)
          if (frameIndex === 2) {
            c.strokeStyle = '#00ffff';
            c.lineWidth = 1.5;
            c.beginPath();
            c.moveTo(52, 142); c.lineTo(58, 138); c.lineTo(62, 144); c.lineTo(68, 142);
            c.stroke();
          }
        });
      });
    })(f);
  }

  // 10a. Pollen textures — pre-colored, BIGGER (28x28) with bright glow rings for visibility
  // Colors match POLLEN_COLORS[0..3]: 0xff4444, 0x44ff44, 0x4488ff, 0xffcc00
  var POL_COLORS = ['#ff4444','#44ff44','#4488ff','#ffcc00'];
  var POL_GLOWS = ['#ff8888','#88ff88','#88bbff','#ffee88'];
  var POL_DARKS = ['#661111','#116611','#113366','#664400'];
  for(var pci=0; pci<4; pci++){
    (function(idx, color, glow, dark){
      mkTex('pollen_c'+idx, 28, 28, function(c){
        // Outer glow ring (very visible)
        var g2 = c.createRadialGradient(14, 14, 8, 14, 14, 14);
        g2.addColorStop(0, 'rgba(0,0,0,0)');
        g2.addColorStop(0.4, color + '80');  // semi-transparent color
        g2.addColorStop(0.7, glow + '40');
        g2.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g2;
        c.beginPath(); c.arc(14, 14, 14, 0, Math.PI*2); c.fill();
        
        // Solid color disc (main body)
        var g = c.createRadialGradient(14, 14, 1, 14, 14, 9);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.15, glow);
        g.addColorStop(0.4, color);
        g.addColorStop(0.85, dark);
        g.addColorStop(1, 'rgba(0,0,0,0.3)');
        c.fillStyle = g;
        c.beginPath(); c.arc(14, 14, 9, 0, Math.PI*2); c.fill();
        
        // Bright white core (sparkle center)
        c.fillStyle = '#ffffff';
        c.beginPath(); c.arc(14, 14, 3.5, 0, Math.PI*2); c.fill();
        
        // Specular highlight (upper-left)
        c.fillStyle = 'rgba(255,255,255,0.7)';
        c.beginPath(); c.ellipse(12, 10, 3, 2, -0.3, 0, Math.PI*2); c.fill();
        
        // Outer ring (border for definition)
        c.strokeStyle = color;
        c.lineWidth = 1.5;
        c.beginPath(); c.arc(14, 14, 8, 0, Math.PI*2); c.stroke();
      });
    })(pci, POL_COLORS[pci], POL_GLOWS[pci], POL_DARKS[pci]);
  }
  
  // Also keep the base white pollen as fallback
  mkTex('pollen', 18, 18, function(c){
    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(9, 9, 8, 0, Math.PI*2); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.5)';
    c.beginPath(); c.arc(9, 9, 7, 0, Math.PI*2); c.fill();
  });

  // 10b. Bullets and projectiles
  mkTex('bullet', 12, 12, function(c){
    var g = c.createRadialGradient(6, 6, 1, 6, 6, 6);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.3, '#00ffff');
    g.addColorStop(0.8, '#0033cc');
    g.addColorStop(1, 'rgba(0,0,255,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(6, 6, 6, 0, Math.PI*2); c.fill();
  });
  
  mkTex('laser', 8, 24, function(c){
    var g = c.createLinearGradient(0, 0, 8, 0);
    g.addColorStop(0, '#cc00cc');
    g.addColorStop(0.5, '#ffffff');
    g.addColorStop(1, '#cc00cc');
    c.fillStyle = g;
    c.fillRect(0, 0, 8, 24);
  });
  
  mkTex('missile', 16, 16, function(c){
    c.fillStyle = '#cc0000';
    c.beginPath();
    c.ellipse(8, 8, 7, 4, 0, 0, Math.PI*2);
    c.fill();
    c.fillStyle = '#ffcc00'; // thruster core
    c.fillRect(0, 7, 2, 2);
  });
  
  mkTex('wave', 14, 14, function(c){
    c.strokeStyle = '#00ffea';
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(7, 7, 6, -Math.PI/2, Math.PI/2);
    c.stroke();
  });
  
  mkTex('eBullet', 14, 14, function(c){
    var g = c.createRadialGradient(7, 7, 1, 7, 7, 7);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.3, '#ffaa00');
    g.addColorStop(0.7, '#ff3300');
    g.addColorStop(1, 'rgba(255,0,0,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(7, 7, 7, 0, Math.PI*2); c.fill();
  });
  
  mkTex('honey', 16, 16, function(c){
    var g = c.createRadialGradient(8, 8, 1, 8, 8, 8);
    g.addColorStop(0, '#ffee88');
    g.addColorStop(0.3, '#ffcc00');
    g.addColorStop(0.7, '#cc8800');
    g.addColorStop(1, 'rgba(180,120,0,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(8, 8, 8, 0, Math.PI*2); c.fill();
    // Sticky drip
    c.fillStyle = '#ffcc00';
    c.fillRect(6, 13, 4, 3);
    c.fillRect(7, 16, 2, 2);
  });
  
  mkTex('shockwave', 32, 32, function(c){
    c.strokeStyle = '#ffcc00';
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(16, 16, 14, 0, Math.PI*2);
    c.stroke();
    c.strokeStyle = '#ff8800';
    c.lineWidth = 1.5;
    c.beginPath();
    c.arc(16, 16, 10, 0, Math.PI*2);
    c.stroke();
  });
  
  mkTex('pollen', 18, 18, function(c){
    // Base blanca sólida para que setTint() dé el color exacto
    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(9, 9, 8, 0, Math.PI*2); c.fill();
    // Borde semitransparente para suavizar
    c.fillStyle = 'rgba(255,255,255,0.5)';
    c.beginPath(); c.arc(9, 9, 7, 0, Math.PI*2); c.fill();
  });

  // 11. Hives 1 to 5
  function hives(c, s1, s2, s3, s4){
    var bodyG = c.createLinearGradient(4, 4, 52, 48);
    bodyG.addColorStop(0, s1);
    bodyG.addColorStop(0.5, s2);
    bodyG.addColorStop(1, '#111');
    c.fillStyle = bodyG;
    c.fillRect(4, 4, 48, 44);
    
    // Core cyber glowing bars
    c.fillStyle = s3;
    c.fillRect(20, 10, 16, 4);
    c.fillRect(20, 22, 16, 4);
    c.fillRect(20, 34, 16, 4);
    
    // Portal gate
    c.fillStyle = '#000000';
    c.fillRect(24, 18, 8, 22);
    
    // Portal neon outline
    c.strokeStyle = s4;
    c.lineWidth = 1.5;
    c.strokeRect(23, 17, 10, 24);
  }
  
  mkTex('hive1', 56, 52, function(c){hives(c, '#8B6914', '#c4941d', '#ffd700', '#ffee00');});
  mkTex('hive2', 56, 52, function(c){hives(c, '#3a2a1a', '#5a4a3a', '#ff4500', '#ff6600');});
  mkTex('hive3', 56, 52, function(c){hives(c, '#2a2a2a', '#4a4a4a', '#800', '#a00');});
  mkTex('hive4', 56, 52, function(c){hives(c, '#8a6a4a', '#ba9a7a', '#aa8844', '#ddaa66');});
  mkTex('hive5', 56, 52, function(c){hives(c, '#2a6a2a', '#4a9a4a', '#0f0', '#3f3');});

  // 12. Obstacles and scenery items
  mkTex('rock', 36, 28, function(c){
    var g = c.createLinearGradient(4, 4, 32, 24);
    g.addColorStop(0, '#777777');
    g.addColorStop(0.4, '#3a3a3a');
    g.addColorStop(1, '#111111');
    c.fillStyle = g;
    c.fillRect(2, 4, 32, 20);
    c.strokeStyle = '#000000';
    c.lineWidth = 2.5;
    c.strokeRect(2, 4, 32, 20);
    c.fillStyle = '#999999'; // Mineral highlights
    c.fillRect(6, 6, 4, 4);
    c.fillRect(22, 8, 3, 2);
  });
  
  mkTex('tree', 40, 64, function(c){
    c.fillStyle = '#3a1a0a'; // trunk
    c.fillRect(16, 34, 8, 28);
    c.strokeStyle = '#000';
    c.lineWidth = 2.5;
    c.strokeRect(16, 34, 8, 28);
    
    // armored foliage gradient
    var g = c.createLinearGradient(4, 4, 36, 32);
    g.addColorStop(0, '#5a9a5a');
    g.addColorStop(0.5, '#2a5a2a');
    g.addColorStop(1, '#0e260e');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(20, 2); c.lineTo(4, 34); c.lineTo(36, 34);
    c.closePath(); c.fill(); c.stroke();
  });
  
  mkTex('bush', 30, 26, function(c){
    var g = c.createLinearGradient(4, 4, 26, 22);
    g.addColorStop(0, '#3a8a3a');
    g.addColorStop(0.6, '#1a4a1a');
    g.addColorStop(1, '#051805');
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(15, 13, 12, 10, 0, 0, Math.PI*2);
    c.fill();
    c.strokeStyle = '#000';
    c.lineWidth = 2.5;
    c.stroke();
  });
  
  mkTex('flower', 22, 22, function(c){
    c.fillStyle = '#0a5a0a'; // stem
    c.fillRect(10, 10, 2, 12);
    
    // Glowing neon blossom
    var g = c.createRadialGradient(11, 8, 1, 11, 8, 8);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.4, '#ff00aa');
    g.addColorStop(1, '#660044');
    c.fillStyle = g;
    c.beginPath(); c.arc(11, 8, 7, 0, Math.PI*2); c.fill();
    c.strokeStyle = '#000';
    c.stroke();
  });
  
  mkTex('cactus', 26, 60, function(c){
    var g = c.createLinearGradient(4, 6, 22, 54);
    g.addColorStop(0, '#5aaa5a');
    g.addColorStop(0.5, '#2a5a2a');
    g.addColorStop(1, '#0a200a');
    c.fillStyle = g;
    c.fillRect(8, 6, 10, 52);
    c.fillRect(2, 22, 18, 6);
    c.fillRect(2, 16, 6, 12);
    c.strokeStyle = '#000';
    c.lineWidth = 2.5;
    c.strokeRect(8, 6, 10, 52);
  });
  
  mkTex('stalactite', 22, 50, function(c){
    var g = c.createLinearGradient(2, 0, 20, 48);
    g.addColorStop(0, '#44444c');
    g.addColorStop(0.5, '#222228');
    g.addColorStop(1, '#0a0a0f');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(2, 0); c.lineTo(20, 0); c.lineTo(11, 48);
    c.closePath(); c.fill();
    c.strokeStyle = '#000';
    c.stroke();
  });
  
  mkTex('bones', 34, 20, function(c){
    c.strokeStyle = '#e8e8e8';
    c.lineWidth = 2.5;
    c.strokeRect(4, 6, 26, 8);
    c.fillStyle = '#cccccc';
    c.fillRect(8, 2, 4, 16);
    c.fillRect(22, 2, 4, 16);
  });
  
  mkTex('cloud', 80, 36, function(c){
    var g = c.createLinearGradient(10, 6, 70, 30);
    g.addColorStop(0, 'rgba(255,255,255,0.7)');
    g.addColorStop(0.5, 'rgba(200,220,255,0.4)');
    g.addColorStop(1, 'rgba(200,200,200,0)');
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(40, 18, 30, 12, 0, 0, Math.PI*2);
    c.fill();
  });

  // 13. Puzzle Elements
  // Puzzle Flower (colored, used in Meadow)
  function mkPuzzleFlower(key, color, glow) {
    mkTex(key, 24, 24, function(c) {
      c.fillStyle = '#0a5a0a';
      c.fillRect(11, 12, 2, 12);
      var g = c.createRadialGradient(12, 8, 1, 12, 8, 10);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.3, color);
      g.addColorStop(1, glow);
      c.fillStyle = g;
      c.beginPath(); c.arc(12, 8, 9, 0, Math.PI*2); c.fill();
      c.strokeStyle = '#000'; c.lineWidth = 2; c.stroke();
      // Petal highlights
      c.fillStyle = 'rgba(255,255,255,0.3)';
      c.fillRect(8, 4, 3, 2); c.fillRect(15, 5, 2, 3);
    });
  }
  mkPuzzleFlower('pflower_r', '#ff2244', 'rgba(200,0,0,0.6)');
  mkPuzzleFlower('pflower_y', '#ffdd00', 'rgba(200,180,0,0.6)');
  mkPuzzleFlower('pflower_b', '#4488ff', 'rgba(0,100,220,0.6)');

  // Puzzle Beacon (lantern, used in Forest)
  mkTex('pbeacon', 20, 32, function(c) {
    // Post
    c.fillStyle = '#3a2a1a';
    c.fillRect(8, 16, 4, 16);
    // Lantern body
    var g = c.createLinearGradient(4, 4, 16, 16);
    g.addColorStop(0, '#666655'); g.addColorStop(1, '#222222');
    c.fillStyle = g;
    c.fillRect(4, 4, 12, 14);
    c.strokeStyle = '#000'; c.lineWidth = 1.5; c.strokeRect(4, 4, 12, 14);
    // Dim glow
    c.fillStyle = 'rgba(100,200,255,0.15)';
    c.beginPath(); c.arc(10, 11, 4, 0, Math.PI*2); c.fill();
  });
  mkTex('pbeacon_on', 20, 32, function(c) {
    c.fillStyle = '#3a2a1a';
    c.fillRect(8, 16, 4, 16);
    c.fillStyle = '#444433'; c.fillRect(4, 4, 12, 14);
    c.strokeStyle = '#000'; c.lineWidth = 1.5; c.strokeRect(4, 4, 12, 14);
    // Bright glow
    var g = c.createRadialGradient(10, 11, 1, 10, 11, 10);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, '#00ccff'); g.addColorStop(1, 'rgba(0,200,255,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(10, 11, 10, 0, Math.PI*2); c.fill();
  });

  // Puzzle Crystal (used in Cave)
  function mkCrystal(key, color, glowColor) {
    mkTex(key, 20, 28, function(c) {
      var g = c.createLinearGradient(2, 2, 18, 26);
      g.addColorStop(0, color); g.addColorStop(0.6, glowColor); g.addColorStop(1, '#0a0a0f');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(10, 2); c.lineTo(18, 22); c.lineTo(16, 26); c.lineTo(4, 26); c.lineTo(2, 22);
      c.closePath(); c.fill();
      c.strokeStyle = '#000'; c.lineWidth = 1.5; c.stroke();
      // Inner glow
      c.fillStyle = 'rgba(255,255,255,0.25)';
      c.fillRect(9, 8, 2, 8);
    });
  }
  mkCrystal('pcrystal_0', '#00ffcc', '#006655');
  mkCrystal('pcrystal_1', '#ff44aa', '#660033');
  mkCrystal('pcrystal_2', '#ffcc00', '#665500');
  mkCrystal('pcrystal_3', '#8844ff', '#330066');

  // Puzzle Altar (used in Canyon)
  mkTex('paltar', 28, 20, function(c) {
    var g = c.createLinearGradient(2, 2, 26, 18);
    g.addColorStop(0, '#886644'); g.addColorStop(1, '#443322');
    c.fillStyle = g;
    c.fillRect(4, 4, 20, 12);
    c.strokeStyle = '#000'; c.lineWidth = 2; c.strokeRect(4, 4, 20, 12);
    // Symbol
    c.strokeStyle = '#ff6600'; c.lineWidth = 1.5;
    c.beginPath(); c.arc(14, 10, 4, 0, Math.PI*2); c.stroke();
    c.beginPath(); c.moveTo(14, 6); c.lineTo(14, 14); c.stroke();
  });
  mkTex('paltar_on', 28, 20, function(c) {
    c.fillStyle = '#aa8855'; c.fillRect(4, 4, 20, 12);
    c.strokeStyle = '#000'; c.lineWidth = 2; c.strokeRect(4, 4, 20, 12);
    // Glowing symbol
    var g = c.createRadialGradient(14, 10, 0, 14, 10, 10);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#ffaa00'); g.addColorStop(1, 'rgba(255,170,0,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(14, 10, 10, 0, Math.PI*2); c.fill();
  });

  // Puzzle Arrow (directional, used in Garden)
  mkTex('parrow_u', 18, 18, function(c) {
    c.fillStyle = '#00ffcc';
    c.beginPath();
    c.moveTo(9, 2); c.lineTo(16, 16); c.lineTo(2, 16);
    c.closePath(); c.fill();
    c.strokeStyle = '#000'; c.lineWidth = 1.5; c.stroke();
  });
  mkTex('parrow_d', 18, 18, function(c) {
    c.fillStyle = '#ff6600';
    c.beginPath();
    c.moveTo(2, 2); c.lineTo(16, 2); c.lineTo(9, 16);
    c.closePath(); c.fill(); c.stroke();
  });
  mkTex('parrow_l', 18, 18, function(c) {
    c.fillStyle = '#ffcc00';
    c.beginPath();
    c.moveTo(2, 9); c.lineTo(16, 2); c.lineTo(16, 16);
    c.closePath(); c.fill(); c.stroke();
  });
  mkTex('parrow_r', 18, 18, function(c) {
    c.fillStyle = '#ff44aa';
    c.beginPath();
    c.moveTo(2, 2); c.lineTo(16, 9); c.lineTo(2, 16);
    c.closePath(); c.fill(); c.stroke();
  });

  // Puzzle checkpoint ring (for Garden dance)
  mkTex('pcheck', 24, 24, function(c) {
    c.strokeStyle = '#ffd700'; c.lineWidth = 2;
    c.strokeRect(2, 2, 20, 20);
    var g = c.createRadialGradient(12, 12, 1, 12, 12, 10);
    g.addColorStop(0, 'rgba(255,215,0,0.3)'); g.addColorStop(1, 'rgba(255,215,0,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(12, 12, 10, 0, Math.PI*2); c.fill();
  });

  // Switch (off/on for switch puzzles)
  mkTex('switch_off', 24, 20, function(c) {
    // Base
    c.fillStyle = '#555555';
    c.fillRect(2, 8, 20, 10);
    c.strokeStyle = '#000'; c.lineWidth = 1.5; c.strokeRect(2, 8, 20, 10);
    // Button (up position)
    c.fillStyle = '#888888';
    c.fillRect(6, 2, 12, 8);
    c.strokeStyle = '#000'; c.lineWidth = 1.5; c.strokeRect(6, 2, 12, 8);
    // Indicator light (off)
    c.fillStyle = '#333333';
    c.beginPath(); c.arc(18, 13, 3, 0, Math.PI*2); c.fill();
  });
  mkTex('switch_on', 24, 20, function(c) {
    c.fillStyle = '#555555';
    c.fillRect(2, 8, 20, 10);
    c.strokeStyle = '#000'; c.lineWidth = 1.5; c.strokeRect(2, 8, 20, 10);
    // Button (pressed down)
    c.fillStyle = '#666666';
    c.fillRect(6, 5, 12, 5);
    c.strokeStyle = '#000'; c.lineWidth = 1.5; c.strokeRect(6, 5, 12, 5);
    // Indicator light (on - glowing green)
    var g = c.createRadialGradient(18, 13, 0, 18, 13, 5);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.4, '#44ff44');
    g.addColorStop(1, 'rgba(0,255,0,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(18, 13, 5, 0, Math.PI*2); c.fill();
    c.fillStyle = '#44ff44';
    c.beginPath(); c.arc(18, 13, 2, 0, Math.PI*2); c.fill();
  });

  // Ancient Relic (for relic-collection puzzles)
  mkTex('relic', 20, 24, function(c) {
    // Pedestal
    c.fillStyle = '#886644';
    c.fillRect(4, 16, 12, 6);
    c.strokeStyle = '#000'; c.lineWidth = 1.5; c.strokeRect(4, 16, 12, 6);
    // Orb
    var g = c.createRadialGradient(10, 8, 1, 10, 8, 8);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.3, '#ff88ff');
    g.addColorStop(0.6, '#cc44cc');
    g.addColorStop(1, 'rgba(180,0,180,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(10, 8, 7, 0, Math.PI*2); c.fill();
    c.strokeStyle = '#000'; c.lineWidth = 1.5; c.stroke();
    // Glow aura
    c.fillStyle = 'rgba(255,100,255,0.15)';
    c.beginPath(); c.arc(10, 8, 10, 0, Math.PI*2); c.fill();
  });

  // Golden Key (for key-collection puzzles)
  mkTex('key', 16, 20, function(c) {
    // Key bow (circle top)
    var g = c.createRadialGradient(8, 5, 1, 8, 5, 6);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.4, '#ffd700');
    g.addColorStop(1, '#cc8800');
    c.fillStyle = g;
    c.beginPath(); c.arc(8, 5, 5, 0, Math.PI*2); c.fill();
    c.strokeStyle = '#000'; c.lineWidth = 1; c.stroke();
    // Key shaft
    c.fillStyle = '#ffd700';
    c.fillRect(6, 9, 4, 10);
    c.strokeStyle = '#000'; c.lineWidth = 1;
    c.strokeRect(6, 9, 4, 10);
    // Key teeth
    c.fillStyle = '#ffd700';
    c.fillRect(10, 12, 3, 2);
    c.fillRect(10, 16, 3, 2);
    c.strokeRect(10, 12, 3, 2);
    c.strokeRect(10, 16, 3, 2);
  });

  // Gate barrier segments (stone wall)
  mkTex('gate_seg', 40, 80, function(c) {
    var g = c.createLinearGradient(2, 2, 38, 78);
    g.addColorStop(0, '#555555');
    g.addColorStop(0.3, '#444444');
    g.addColorStop(0.6, '#333333');
    g.addColorStop(1, '#222222');
    c.fillStyle = g;
    c.fillRect(0, 0, 40, 80);
    c.strokeStyle = '#000'; c.lineWidth = 1.5; c.strokeRect(0, 0, 40, 80);
    // Brick pattern
    c.strokeStyle = '#1a1a1a'; c.lineWidth = 0.5;
    c.strokeRect(2, 2, 36, 18); c.strokeRect(2, 22, 36, 18);
    c.strokeRect(2, 42, 36, 18); c.strokeRect(2, 62, 36, 18);
    // Glowing lock emblem
    c.fillStyle = 'rgba(255,215,0,0.4)';
    c.beginPath(); c.arc(20, 40, 5, 0, Math.PI*2); c.fill();
    c.fillStyle = '#ffd700';
    c.fillRect(19, 38, 2, 5);
  });
}
