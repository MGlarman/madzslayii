// src/App.jsx
import React from "react"; // import React
import Game from "./components/GameCanvas"; // import your main game component

// Main app component
export default function App() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900">
      <Game /> {/* render the game component */}
    </div>
  );
}
