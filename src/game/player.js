// src/game/player.js
import playerImgSrc from "../assets/players/player.png"; // <-- your PNG

export function createPlayer(x, y) {
  const size = 15;

  const playerImage = new Image();
  playerImage.src = playerImgSrc;

  return {
    // --- Base state ---
    x,
    y,
    size,
    color: "yellow",
    speed: 5,

    // --- Stats ---
    hp: 100,
    maxHp: 100,
    strength: 10,
    dexterity: 10,
    level: 1,
    xp: 0,

    // --- Combat state ---
    attackTarget: null,
    lastAttackTime: 0,
    attackCooldown: 1000, // ms

    // --- Movement ---
    moveTarget: { x, y },

    // --- Image handling ---
    image: playerImage,
    imageLoaded: false,
    frame: 0,
    frameTime: 0,
    frameCount: 1,
    frameDelay: 250, // ms per frame

    update(obstacles = [], npcs = [], enemies = []) {
      if (!this.imageLoaded && this.image.complete) {
        this.imageLoaded = true;
      }

      if (this.isDead) return;

      // --- Combat first ---
      if (this.attackTarget && !this.attackTarget.isDead) {
        this.handleCombat(enemies);
        return;
      }

      // --- Normal movement ---
      const dx = this.moveTarget.x - this.x;
      const dy = this.moveTarget.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 1) return;

      const stepX = (dx / dist) * this.speed;
      const stepY = (dy / dist) * this.speed;

      let nextX = this.x + stepX;
      let nextY = this.y + stepY;

      const blockers = [...obstacles, ...npcs];
      const playerBox = {
        x: nextX - this.size,
        y: nextY - this.size,
        width: this.size * 2,
        height: this.size * 2,
      };

      let collideX = false;
      let collideY = false;

      for (const block of blockers) {
        const blockBox = {
          x: block.x,
          y: block.y,
          width: block.width || block.size * 2,
          height: block.height || block.size * 2,
        };

        const testXBox = { ...playerBox, y: this.y - this.size, x: nextX - this.size };
        if (
          testXBox.x < blockBox.x + blockBox.width &&
          testXBox.x + testXBox.width > blockBox.x &&
          testXBox.y < blockBox.y + blockBox.height &&
          testXBox.y + testXBox.height > blockBox.y
        ) {
          collideX = true;
        }

        const testYBox = { ...playerBox, x: this.x - this.size, y: nextY - this.size };
        if (
          testYBox.x < blockBox.x + blockBox.width &&
          testYBox.x + testYBox.width > blockBox.x &&
          testYBox.y < blockBox.y + blockBox.height &&
          testYBox.y + testYBox.height > blockBox.y
        ) {
          collideY = true;
        }
      }

      if (!collideX) this.x = nextX;
      if (!collideY) this.y = nextY;
    },

    // --- Combat logic ---
    handleCombat(enemies) {
      const target = this.attackTarget;
      if (!target || target.isDead) {
        this.attackTarget = null;
        return;
      }

      const dx = target.x - this.x;
      const dy = target.y - this.y;
      const dist = Math.hypot(dx, dy);

      if (dist > 200) {
        this.attackTarget = null;
        return;
      }

      if (dist > 50) {
        const stepX = (dx / dist) * this.speed * 0.6;
        const stepY = (dy / dist) * this.speed * 0.6;
        this.x += stepX;
        this.y += stepY;
        return;
      }

      const now = performance.now();
      const actualCooldown = this.attackCooldown / (1 + this.dexterity / 20);
      if (now - this.lastAttackTime > actualCooldown) {
        this.lastAttackTime = now;

        const damage = Math.floor(this.strength * (0.8 + Math.random() * 0.4));
        target.hp -= damage;

        console.log(`🗡️ You hit ${target.name || "enemy"} for ${damage} damage!`);

        if (target.hp <= 0) {
          target.isDead = true;
          console.log(`💀 ${target.name || "enemy"} died!`);

          this.attackTarget = null;
          this.gainXP(target.xpValue || 25);

          const index = enemies.indexOf(target);
          if (index !== -1) enemies.splice(index, 1);
        }
      }
    },

    gainXP(amount) {
      this.xp += amount;
      console.log(`⭐ +${amount} XP (Total: ${this.xp})`);

      const xpNeeded = this.level * 100;
      if (this.xp >= xpNeeded) {
        this.xp -= xpNeeded;
        this.level++;
        this.maxHp += 10;
        this.hp = this.maxHp;
        this.strength += 2;
        this.dexterity += 1;
        console.log(`⬆️ Level Up! You are now level ${this.level}`);
      }
    },

    draw(ctx, camera) {
      const drawX = this.x - camera.x;
      const drawY = this.y - camera.y;

      // --- Player image ---
      if (this.imageLoaded && this.image) {
        const imgSize = this.size * 2;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(this.image, drawX - this.size, drawY - this.size, imgSize, imgSize);
      } else {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(drawX, drawY, this.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // --- HP bar ---
      ctx.fillStyle = "red";
      ctx.fillRect(drawX - this.size, drawY - this.size - 10, this.size * 2, 4);
      ctx.fillStyle = "lime";
      const hpWidth = (this.hp / this.maxHp) * this.size * 2;
      ctx.fillRect(drawX - this.size, drawY - this.size - 10, hpWidth, 4);

      // --- XP bar ---
      ctx.fillStyle = "cyan";
      ctx.fillRect(drawX - this.size, drawY + this.size + 6, (this.xp % 100) / 100 * this.size * 2, 3);
    },

    get isDead() {
      return this.hp <= 0;
    },
  };
}
