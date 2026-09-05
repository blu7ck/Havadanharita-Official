"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { viewport, damp } from "@/lib/viewport-state";

/**
 * Imleci belirli bir mesafeden takip eden, hedefi lazer yelpazesiyle tarayan drone.
 *
 * Neden Canvas 2B: her sayfada calismasi ve 3B sahneden bagimsiz olmasi
 * gerekiyor; ayrica her karede yeniden cizilen lazer yelpazesi ve olcum
 * bragetleri DOM'da degil canvas'ta cok daha ucuz.
 *
 * Yalnizca gercek imleci olan cihazlarda ve hareket azaltma kapaliyken devreye girer.
 * Yonetim panelinde kapali: orasi bir calisma araci, imleci gizleyen bir
 * efekt form doldururken yardimci degil kostek oluyor.
 */

const RAY_COUNT = 7;
const FOLLOW_DISTANCE = 118; // drone imlece bu uzaklikta bir yorunge tutar
const BRAND = "255, 205, 0";

type Rect = { x: number; y: number; w: number; h: number };

export function LidarCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  const inAdmin = pathname?.startsWith("/admin") ?? false;

  useEffect(() => {
    if (inAdmin) return;

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduced.matches) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !ctx) return;

    document.body.dataset.lidarCursor = "on";

    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
    };
    resize();
    window.addEventListener("resize", resize);

    /* --- imlec ve tarama hedefi takibi --- */
    const onMove = (e: PointerEvent) => {
      viewport.pointerX = e.clientX;
      viewport.pointerY = e.clientY;
      viewport.pointerNx = (e.clientX / window.innerWidth) * 2 - 1;
      viewport.pointerNy = -((e.clientY / window.innerHeight) * 2 - 1);
      viewport.pointerActive = true;

      const el = (e.target as Element | null)?.closest?.(
        "[data-lidar-target], a[href], button:not([disabled])"
      );
      if (el) {
        const r = el.getBoundingClientRect();
        viewport.hoverRect = { x: r.x, y: r.y, w: r.width, h: r.height };
      } else {
        viewport.hoverRect = null;
      }
    };
    const onLeave = () => {
      viewport.pointerActive = false;
      viewport.hoverRect = null;
    };
    // Sayfa kayarken imlec sabit dursa da altindaki hedef degisir.
    const onScroll = () => {
      viewport.hoverRect = null;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });

    /* --- ucus durumu --- */
    let droneX = window.innerWidth / 2;
    let droneY = window.innerHeight / 2;
    let droneAngle = 0;
    let bank = 0; // donuste kanat yatisi
    let escortAngle = -Math.PI / 2;
    let last = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 20);
      last = now;
      const t = now / 1000;

      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      if (!viewport.pointerActive) {
        raf = requestAnimationFrame(frame);
        return;
      }

      const px = viewport.pointerX;
      const py = viewport.pointerY;

      /* Drone imlece yapismaz: cevresinde yavasca donen bir eskort noktasini
         takip eder. Mesafe korunur, boylece "takip ediyor" hissi kayboluyor. */
      escortAngle += dt * 0.55;
      const orbit = Math.sin(t * 0.7) * 0.5;
      const targetX = px + Math.cos(escortAngle + orbit) * FOLLOW_DISTANCE;
      const targetY = py + Math.sin(escortAngle + orbit) * FOLLOW_DISTANCE * 0.62 - 34;

      const prevX = droneX;
      const prevY = droneY;
      droneX = damp(droneX, targetX, 4.2, dt);
      droneY = damp(droneY, targetY, 4.2, dt);

      const vx = droneX - prevX;
      const vy = droneY - prevY;
      if (Math.hypot(vx, vy) > 0.12) {
        const desired = Math.atan2(vy, vx) + Math.PI / 2; // burun hareket yonunde
        let diff = desired - droneAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        droneAngle += diff * Math.min(1, dt * 7);
        bank = damp(bank, Math.max(-0.5, Math.min(0.5, diff * 1.6)), 6, dt);
      } else {
        bank = damp(bank, 0, 4, dt);
      }

      const hover = viewport.hoverRect;
      // Bir hedefin uzerindeysek onun ortasini, degilse imleci tariyoruz.
      const scanX = hover ? hover.x + hover.w / 2 : px;
      const scanY = hover ? hover.y + hover.h / 2 : py;

      drawScan(ctx, droneX, droneY, scanX, scanY, hover, t);
      if (hover) drawBrackets(ctx, hover, t);
      drawReticle(ctx, px, py, !!hover, t);
      drawDrone(ctx, droneX, droneY, droneAngle, bank, t);
      drawTelemetry(ctx, px, py, droneX, droneY, hover);

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      delete document.body.dataset.lidarCursor;
    };
  }, [inAdmin]);

  if (inAdmin) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] hidden md:block"
    />
  );
}

/* ----------------------------------------------------------------- cizim */

function drawScan(
  ctx: CanvasRenderingContext2D,
  droneX: number,
  droneY: number,
  scanX: number,
  scanY: number,
  hover: Rect | null,
  t: number
) {
  const base = Math.atan2(scanY - droneY, scanX - droneX);
  const dist = Math.hypot(scanX - droneX, scanY - droneY);

  /* Yelpaze hedefin genisligine gore acilir: genis bir karti tararken
     isinlar kartin iki ucuna kadar yayilir, bos alanda daralir. */
  const spread = hover ? Math.min(0.75, Math.atan2(hover.w / 2, dist) * 2.1) : 0.2;
  const sweep = Math.sin(t * 2.4) * 0.5;

  ctx.lineWidth = 1;
  for (let i = 0; i < RAY_COUNT; i++) {
    const k = i / (RAY_COUNT - 1);
    const a = base + (k - 0.5) * spread + sweep * spread * 0.35;
    const len = dist / Math.cos((k - 0.5) * spread * 0.55);
    const ex = droneX + Math.cos(a) * len;
    const ey = droneY + Math.sin(a) * len;

    const strength = 0.34 * (hover ? 1 : 0.62) * (0.5 + 0.5 * Math.cos((k - 0.5) * Math.PI));
    const g = ctx.createLinearGradient(droneX, droneY, ex, ey);
    g.addColorStop(0, "rgba(" + BRAND + ", 0)");
    g.addColorStop(0.35, "rgba(" + BRAND + ", " + strength * 0.5 + ")");
    g.addColorStop(1, "rgba(" + BRAND + ", " + strength + ")");
    ctx.strokeStyle = g;
    ctx.beginPath();
    ctx.moveTo(droneX, droneY);
    ctx.lineTo(ex, ey);
    ctx.stroke();
  }
}

/** Hedefin dort kosesinde olcum brageti - "bu nesne tarandi" isareti. */
function drawBrackets(ctx: CanvasRenderingContext2D, r: Rect, t: number) {
  const pad = 6 + Math.sin(t * 3) * 1.2;
  const x = r.x - pad;
  const y = r.y - pad;
  const w = r.w + pad * 2;
  const h = r.h + pad * 2;
  const arm = Math.min(11, w * 0.28, h * 0.42);

  ctx.strokeStyle = "rgba(" + BRAND + ", 0.85)";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(x, y + arm); ctx.lineTo(x, y); ctx.lineTo(x + arm, y);
  ctx.moveTo(x + w - arm, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + arm);
  ctx.moveTo(x + w, y + h - arm); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w - arm, y + h);
  ctx.moveTo(x + arm, y + h); ctx.lineTo(x, y + h); ctx.lineTo(x, y + h - arm);
  ctx.stroke();
}

/** Imlecin kendisi: ince nisangah. */
function drawReticle(ctx: CanvasRenderingContext2D, x: number, y: number, hovering: boolean, t: number) {
  const r = hovering ? 9 : 6.5;
  ctx.strokeStyle = "rgba(" + BRAND + ", 0.95)";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();

  const gap = r + 3;
  const len = 5;
  ctx.strokeStyle = "rgba(" + BRAND + ", 0.5)";
  ctx.beginPath();
  ctx.moveTo(x - gap - len, y); ctx.lineTo(x - gap, y);
  ctx.moveTo(x + gap, y); ctx.lineTo(x + gap + len, y);
  ctx.moveTo(x, y - gap - len); ctx.lineTo(x, y - gap);
  ctx.moveTo(x, y + gap); ctx.lineTo(x, y + gap + len);
  ctx.stroke();

  ctx.fillStyle = "rgba(" + BRAND + ", " + (0.6 + 0.4 * Math.sin(t * 4)) + ")";
  ctx.fillRect(x - 1, y - 1, 2, 2);
}

/**
 * Drone silueti - tepeden gorunen dort pervaneli hava araci.
 *
 * Pervaneler gercekten donuyor: her biri kendi acisiyla cizilen iki bicak,
 * her karede ilerleyen bir faza sahip. Kanat ucu isiklarindan biri
 * marka sarisi, digeri soguk beyaz - kurumsal drone aydinlatmasi gibi.
 */
function drawDrone(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  bank: number,
  t: number
) {
  const ARM = 11; // govde merkezinden pervane gobegine
  const arms: [number, number][] = [
    [-ARM, -ARM],
    [ARM, -ARM],
    [ARM, ARM],
    [-ARM, ARM],
  ];

  ctx.save();
  ctx.translate(x, y + Math.sin(t * 2.1) * 1.3); // hafif yalpalama
  ctx.rotate(angle);
  ctx.scale(1 - Math.abs(bank) * 0.22, 1); // yatista govde kisalir

  // Kollar
  ctx.strokeStyle = "rgba(" + BRAND + ", 0.85)";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (const [ax, ay] of arms) {
    ctx.moveTo(0, 0);
    ctx.lineTo(ax, ay);
  }
  ctx.stroke();

  // Govde
  ctx.fillStyle = "rgb(" + BRAND + ")";
  ctx.beginPath();
  ctx.moveTo(0, -5.5);
  ctx.lineTo(4, 0);
  ctx.lineTo(0, 5.5);
  ctx.lineTo(-4, 0);
  ctx.closePath();
  ctx.fill();

  // Pervaneler: komsu rotorlar ters yonde doner
  arms.forEach(([ax, ay], i) => {
    const dir = i % 2 === 0 ? 1 : -1;
    const spin = t * 26 * dir + i * 0.8;

    ctx.strokeStyle = "rgba(" + BRAND + ", 0.30)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(ax, ay, 5.6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(" + BRAND + ", 0.9)";
    ctx.lineWidth = 1.6;
    for (let b = 0; b < 2; b++) {
      const a = spin + b * Math.PI;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax + Math.cos(a) * 5.2, ay + Math.sin(a) * 5.2);
      ctx.stroke();
    }

    ctx.fillStyle = "rgb(" + BRAND + ")";
    ctx.beginPath();
    ctx.arc(ax, ay, 1.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Seyir isiklari: onde soguk beyaz, arkada nabiz atan sari
  const blink = 0.45 + 0.55 * Math.abs(Math.sin(t * 3));
  ctx.fillStyle = "rgba(223, 230, 236, 0.95)";
  ctx.beginPath();
  ctx.arc(0, -ARM - 3, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(" + BRAND + ", " + blink + ")";
  ctx.beginPath();
  ctx.arc(0, ARM + 3, 1.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/** Menzil ve hedef olcusu - LiDAR telemetrisi hissi. */
function drawTelemetry(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  dx: number,
  dy: number,
  hover: Rect | null
) {
  const range = Math.hypot(px - dx, py - dy) / 100; // 100 px = 1 m olcegi
  const text = hover
    ? range.toFixed(2) + " m  " + Math.round(hover.w) + "x" + Math.round(hover.h)
    : range.toFixed(2) + " m";

  ctx.font = "500 10px ui-monospace, SFMono-Regular, monospace";
  ctx.fillStyle = "rgba(" + BRAND + ", 0.7)";
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText(text, px + 16, py + 12);
}
