// ===== INTEGRAL QUEST – RENDERER =====
// Canvas 2D renderer: tile map + entities + player + HUD.

const Renderer = (() => {
  let canvas, ctx;
  const T = CFG.T;

  const TILE_COLORS = {
    [T.GRASS]: { base: '#4a7c4e', alt: '#527a56' },
    [T.TREE]:  { base: '#2d5a27', alt: '#1e3d1a', top: '#3a7232' },
    [T.PATH]:  { base: '#c4a35a', alt: '#b89048' },
    [T.WATER]: { base: '#3a7ac8', alt: '#2e6ab0' },
    [T.WALL]:  { base: '#5a5a6a', alt: '#4a4a5a' },
    [T.FLOOR]: { base: '#8c8c9c', alt: '#7a7a8a' },
    [T.WOOD]:  { base: '#9a7030', alt: '#8a6028' },
    [T.DOOR]:  { base: '#c07020', alt: '#a06010' },
    [T.PORTAL]:{ base: '#8020a0', alt: '#601080' },
    [T.DARK]:  { base: '#1e1e2e', alt: '#16161e' },
    [T.ROCK]:  { base: '#484858', alt: '#3c3c4c' },
    [T.DIRT]:  { base: '#9a7848', alt: '#8a6838' },
  };

  const NPC_COLORS = {
    blacksmith: '#ff6600',
    questgiver: '#00ccff',
    innkeeper:  '#ff00cc',
    professor:  '#00ff88',
  };

  function init(canvasEl) {
    canvas = canvasEl;
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
  }

  function clear() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  function drawTile(tx, ty, screenX, screenY, size) {
    const mapId = State.get().zone;
    const map   = Maps.get(mapId);
    if (!map) return;
    const tileId = map.tiles[ty]?.[tx] ?? T.WALL;
    const colors = TILE_COLORS[tileId] || TILE_COLORS[T.DARK];
    const alt = ((tx + ty) % 2 === 0);

    ctx.fillStyle = alt ? colors.alt : colors.base;
    ctx.fillRect(screenX, screenY, size, size);

    if (tileId === T.TREE) {
      ctx.fillStyle = '#6b4226';
      ctx.fillRect(screenX + size * 0.4, screenY + size * 0.6, size * 0.2, size * 0.4);
      ctx.fillStyle = colors.top || '#3a7232';
      ctx.beginPath();
      ctx.arc(screenX + size/2, screenY + size * 0.45, size * 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2d5a27';
      ctx.beginPath();
      ctx.arc(screenX + size/2, screenY + size * 0.38, size * 0.28, 0, Math.PI * 2);
      ctx.fill();
    } else if (tileId === T.WATER) {
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 1;
      for (let w = 0; w < 3; w++) {
        ctx.beginPath();
        ctx.moveTo(screenX + 4 + w * 10, screenY + size/2 + (w%2===0?2:-2));
        ctx.bezierCurveTo(
          screenX + 8 + w * 10, screenY + size/2 - 4,
          screenX + 12 + w * 10, screenY + size/2 + 4,
          screenX + 16 + w * 10, screenY + size/2 + (w%2===0?2:-2)
        );
        ctx.stroke();
      }
    } else if (tileId === T.DOOR) {
      ctx.fillStyle = '#804010';
      ctx.fillRect(screenX + size*0.25, screenY + size*0.2, size*0.5, size*0.7);
      ctx.fillStyle = '#ffd700';
      ctx.beginPath();
      ctx.arc(screenX + size*0.65, screenY + size*0.55, 3, 0, Math.PI*2);
      ctx.fill();
    } else if (tileId === T.PORTAL) {
      const t = Date.now() / 500;
      const r = (Math.sin(t) + 1) * 0.5;
      const grad = ctx.createRadialGradient(
        screenX + size/2, screenY + size/2, 2,
        screenX + size/2, screenY + size/2, size * 0.4
      );
      grad.addColorStop(0, `rgba(0,255,65,${0.8 + r * 0.2})`);
      grad.addColorStop(1, 'rgba(0,80,20,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(screenX + size/2, screenY + size/2, size * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(0,255,65,${0.5 + r * 0.3})`;
      ctx.font = `${size * 0.5}px monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('>', screenX + size/2, screenY + size/2);
    } else if (tileId === T.DIRT) {
      // Textura de terra com graos
      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      for (let i = 0; i < 4; i++) {
        const dx = ((tx * 7 + i * 13) % 30) + 4;
        const dy = ((ty * 11 + i * 17) % 28) + 4;
        ctx.fillRect(screenX + dx, screenY + dy, 2, 2);
      }
    } else if (tileId === T.FLOOR) {
      ctx.strokeStyle = 'rgba(0,0,0,0.15)';
      ctx.lineWidth = 0.5;
      ctx.strokeRect(screenX + 2, screenY + 2, size - 4, size - 4);
    }
  }

  function drawMapLayer(camX, camY) {
    const mapId = State.get().zone;
    const map   = Maps.get(mapId);
    if (!map) return;
    const S = CFG.TILE;
    for (let row = 0; row < CFG.ROWS; row++) {
      for (let col = 0; col < CFG.COLS; col++) {
        drawTile(camX + col, camY + row, col * S, row * S, S);
      }
    }
  }

  function drawPortals(camX, camY) {
    const mapId = State.get().zone;
    const map   = Maps.get(mapId);
    if (!map || !map.portals) return;
    const S = CFG.TILE;
    map.portals.forEach(p => {
      const sx = (p.x - camX) * S;
      const sy = (p.y - camY) * S;
      if (sx < -S || sy < -S || sx > CFG.CANVAS_W || sy > CFG.CANVAS_H) return;
      const t  = Date.now() / 600;
      const pulse = (Math.sin(t) + 1) * 0.5;
      ctx.fillStyle = `rgba(0, 255, 65, ${0.4 + pulse * 0.3})`;
      ctx.fillRect(sx, sy, S, S);
      ctx.fillStyle = `rgba(0, 255, 65, ${0.7 + pulse * 0.3})`;
      ctx.font = `${S * 0.55}px monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('>>', sx + S/2, sy + S/2);
    });
  }

  function drawEntities(camX, camY) {
    const mapId = State.get().zone;
    const map   = Maps.get(mapId);
    if (!map || !map.entities) return;
    const S = CFG.TILE;

    map.entities.forEach(e => {
      const sx = (e.x - camX) * S;
      const sy = (e.y - camY) * S;
      if (sx < -S || sy < -S || sx > CFG.CANVAS_W || sy > CFG.CANVAS_H) return;

      if (e.type === 'npc') {
        const col = NPC_COLORS[e.id] || '#aaaaff';
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        ctx.ellipse(sx + S/2, sy + S*0.88, S*0.3, S*0.1, 0, 0, Math.PI*2);
        ctx.fill();
        ctx.fillStyle = col;
        ctx.fillRect(sx + S*0.3, sy + S*0.4, S*0.4, S*0.45);
        ctx.fillStyle = '#f5c9a0';
        ctx.beginPath();
        ctx.arc(sx + S/2, sy + S*0.3, S*0.2, 0, Math.PI*2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(e.name.split(' ')[0], sx + S/2, sy + S*0.05);
        const actionIcon = { forge: '[F]', quest: '[!]', inn: '[Z]', tutorial: '[?]', questboard: '[Q]' };
        const icon = actionIcon[e.action];
        if (icon) {
          ctx.font = `bold ${S*0.22}px monospace`;
          ctx.fillStyle = '#00ff41';
          ctx.fillText(icon, sx + S/2, sy - S*0.05);
        }
      } else if (e.type === 'sign') {
        ctx.fillStyle = '#c08040';
        ctx.fillRect(sx + S*0.3, sy + S*0.2, S*0.4, S*0.5);
        ctx.fillStyle = '#604020';
        ctx.fillRect(sx + S*0.47, sy + S*0.7, S*0.06, S*0.25);
        ctx.fillStyle = '#00ff41';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('!', sx + S/2, sy + S*0.5);
      }
    });

    if (map.mathCurves) {
      map.mathCurves.forEach(c => {
        const sx = (c.x - camX) * S;
        const sy = (c.y - camY) * S;
        if (sx < -S || sy < -S || sx > CFG.CANVAS_W || sy > CFG.CANVAS_H) return;
        const t = Date.now() / 800;
        const pulse = (Math.sin(t) + 1) * 0.5;
        ctx.strokeStyle = `rgba(0, 255, 255, ${0.5 + pulse * 0.4})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i <= 20; i++) {
          const px = sx + (i / 20) * S;
          const py = sy + S/2 - Math.pow((i - 10)/10, 2) * S * 0.3;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.fillStyle = `rgba(0, 255, 255, ${0.7 + pulse * 0.3})`;
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('?', sx + S/2, sy + S*0.25);
      });
    }
  }

  function drawEnemySpawns(enemies, camX, camY) {
    if (!enemies) return;
    const S = CFG.TILE;
    enemies.forEach(e => {
      if (!e.alive || e.screenX === undefined) return;
      const sx = e.screenX - camX * S;
      const sy = e.screenY - camY * S;
      const t = Date.now() / 400;
      const bob = Math.sin(t + e.id) * 3;
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.ellipse(sx + S/2, sy + S*0.88, S*0.28, S*0.08, 0, 0, Math.PI*2);
      ctx.fill();
      ctx.font = `${S*0.55}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(e.emoji || '>', sx + S/2, sy + S/2 + bob);
      const hpPct = e.hp / e.maxHp;
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(sx + 4, sy + 2, S - 8, 4);
      ctx.fillStyle = hpPct > 0.5 ? '#00ff41' : hpPct > 0.25 ? '#ffcc00' : '#ff0033';
      ctx.fillRect(sx + 4, sy + 2, (S - 8) * hpPct, 4);
    });
  }

  function drawBossMarker(bossId, bossPos, camX, camY, defeated) {
    if (!bossPos) return;
    const S = CFG.TILE;
    const sx = (bossPos.x - camX) * S;
    const sy = (bossPos.y - camY) * S;
    if (sx < -S || sy < -S || sx > CFG.CANVAS_W || sy > CFG.CANVAS_H) return;

    if (defeated) {
      ctx.fillStyle = 'rgba(100,100,100,0.4)';
      ctx.fillRect(sx, sy, S, S);
      ctx.font = `${S*0.6}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('X', sx + S/2, sy + S/2);
    } else {
      const t = Date.now() / 300;
      const pulse = (Math.sin(t) + 1) * 0.5;
      ctx.fillStyle = `rgba(255, 0, 51, ${0.3 + pulse * 0.3})`;
      ctx.fillRect(sx, sy, S, S);
      const emojis = { boss1: '🌿', boss2: '🌑', boss3: '🐉' };
      ctx.font = `${S*0.65}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(emojis[bossId] || '!', sx + S/2, sy + S/2);
      ctx.fillStyle = '#ff0033';
      ctx.font = 'bold 8px monospace';
      ctx.fillText('BOSS', sx + S/2, sy + S*0.1);
    }
  }

  function drawPlayer(px, py, camX, camY) {
    const S = CFG.TILE;
    const sx = (px - camX) * S;
    const sy = (py - camY) * S;
    const t = Date.now() / 200;
    const bob = (Math.abs(Math.sin(t)) * 3);

    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(sx + S/2, sy + S*0.9, S*0.3, S*0.1, 0, 0, Math.PI*2);
    ctx.fill();

    const equipLvl = State.get().player.equipLevel;
    const armorColors = ['#888','#c0c0c0','#c8a820','#00ccff','#cc00ff','#ff0033'];
    const armor = armorColors[equipLvl] || '#888';

    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(sx + S*0.2, sy + S*0.35 + bob, S*0.6, S*0.5);
    ctx.fillStyle = armor;
    ctx.fillRect(sx + S*0.28, sy + S*0.38 + bob, S*0.44, S*0.38);
    ctx.fillStyle = '#f5c9a0';
    ctx.beginPath();
    ctx.arc(sx + S/2, sy + S*0.27 + bob, S*0.18, 0, Math.PI*2);
    ctx.fill();
    ctx.fillStyle = armor;
    ctx.beginPath();
    ctx.arc(sx + S/2, sy + S*0.22 + bob, S*0.19, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#e8e8e8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx + S*0.72, sy + S*0.42 + bob);
    ctx.lineTo(sx + S*0.85, sy + S*0.72 + bob);
    ctx.stroke();
    ctx.fillStyle = '#c8a820';
    ctx.fillRect(sx + S*0.67, sy + S*0.44 + bob, S*0.1, S*0.05);
  }

  function drawHUD(gameState) {
    const s = State.get();
    const p = s.player;
    const W = CFG.CANVAS_W;
    const H = CFG.CANVAS_H;
    const equip = State.getEquip();

    ctx.fillStyle = 'rgba(0,5,10,0.9)';
    ctx.fillRect(0, H - 55, W, 55);

    // Scanline effect on HUD
    ctx.strokeStyle = 'rgba(0,255,65,0.05)';
    ctx.lineWidth = 1;
    for (let i = H - 55; i < H; i += 3) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(W, i);
      ctx.stroke();
    }

    const hpPct = p.hp / p.maxHp;
    ctx.fillStyle = '#111';
    ctx.fillRect(10, H - 45, 180, 14);
    ctx.fillStyle = hpPct > 0.5 ? '#00ff41' : hpPct > 0.25 ? '#ffcc00' : '#ff0033';
    ctx.fillRect(10, H - 45, 180 * hpPct, 14);
    ctx.strokeStyle = '#00ff41';
    ctx.lineWidth = 1;
    ctx.strokeRect(10, H - 45, 180, 14);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`HP: ${p.hp}/${p.maxHp}`, 14, H - 38);

    const xpPct = p.xp / (p.level * 100);
    ctx.fillStyle = '#111';
    ctx.fillRect(10, H - 26, 180, 8);
    ctx.fillStyle = '#00ccff';
    ctx.fillRect(10, H - 26, 180 * xpPct, 8);
    ctx.strokeStyle = '#00ccff';
    ctx.strokeRect(10, H - 26, 180, 8);
    ctx.fillStyle = '#00ccff';
    ctx.font = '9px monospace';
    ctx.fillText(`XP: ${p.xp}/${p.level * 100}  Nivel ${p.level}`, 10, H - 12);

    ctx.fillStyle = '#ffcc00';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`[${equip.name}]  ${p.gold}g`, W/2, H - 38);

    const map = Maps.get(s.zone);
    ctx.fillStyle = '#00ff41';
    ctx.font = '10px monospace';
    ctx.fillText(map ? `// ${map.name}` : `// ${s.zone}`, W/2, H - 18);

    ctx.fillStyle = '#555';
    ctx.font = '9px monospace';
    ctx.textAlign = 'right';
    ctx.fillText('WASD=mover | E=interagir | ESC=fechar', W - 8, H - 10);

    if (gameState.notification) {
      const alpha = Math.min(1, gameState.notification.life / 60);
      const color = { gold: '#ffcc00', info: '#00ccff', warn: '#ff6600', ok: '#00ff41' }[gameState.notification.type] || '#fff';
      ctx.fillStyle = `rgba(0,5,10,${alpha * 0.85})`;
      ctx.fillRect(W/2 - 180, H - 120, 360, 30);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.strokeRect(W/2 - 180, H - 120, 360, 30);
      ctx.fillStyle = color;
      ctx.globalAlpha = alpha;
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(gameState.notification.text, W/2, H - 101);
      ctx.globalAlpha = 1;
    }

    drawZoneIndicator(s);
  }

  function drawZoneIndicator(s) {
    const W = CFG.CANVAS_W;
    const zones = ['eldoria', 'forest1', 'forest2', 'dungeon'];
    const labels = ['Eldoria', 'Floresta', 'Sombria', 'Dungeon'];
    const x0 = W - 170, y0 = 8;

    ctx.fillStyle = 'rgba(0,5,10,0.75)';
    ctx.fillRect(x0 - 4, y0 - 4, 174, 26);
    ctx.strokeStyle = 'rgba(0,255,65,0.3)';
    ctx.strokeRect(x0 - 4, y0 - 4, 174, 26);

    zones.forEach((z, i) => {
      const unlocked = s.unlockedZones.includes(z);
      const active   = s.zone === z;
      ctx.fillStyle = active ? '#00ff41' : (unlocked ? '#00ccff' : '#333');
      ctx.font = active ? 'bold 10px monospace' : '9px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(labels[i], x0 + i * 42, y0 + 12);
    });
  }

  function drawInteractionPrompt(text) {
    const W = CFG.CANVAS_W;
    const H = CFG.CANVAS_H;
    ctx.fillStyle = 'rgba(0,5,10,0.85)';
    ctx.fillRect(W/2 - 150, H - 100, 300, 28);
    ctx.strokeStyle = '#00ff41';
    ctx.lineWidth = 1;
    ctx.strokeRect(W/2 - 150, H - 100, 300, 28);
    ctx.fillStyle = '#00ff41';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`[E] ${text}`, W/2, H - 86);
  }

  function drawDialogBox(lines, speakerName) {
    const W = CFG.CANVAS_W;
    const H = CFG.CANVAS_H;
    ctx.fillStyle = 'rgba(0,5,10,0.95)';
    ctx.fillRect(10, H/2 - 10, W - 20, 130);
    ctx.strokeStyle = '#00ff41';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, H/2 - 10, W - 20, 130);

    if (speakerName) {
      ctx.fillStyle = '#00ff41';
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(`// ${speakerName}`, 22, H/2 - 6);
    }

    ctx.fillStyle = '#e0e0ff';
    ctx.font = '12px monospace';
    lines.forEach((line, i) => {
      ctx.fillText(line, 22, H/2 + 14 + i * 18);
    });

    ctx.fillStyle = '#555';
    ctx.font = '10px monospace';
    ctx.textAlign = 'right';
    ctx.fillText('[E] Continuar', W - 22, H/2 + 108);
  }

  function drawTitle() {
    const W = CFG.CANVAS_W;
    const H = CFG.CANVAS_H;
    const t = Date.now() / 1000;

    // Background
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#000508');
    grad.addColorStop(1, '#0a0015');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Grid lines (cyberpunk)
    ctx.strokeStyle = 'rgba(0,255,65,0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Scanlines
    ctx.fillStyle = 'rgba(0,0,0,0.1)';
    for (let y = 0; y < H; y += 3) {
      ctx.fillRect(0, y, W, 1);
    }

    // Digital rain effect
    ctx.font = '12px monospace';
    for (let i = 0; i < 30; i++) {
      const x = (i * 137.508 % W);
      const y = ((t * 50 + i * 97.3) % (H * 0.7));
      const alpha = (Math.sin(t * 2 + i) + 1) * 0.3;
      ctx.fillStyle = `rgba(0,255,65,${alpha})`;
      const chars = ['0','1','∫','dx','x','∑','π'];
      ctx.fillText(chars[i % chars.length], x, y);
    }

    // Sine curves
    ctx.strokeStyle = 'rgba(0,204,255,0.2)';
    ctx.lineWidth = 2;
    for (let c = 0; c < 3; c++) {
      ctx.beginPath();
      for (let x = 0; x <= W; x += 4) {
        const y = H * 0.55 + Math.sin(x / 80 + t * 0.5 + c * 1.2) * 40 + c * 30;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Integral symbol
    ctx.fillStyle = 'rgba(0,255,65,0.08)';
    ctx.font = '160px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('∫', W/2 - 100, H/2 + 20);

    // Title with glitch effect
    ctx.shadowColor = '#00ff41';
    ctx.shadowBlur = 30;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 56px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Glitch offset
    const glitch = Math.random() > 0.95;
    const gx = glitch ? (Math.random() - 0.5) * 4 : 0;
    const gy = glitch ? (Math.random() - 0.5) * 2 : 0;

    // Red channel offset (glitch)
    if (glitch) {
      ctx.fillStyle = 'rgba(255,0,51,0.5)';
      ctx.fillText('INTEGRAL QUEST', W/2 + 2, H * 0.22 + 1);
      ctx.fillStyle = 'rgba(0,204,255,0.5)';
      ctx.fillText('INTEGRAL QUEST', W/2 - 2, H * 0.22 - 1);
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillText('INTEGRAL QUEST', W/2 + gx, H * 0.22 + gy);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#00ff41';
    ctx.font = '18px monospace';
    ctx.fillText('// RPG Educativo de Calculo Integral', W/2, H * 0.34);

    ctx.fillStyle = 'rgba(0,204,255,0.8)';
    ctx.font = '20px monospace';
    ctx.fillText('∫ f(x) dx = F(x) + C', W/2, H * 0.44);
  }

  function drawGameOver() {
    const W = CFG.CANVAS_W, H = CFG.CANVAS_H;
    ctx.fillStyle = 'rgba(0,0,0,0.9)';
    ctx.fillRect(0, 0, W, H);
    ctx.shadowColor = '#ff0033';
    ctx.shadowBlur = 30;
    ctx.fillStyle = '#ff0033';
    ctx.font = 'bold 52px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SISTEMA_FALHA', W/2, H/2 - 30);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#888';
    ctx.font = '16px monospace';
    ctx.fillText('Voce foi derrotado. Estude as integrais e tente novamente!', W/2, H/2 + 20);
  }

  function drawVictory() {
    const W = CFG.CANVAS_W, H = CFG.CANVAS_H;
    const t = Date.now() / 1000;

    ctx.fillStyle = '#000508';
    ctx.fillRect(0, 0, W, H);

    // Grid
    ctx.strokeStyle = 'rgba(0,255,65,0.1)';
    for (let x = 0; x < W; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }

    ctx.shadowColor = '#00ff41';
    ctx.shadowBlur = 40;
    ctx.fillStyle = '#00ff41';
    ctx.font = 'bold 50px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('// VITORIA //', W/2, H * 0.25);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#00ccff';
    ctx.font = '16px monospace';
    ctx.fillText('Voce dominou o Calculo Integral e derrotou o Dragao Arcano!', W/2, H * 0.4);

    ctx.fillStyle = 'rgba(0,255,65,0.7)';
    ctx.font = '16px monospace';
    ctx.fillText('int_0^inf conhecimento dx = inf', W/2, H * 0.52);
  }

  return { init, clear, drawMapLayer, drawPortals, drawEntities, drawEnemySpawns,
    drawBossMarker, drawPlayer, drawHUD, drawInteractionPrompt, drawDialogBox,
    drawTitle, drawGameOver, drawVictory };
})();
