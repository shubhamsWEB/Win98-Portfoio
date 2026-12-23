import { useEffect, useRef, useState } from "react";
import poster from "../assets/murmur-film.jpg";
import { film, projects } from "../content.js";
import { MenuBar } from "../ui/Menu.jsx";

const { live, source } = projects.find((p) => p.id === "murmur");
const openTab = (url) => () => window.open(url, "_blank", "noopener");
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export default function Murmur({ openApp, close }) {
  const video = useRef(null);
  const [state, setState] = useState("Ready"); // Ready | Opening | Playing | Paused | Stopped | Error
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(film.seconds);
  const [muted, setMuted] = useState(false);
  const [captions, setCaptions] = useState(true);
  const running = state === "Playing" || state === "Opening";

  useEffect(() => {
    const track = video.current.textTracks[0];
    if (track) track.mode = captions ? "showing" : "disabled";
  }, [captions]);

  const toggle = () => {
    const v = video.current;
    if (!v.paused) return v.pause();
    setState("Opening");
    // A rejected play() is either a pause that came first, or a load failure that onError reports.
    v.play().catch((err) => err.name === "NotAllowedError" && setState("Paused"));
  };
  const stop = () => {
    const v = video.current;
    v.pause();
    v.currentTime = 0;
    setTime(0);
    setState("Stopped");
  };
  const seek = (to) => {
    video.current.currentTime = to;
    setTime(to);
  };
  const fullScreen = () => {
    const v = video.current;
    // iPhones only offer their own full-screen player.
    if (v.requestFullscreen) v.requestFullscreen().catch(() => {});
    else v.webkitEnterFullscreen?.();
  };

  return (
    <div className="player">
      <MenuBar
        menus={[
          {
            label: "File",
            items: [
              { label: "Get Murmur", onClick: openTab(film.download) },
              { label: "Open Website", onClick: openTab(live) },
              { label: "View Source", onClick: openTab(source) },
              { separator: true },
              { label: "Close", onClick: close },
            ],
          },
          {
            label: "View",
            items: [
              { label: "Captions", checked: captions, onClick: () => setCaptions(!captions) },
              { label: "Full Screen", onClick: fullScreen },
            ],
          },
          {
            label: "Play",
            items: [
              { label: running ? "Pause" : "Play", onClick: toggle },
              { label: "Stop", onClick: stop },
              { label: "Mute", checked: muted, onClick: () => setMuted(!muted) },
            ],
          },
          { label: "Help", items: [{ label: "About Murmur", onClick: () => openApp("projects", { select: "murmur", folder: "ai" }) }] },
        ]}
      />
      <div className="player-screen">
        <video
          ref={video}
          src={film.src}
          poster={poster}
          preload="none"
          playsInline
          crossOrigin="anonymous"
          muted={muted}
          aria-label="Murmur, the 70-second film"
          onClick={toggle}
          onPlaying={() => setState("Playing")}
          onWaiting={() => setState("Opening")}
          onPause={() => setState((s) => (s === "Stopped" ? s : "Paused"))}
          onEnded={() => setState("Stopped")}
          onError={() => setState("Error")}
          onTimeUpdate={(e) => setTime(e.target.currentTime)}
          onLoadedMetadata={(e) => setLength(e.target.duration)}
        >
          <track kind="captions" src={film.captions} srcLang="en" label="English" default />
        </video>
        {state === "Ready" && (
          <button className="player-big" onClick={toggle}>
            <Glyph name="play" /> Play the film
          </button>
        )}
      </div>
      <input
        className="player-seek"
        type="range"
        min="0"
        max={length}
        step="0.1"
        value={time}
        aria-label="Position"
        aria-valuetext={`${clock(time)} of ${clock(length)}`}
        onChange={(e) => seek(Number(e.target.value))}
      />
      <div className="player-bar">
        <button aria-label={running ? "Pause" : "Play"} title={running ? "Pause" : "Play"} onClick={toggle}>
          <Glyph name={running ? "pause" : "play"} />
        </button>
        <button aria-label="Stop" title="Stop" onClick={stop}><Glyph name="stop" /></button>
        <button className={muted ? "pressed" : ""} aria-pressed={muted} aria-label="Mute" title="Mute" onClick={() => setMuted(!muted)}>
          <Glyph name={muted ? "muted" : "sound"} />
        </button>
        <p>Say what you want done, and carry on with your day.</p>
        <a className="btn-link" href={film.download} target="_blank" rel="noreferrer">Get Murmur free</a>
      </div>
      <div className="status-bar">
        <p className="status-bar-field" role="status">
          {state === "Error" ? "Can't open the film. Check your internet, or watch it on usemurmur.org." : state === "Opening" ? "Opening..." : state}
        </p>
        <p className="status-bar-field player-time">{clock(time)} / {clock(length)}</p>
      </div>
    </div>
  );
}

const SHAPES = {
  play: "M3 1v10l7-5z",
  pause: "M2 1h3v10H2zM7 1h3v10H7z",
  stop: "M2 2h8v8H2z",
  sound: "M0 4h2l3-3v10L2 8H0zM7 4h1v4H7zM9 2h1v8H9z",
  muted: "M0 4h2l3-3v10L2 8H0zM7 4h1v1h1v1h1V5h1V4h1v1h-1v1h-1v1h1v1h1v1h-1V8h-1V7H9v1H8v1H7V8h1V7h1V6H8V5H7z",
};

function Glyph({ name }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true">
      <path d={SHAPES[name]} fill="currentColor" />
    </svg>
  );
}
