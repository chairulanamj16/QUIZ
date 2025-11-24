"use client";

import { useEffect, useRef, useState } from "react";

export default function Home() {
  const quizTitles = [
    "Sejarah Indonesia",
    "Matematika Dasar",
    "Bahasa Inggris",
    "Pengetahuan Umum",
    "Teknologi Informasi",
  ];

  const sphereRef = useRef(null);
  const tagsRef = useRef([]);
  const [svgRotation, setSvgRotation] = useState(0);

  const R = 140;
  const rotX = useRef(0.4);
  const rotY = useRef(0.6);
  const velX = useRef(0.0015);
  const velY = useRef(0.0018);
  const animating = useRef(true);

  const [selectedTitle, setSelectedTitle] = useState(null);
  const [showSelected, setShowSelected] = useState(false);

  // Membuat sphere tags
  const createTags = () => {
    if (!sphereRef.current) return;
    sphereRef.current.innerHTML = "";
    tagsRef.current = [];

    const n = quizTitles.length;
    for (let i = 0; i < n; i++) {
      const el = document.createElement("div");
      el.className = "tag";
      el.textContent = quizTitles[i];
      sphereRef.current.appendChild(el);

      const idx = i + 0.5;
      const phi = Math.acos(-1 + (2 * idx) / n);
      const theta = Math.sqrt(n * Math.PI) * phi;

      tagsRef.current.push({ el, phi, theta });
    }
  };

  // Menempatkan tags sphere
  const placeTags = (rotXVal, rotYVal) => {
    if (!sphereRef.current) return;
    const n = tagsRef.current.length;
    const cx = R;
    const cy = R;

    tagsRef.current.forEach(({ el, phi, theta }) => {
      let x0 = R * Math.sin(phi) * Math.cos(theta);
      let y0 = R * Math.cos(phi);
      let z0 = R * Math.sin(phi) * Math.sin(theta);

      const cosX = Math.cos(rotXVal);
      const sinX = Math.sin(rotXVal);
      let y1 = y0 * cosX - z0 * sinX;
      let z1 = y0 * sinX + z0 * cosX;

      const cosY = Math.cos(rotYVal);
      const sinY = Math.sin(rotYVal);
      let x2 = x0 * cosY + z1 * sinY;
      let z2 = -x0 * sinY + z1 * cosY;

      const perspective = 1200;
      const scale = perspective / (perspective + z2);
      const tx = x2 * scale + cx;
      const ty = y1 * scale + cy;

      el.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale}) translate(-50%, -50%)`;
      el.style.opacity = scale;
      el.style.zIndex = Math.round(scale * 1000);
      el.style.display = "block";
    });
  };

  // Animasi rotasi sphere & SVG
  useEffect(() => {
    createTags();

    let last = performance.now();

    function animate(now) {
      if (!animating.current) return;
      const dt = now - last;
      last = now;

      rotX.current += velX.current * dt;
      rotY.current += velY.current * dt;

      placeTags(rotX.current, rotY.current);

      // --- INI MEMBUAT SVG BERPUTAR ---
      setSvgRotation((prev) => (prev + dt * 0.07) % 360);

      requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);

    return () => {
      animating.current = false;
    };
    // Perlu [] agar hanya dijalankan sekali
  }, []);

  // Fungsi SELECT judul quiz, sphere dan SVG tetap tampil
  const handleSelect = () => {
    if (!sphereRef.current) return;
    animating.current = false;

    // Pilih judul random
    const randomIndex = Math.floor(Math.random() * quizTitles.length);
    setSelectedTitle(quizTitles[randomIndex]);

    // Fade out tags ke opacity tipis tapi tetap tampil
    setTimeout(() => {
      tagsRef.current.forEach(({ el }) => {
        el.style.opacity = 0.12;
      });
      setShowSelected(true);
    }, 500);
  };

  return (
    <>
      <style>{`
        .stage {
          width: 280px;
          height: 280px;
          margin: 50px auto 30px auto;
          position: relative;
          perspective: 1200px;
          border-radius: 10px;
          background: #111;
          user-select: none;
          overflow: visible;
        }
        .svg-background {
          position: absolute;
          left: 0;
          top: 0;
          width: 100%;
          height: 100%;
          z-index: 1;
          pointer-events: none;
        }
        .sphere {
          width: 280px;
          height: 280px;
          position: relative;
          transform-style: preserve-3d;
          z-index: 2;
        }
        .tag {
          position: absolute;
          left: 0;
          top: 0;
          padding: 8px 14px;
          border-radius: 10px;
          background: rgba(255 255 255 / 0.9);
          color: #2d2d2d;
          font-weight: 600;
          white-space: nowrap;
          cursor: pointer;
          box-shadow: 0 6px 18px rgba(2,6,23,0.6), inset 0 1px 0 rgba(255,255,255,0.02);
          user-select: none;
          transition: transform 0.25s cubic-bezier(0.2, 0.9, 0.2, 1), 
                      background 0.25s, box-shadow 0.25s, opacity 0.5s ease;
          z-index: 3;
        }
        .selected-title {
          text-align: center;
          font-weight: 700;
          font-size: 2rem;
          background: #e6e3e3;
          color: #2d2d2d;
          padding: 20px 30px;
          border-radius: 12px;
          max-width: 280px;
          margin: 0 auto;
          user-select: none;
          box-shadow: 0 4px 14px rgba(0,0,0,0.3);
          opacity: 0;
          animation: fadeIn 0.5s forwards;
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          z-index: 10;
        }
        @keyframes fadeIn {
          to { opacity: 1; }
        }
        button.select-btn {
          display: block;
          margin: 20px auto;
          padding: 10px 20px;
          font-size: 1rem;
          border-radius: 8px;
          border: none;
          background: #2d2d2d;
          color: #e6e3e3;
          cursor: pointer;
          transition: background 0.3s ease;
          user-select: none;
        }
        button.select-btn:hover {
          background: #5a5858;
        }
      `}</style>

      <div className="stage" aria-label="Rotating quiz titles in 3D sphere">
        {/* SVG BACKGROUND dari /public/c1.svg */}
        <div>
          <img
            src="/c1.svg"
            alt="SVG Animasi"
            className="svg-background"
            style={{
              transform: `rotate(${svgRotation}deg)`,
              transition: "transform 0.2s linear",
            }}
          />
          <img
            src="/c2.svg"
            alt="SVG Animasi"
            className="svg-background"
            style={{
              transform: `rotate(${svgRotation}deg)`,
              transition: "transform 0.2s linear",
            }}
          />
          <img
            src="/c3.svg"
            alt="SVG Animasi"
            className="svg-background"
            style={{
              transform: `rotate(${svgRotation}deg)`,
              transition: "transform 0.2s linear",
            }}
          />
        </div>

        {/* Sphere quiz tag */}
        <div className="sphere" ref={sphereRef}></div>

        {/* Judul quiz terpilih di tengah */}
        {showSelected && (
          <div className="selected-title" aria-live="polite" role="alert">
            {selectedTitle}
          </div>
        )}
      </div>

      <button className="select-btn" onClick={handleSelect}>
        Pilih Judul Quiz
      </button>
    </>
  );
}
