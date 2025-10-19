// src/game/background.js
export function createBackground(
  tileset,
  tileSize = 32,
  mapWidth = 100,
  mapHeight = 100,
  config = {}
) {
  const {
    tilesPerRow = 3,
    tileCount = 9,
    tint = null,
    pattern = "random", // "random" | "striped" | "checker" | "cave"
  } = config;

  // --- Generate tile map once ---
  const map = [];
  for (let y = 0; y < mapHeight; y++) {
    const row = [];
    for (let x = 0; x < mapWidth; x++) {
      let tileIndex;
      switch (pattern) {
        case "striped":
          tileIndex = (y % tilesPerRow) * tilesPerRow + (x % tilesPerRow);
          break;
        case "checker":
          tileIndex = ((x + y) % 2 === 0 ? 0 : 1);
          break;
        case "cave":
          tileIndex = Math.random() < 0.85 ? 0 : Math.floor(Math.random() * tileCount);
          break;
        default:
          tileIndex = Math.floor(Math.random() * tileCount);
      }
      row.push(tileIndex);
    }
    map.push(row);
  }

  // --- Create offscreen canvas and pre-render ---
  const buffer = document.createElement("canvas");
  const bctx = buffer.getContext("2d");
  buffer.width = mapWidth * tileSize;
  buffer.height = mapHeight * tileSize;

  bctx.imageSmoothingEnabled = false;

  for (let y = 0; y < mapHeight; y++) {
    for (let x = 0; x < mapWidth; x++) {
      const tile = map[y][x];
      const sx = (tile % tilesPerRow) * tileSize;
      const sy = Math.floor(tile / tilesPerRow) * tileSize;
      const dx = x * tileSize;
      const dy = y * tileSize;

      bctx.drawImage(tileset, sx, sy, tileSize, tileSize, dx, dy, tileSize, tileSize);
    }
  }

  // Optional tint overlay for atmosphere (rendered once)
  if (tint) {
    bctx.fillStyle = tint;
    bctx.fillRect(0, 0, buffer.width, buffer.height);
  }

  // --- Return lightweight draw function ---
  return {
    draw(ctx, camera) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        buffer,
        camera.x, camera.y,
        ctx.canvas.width, ctx.canvas.height,
        0, 0,
        ctx.canvas.width, ctx.canvas.height
      );
    },
  };
}
