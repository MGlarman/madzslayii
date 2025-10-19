// src/game/obstacle.js
import { getBoundingBox, isColliding } from "./helpers";
import generatorImg from "../assets/obstacles/sci_fi_generator.png";
import crateImg from "../assets/obstacles/crate.png"
import containerImg from "../assets/obstacles/container.png"
import robotBrokenImg from "../assets/obstacles/robot_broken.png"


const generatorImage = new Image();
generatorImage.src = generatorImg;

const crateImage = new Image()
crateImage.src = crateImg

const containerImage = new Image()
containerImage.src = containerImg

const robotBrokenImage = new Image()
robotBrokenImage.src = robotBrokenImg

export function createObstacle(
  x,
  y,
  width,
  height,
  type = "rock",
  options = {}
) {
  const colors = {
    rock: "#8b5a2b",
    tree: "#228B22",
    wall: "#444",
  };

  const images = {
    generator: generatorImage,
    crate: crateImage,
    container: containerImage,
    robotBroken: robotBrokenImage,
  };

  const image = images[type] || null;

  // options:
  // collisionHeight: height of the collision box (px)
  // collisionOffsetY: positive moves the collision box UP from the bottom (so 0 = aligned to bottom)
  const collisionHeight = options.collisionHeight ?? height;
  const collisionOffsetY = options.collisionOffsetY ?? 0;

  return {
    x,
    y,
    width,
    height,
    type,
    color: colors[type] || "#999",
    image,
    collisionHeight,
    collisionOffsetY,
    origin: options.origin || "topleft", // hint to getBoundingBox if needed

    draw(ctx, camera, debug = false) {
      const dx = this.x - camera.x;
      const dy = this.y - camera.y;

      if (this.image && this.image.complete) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(this.image, dx, dy, this.width, this.height);
      } else {
        ctx.fillStyle = this.color;
        ctx.fillRect(dx, dy, this.width, this.height);
      }

      if (debug) {
        // Draw collision box in red
        const colX = dx;
        const colY = dy + this.height - this.collisionHeight - this.collisionOffsetY;
        ctx.strokeStyle = "red";
        ctx.lineWidth = 1;
        ctx.strokeRect(colX, colY, this.width, this.collisionHeight);
      }
    },

    // collides with player's bounding box (player may be center-origin; helpers handle conversion)
    collides(player) {
      const playerBox = getBoundingBox(player);

      // Build obstacle collision box (top-left coords)
      const obstacleBox = {
        x: this.x,
        // place the collision box so it's aligned to obstacle bottom, offset positive moves it upward
        y: this.y + (this.height - this.collisionHeight) - this.collisionOffsetY,
        width: this.width,
        height: this.collisionHeight,
      };

      return isColliding(playerBox, obstacleBox);
    },
  };
}
