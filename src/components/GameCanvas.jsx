import React, { useRef } from "react";
import { useGameLoop } from "../hooks/useGameLoop";

export default function GameCanvas({ width = 800, height = 600 }) {
  const canvasRef = useRef(null);

  // Run our game loop logic
  const { area } = useGameLoop(canvasRef);

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="block border-4 border-gray-700 shadow-lg"
      />
      <div className="absolute top-2 left-2 text-white font-bold text-lg">
        Area: {area}
      </div>
    </div>
  );
}
