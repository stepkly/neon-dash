import React, { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "../components/Button";
import styles from "./_index.module.css";

type Obstacle = { x: number; width: number; height: number; kind: "spike" | "block" };
const LEVELS = [
  { name: "First Signal", difficulty: "EASY", speed: 250, obstacles: [
    { x: 620, width: 34, height: 38, kind: "spike" as const }, { x: 900, width: 34, height: 38, kind: "spike" as const },
    { x: 1190, width: 34, height: 38, kind: "spike" as const }, { x: 1490, width: 34, height: 38, kind: "spike" as const },
    { x: 1780, width: 34, height: 38, kind: "spike" as const }, { x: 2070, width: 34, height: 38, kind: "spike" as const },
    { x: 2360, width: 34, height: 38, kind: "spike" as const }, { x: 2660, width: 34, height: 38, kind: "spike" as const },
    { x: 2950, width: 34, height: 38, kind: "spike" as const }, { x: 3250, width: 34, height: 38, kind: "spike" as const },
  ] },
  { name: "Pulse Theory", difficulty: "NORMAL", speed: 270, obstacles: [
    { x: 590, width: 34, height: 38, kind: "spike" as const }, { x: 860, width: 34, height: 38, kind: "spike" as const },
    { x: 1130, width: 34, height: 38, kind: "spike" as const }, { x: 1400, width: 34, height: 38, kind: "spike" as const },
    { x: 1670, width: 34, height: 38, kind: "spike" as const }, { x: 1940, width: 34, height: 38, kind: "spike" as const },
    { x: 2210, width: 34, height: 38, kind: "spike" as const }, { x: 2480, width: 34, height: 38, kind: "spike" as const },
  ] },
  { name: "Neon Breaker", difficulty: "HARD", speed: 290, obstacles: [
    { x: 600, width: 34, height: 38, kind: "spike" as const }, { x: 850, width: 34, height: 38, kind: "spike" as const },
    { x: 1100, width: 34, height: 38, kind: "spike" as const }, { x: 1350, width: 34, height: 38, kind: "spike" as const },
    { x: 1600, width: 34, height: 38, kind: "spike" as const }, { x: 1850, width: 34, height: 38, kind: "spike" as const },
    { x: 2100, width: 34, height: 38, kind: "spike" as const }, { x: 2350, width: 34, height: 38, kind: "spike" as const },
  ] },
];
const FIXED_DT = 1 / 120;
const GRAVITY = 1850;
const JUMP_VELOCITY = -690;
const PLAYER_SIZE = 30;
const GROUND_Y = 238;
function validateLevel(level: typeof LEVELS[number]) {
  const gaps = level.obstacles.slice(1).map((obstacle, index) => obstacle.x - (level.obstacles[index].x + level.obstacles[index].width));
  const jumpRange = (Math.abs(JUMP_VELOCITY) * 2 / GRAVITY) * level.speed;
  return {
    reachable: gaps.every(gap => gap < jumpRange + 80),
    minGap: gaps.length ? Math.min(...gaps) : 0,
    maxGap: gaps.length ? Math.max(...gaps) : 0,
    jumpRange,
  };
}

export default function HomePage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef({ running: false, dead: false, won: false, x: 0, y: GROUND_Y - PLAYER_SIZE, vy: 0, grounded: true, camera: 0, progress: 0, last: 0, accumulator: 0, attempts: 1, level: 0, practice: false });
  const [level, setLevel] = useState(0);
  const [running, setRunning] = useState(false);
  const [dead, setDead] = useState(false);
  const [progress, setProgress] = useState(0);
  const [attempts, setAttempts] = useState(1);
  const [practice, setPractice] = useState(false);
  const [mode, setMode] = useState("CUBE");
  const [showLevels, setShowLevels] = useState(false);
  const inputRef = useRef(false);
  const current = LEVELS[level];

  const start = useCallback((nextLevel = level) => {
    const g = gameRef.current;
    g.level = nextLevel; g.x = 0; g.y = GROUND_Y - PLAYER_SIZE; g.vy = 0; g.grounded = true; g.camera = 0; g.progress = 0; g.dead = false; g.won = false; g.running = true; g.accumulator = 0; g.last = 0;
    setLevel(nextLevel); setProgress(0); setDead(false); setRunning(true); setAttempts(g.attempts);
  }, [level]);

  const jump = useCallback(() => {
    const g = gameRef.current;
    if (!g.running) { start(); return; }
    if (g.dead || g.won) { g.attempts += 1; setAttempts(g.attempts); start(); return; }
    if (g.grounded) { g.vy = JUMP_VELOCITY; g.grounded = false; }
  }, [start]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => { if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") { e.preventDefault(); if (!inputRef.current) jump(); inputRef.current = true; } };
    const up = (e: KeyboardEvent) => { if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") inputRef.current = false; };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, [jump]);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    let raf = 0; let lastUi = 0;
    const draw = (time: number) => {
      const g = gameRef.current; const w = canvas.width; const h = canvas.height;
      if (g.running && !g.dead && !g.won) {
        if (!g.last) g.last = time;
        const frame = Math.min((time - g.last) / 1000, 0.05); g.last = time; g.accumulator += frame;
        const data = LEVELS[g.level]; const endX = data.obstacles[data.obstacles.length - 1].x + 520;
        while (g.accumulator >= FIXED_DT) {
          g.x += data.speed * FIXED_DT; g.vy += GRAVITY * FIXED_DT; g.y += g.vy * FIXED_DT;
          if (g.y >= GROUND_Y - PLAYER_SIZE) { g.y = GROUND_Y - PLAYER_SIZE; g.vy = 0; g.grounded = true; }
          g.camera = Math.max(0, g.x - 120); g.progress = Math.min(100, Math.floor(g.x / endX * 100));
          for (const o of data.obstacles) {
            const playerWorldX = g.camera + 82;
            if (playerWorldX + PLAYER_SIZE > o.x + 4 && playerWorldX < o.x + o.width - 4) {
              const hazardTop = GROUND_Y - o.height;
              if (g.y + PLAYER_SIZE > hazardTop + 5) { g.dead = true; g.running = false; setDead(true); setRunning(false); break; }
            }
          }
          if (g.x >= endX) { g.won = true; g.running = false; setRunning(false); g.progress = 100; }
          g.accumulator -= FIXED_DT;
        }
        if (time - lastUi > 80) { setProgress(g.progress); lastUi = time; }
      }
      ctx.clearRect(0, 0, w, h);
      const bg = ctx.createLinearGradient(0, 0, w, h); bg.addColorStop(0, "#111b36"); bg.addColorStop(1, "#090e20"); ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(80,130,190,.12)"; ctx.lineWidth = 1;
      for (let x = -((g.camera * .28) % 40); x < w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y < h; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      ctx.fillStyle = "#111b30"; ctx.fillRect(0, GROUND_Y, w, h - GROUND_Y);
      ctx.strokeStyle = "#35e6ff"; ctx.shadowColor = "#35e6ff"; ctx.shadowBlur = 12; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, GROUND_Y); ctx.lineTo(w, GROUND_Y); ctx.stroke(); ctx.shadowBlur = 0;
      const data = LEVELS[g.level];
      for (const o of data.obstacles) {
        const x = o.x - g.camera; if (x < -60 || x > w + 60) continue;
        ctx.fillStyle = "#ff4fd8"; ctx.shadowColor = "#ff4fd8"; ctx.shadowBlur = 13; ctx.beginPath(); ctx.moveTo(x, GROUND_Y); ctx.lineTo(x + o.width / 2, GROUND_Y - o.height); ctx.lineTo(x + o.width, GROUND_Y); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
        ctx.strokeStyle = "#ffd5f5"; ctx.lineWidth = 1.5; ctx.stroke();
      }
      const playerX = 82; ctx.save(); ctx.translate(playerX + PLAYER_SIZE / 2, g.y + PLAYER_SIZE / 2); ctx.rotate(g.x / 44 % (Math.PI * 2));
      ctx.fillStyle = "#35e6ff"; ctx.shadowColor = "#35e6ff"; ctx.shadowBlur = 18; ctx.fillRect(-PLAYER_SIZE / 2, -PLAYER_SIZE / 2, PLAYER_SIZE, PLAYER_SIZE); ctx.shadowBlur = 0;
      ctx.strokeStyle = "#e9fcff"; ctx.lineWidth = 2; ctx.strokeRect(-PLAYER_SIZE / 2, -PLAYER_SIZE / 2, PLAYER_SIZE, PLAYER_SIZE); ctx.fillStyle = "#071423"; ctx.fillRect(-8, -5, 5, 5); ctx.fillRect(4, -5, 5, 5); ctx.restore();
      if (!g.running) {
        ctx.fillStyle = "rgba(4,8,19,.55)"; ctx.fillRect(0, 0, w, h);
        ctx.textAlign = "center"; ctx.fillStyle = "#f2f7ff"; ctx.font = "700 27px Rajdhani, sans-serif"; ctx.fillText(g.won ? "LEVEL COMPLETE" : g.dead ? "CRASHED" : "READY?", w / 2, 108);
        ctx.font = "500 13px Inter, sans-serif"; ctx.fillStyle = "#a9bad8"; ctx.fillText(g.won ? "Clean run. Signal received." : g.dead ? "Tap or press SPACE to retry" : "Tap to start your run", w / 2, 133);
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw); return () => cancelAnimationFrame(raf);
  }, []);

  return <main className={styles.app}>
    <header className={styles.header}><div className={styles.brand}><span className={styles.brandMark}>N</span><div><div className={styles.brandName}>NEON DASH</div><div className={styles.brandSub}>RHYTHM // PLATFORMER</div></div></div><div className={styles.headerTag}>EARLY ACCESS <i /></div></header>
    <section className={styles.hero}><div><div className={styles.eyebrow}>01 / THE FIRST SIGNAL</div><h1 className={styles.heroTitle}>FIND YOUR<br/><em>RHYTHM.</em></h1><p>One button. Perfect timing. No second chances.</p></div><div className={styles.stats}><div><b>{String(level + 1).padStart(2,"0")}</b><span>LEVEL</span></div><div><b>{attempts}</b><span>ATTEMPTS</span></div><div><b>{progress}%</b><span>BEST RUN</span></div></div></section>
    <section className={styles.gamePanel}>
      <div className={styles.gameTop}><div><span className={styles.liveDot}/><span>{current.name.toUpperCase()}</span><small>{current.difficulty}</small></div><span>MODE // {mode}</span></div>
      <div className={styles.progressTrack}><div style={{width:`${progress}%`}}/></div>
      <canvas ref={canvasRef} width={760} height={300} className={styles.canvas} onPointerDown={jump} />
      <div className={styles.gameBottom}><span>BEST TIMING IS EVERYTHING · {validateLevel(current).reachable ? "SPACING CHECK: PASS" : "SPACING CHECK: REVIEW"}</span><span>{progress.toString().padStart(2,"0")} / 100</span></div>
      <div className={styles.controls}><Button onClick={() => { if (dead || !running) { gameRef.current.attempts += 1; setAttempts(gameRef.current.attempts); } start(); }}>{running ? "RESTART RUN" : dead ? "TRY AGAIN" : "PLAY LEVEL"}</Button><Button variant="outline" onClick={() => setPractice(v => !v)}>{practice ? "PRACTICE: ON" : "PRACTICE MODE"}</Button><Button variant="ghost" onClick={() => setShowLevels(v => !v)}>SELECT LEVEL ↗</Button></div>
      {showLevels && <div className={styles.levelPicker}>{LEVELS.map((l,i)=><button key={l.name} onClick={()=>{gameRef.current.attempts+=1;setAttempts(gameRef.current.attempts);setShowLevels(false);start(i);}} className={i===level?styles.selectedLevel:""}><b>0{i+1}</b><span>{l.name}</span><small>{l.difficulty}</small></button>)}</div>}
    </section>
    <section className={styles.modeSection}><div className={styles.sectionHeading}><div><span className={styles.eyebrow}>MOVEMENT SYSTEMS</span><h2>CHOOSE YOUR FORM</h2></div><span>01 — 07</span></div><div className={styles.modes}>{["CUBE","SHIP","BALL","UFO","WAVE","ROBOT","SPIDER"].map((m,i)=><button key={m} onClick={()=>setMode(m)} className={mode===m?styles.activeMode:""}><span className={styles.modeGlyph}>{["◆","➤","◉","✦","〰","▰","⌁"][i]}</span><b>{m}</b><small>{i===0?"AVAILABLE":"COMING SOON"}</small></button>)}</div></section>
    <footer className={styles.footer}><span>NEON DASH / PHYSICS BUILD 0.1</span><span>FIXED STEP SIMULATION · 120 HZ</span></footer>
  </main>;
}