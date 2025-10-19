// src/game/npc.js
import defaultNpcSprite from "../assets/enemies/mutant_goblin.png";
import diarypageSprite from "../assets/interactives/diarypage.png";
import idolSprite from "../assets/interactives/idol.png";
import generatorBrokenImg from "../assets/interactives/sci_fi_generator_broken.png";
import isshueSprite from "../assets/npcs/isshue.png";
import goblinEngineerSprite from "../assets/npcs/goblinengineer.png";
import goblinSprite from "../assets/npcs/goblin.png";


// Sprite registry
const npcSprites = {
  default: defaultNpcSprite,
  diarypage: diarypageSprite,
  idol: idolSprite,
  generatorBroken: generatorBrokenImg,
  isshue: isshueSprite,
  goblinEngineer: goblinEngineerSprite,
  goblin: goblinSprite 
};

export function createNPC(x, y, dialogue = [], type = "default", size = 20) {
  // Ensure type is never null/undefined
  type = type || "default";

  const npc = {
    // --- Base properties ---
    x,
    y,
    size,
    color: "orange",
    name: type.charAt(0).toUpperCase() + type.slice(1),
    dialogue,
    currentDialogueIndex: 0,

    // --- Image handling ---
    image: null,
    imageLoaded: false,
    frame: 0,
    frameTime: 0,
    frameCount: 1,
    frameDelay: 250, // ms per frame

    // --- Dialogue system ---
    interact() {
      if (this.currentDialogueIndex < this.dialogue.length) {
        const line = this.dialogue[this.currentDialogueIndex];
        this.currentDialogueIndex++;
        return line;
      }
      this.currentDialogueIndex = 0;
      return this.dialogue[0] || null;
    },

    // --- Collision checks ---
    isPlayerClose(player) {
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      return Math.hypot(dx, dy) < this.size + player.size + 10;
    },

    collidesWithPlayer(player) {
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      return Math.hypot(dx, dy) < this.size + player.size;
    },

    // --- Update (for animation frames later) ---
    update(deltaTime = 16) {
      if (!this.imageLoaded) return;
      this.frameTime += deltaTime;
      if (this.frameTime > this.frameDelay) {
        this.frame = (this.frame + 1) % this.frameCount;
        this.frameTime = 0;
      }
    },

    // --- Draw ---
    draw(ctx, camera) {
      const drawX = this.x - camera.x;
      const drawY = this.y - camera.y;

      if (this.imageLoaded && this.image) {
        const imgSize = this.size * 2;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(
          this.image,
          drawX - this.size,
          drawY - this.size,
          imgSize,
          imgSize
        );
      } else {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(drawX, drawY, this.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Optional: name tag
      if (this.name) {
        ctx.fillStyle = "white";
        ctx.font = "12px Arial";
        ctx.textAlign = "center";
        ctx.fillText(this.name, drawX, drawY - this.size - 14);
      }
    },
  };

  // --- Load correct sprite ---
  const img = new Image();
  img.src = npcSprites[type] || npcSprites.default;
  img.onload = () => {
    npc.image = img;
    npc.imageLoaded = true;
  };

  return npc;
}
