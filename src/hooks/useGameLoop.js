import { useRef, useEffect, useState } from "react";
import { createPlayer } from "../game/player";
import { createPortal } from "../game/portal";
import { createNPC } from "../game/npc";
import { createObstacle } from "../game/obstacle";
import { createEnemy } from "../game/enemy";
import { drawHUD } from "../game/hud";
import { createBackground } from "../game/background";
import { obstaclePopulator } from "../game/obstaclePopulator";
import sciFiTiles from "../assets/tilesets/sci_fi_tiles.png";
import caveTiles from "../assets/tilesets/sci_fi_tiles2.png";
import forestTiles from "../assets/tilesets/sci_fi_tiles3.png"

//imports react hooks and factory function to create game entities

//handles entire game loop - animation, logic, input, drawing - for canvas passed via canvasRef
export function useGameLoop(canvasRef) {
  //stores NPC dialogue text shown
  const [currentDialogue, setCurrentDialogue] = useState(null);
  //tracks the area that the player is in
  const [area, setArea] = useState("start");

const tileset = new Image();
tileset.src = sciFiTiles;

const backgroundRefs = useRef({});

useEffect(() => {
  const tilesets = {
    start: sciFiTiles,
    cave: caveTiles,
    forest: forestTiles
  };

  for (const [areaName, src] of Object.entries(tilesets)) {
    const img = new Image();
    img.src = src;
    img.onload = () => {
      backgroundRefs.current[areaName] = createBackground(img, 32, 200, 200);
    };
  }
}, []);


  //world defines the playable world
  const world = { width: 3000, height: 3000 };
  
  //defines which part is visible
  const camera = { x: 0, y: 0 };
  const playerRef = useRef(null);
  const justTeleportedRef = useRef(false);

  // --- Area-specific obstacles ---
const areaObstacles = useRef({
  start: obstaclePopulator({
    areaWidth: 3000,
    areaHeight: 3000,
    obstacleTypes: ["crate", "container", "robotBroken"],
    count: 20,
  }),
  cave: obstaclePopulator({
    areaWidth: 3000,
    areaHeight: 3000,
    obstacleTypes: ["crate", "container"],
    count: 15,
  }),
  forest: obstaclePopulator({
    areaWidth: 3000,
    areaHeight: 3000,
    obstacleTypes: ["container", "robotBroken", "crate"],
    count: 25,
  }),
});


// --- Area-specific NPCs ---
const areaNPCs = useRef({
  start: [
    createNPC(
      600,
      500,
      [
        "You there!",
        "You must help me at once!",
        "Gaul has betrayed the trust of the order.",
        "The ship is falling apart! Deal with Gaul."
      ],
      "isshue"
    ),
    createNPC(
      400,
      400,
      ["Gaul has betrayed us!", "The ship is coming apart!"],
      "goblin"
    ),
        createNPC(
      600,
      700,
      ["An idol of the old divines.", "Who does it serve now?"],
      "idol"
    )
  ],
  cave: [
    createNPC(
      300,
      300,
      [
        "It's dark out here...",
        "Only the stars to keep us company",
        "Watch your step. Or you may end up floating too."
      ],
      "goblinEngineer"
    ),
    createNPC(
      650,
      850,
      [
        "A broken generator.",
        "A power source is missing.",
        "Gaul must have come through here."
      ],
      "generatorBroken",
      64
    ),
        createNPC(
      850,
      850,
      [
        "You find some of Gaul's notes.",
        "They look like gibberish to you."
      ],
      "diarypage",
    ),
          createNPC(
      550,
      850,
      [
        "More of Gaul's notes.",
        "You can only read the bottom.",
        "I have done the math!",
        "We can still save the planet!"
      ],
      "diarypage",
    )
  ],
  forest: [
    createNPC(
      400,
      400,
      [
        "The whole ship is coming apart!",
        "The Engineer has gone mad!",
        "You must defeat Gaul."
      ],
      "goblin"
    ),
        createNPC(
      600,
      500,
      [
        "You find a diary page.",
        "It is signed by Gaul",
        "This planet is failing.",
        "We are leaving now for good.",

      ],
      "diarypage"
    ),
        createNPC(
      200,
      800,
      [
        "You find another diary page.",
        "I leave this diary for posteriority.",
        "I am saving the planet."
      ],
      "diarypage"
    ),
        createNPC(
      700,
      300,
      [
        "The others are calling me mad.",
        "I have given others a chance.",
        "I give them the light of hope."
      ],
      "diarypage"
    )
  ]
});


  // --- Area-specific portals ---
  const areaPortals = {
    start: [{ x: 700, y: 500, targetArea: "cave" }],
    cave: [
      { x: 100, y: 100, targetArea: "start" },
      { x: 1500, y: 800, targetArea: "forest" },
    ],
    forest: [{ x: 300, y: 300, targetArea: "cave" }],
  };

  // --- Enemies stored in ref for real-time access ---
  const enemiesRef = useRef({
    start: [],
    cave: [],
    forest: [],
  });


// --- Load enemy groups from D&D API ---
async function loadEnemies() {
  const enemyGroups = {
    start: [
      { type: "owlbear", count: 2, speed: 1.5, dialogue: ["Grr!"] },
      { type: "goblin", count: 3, speed: 1, dialogue: ["Sneaky!"] },
    ],
    cave: [
      { type: "goblin", count: 4, speed: 1, dialogue: ["You shall not pass!"] },
    ],
    forest: [
      { type: "dragon-wyrmling-red", count: 1, speed: 2, dialogue: ["Stay out of the forest!"] },
      { type: "goblin", count: 2, speed: 1, dialogue: ["Forest danger!"] },
    ],
  };

  const enemiesByArea = { start: [], cave: [], forest: [] };

  const areaBounds = {
    start: { width: 3000, height: 3000 },
    cave: { width: 3000, height: 3000 },
    forest: { width: 3000, height: 3000 },
  };

  for (const areaName in enemyGroups) {
    const bounds = areaBounds[areaName];
    for (const group of enemyGroups[areaName]) {
      const apiEndpoint = `https://www.dnd5eapi.co/api/monsters/${group.type}`;
      let data;
      try {
        const res = await fetch(apiEndpoint);
        data = await res.json();
      } catch (err) {
        console.error("Failed to load enemy:", apiEndpoint, err);
        continue;
      }

      const clusterSize = Math.min(group.count, 3); // 2–3 enemies per cluster
      const clusterRadius = 80; // px radius of each cluster

      let spawned = 0;
      while (spawned < group.count) {
        // pick random cluster center
        const centerX = Math.random() * bounds.width;
        const centerY = Math.random() * bounds.height;

        for (let i = 0; i < clusterSize && spawned < group.count; i++) {
          const offsetX = (Math.random() - 0.5) * clusterRadius * 2;
          const offsetY = (Math.random() - 0.5) * clusterRadius * 2;

const enemy = createEnemy(
  centerX + offsetX,
  centerY + offsetY,
  group.dialogue,
  group.speed,
  data,
  group.type // ✅ pass monster type
);

          enemiesByArea[areaName].push(enemy);
          spawned++;
        }
      }
    }
  }

  enemiesRef.current = enemiesByArea;
}



useEffect(() => {
    loadEnemies();
}, []); // run once on mount

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    if (!playerRef.current) {
      playerRef.current = createPlayer(world.width / 2, world.height / 2);
    }
    const player = playerRef.current;

    // --- Handle click to move player / talk ---
    const handleClick = (e) => {
      const rect = canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left + camera.x;
      const clickY = e.clientY - rect.top + camera.y;

      const npcs = areaNPCs.current[area] || [];
      let interacted = false;

for (const npc of npcs) {
  if (npc.isPlayerClose({ x: clickX, y: clickY, size: 0 })) {
    const line = npc.interact();
    setCurrentDialogue(line);
    playerRef.current.interactingEntity = npc; // ✅ store reference
    interacted = true;
    break;
  }
}

if (!interacted) {
  setCurrentDialogue(null);
  playerRef.current.interactingEntity = null; // clear when done
}

      // --- Check if clicked an enemy ---
const enemies = enemiesRef.current[area] || [];
for (const enemy of enemies) {
  if (
    Math.hypot(enemy.x - clickX, enemy.y - clickY) <
    enemy.size + 10
  ) {
    player.attackTarget = enemy;
    return; // stop here — don’t move
  }
}

      if (!interacted) {
        player.moveTarget.x = clickX;
        player.moveTarget.y = clickY;
      }
    };
    canvas.addEventListener("click", handleClick);

    let animationId;
    let lastFrameTime = 0;
    const targetFPS = 60;
    const frameDuration = 1000 / targetFPS;

    const loop = (timestamp) => {
      if (!lastFrameTime) lastFrameTime = timestamp;
      const delta = timestamp - lastFrameTime;

      if (delta >= frameDuration) {
        lastFrameTime = timestamp;

const obstacles = areaObstacles.current[area] || [];
        const npcs = areaNPCs.current[area] || [];
        const enemies = enemiesRef.current[area] || [];
        const portals = (areaPortals[area] || []).map(p =>
          createPortal(p.x, p.y, 50, 50, p.targetArea)
        );

        // --- Move player ---
        player.update(obstacles, npcs);

        // --- Move enemies ---
        enemies.forEach(enemy => enemy.update(obstacles, player));

        // --- Update camera ---
        camera.x = player.x - canvas.width / 2;
        camera.y = player.y - canvas.height / 2;
        camera.x = Math.max(0, Math.min(camera.x, world.width - canvas.width));
        camera.y = Math.max(0, Math.min(camera.y, world.height - canvas.height));

        // --- Draw tiled area background ---
        const bg = backgroundRefs.current[area];
        if (bg) {
          bg.draw(ctx, camera);
        } else {
          ctx.fillStyle = "#111";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }



        // --- Draw grid ---
        ctx.strokeStyle = "#444";
        for (let x = -camera.x % 100; x < canvas.width; x += 100) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, canvas.height);
          ctx.stroke();
        }
        for (let y = -camera.y % 100; y < canvas.height; y += 100) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(canvas.width, y);
          ctx.stroke();
        }

        // --- Draw portals & teleport ---
        let teleportedThisFrame = false;
        for (const portal of portals) {
          portal.draw(ctx, camera);
          if (!teleportedThisFrame && portal.isPlayerInside(player) && !justTeleportedRef.current) {
            const newArea = portal.targetArea;
            setArea(newArea);

            const targetPortals = areaPortals[newArea] || [];
            const returnPortal = targetPortals.find(tp => tp.targetArea === area);
            if (returnPortal) {
              player.x = returnPortal.x + 10;
              player.y = returnPortal.y + 10;
            } else if (targetPortals.length > 0) {
              player.x = targetPortals[0].x + 10;
              player.y = targetPortals[0].y + 10;
            }

            justTeleportedRef.current = true;
            setTimeout(() => (justTeleportedRef.current = false), 2000);
            teleportedThisFrame = true;
          }
        }

        // --- Draw everything ---
        obstacles.forEach(o => o.draw(ctx, camera));
        npcs.forEach(npc => npc.draw(ctx, camera));
        enemies.forEach(enemy => enemy.draw(ctx, camera));
        player.draw(ctx, camera);

        // --- Draw HUD ---
        // Friendly names for display only
const areaNames = {
  start: "Engine Room",
  cave: "Inner Ship Hull",
  forest: "Chief Engineer’s Quarters",
};

// Draw HUD with a nice area name
drawHUD(ctx, player, areaNames[area] || area);



                // --- Death message ---
        if (player.isDead) {
          ctx.fillStyle = "white";
          ctx.font = "32px Arial";
          ctx.fillText("💀 You Died 💀", canvas.width / 2 - 80, canvas.height / 2);
        }

        if (currentDialogue && playerRef.current?.interactingEntity) {
          const entity = playerRef.current.interactingEntity;

          // Convert world coordinates to screen coordinates
          const textX = entity.x - camera.x;
          const textY = entity.y - camera.y - entity.size - 20; // show above entity

          // Optional: Draw a background bubble for readability
          const padding = 6;
          const metrics = ctx.measureText(currentDialogue);
          const boxWidth = metrics.width + padding * 2;
          const boxHeight = 24;

          ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
          ctx.fillRect(textX - boxWidth / 2, textY - boxHeight, boxWidth, boxHeight);

          ctx.fillStyle = "white";
          ctx.font = "16px Arial";
          ctx.fillText(currentDialogue, textX - metrics.width / 2, textY - 6);
        }

      }

      animationId = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      cancelAnimationFrame(animationId);
      canvas.removeEventListener("click", handleClick);
    };
  }, [canvasRef, area, currentDialogue]);

  return { playerRef, area, currentDialogue };
}
