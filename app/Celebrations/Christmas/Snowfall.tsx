"use client";

import { useEffect, useRef } from "react";

const SNOW_COUNT = 300;

const css = `
  .christmas-snowfall-overlay {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100vh;
    pointer-events: none;
    z-index: 10000;
  }

  .christmas-snowfall-overlay__canvas {
    display: block;
    width: 100%;
    height: 100%;
  }
`;

export default function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = window.innerWidth;
    let H = window.innerHeight;
    canvas.width = W;
    canvas.height = H;

    const clamp = (n: number, min: number, max: number) =>
      Math.max(min, Math.min(n, max));
    const random = (f = 1) => Math.random() * f;

    class Circle {
      radius = 0;
      x = 0;
      y = 0;
      vx = 0;
      vy = 0;

      constructor() {
        this.reset();
      }

      draw() {
        ctx!.beginPath();
        ctx!.fillStyle = "rgba(255,255,255,0.98)";
        ctx!.shadowColor = "rgba(85,145,235,0.9)";
        ctx!.shadowBlur = 4;
        ctx!.arc(this.x, this.y, this.radius, 0, 2 * Math.PI);
        ctx!.fill();
        ctx!.shadowBlur = 0;
        ctx!.closePath();
      }

      reset() {
        this.radius = 1 + random(2.5);
        this.x = random(W);
        this.y = this.y ? 0 : random(H);
        this.vx = clamp((Math.random() - 0.5) * 0.4, -0.4, 0.4);
        this.vy = clamp(random(1.5), 0.1, 0.8) * this.radius * 0.5;
      }
    }

    const circles = Array.from({ length: SNOW_COUNT }, () => new Circle());
    let raf = 0;

    const animate = () => {
      ctx.clearRect(0, 0, W, H);
      circles.forEach((c) => {
        if (c.x <= 0 || c.x >= W || c.y <= 0 || c.y >= H) c.reset();
        c.x += c.vx;
        c.y += c.vy;
        c.draw();
      });
      raf = requestAnimationFrame(animate);
    };

    const onResize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W;
      canvas.height = H;
    };

    window.addEventListener("resize", onResize);
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="christmas-snowfall-overlay" aria-hidden="true">
        <canvas className="christmas-snowfall-overlay__canvas" ref={canvasRef} />
      </div>
    </>
  );
}
