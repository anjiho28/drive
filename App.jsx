
import React from "react";
import "./App.css";

function App() {
  const controls = [
    { name: "FORWARD", icon: "↑", key: "w" },
    { name: "BACKWARD", icon: "↓", key: "s" },
    { name: "LEFT", icon: "←", key: "a" },
    { name: "RIGHT", icon: "→", key: "d" },
  ];

  return (
    <div className="controller">
      <header>
        <h2>CAR CONTROLLER</h2>
        <span className="status">● CONNECTED</span>
      </header>

      <main>
        <section>
          <h3>MOVEMENT</h3>
          {controls.slice(0, 2).map((btn) => (
            <button
              key={btn.key}
              className="control-btn"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                console.log(btn.key + " pressed");
              }}
              onPointerUp={() =>
                console.log(btn.key + " released")
              }
              onPointerCancel={() =>
                console.log(btn.key + " released")
              }
            >
              <strong>{btn.icon}</strong>
              {btn.name}
            </button>
          ))}
        </section>

        <section>
          <h3>STEERING</h3>
          {controls.slice(2, 4).map((btn) => (
            <button
              key={btn.key}
              className="control-btn"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                console.log(btn.key + " pressed");
              }}
              onPointerUp={() =>
                console.log(btn.key + " released")
              }
              onPointerCancel={() =>
                console.log(btn.key + " released")
              }
            >
              <strong>{btn.icon}</strong>
              {btn.name}
            </button>
          ))}
        </section>
      </main>

      <footer>REMOTE VEHICLE CONTROL</footer>
    </div>
  );
}

export default App;
