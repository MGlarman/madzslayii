import portalImg from "../assets/obstacles/portal.png"; // adjust path if needed

// Preload portal image
const portalImage = new Image();
portalImage.src = portalImg;

export function createPortal(x, y, width, height, targetArea) {
  return {
    x,
    y,
    width,
    height,
    targetArea,
    image: portalImage,

    draw(ctx, camera) {
      const dx = this.x - camera.x;
      const dy = this.y - camera.y;

      if (this.image && this.image.complete) {
        ctx.imageSmoothingEnabled = false; // keep pixel art sharp
        ctx.drawImage(this.image, dx, dy, this.width, this.height);
      } else {
        // fallback if image hasn't loaded yet
        ctx.fillStyle = "purple";
        ctx.fillRect(dx, dy, this.width, this.height);
      }
    },

    // --- Teleport trigger zone ---
    isPlayerInside(player) {
      return (
        player.x + player.size > this.x &&
        player.x - player.size < this.x + this.width &&
        player.y + player.size > this.y &&
        player.y - player.size < this.y + this.height
      );
    },

    // --- Optional collision logic (if portals block movement) ---
    collidesWithPlayer(player) {
      return this.isPlayerInside(player);
    },
  };
}
