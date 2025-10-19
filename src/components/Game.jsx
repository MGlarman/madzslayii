/* _______________GAME CANVAS_______________*/
import React, { useRef, useEffect } from "react"; // useRef for DOM reference, useEffect for game loop
//useEffect runs code once after the component mounts, which is good for the loop

/* ___________PLAYER LOGIC______________ */

export function createPlayer(x, y) {
    const player = {
        x,
        y,
        size: 24,
        speed: 5,
        color: "red",

        draw(ctx) {
            ctx.fillStyle = this.color
            ctx.beginPath()
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
            ctx.fill()
        }
    }   

    return player
}

/* _____________PLAYER INPUT_____________ */



/* ___________GAME LOOP______________ */

//hook to manage the loop
export function useGameLoop(canvasRef) {
    const playerRef = useRef(null) //stores the player object so it persists across renders

    //runs once after the component mounts
    useEffect(() => {
        const canvas = canvasRef.current //get actual canvas DOM element
        if (!canvas) return //if canvas is not returned yet, exit early
        const ctx = canvas.getContext("2d") //get canvas in 2d context

        playerRef.current = createPlayer(canvas.width /2, canvas.height / 2) //create player in center of canvas

        let animationId

        const loop = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height) //clears the canvas for each frame

            const player = playerRef.current //gets the current player

            if (player) { //if the player exists
                player.draw(ctx) //draw the player on the canvas
            }

            animationId = requestAnimationFrame(loop)
        }

        loop() //begin the loop

        return () => cancelAnimationFrame(animationId) //stop animation when component unmounts
    }, [canvasRef])

    return {playerRef} //expose the playerRef if we want to manipulate it later
} //end loop

/* ____________REACT COMPONENT_____________ */

//create a GameCanvas object with the following width and height
export default function GameCanvas({ width = 800, height = 600 }) {

  //once the canvas is rendered by React it is stored in canvasRef
  const canvasRef = useRef(null);

  // Run our loop logic with the canvasRef
  useGameLoop(canvasRef);

  //returns the canvas object to the DOM
  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="block border-4 border-gray-700 shadow-lg bg-gray-800"
    />
  );
}