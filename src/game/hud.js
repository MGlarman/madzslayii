// src/game/hud.js
export function drawHUD(ctx, player, area) {
  if (!player) return;

  // ===============================
  // 🧙 PLAYER PANEL (bottom-left)
  // ===============================
  const panelX = 20;
  const panelY = ctx.canvas.height - 140;
  const panelWidth = 360;
  const panelHeight = 120;

  // --- Gradient background ---
  const grad = ctx.createLinearGradient(panelX, panelY, panelX, panelY + panelHeight);
  grad.addColorStop(0, "#1a0f0f");
  grad.addColorStop(1, "#000");
  ctx.fillStyle = grad;
  ctx.globalAlpha = 0.9;
  ctx.fillRect(panelX, panelY, panelWidth, panelHeight);
  ctx.globalAlpha = 1;

  // --- Fancy border ---
  ctx.strokeStyle = "#b8860b"; // gold
  ctx.lineWidth = 3;
  ctx.strokeRect(panelX, panelY, panelWidth, panelHeight);

  // --- Glow outline ---
  ctx.shadowColor = "#ffcc00";
  ctx.shadowBlur = 8;
  ctx.strokeRect(panelX, panelY, panelWidth, panelHeight);
  ctx.shadowBlur = 0;

  // --- Title ---
  ctx.fillStyle = "#ffd700";
  ctx.font = "bold 18px Georgia";
  ctx.fillText(`⚔️ ${player.name || "Hero"}`, panelX + 10, panelY + 8);

  // --- HP and XP bars ---
  const barWidth = panelWidth - 40;
  const barX = panelX + 20;

  // ❤️ HP Bar
  const hpRatio = player.hp / player.maxHp;
  const hpGrad = ctx.createLinearGradient(barX, 0, barX + barWidth, 0);
  hpGrad.addColorStop(0, "#5a0000");
  hpGrad.addColorStop(0.3, "#a30000");
  hpGrad.addColorStop(1, "#ff1a1a");

  ctx.fillStyle = "#220000";
  ctx.fillRect(barX, panelY + 35, barWidth, 14);
  ctx.fillStyle = hpGrad;
  ctx.fillRect(barX, panelY + 35, barWidth * hpRatio, 14);

  ctx.fillStyle = "white";
  ctx.font = "12px Arial";
  ctx.fillText(`HP: ${Math.floor(player.hp)} / ${player.maxHp}`, barX + 4, panelY + 32);

  // ⭐ XP Bar
  const xpPercent = (player.xp % (player.level * 100)) / (player.level * 100);
  const xpGrad = ctx.createLinearGradient(barX, 0, barX + barWidth, 0);
  xpGrad.addColorStop(0, "#003366");
  xpGrad.addColorStop(0.3, "#0055aa");
  xpGrad.addColorStop(1, "#00ccff");

  ctx.fillStyle = "#001122";
  ctx.fillRect(barX, panelY + 55, barWidth, 10);
  ctx.fillStyle = xpGrad;
  ctx.fillRect(barX, panelY + 55, barWidth * xpPercent, 10);

  ctx.fillStyle = "#aaa";
  ctx.font = "12px Arial";
  ctx.fillText(`XP: ${player.xp}/${player.level * 100}`, barX + 4, panelY + 52);

  // --- Stats ---
  ctx.fillStyle = "#ddd";
  ctx.font = "14px Georgia";
  ctx.fillText(`Lvl ${player.level}`, barX, panelY + 75);
  ctx.fillText(`💪 STR: ${player.strength}`, barX, panelY + 92);
  ctx.fillText(`🎯 DEX: ${player.dexterity}`, barX + 120, panelY + 92);
  ctx.fillText(`🌍 ${area}`, barX + 180, panelY + 75);

  // ===============================
  // 🎯 TARGET PANEL (top-right)
  // ===============================
  const target = player.attackTarget;
  if (target) {
    const tWidth = 260;
    const tHeight = 80;
    const x = ctx.canvas.width - tWidth - 20;
    const y = 20;

    // --- Panel background ---
    const targetGrad = ctx.createLinearGradient(x, y, x, y + tHeight);
    targetGrad.addColorStop(0, "#111");
    targetGrad.addColorStop(1, "#2a0000");
    ctx.fillStyle = targetGrad;
    ctx.globalAlpha = 0.9;
    ctx.fillRect(x, y, tWidth, tHeight);
    ctx.globalAlpha = 1;

    // --- Ornate border ---
    ctx.strokeStyle = target.isDead ? "#555" : "#b8860b";
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, tWidth, tHeight);

    // --- Enemy Name ---
    ctx.fillStyle = target.isDead ? "#888" : "#ff4040";
    ctx.font = "bold 18px Georgia";
    ctx.fillText(`${target.name || "Unknown Beast"}`, x + 12, y + 10);

    // --- HP Bar ---
    const hpRatio = Math.max(0, target.hp / target.maxHp);
    const barWidth = tWidth - 40;
    const barX = x + 20;
    const hpBarY = y + 45;

    const enemyGrad = ctx.createLinearGradient(barX, 0, barX + barWidth, 0);
    enemyGrad.addColorStop(0, "#4d0000");
    enemyGrad.addColorStop(0.3, "#cc0000");
    enemyGrad.addColorStop(1, "#ff5050");

    ctx.fillStyle = "#220000";
    ctx.fillRect(barX, hpBarY, barWidth, 12);
    ctx.fillStyle = enemyGrad;
    ctx.fillRect(barX, hpBarY, barWidth * hpRatio, 12);

    ctx.fillStyle = "#fff";
    ctx.font = "12px Arial";
    if (target.isDead) {
      ctx.fillText(`💀 Dead`, barX + 4, hpBarY - 16);
    } else {
      ctx.fillText(`${Math.floor(target.hp)} / ${target.maxHp} HP`, barX + 4, hpBarY - 16);
    }
  }
}
