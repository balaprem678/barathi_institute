"use client";

import { useEffect, useState } from "react";

const COLORS = [
  { id: "r", c: "#ff2a2a", dark: "#561010", hi: "#ffb0a0" },
  { id: "o", c: "#ff8a1a", dark: "#58300a", hi: "#ffd2a0" },
  { id: "y", c: "#ffe23a", dark: "#57500e", hi: "#fff7c0" },
  { id: "g", c: "#22d04a", dark: "#0c4a1a", hi: "#b5ffc5" },
  { id: "b", c: "#2e74ff", dark: "#0e235e", hi: "#b5ccff" },
  { id: "v", c: "#a54bff", dark: "#34115c", hi: "#e0c2ff" },
];

// [y offset, rotation] for the 6-bulb sway cycle
const SWAY = [[8.5, 7], [16.5, 4.3], [20.5, 1.4], [20.5, -1.4], [16.5, -4.3], [8.5, -7]];

const bulb = (x: number, i: number, delay: number) => {
  const k = COLORS[i % 6];
  const [y, rot] = SWAY[i % 6];
  return `<g transform="translate(${x},${y}) rotate(${rot})"><use href="#gl" fill="${k.dark}"/><g class="discolight-bulb-glow" style="animation-delay:-${delay.toFixed(3)}s"><circle cy="24" r="36" fill="url(#g${k.id})"/><use href="#gl" fill="url(#l${k.id})"/><ellipse cy="19" rx="4.5" ry="7" fill="url(#hot)"/></g><use href="#fx"/><use href="#sk"/></g>`;
};

const glow = ({ id, c }: (typeof COLORS)[number]) =>
  `<radialGradient id="g${id}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${c}" stop-opacity=".85"/><stop offset=".3" stop-color="${c}" stop-opacity=".35"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;

const lens = ({ id, c, hi }: (typeof COLORS)[number]) =>
  `<radialGradient id="l${id}" cx=".5" cy=".62" r=".7"><stop offset="0" stop-color="${hi}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".9"/></radialGradient>`;

const WIRE = "M0,3 Q120,39 240,3 Q360,39 480,3 Q600,39 720,3 Q840,39 960,3";

function buildChaseSvg() {
  const bulbs =
    Array.from({ length: 24 }, (_, i) => bulb(20 + i * 40, i, 2.35 - i * 0.1)).join("") +
    bulb(980, 0, 2.35) +
    bulb(-20, 5, 0.05);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="96" viewBox="0 0 960 96"><style>.discolight-bulb-glow{animation:discolight-bulb-chase 2.4s ease-out infinite}@keyframes discolight-bulb-chase{0%{opacity:1}12%{opacity:.85}55%{opacity:.28}100%{opacity:.28}}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style><defs><linearGradient id="shade" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".38" stop-color="#000" stop-opacity="0"/><stop offset=".62" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient><linearGradient id="sock" x1="0" x2="1"><stop offset="0" stop-color="#0b200d"/><stop offset=".35" stop-color="#3a6b3c"/><stop offset=".55" stop-color="#1d4220"/><stop offset="1" stop-color="#071508"/></linearGradient>${COLORS.map(glow).join("")}${COLORS.map(lens).join("")}<radialGradient id="hot" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><path id="gl" d="M-3.6,10 C-3.6,14 -8.2,16 -8.2,22.5 C-8.2,29.5 -3,35 0,38 C3,35 8.2,29.5 8.2,22.5 C8.2,16 3.6,14 3.6,10 Z"/><path id="sk" d="M-4.8,-1.5 h9.6 l-.7,12 h-8.2 z" fill="url(#sock)"/><g id="fx"><use href="#gl" fill="url(#shade)"/><path d="M-5.4,20 C-5.6,16.5 -3.6,14 -2.6,13.5" stroke="#fff" stroke-opacity=".55" stroke-width="1.5" fill="none" stroke-linecap="round"/></g></defs><path d="${WIRE}" fill="none" stroke="#13301a" stroke-width="2.6" stroke-linecap="round"/><path d="${WIRE}" fill="none" stroke="#3f7a46" stroke-width="1.1" stroke-dasharray="5 4" stroke-linecap="round" transform="translate(0,-0.6)"/>${bulbs}</svg>`;

  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

const css = `
.discolight-page {
  --discolight-lights-mobile-scale: .65;
  --discolight-lights-strand: ${buildChaseSvg()};
  --discolight-lights-height: 41.7px;
  position: absolute;
  top: 0;
  z-index: 12; 
 
}

.discolight-page::before {
  content: "";
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: var(--discolight-lights-height);
  background: var(--discolight-lights-strand) repeat-x 0 0 / auto 100%;
  pointer-events: none;
  z-index: 1;
  transition: top 180ms ease;
}

.discolight-page--scrolled::before {
  top: 36px;
}

@media (max-width: 640px) {
  .discolight-page::before {
    height: calc(var(--discolight-lights-height) * var(--discolight-lights-mobile-scale));
  }
}

@media (prefers-reduced-motion: reduce) {
  .discolight-page::before {
    transition: none;
  }
}
`;

export default function Discolight() {
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    const updateScrollState = () => setHasScrolled(window.scrollY > 0);

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });

    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <main className={`discolight-page${hasScrolled ? " discolight-page--scrolled" : ""}`} />
    </>
  );
}