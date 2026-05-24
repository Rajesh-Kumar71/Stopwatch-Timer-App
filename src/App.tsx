import { useEffect, useState } from "react";
import "./App.css";

type Mode = "stopwatch" | "timer";
type Theme = "dark" | "light";

function App() {
  const [mode, setMode] = useState<Mode>("stopwatch");
  const [time, setTime] = useState<number>(0);
  const [inputMinutes, setInputMinutes] = useState<string>("");
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [theme, setTheme] = useState<Theme>("dark");
  const [laps, setLaps] = useState<number[]>([]);

  useEffect(() => {
    let timerId: number | undefined;

    if (isRunning) {
      timerId = window.setInterval(() => {
        setTime((previousTime) => {
          if (mode === "timer") {
            if (previousTime <= 1) {
              setIsRunning(false);
              return 0;
            }

            return previousTime - 1;
          }

          return previousTime + 1;
        });
      }, 1000);
    }

    return () => {
      if (timerId) {
        window.clearInterval(timerId);
      }
    };
  }, [isRunning, mode]);

  function toggleTheme(): void {
    setTheme((currentTheme) => (currentTheme === "dark" ? "light" : "dark"));
  }

  function formatTime(totalSeconds: number): string {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
      2,
      "0"
    )}`;
  }

  function handleStart(): void {
    if (mode === "timer" && time === 0) {
      const minutes = Number(inputMinutes);

      if (!minutes || minutes <= 0) {
        alert("Please enter valid minutes for timer.");
        return;
      }

      setTime(minutes * 60);
    }

    setIsRunning(true);
  }

  function handlePause(): void {
    setIsRunning(false);
  }

  function handleLap(): void {
    if (mode !== "stopwatch" || time === 0) {
      return;
    }

    setLaps((currentLaps) => [time, ...currentLaps]);
  }

  function handleReset(): void {
    setIsRunning(false);
    setTime(0);
    setInputMinutes("");
    setLaps([]);
  }

  function handleModeChange(selectedMode: Mode): void {
    setMode(selectedMode);
    setIsRunning(false);
    setTime(0);
    setInputMinutes("");
    setLaps([]);
  }

  const totalTimerSeconds = Number(inputMinutes) * 60;

  const progress =
    mode === "timer" && totalTimerSeconds > 0
      ? (time / totalTimerSeconds) * 100
      : Math.min((time % 60) * 1.67, 100);

  return (
    <main className={`app ${theme === "light" ? "light-theme" : ""}`}>
      <section className="tracker-card">
        <header className="app-header">
          <div className="brand">
            <span className="brand-icon">⏱</span>
            <h1>Time Tracker</h1>
          </div>

          <button className="theme-toggle" type="button" onClick={toggleTheme}>
            {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
          </button>
        </header>

        <div className="mode-tabs">
          <button
            type="button"
            className={mode === "stopwatch" ? "tab active" : "tab"}
            onClick={() => handleModeChange("stopwatch")}
          >
            Stopwatch
          </button>

          <button
            type="button"
            className={mode === "timer" ? "tab active" : "tab"}
            onClick={() => handleModeChange("timer")}
          >
            Timer
          </button>
        </div>

        {mode === "timer" && (
          <div className="timer-input-box">
            <label htmlFor="minutes">Set Timer</label>
            <input
              id="minutes"
              type="number"
              min="1"
              placeholder="Enter minutes"
              value={inputMinutes}
              onChange={(event) => setInputMinutes(event.target.value)}
              disabled={isRunning}
            />
          </div>
        )}

        <div className="session-info">
          <div>
            <span>Mode</span>
            <strong>{mode === "timer" ? "Timer" : "Stopwatch"}</strong>
          </div>

          <div>
            <span>Status</span>
            <strong>{isRunning ? "Running" : time > 0 ? "Paused" : "Ready"}</strong>
          </div>
        </div>

        <div className="clock-wrapper">
          <div
            className="progress-ring"
            style={{
              background: `conic-gradient(var(--primary) ${progress}%, var(--bg-soft) ${progress}%)`,
            }}
          >
            <div className="clock-face">
              <p className="time">{formatTime(time)}</p>
              <p className="label">{mode === "timer" ? "Timer" : "Focus"}</p>
              <p className="status">
                {mode === "timer" && inputMinutes
                  ? `${Math.round(progress)}%`
                  : isRunning
                  ? "Running"
                  : "Ready"}
              </p>
            </div>
          </div>
        </div>

        <div className={mode === "stopwatch" ? "controls three-controls" : "controls"}>
          {!isRunning ? (
            <button className="control-btn start" type="button" onClick={handleStart}>
              Start
            </button>
          ) : (
            <button className="control-btn pause" type="button" onClick={handlePause}>
              Pause
            </button>
          )}

          {mode === "stopwatch" && (
            <button
              className="control-btn lap"
              type="button"
              onClick={handleLap}
              disabled={time === 0}
            >
              Lap
            </button>
          )}

          <button className="control-btn reset" type="button" onClick={handleReset}>
            Reset
          </button>
        </div>

        <button className="end-btn" type="button" onClick={handleReset}>
          End Session
        </button>

        {mode === "stopwatch" && laps.length > 0 && (
          <section className="lap-section">
            <div className="lap-header">
              <h2>Lap Records</h2>
              <span>{laps.length} saved</span>
            </div>

            <ul className="lap-list">
              {laps.slice(0, 5).map((lapTime, index) => (
                <li key={`${lapTime}-${index}`}>
                  <span>Lap {laps.length - index}</span>
                  <strong>{formatTime(lapTime)}</strong>
                </li>
              ))}
            </ul>
          </section>
        )}
      </section>
    </main>
  );
}

export default App;