// src/game/helpers.js

/**
 * Check collision between two axis-aligned rectangles (AABB)
 */
export function isColliding(boxA, boxB) {
  return (
    boxA.x < boxB.x + boxB.width &&
    boxA.x + boxA.width > boxB.x &&
    boxA.y < boxB.y + boxB.height &&
    boxA.y + boxA.height > boxB.y
  );
}

/**
 * Create a rectangle from an object with x/y/size/width/height
 */
export function getBoundingBox(obj) {
  return {
    x: obj.x - (obj.size || 0),
    y: obj.y - (obj.size || 0),
    width: obj.width || (obj.size ? obj.size * 2 : 0),
    height: obj.height || (obj.size ? obj.size * 2 : 0),
  };
}

/**
 * Get distance between two points
 */
export function distance(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Clamp a value between min and max
 */
export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}
