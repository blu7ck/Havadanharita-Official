"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { viewport, damp } from "@/lib/viewport-state";
import { useMediaQuery, CINEMATIC_QUERY } from "@/lib/use-media-query";

/**
 * Imleci belirli bir mesafeden takip eden, hedefi lazer yelpazesiyle tarayan drone.
 *
 * Neden Canvas 2B: her sayfada calismasi ve 3B sahneden bagimsiz olmasi
 * gerekiyor; ayrica her karede yeniden cizilen lazer yelpazesi ve olcum
 * bragetleri DOM'da degil canvas'ta cok daha ucuz.
 *
 * Yalnizca gercek imleci olan cihazlarda ve hareket azaltma kapaliyken devreye girer.
 *
 * YALNIZCA ACILIS SAYFASINDA calisiyor. Ic sayfalar ve yonetim paneli
 * okunacak ve is yapilacak yerler; sistem imlecini gizleyen bir efekt
 * orada gosteri degil kostek oluyor - metin secmek, form doldurmak ve
 * baglantiya nisan almak zorlasiyor. Sinematik dil acilista kaliyor.
 */

const FOLLOW_DISTANCE = 118; // drone imlece bu uzaklikta bir yorunge tutar
const BRAND = "255, 205, 0";

type Rect = { x: number; y: number; w: number; h: number };

export function LidarCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  const onLanding = pathname === "/";

  /* Dar ekranda acilis sayfasi duz kurumsal surumu gosteriyor
     (bkz. landing/MobileHome); takipci drone o surumun dili degil.
     Gercek telefonlar zaten `pointer: fine` testini gecemiyor, bu kosul
     dar pencereli masaustunu de ayni yere getiriyor. Kanca bilesende
     okunuyor ki pencere esikten gecince efekt yeniden kurulsun. */
  const wide = useMediaQuery(CINEMATIC_QUERY);

  useEffect(() => {
    if (!onLanding || !wide) return;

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
        viewport.hoverPerch = el.hasAttribute("data-lidar-perch");
      } else {
        viewport.hoverRect = null;
        viewport.hoverPerch = false;
      }
    };
    const onLeave = () => {
      viewport.pointerActive = false;
      viewport.hoverRect = null;
      viewport.hoverPerch = false;
    };
    // Sayfa kayarken imlec sabit dursa da altindaki hedef degisir.
    const onScroll = () => {
      viewport.hoverRect = null;
      viewport.hoverPerch = false;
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
    /* Huzmenin yari genisligi durum olarak tutuluyor. Her karede yeniden
       hesaplansaydi hedefe girip cikarken bir kareden digerine ziplardi -
       "patlama" hissi tam olarak buydu. */
    let scanHalf = 18;
    /* Konma orani: 0 = ucusta, 1 = hedefin uzerine konmus. Yumusak
       gecis pervanelerin yavaslamasini ve huzmenin sonmesini birlikte
       yurutuyor - anahtar gibi acilip kapansa inis degil isinlanma
       gibi gorunurdu. */
    let perch = 0;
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
      const hover = viewport.hoverRect;

      /* Drone imlece yapismaz: cevresinde yavasca donen bir eskort noktasini
         takip eder. Mesafe korunur, boylece "takip ediyor" hissi kayboluyor.

         Bir hedefin uzerine gelindiginde IMLECI BIRAKIYOR ve hedefin
         cevresinde donuyor; huzme de hedefin uzerinde soldan saga suzuluyor.
         Onceki davranista huzme aniden butun butonu kaplayacak kadar
         aciliyordu - tarama degil patlama gibi duruyordu. */
      const perching = hover !== null && viewport.hoverPerch;
      perch = damp(perch, perching ? 1 : 0, perching ? 3.4 : 4.6, dt);

      const anchorX = hover ? hover.x + hover.w / 2 : px;
      const anchorY = hover ? hover.y + hover.h / 2 : py;

      escortAngle += dt * (hover ? 0.8 : 0.55) * (1 - perch);
      const orbit = Math.sin(t * 0.7) * 0.5;
      const reach = hover
        ? Math.max(FOLLOW_DISTANCE * 0.7, hover.w * 0.5 + 40)
        : FOLLOW_DISTANCE;

      const orbitX = anchorX + Math.cos(escortAngle + orbit) * reach;
      const orbitY = anchorY + Math.sin(escortAngle + orbit) * reach * 0.62 - 34;

      /* Konma noktasi: hedefin ust kenarinin ortasi, govde yuksekligi
         kadar yukarida - ayaklar kenara basmis gibi dursun. */
      const landX = anchorX;
      const landY = hover ? hover.y - 9 : orbitY;

      const targetX = orbitX + (landX - orbitX) * perch;
      const targetY = orbitY + (landY - orbitY) * perch;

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

      /* Huzme hedefin uzerinde soldan saga gidip geliyor; bos alanda
         imleci tutuyor. */
      const sweep = Math.sin(t * 1.15);
      const scanX = hover ? hover.x + hover.w * (0.5 + 0.4 * sweep) : px;
      const scanY = hover ? hover.y + hover.h / 2 : py;

      /* Nokta gibi dar bir huzme: hedefi kaplamiyor, uzerinde geziyor.
         Genislik yumusak gecisle degisiyor. */
      const halfTarget = hover ? Math.max(13, Math.min(hover.h * 0.75, 26)) : 18;
      scanHalf = damp(scanHalf, halfTarget, 5.5, dt);

      /* Konarken huzme, braketler ve telemetri sonuyor: drone artik
         taramiyor, dinleniyor. Geriye yalnizca kendisi ve imlec kaliyor. */
      const flight = 1 - perch;
      if (flight > 0.02) {
        ctx.save();
        ctx.globalAlpha = flight;
        drawScan(ctx, droneX, droneY, scanX, scanY, scanHalf, !!hover, t);
        if (hover) drawBrackets(ctx, hover, t);
        drawTelemetry(ctx, px, py, droneX, droneY, hover);
        ctx.restore();
      }

      drawReticle(ctx, px, py, !!hover, t);
      drawDrone(ctx, droneX, droneY, droneAngle, bank, t, perch);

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
  }, [onLanding, wide]);

  if (!onLanding) return null;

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
  /** Huzmenin hedefteki yari genisligi - cagiran taraf yumusatarak veriyor */
  baseHalf: number,
  locked: boolean,
  t: number
) {
  const dx = scanX - droneX;
  const dy = scanY - droneY;
  const dist = Math.hypot(dx, dy);
  if (dist < 2) return;

  const angle = Math.atan2(dy, dx);
  const nx = -Math.sin(angle); // isina dik birim vektor
  const ny = Math.cos(angle);

  const apexHalf = 3.5;
  const breathe = 1 + Math.sin(t * 1.6) * 0.05;

  ctx.save();
  /* Toplamali harmanlama: ust uste binen katmanlar birbirini soluklastirmak
     yerine parlatiyor - isik boyle davranir. Onceki hali yedi ayri 1px
     cizgiydi ve tarayici onlari ayri ayri gosterdiginden "cizilmis" gibi
     duruyordu; huzme tek bir yumusak hacim olarak okunmali. */
  ctx.globalCompositeOperation = "lighter";

  /* Ic ice uc koni: genisten dara dogru alfa artiyor. Canvas'ta iki
     eksenli gradyan yok; kenar yumusakligi bu katmanlamayla kuruluyor. */
  const layers = [
    { spread: 1.0, alpha: 0.045 },
    { spread: 0.6, alpha: 0.065 },
    { spread: 0.26, alpha: 0.1 },
  ];

  for (const layer of layers) {
    const bh = baseHalf * layer.spread * breathe;
    const ah = apexHalf * layer.spread;

    const grad = ctx.createLinearGradient(droneX, droneY, scanX, scanY);
    grad.addColorStop(0, `rgba(${BRAND}, 0)`);
    grad.addColorStop(0.18, `rgba(${BRAND}, ${layer.alpha * 0.45})`);
    grad.addColorStop(0.85, `rgba(${BRAND}, ${layer.alpha})`);
    grad.addColorStop(1, `rgba(${BRAND}, ${layer.alpha * 0.7})`);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(droneX + nx * ah, droneY + ny * ah);
    ctx.lineTo(scanX + nx * bh, scanY + ny * bh);
    ctx.lineTo(scanX - nx * bh, scanY - ny * bh);
    ctx.lineTo(droneX - nx * ah, droneY - ny * ah);
    ctx.closePath();
    ctx.fill();
  }

  /* Isigin dustugu yerdeki havuz - huzmeyi yuzeye baglayan sey bu. */
  const poolR = baseHalf * 1.25;
  const pool = ctx.createRadialGradient(scanX, scanY, 0, scanX, scanY, poolR);
  pool.addColorStop(0, `rgba(${BRAND}, ${locked ? 0.2 : 0.1})`);
  pool.addColorStop(0.45, `rgba(${BRAND}, ${locked ? 0.08 : 0.04})`);
  pool.addColorStop(1, `rgba(${BRAND}, 0)`);
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.ellipse(scanX, scanY, poolR, poolR * 0.55, angle, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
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
  t: number,
  /** 0 = ucusta, 1 = konmus */
  perch = 0
) {
  const ARM = 11; // govde merkezinden pervane gobegine
  const arms: [number, number][] = [
    [-ARM, -ARM],
    [ARM, -ARM],
    [ARM, ARM],
    [-ARM, ARM],
  ];

  ctx.save();
  ctx.translate(x, y + Math.sin(t * 2.1) * 1.3 * (1 - perch)); // konunca yalpalama duruyor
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
    /* Pervane konarken yavasliyor ama tam durmuyor - rolanti hissi. */
    const spin = t * (26 - 23 * perch) * dir + i * 0.8;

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
