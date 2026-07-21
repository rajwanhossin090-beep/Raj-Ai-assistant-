import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

export type BackgroundThemeId = "nebula" | "grid" | "aurora" | "stardust";

export interface BackgroundTheme {
  id: BackgroundThemeId;
  name: string;
  description: string;
}

export const BACKGROUND_THEMES: BackgroundTheme[] = [
  {
    id: "nebula",
    name: "Nebula Shimmer",
    description: "Sleek, swirling cosmic dust shifting with Zoya's mood",
  },
  {
    id: "grid",
    name: "Digital Grid",
    description: "Cyberpunk vector space with active digital gridlines",
  },
  {
    id: "aurora",
    name: "Aurora Wave",
    description: "Ethereal flowing energy waves in a deep sky",
  },
  {
    id: "stardust",
    name: "Stardust Void",
    description: "Tiny floating micro-particles orbiting the central core",
  },
];

type AppState = "idle" | "listening" | "processing" | "speaking";

interface DynamicBackgroundProps {
  themeId: BackgroundThemeId;
  appState: AppState;
}

export default function DynamicBackground({ themeId, appState }: DynamicBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  // Update canvas dimensions on container resize with ResizeObserver
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const { width, height } = entries[0].contentRect;
      // Debounce slightly or update immediately
      setDimensions({ width, height });
    });

    resizeObserver.observe(container);
    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  // Update canvas resolution when dimensions change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = dimensions.width;
    canvas.height = dimensions.height;
  }, [dimensions]);

  // Main canvas animation loop (for Grid, Aurora, and Stardust)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || dimensions.width === 0 || dimensions.height === 0) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let time = 0;

    // Grid details
    let gridOffset = 0;

    // Particle details (for Stardust)
    interface Particle {
      x: number;
      y: number;
      size: number;
      speedY: number;
      speedX: number;
      opacity: number;
      baseOpacity: number;
      pulseSpeed: number;
      color: string;
    }

    const particles: Particle[] = [];
    const maxParticles = 80;

    // Initialize particles
    const initParticles = () => {
      particles.length = 0;
      for (let i = 0; i < maxParticles; i++) {
        const size = Math.random() * 1.5 + 0.5;
        const opacity = Math.random() * 0.4 + 0.1;
        
        // Colors matching Zoya's identity
        const rand = Math.random();
        let color = "rgba(6, 182, 212, "; // Cyan
        if (rand > 0.7) {
          color = "rgba(139, 92, 246, "; // Violet
        } else if (rand > 0.4) {
          color = "rgba(236, 72, 153, "; // Pink
        }

        particles.push({
          x: Math.random() * dimensions.width,
          y: Math.random() * dimensions.height,
          size,
          speedY: -(Math.random() * 0.4 + 0.1),
          speedX: (Math.random() * 0.2 - 0.1),
          opacity,
          baseOpacity: opacity,
          pulseSpeed: Math.random() * 0.02 + 0.005,
          color,
        });
      }
    };

    initParticles();

    const drawGrid = (t: number) => {
      ctx.clearRect(0, 0, dimensions.width, dimensions.height);
      
      // Determine theme colors based on state
      let lineColor = "rgba(6, 182, 212, 0.06)"; // Cyan for idle
      let pulseColor = "rgba(6, 182, 212, 0.12)";
      let speedFactor = 1;

      if (appState === "listening") {
        lineColor = "rgba(139, 92, 246, 0.08)"; // Violet
        pulseColor = "rgba(139, 92, 246, 0.18)";
        speedFactor = 2.5;
      } else if (appState === "processing") {
        lineColor = "rgba(56, 189, 248, 0.08)"; // Sky blue
        pulseColor = "rgba(56, 189, 248, 0.18)";
        speedFactor = 3.5;
      } else if (appState === "speaking") {
        lineColor = "rgba(236, 72, 153, 0.08)"; // Pink
        pulseColor = "rgba(236, 72, 153, 0.18)";
        speedFactor = 2.0;
      }

      // Scroll speed
      gridOffset = (gridOffset + 0.4 * speedFactor) % 40;

      // 3D Perspective Grid drawing (Bottom projection)
      const centerY = dimensions.height * 0.55;
      const vanishingPointX = dimensions.width / 2;
      
      ctx.save();
      
      // Horizontal Lines (projected into perspective)
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 1;
      
      const horizonY = centerY - 50;
      const numLines = 25;
      for (let i = 0; i < numLines; i++) {
        // Perspective curve spacing
        const ratio = i / numLines;
        // Exponential distribution for exponential distance
        const y = horizonY + Math.pow(ratio, 2) * (dimensions.height - horizonY) + gridOffset * ratio;
        if (y < horizonY || y > dimensions.height) continue;

        // Fade lines near the horizon
        const opacityMultiplier = Math.pow(ratio, 1.5);
        ctx.strokeStyle = lineColor.replace(/[\d.]+\)$/, `${0.08 * opacityMultiplier * (appState !== "idle" ? 1.5 : 1)})`);
        
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(dimensions.width, y);
        ctx.stroke();
      }

      // Vertical Perspective Lines (radiating from vanishing point)
      const numRays = 30;
      for (let i = -numRays / 2; i <= numRays / 2; i++) {
        const angleFactor = i / (numRays / 2);
        const startX = vanishingPointX + angleFactor * (dimensions.width * 0.2);
        const endX = vanishingPointX + angleFactor * (dimensions.width * 1.5);

        ctx.strokeStyle = lineColor;
        ctx.beginPath();
        ctx.moveTo(startX, horizonY);
        ctx.lineTo(endX, dimensions.height);
        ctx.stroke();
      }

      // Drawing horizontal scan wave
      const scanY = horizonY + ((t * 0.05) % 1) * (dimensions.height - horizonY);
      const gradient = ctx.createLinearGradient(0, scanY - 15, 0, scanY + 15);
      gradient.addColorStop(0, "rgba(0,0,0,0)");
      gradient.addColorStop(0.5, pulseColor);
      gradient.addColorStop(1, "rgba(0,0,0,0)");
      
      ctx.fillStyle = gradient;
      ctx.fillRect(0, scanY - 15, dimensions.width, 30);

      // Simple grid pattern top half (reflected, very faint)
      ctx.strokeStyle = "rgba(255,255,255,0.015)";
      ctx.beginPath();
      for (let x = 0; x < dimensions.width; x += 60) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, horizonY);
      }
      for (let y = 0; y < horizonY; y += 60) {
        ctx.moveTo(0, y);
        ctx.lineTo(dimensions.width, y);
      }
      ctx.stroke();

      ctx.restore();
    };

    const drawAurora = (t: number) => {
      ctx.clearRect(0, 0, dimensions.width, dimensions.height);

      // Aurora colors based on state
      let color1 = "rgba(6, 182, 212, 0.07)"; // Cyan
      let color2 = "rgba(139, 92, 246, 0.04)"; // Violet
      let waveSpeed = 0.001;

      if (appState === "listening") {
        color1 = "rgba(139, 92, 246, 0.12)"; // More Violet
        color2 = "rgba(236, 72, 153, 0.06)"; // Pink
        waveSpeed = 0.003;
      } else if (appState === "processing") {
        color1 = "rgba(56, 189, 248, 0.12)"; // Sky Blue
        color2 = "rgba(6, 182, 212, 0.08)";  // Cyan
        waveSpeed = 0.004;
      } else if (appState === "speaking") {
        color1 = "rgba(236, 72, 153, 0.12)"; // Pink
        color2 = "rgba(139, 92, 246, 0.08)"; // Violet
        waveSpeed = 0.0025;
      }

      ctx.save();
      // Enable source-over or screen/additive blending
      ctx.globalCompositeOperation = "screen";

      // Draw three distinct waving ribbon layers
      const drawRibbon = (offsetY: number, amplitude: number, frequency: number, speed: number, fillGlow: string) => {
        ctx.beginPath();
        ctx.moveTo(0, dimensions.height);
        
        // Draw path with multiple sine curves combined
        for (let x = 0; x <= dimensions.width; x += 10) {
          const wave1 = Math.sin(x * frequency + t * speed) * amplitude;
          const wave2 = Math.cos(x * (frequency * 0.5) - t * (speed * 0.7)) * (amplitude * 0.4);
          const y = offsetY + wave1 + wave2;
          ctx.lineTo(x, y);
        }

        ctx.lineTo(dimensions.width, dimensions.height);
        ctx.closePath();

        // Fill with a vertical linear gradient that fades down
        const grad = ctx.createLinearGradient(0, offsetY - amplitude * 2, 0, dimensions.height);
        grad.addColorStop(0, fillGlow);
        grad.addColorStop(0.3, fillGlow.replace(/[\d.]+\)$/, "0.03)"));
        grad.addColorStop(0.7, "rgba(0,0,0,0)");
        
        ctx.fillStyle = grad;
        ctx.fill();
      };

      // Layer 1 - Cyan base wave
      drawRibbon(
        dimensions.height * 0.45,
        45,
        0.0015,
        waveSpeed * 0.8,
        color1
      );

      // Layer 2 - Violet highlights
      drawRibbon(
        dimensions.height * 0.42,
        60,
        0.002,
        -waveSpeed * 1.1,
        color2
      );

      // Layer 3 - Floating secondary wave
      drawRibbon(
        dimensions.height * 0.48,
        35,
        0.001,
        waveSpeed * 1.3,
        appState === "speaking" ? "rgba(236, 72, 153, 0.08)" : "rgba(6, 182, 212, 0.05)"
      );

      ctx.restore();
    };

    const drawStardust = (t: number) => {
      ctx.clearRect(0, 0, dimensions.width, dimensions.height);

      let reactionScale = 1;
      let focusCenter = false;

      if (appState === "listening") {
        reactionScale = 2.0;
      } else if (appState === "processing") {
        reactionScale = 2.5;
        focusCenter = true; // Slowly pull particles towards center
      } else if (appState === "speaking") {
        reactionScale = 1.8;
      }

      ctx.save();
      
      const centerX = dimensions.width / 2;
      const centerY = dimensions.height / 2;

      particles.forEach((p) => {
        // Slow float
        p.y += p.speedY * reactionScale;
        p.x += p.speedX * reactionScale;

        // If focus center is active (Zoya is processing), gently attract stars to the center HUD
        if (focusCenter) {
          const dx = centerX - p.x;
          const dy = centerY - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > 150) {
            p.x += (dx / dist) * 0.5;
            p.y += (dy / dist) * 0.5;
          }
        }

        // Warp bounds
        if (p.y < -10) {
          p.y = dimensions.height + 10;
          p.x = Math.random() * dimensions.width;
        }
        if (p.x < -10) p.x = dimensions.width + 10;
        if (p.x > dimensions.width + 10) p.x = -10;

        // Subtle shimmer/glow oscillation
        const opacityShift = Math.sin(t * p.pulseSpeed) * 0.15;
        const currentOpacity = Math.max(0.05, Math.min(0.8, p.baseOpacity + opacityShift));

        // Draw particle
        ctx.fillStyle = p.color + `${currentOpacity})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        // Add visual glow to some larger particles when voice is active
        if (p.size > 1.2 && appState !== "idle") {
          ctx.shadowBlur = 8;
          ctx.shadowColor = p.color + "1)";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 1.5, 0, Math.PI * 2);
          ctx.fillStyle = p.color + `${currentOpacity * 0.4})`;
          ctx.fill();
          ctx.shadowBlur = 0; // reset
        }
      });

      // Connect super close particles if active state
      if (appState !== "idle") {
        ctx.strokeStyle = appState === "listening" ? "rgba(139, 92, 246, 0.05)" : "rgba(6, 182, 212, 0.05)";
        ctx.lineWidth = 0.5;
        for (let i = 0; i < particles.length; i++) {
          for (let j = i + 1; j < particles.length; j++) {
            const p1 = particles[i];
            const p2 = particles[j];
            const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
            if (dist < 75) {
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();
            }
          }
        }
      }

      ctx.restore();
    };

    const loop = () => {
      time += 1;
      
      if (themeId === "grid") {
        drawGrid(time);
      } else if (themeId === "aurora") {
        drawAurora(time);
      } else if (themeId === "stardust") {
        drawStardust(time);
      } else {
        // Clear canvas for "nebula" as it is fully DOM-animated
        ctx.clearRect(0, 0, dimensions.width, dimensions.height);
      }

      animationFrameId = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [themeId, appState, dimensions]);

  // Framer Motion helper for Nebula blobs
  const getBlobVariants = (xRange: [number, number], yRange: [number, number], speed: number) => ({
    animate: {
      x: [
        `${xRange[0]}%`, 
        `${(xRange[0] + xRange[1]) / 2}%`, 
        `${xRange[1]}%`, 
        `${(xRange[0] + xRange[1]) / 2}%`, 
        `${xRange[0]}%`
      ],
      y: [
        `${yRange[0]}%`, 
        `${(yRange[0] + yRange[1]) / 2}%`, 
        `${yRange[1]}%`, 
        `${(yRange[0] + yRange[1]) / 2}%`, 
        `${yRange[0]}%`
      ],
      scale: [1, 1.15, 0.9, 1.1, 1],
      transition: {
        duration: speed,
        repeat: Infinity,
        ease: "easeInOut",
      }
    }
  });

  // Reaction styles for Nebula blobs based on appState
  const getNebulaPulseClass = () => {
    switch (appState) {
      case "listening":
        return "duration-1000 scale-105 opacity-80 filter blur-[140px]";
      case "processing":
        return "duration-500 scale-110 opacity-90 animate-pulse filter blur-[160px]";
      case "speaking":
        return "duration-700 scale-108 opacity-85 filter blur-[130px]";
      default:
        return "duration-[4000ms] scale-100 opacity-60 filter blur-[150px]";
    }
  };

  return (
    <div 
      ref={containerRef}
      id="dynamic-background-container"
      className="absolute inset-0 w-full h-full overflow-hidden bg-[#020508] pointer-events-none z-0"
    >
      {/* 1. NEBULA THEME (Renders beautiful morphing CSS gradients via DOM elements) */}
      <AnimatePresence>
        {themeId === "nebula" && (
          <motion.div
            key="nebula-theme"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5 }}
            className={`absolute inset-0 w-full h-full transition-all ${getNebulaPulseClass()}`}
          >
            {/* Violet Blob */}
            <motion.div
              variants={getBlobVariants([-15, 10], [-10, 20], 28)}
              animate="animate"
              className="absolute top-[-10%] left-[-10%] w-[60vw] h-[60vw] max-w-[600px] max-h-[600px] rounded-full"
              style={{
                background: appState === "listening" 
                  ? "radial-gradient(circle, rgba(139, 92, 246, 0.22) 0%, rgba(139, 92, 246, 0) 70%)" 
                  : "radial-gradient(circle, rgba(109, 40, 217, 0.16) 0%, rgba(109, 40, 217, 0) 70%)"
              }}
            />

            {/* Pink/Magenta Blob */}
            <motion.div
              variants={getBlobVariants([15, -10], [15, -15], 34)}
              animate="animate"
              className="absolute bottom-[-15%] right-[-15%] w-[65vw] h-[65vw] max-w-[650px] max-h-[650px] rounded-full"
              style={{
                background: appState === "speaking"
                  ? "radial-gradient(circle, rgba(236, 72, 153, 0.2) 0%, rgba(236, 72, 153, 0) 70%)"
                  : "radial-gradient(circle, rgba(157, 23, 77, 0.14) 0%, rgba(157, 23, 77, 0) 70%)"
              }}
            />

            {/* Cyan/Blue Accent Blob */}
            <motion.div
              variants={getBlobVariants([-5, 15], [30, -5], 22)}
              animate="animate"
              className="absolute top-[30%] left-[45%] w-[50vw] h-[50vw] max-w-[500px] max-h-[500px] rounded-full"
              style={{
                background: appState === "processing"
                  ? "radial-gradient(circle, rgba(6, 182, 212, 0.24) 0%, rgba(6, 182, 212, 0) 70%)"
                  : "radial-gradient(circle, rgba(29, 78, 137, 0.12) 0%, rgba(29, 78, 137, 0) 70%)"
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. CANVASES FOR GRID, AURORA, AND STARDUST (High performance canvas rendering) */}
      <canvas 
        ref={canvasRef} 
        className="absolute inset-0 w-full h-full"
        style={{ 
          opacity: themeId === "stardust" ? 0.95 : themeId === "aurora" ? 0.9 : 0.8,
          transition: "opacity 1s ease-in-out"
        }}
      />

      {/* Ambient center radial shading to hide outer boundaries and keep focal focus */}
      <div 
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{
          background: "radial-gradient(circle at center, rgba(0,0,0,0) 25%, rgba(2, 5, 8, 0.5) 65%, rgba(2, 5, 8, 0.95) 100%)"
        }}
      />
    </div>
  );
}
