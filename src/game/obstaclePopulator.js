// src/game/obstaclePopulator.js
import { createObstacle } from "./obstacle";

/**
 * Populates an area with a semi-random distribution of obstacles.
 * 
 * @param {Object} config - Configuration options.
 * @param {number} config.areaWidth - Width of the world/area in pixels.
 * @param {number} config.areaHeight - Height of the world/area in pixels.
 * @param {string[]} config.obstacleTypes - Types of obstacles to randomly select from.
 * @param {number} config.count - Number of obstacles to create.
 * @param {number} [config.minSize=48] - Minimum obstacle size in pixels.
 * @param {number} [config.maxSize=96] - Maximum obstacle size in pixels.
 * @param {number} [config.margin=100] - Margin from map edges to prevent off-screen spawning.
 * @returns {Array} Array of obstacle objects.
 */
export function obstaclePopulator({
  areaWidth = 3000,
  areaHeight = 3000,
  obstacleTypes = ["crate", "container", "robotBroken"],
  count = 40,
  minSize = 48,
  maxSize = 96,
  margin = 100,
}) {
  const obstacles = [];

  for (let i = 0; i < count; i++) {
    const type = obstacleTypes[Math.floor(Math.random() * obstacleTypes.length)];
    const size = Math.floor(Math.random() * (maxSize - minSize) + minSize);

    const x = Math.random() * (areaWidth - margin * 2) + margin;
    const y = Math.random() * (areaHeight - margin * 2) + margin;

    obstacles.push(createObstacle(x, y, size, size, type));
  }

  return obstacles;
}
