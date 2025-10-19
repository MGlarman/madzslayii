// src/game/enemy.js
import goblinSprite from "../assets/enemies/mutant_goblin.png";

const goblinImage = new Image();
goblinImage.src = goblinSprite;


export function createEnemy(x, y, dialogue = [], speed = 1, data = null, type = "generic") {

  const size = 20;
  const hp = data?.hit_points ?? 30;
  const str = data?.strength ?? 10;
  const dex = data?.dexterity ?? 10;

return {
  x,
  y,
  size,
  color: "red",
  speed,
  dx: speed,
  dy: 0,
  dialogue,
  name: data?.name || "Enemy",
  hp,
  maxHp: hp,
  strength: str,
  dexterity: dex,
  isDead: false,
  attackCooldown: 0,
sprite: type.includes("goblin") ? goblinImage : null,


    // --- Combat logic ---
    calcDamage() {
      // slightly randomized damage for variation
      return Math.floor(this.strength * (0.8 + Math.random() * 0.4));
    },

    calcAttackSpeed() {
      // Base cooldown between attacks in ms (affected by dexterity)
      const base = 1000; // 1 second default
      return Math.max(300, base - this.dexterity * 10);
    },

    tryAttack(player) {
      if (this.isDead || this.hp <= 0) return;

      // Attack cooldown timer
      if (this.attackCooldown > 0) {
        this.attackCooldown -= 16; // ~ per 60fps frame
        return;
      }

      const dist = Math.hypot(this.x - player.x, this.y - player.y);
      if (dist < this.size + player.size + 20) {
        // --- Attack player ---
        const dmg = this.calcDamage();
        player.hp -= dmg; // ✅ player.hp, not player.stats.hp

        console.log(`💢 ${this.name} hit Player for ${dmg} damage!`);

        // Flash orange briefly to show attack
        this.color = "orange";
        setTimeout(() => (this.color = "red"), 150);

        // Reset attack cooldown
        this.attackCooldown = this.calcAttackSpeed();

        // --- Death check for player ---
        if (player.hp <= 0) {
          player.hp = 0;
          player.color = "gray";
          console.log("☠️ Player died!");
        }
      }
    },

    // --- Enemy behavior per frame ---
    update(obstacles = [], player) {
      if (this.isDead) return;

      // Count down attack cooldown
      this.attackCooldown = Math.max(0, this.attackCooldown - 16);

      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // --- Chase player if nearby ---
      if (dist < 200) {
        const stepX = (dx / dist) * this.speed;
        const stepY = (dy / dist) * this.speed;
        this.x += stepX;
        this.y += stepY;
      } else {
        // --- Simple patrol AI ---
        let nextX = this.x + this.dx;
        let nextY = this.y + this.dy;

        const futureBox = {
          x: nextX - this.size,
          y: nextY - this.size,
          width: this.size * 2,
          height: this.size * 2,
        };

        for (const o of obstacles) {
          if (
            futureBox.x < o.x + o.width &&
            futureBox.x + futureBox.width > o.x &&
            futureBox.y < o.y + o.height &&
            futureBox.y + futureBox.height > o.y
          ) {
            // Reverse patrol direction when hitting walls
            this.dx *= -1;
            this.dy *= -1;
            return;
          }
        }

        this.x += this.dx;
        this.y += this.dy;
      }

      // --- Attempt attack if close enough ---
      this.tryAttack(player);
    },

    // --- Rendering ---
    draw(ctx, camera) {
  if (this.isDead) return;

  const drawX = this.x - camera.x;
  const drawY = this.y - camera.y;

  if (this.sprite && this.sprite.complete) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      this.sprite,
      drawX - this.size,
      drawY - this.size,
      this.size * 2,
      this.size * 2
    );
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
  ctx.fillRect(
    drawX - this.size,
    drawY - this.size - 10,
    (this.hp / this.maxHp) * this.size * 2,
    4
  );
}

  };
}
