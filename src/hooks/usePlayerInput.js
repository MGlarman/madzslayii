import { useEffect, useRef } from "react";

export function usePlayerInput(canvasRef) {
  const movingRef = useRef(false);
  const moveTargetRef = useRef(null);
  const isMouseDownRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const getMouseWorldPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left + (canvas.worldOffsetX || 0),
        y: e.clientY - rect.top + (canvas.worldOffsetY || 0),
      };
    };

    const handleMouseDown = (e) => {
      const pos = getMouseWorldPos(e);
      moveTargetRef.current = pos;
      movingRef.current = true;
      isMouseDownRef.current = true;
    };

    const handleMouseMove = (e) => {
      if (!isMouseDownRef.current) return;
      const pos = getMouseWorldPos(e);
      moveTargetRef.current = pos;
      movingRef.current = true;
    };

    const handleMouseUp = () => {
      isMouseDownRef.current = false;
      // Do NOT stop movingRef here — player continues toward target
      // movingRef will be set to false once player reaches moveTarget in updatePlayerPosition
    };

    canvas.addEventListener("mousedown", handleMouseDown);
    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("mouseup", handleMouseUp);
    canvas.addEventListener("mouseleave", handleMouseUp);

    return () => {
      canvas.removeEventListener("mousedown", handleMouseDown);
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("mouseup", handleMouseUp);
      canvas.removeEventListener("mouseleave", handleMouseUp);
    };
  }, [canvasRef]);

  return { movingRef, moveTargetRef };
}
