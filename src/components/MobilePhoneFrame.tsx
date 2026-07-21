import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Wifi, Battery, Signal, Settings, HelpCircle, Smartphone, Minimize2, Maximize2, Sparkles, Cpu } from "lucide-react";

export type PhoneChassisId = "titanium" | "cyber" | "champagne" | "void" | "neon";
export type NotchStyleId = "island" | "notch" | "punchhole" | "none";

export interface PhoneSettings {
  chassis: PhoneChassisId;
  notchStyle: NotchStyleId;
  carrierText: string;
  batteryPercent: number;
  edgeGlow: boolean;
  useFrame: boolean; // toggle full screen vs handheld frame
  timeFormat: "12h" | "24h";
}

export const CHASSIS_PRESETS: { id: PhoneChassisId; name: string; border: string; bg: string; glow: string; text: string }[] = [
  {
    id: "titanium",
    name: "Titanium Slate",
    border: "border-slate-700 bg-slate-900/90",
    bg: "bg-slate-950",
    glow: "shadow-violet-500/20",
    text: "text-slate-200"
  },
  {
    id: "cyber",
    name: "Cyberpunk Pink",
    border: "border-pink-600 bg-black/95",
    bg: "bg-black",
    glow: "shadow-pink-500/30",
    text: "text-pink-400"
  },
  {
    id: "champagne",
    name: "Champagne Aura",
    border: "border-amber-600/70 bg-amber-950/80",
    bg: "bg-[#0b0805]",
    glow: "shadow-amber-500/20",
    text: "text-amber-300"
  },
  {
    id: "void",
    name: "Void Matte Black",
    border: "border-zinc-800 bg-zinc-950/95",
    bg: "bg-[#020203]",
    glow: "shadow-cyan-500/10",
    text: "text-zinc-400"
  },
  {
    id: "neon",
    name: "Hyper Neon Cyan",
    border: "border-cyan-500 bg-black/90",
    bg: "bg-[#010408]",
    glow: "shadow-cyan-400/40",
    text: "text-cyan-400"
  }
];

interface MobilePhoneFrameProps {
  children: React.ReactNode;
  appState: "idle" | "listening" | "processing" | "speaking";
  settings: PhoneSettings;
  onSettingsChange: (updater: (prev: PhoneSettings) => PhoneSettings) => void;
  isMuted: boolean;
  onMuteToggle: () => void;
  isSessionActive: boolean;
  onSessionToggle: () => void;
}

export default function MobilePhoneFrame({
  children,
  appState,
  settings,
  onSettingsChange,
  isMuted,
  onMuteToggle,
  isSessionActive,
  onSessionToggle
}: MobilePhoneFrameProps) {
  const [currentTime, setCurrentTime] = useState("");

  // Keep phone time synced with current local time
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      if (settings.timeFormat === "12h") {
        let hours = now.getHours();
        const ampm = hours >= 12 ? "PM" : "AM";
        hours = hours % 12;
        hours = hours ? hours : 12; // key hours replacement
        const minutes = String(now.getMinutes()).padStart(2, "0");
        setCurrentTime(`${hours}:${minutes} ${ampm}`);
      } else {
        const hours = String(now.getHours()).padStart(2, "0");
        const minutes = String(now.getMinutes()).padStart(2, "0");
        setCurrentTime(`${hours}:${minutes}`);
      }
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [settings.timeFormat]);

  const activePreset = CHASSIS_PRESETS.find((p) => p.id === settings.chassis) || CHASSIS_PRESETS[0];

  // Helper for responsive styling inside the mockup frame vs full viewport
  const frameContainerClass = settings.useFrame
    ? "relative w-[390px] h-[800px] rounded-[52px] border-[12px] shadow-[0_0_80px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden transition-all duration-700 bg-black"
    : "relative w-full h-full flex flex-col overflow-hidden transition-all duration-700 bg-black";

  // Outline glowing effect depending on active state
  const getGlowStyle = () => {
    if (!settings.edgeGlow) return {};
    let color = "rgba(139, 92, 246, 0.4)"; // Violet
    if (appState === "listening") color = "rgba(139, 92, 246, 0.75)";
    else if (appState === "processing") color = "rgba(56, 189, 248, 0.75)";
    else if (appState === "speaking") color = "rgba(236, 72, 153, 0.75)";
    else if (appState === "idle") color = "rgba(6, 182, 212, 0.3)";

    return {
      boxShadow: `0 0 35px -5px ${color}, inset 0 0 15px ${color}`
    };
  };

  // Render responsive Dynamic Island notch animation depending on speech engine state
  const renderDynamicIsland = () => {
    if (settings.notchStyle === "none") return null;

    if (settings.notchStyle === "punchhole") {
      return (
        <div className="absolute top-2.5 left-1/2 transform -translate-x-1/2 w-4 h-4 rounded-full bg-black border border-white/5 z-40 flex items-center justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-blue-950/80" />
        </div>
      );
    }

    if (settings.notchStyle === "notch") {
      return (
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-40 h-7 bg-black rounded-b-2xl z-40 flex items-center justify-center border-b border-l border-r border-white/5">
          {/* Speaker grill and camera */}
          <div className="w-16 h-1 rounded-full bg-zinc-800 absolute top-1" />
          <div className="w-2.5 h-2.5 rounded-full bg-zinc-900 absolute right-8 bottom-1.5 border border-zinc-800" />
        </div>
      );
    }

    // Dynamic Island mode
    let islandWidth = "w-28";
    let islandHeight = "h-7";
    let content = null;

    if (appState === "listening") {
      islandWidth = "w-44";
      islandHeight = "h-8 bg-zinc-950/90 border-violet-500/30";
      content = (
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          className="flex items-center gap-2 px-3 justify-between w-full h-full text-[10px]"
        >
          <span className="text-violet-400 font-mono text-[9px] animate-pulse">REC ON</span>
          <div className="flex gap-0.5 items-center">
            <span className="w-1 h-3 bg-violet-400 rounded-full animate-bounce delay-75" />
            <span className="w-1 h-4 bg-violet-500 rounded-full animate-bounce" />
            <span className="w-1 h-2 bg-violet-400 rounded-full animate-bounce delay-150" />
          </div>
        </motion.div>
      );
    } else if (appState === "processing") {
      islandWidth = "w-36";
      islandHeight = "h-8 bg-zinc-950/95 border-cyan-500/30";
      content = (
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          className="flex items-center justify-center gap-2 w-full h-full"
        >
          <Cpu size={10} className="text-cyan-400 animate-spin" />
          <span className="text-cyan-300 font-mono text-[9px] tracking-widest">THINK</span>
        </motion.div>
      );
    } else if (appState === "speaking") {
      islandWidth = "w-52";
      islandHeight = "h-9 bg-zinc-950 border-pink-500/40";
      content = (
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          className="flex items-center justify-between px-4 w-full h-full"
        >
          <Sparkles size={11} className="text-pink-400 animate-pulse" />
          <div className="flex gap-0.5 items-center flex-1 justify-center mx-2 max-w-[80px]">
            {Array.from({ length: 6 }).map((_, i) => (
              <span 
                key={i} 
                className="w-0.5 bg-pink-400 rounded-full animate-pulse"
                style={{ 
                  height: `${Math.sin(i + Date.now() * 0.01) * 10 + 12}px`,
                  animationDelay: `${i * 100}ms`
                }} 
              />
            ))}
          </div>
          <span className="text-pink-300 font-serif text-[9px] font-medium tracking-wide">ZOYA LIVE</span>
        </motion.div>
      );
    } else {
      // Idle state
      content = (
        <div className="w-2.5 h-2.5 rounded-full bg-[#151515] ml-auto mr-3 flex items-center justify-center">
          <div className="w-1 h-1 rounded-full bg-[#0c1220]" />
        </div>
      );
    }

    return (
      <div className="absolute top-2.5 left-1/2 transform -translate-x-1/2 z-40 transition-all duration-500">
        <div 
          className={`rounded-full bg-black border border-white/10 shadow-2xl flex items-center justify-center transition-all duration-500 ${islandWidth} ${islandHeight}`}
          id="phone-dynamic-island"
        >
          {content}
        </div>
      </div>
    );
  };

  return (
    <div 
      className={`relative flex items-center justify-center transition-all duration-500 ${
        settings.useFrame ? "p-4 md:p-8 min-h-screen" : "w-full h-full"
      }`}
      id="mobile-phone-frame-wrapper"
    >
      {/* Absolute floating controls for Frame simulation on large screens */}
      {settings.useFrame && (
        <div className="absolute left-4 top-1/2 -translate-y-1/2 hidden xl:flex flex-col gap-3 z-30">
          {/* Mock Physical Action button / Volume Up / Down */}
          <div className="group relative">
            <button 
              onClick={onMuteToggle}
              className={`w-1.5 h-10 rounded-r-md -ml-1 transition-all ${
                isMuted ? "bg-red-500 shadow-md shadow-red-500/30" : "bg-zinc-700 hover:bg-zinc-600"
              }`}
              title="Action Button (Toggle Mute)"
            />
            <span className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/85 text-[10px] text-white/80 py-1 px-2 rounded border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              Action Key: {isMuted ? "Unmute" : "Mute"}
            </span>
          </div>

          <button 
            className="w-1.5 h-14 bg-zinc-700 hover:bg-zinc-600 rounded-r-md -ml-1" 
            title="Volume Up"
          />
          <button 
            className="w-1.5 h-14 bg-zinc-700 hover:bg-zinc-600 rounded-r-md -ml-1" 
            title="Volume Down"
          />
        </div>
      )}

      {settings.useFrame && (
        <div className="absolute right-4 top-1/2 -translate-y-1/2 hidden xl:flex flex-col gap-3 z-30">
          {/* Mock Physical Power Button to toggle Live Session */}
          <div className="group relative">
            <button 
              onClick={onSessionToggle}
              className={`w-1.5 h-16 rounded-l-md -mr-1 transition-all ${
                isSessionActive ? "bg-emerald-500 shadow-md shadow-emerald-500/30 animate-pulse" : "bg-zinc-700 hover:bg-zinc-600"
              }`}
              title="Power Key (Start/End Session)"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/85 text-[10px] text-white/80 py-1 px-2 rounded border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              Power Key: {isSessionActive ? "End Session" : "Start Session"}
            </span>
          </div>
        </div>
      )}

      {/* Main Interactive Phone Body */}
      <div 
        className={`${frameContainerClass} ${activePreset.border}`} 
        style={getGlowStyle()}
        id="phone-device-container"
      >
        {/* Notch Hardware Simulator */}
        {renderDynamicIsland()}

        {/* Status Bar */}
        <div 
          className="w-full h-11 flex items-center justify-between px-6 select-none text-white/80 z-30 font-sans font-medium text-[11px] tracking-wide pt-1"
          id="phone-status-bar"
        >
          {/* Left: Time and Carrier */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold">{currentTime}</span>
            <span className="text-white/40 font-light">|</span>
            <span className="text-white/70 font-sans tracking-wide max-w-[80px] truncate">
              {settings.carrierText}
            </span>
          </div>

          {/* Right: WiFi, Cellular, Battery */}
          <div className="flex items-center gap-2">
            <Signal size={12} className="opacity-90" />
            <span className="text-[10px] font-mono leading-none tracking-normal">5G</span>
            <Wifi size={12} className="opacity-90" />
            <div className="flex items-center gap-1">
              <span className="text-[10px] font-mono text-white/70">{settings.batteryPercent}%</span>
              <div className="relative">
                <Battery size={15} className="opacity-90" />
                <div 
                  className={`absolute left-0.5 top-[4.5px] h-1.5 rounded-sm ${
                    settings.batteryPercent <= 20 ? "bg-red-500" : "bg-white"
                  }`} 
                  style={{ width: `${Math.max(1, Math.min(9, (settings.batteryPercent / 100) * 9))}px` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Screen Bezel Mask Container */}
        <div className="flex-1 w-full relative overflow-hidden flex flex-col">
          {children}
        </div>

        {/* Custom Screen Bottom Navigation Pill / Bar Indicator for Swipe Mock */}
        {settings.useFrame && (
          <div className="w-full h-4 flex items-center justify-center pb-2 z-30 pointer-events-none">
            <div className="w-32 h-1 rounded-full bg-white/20" />
          </div>
        )}
      </div>
    </div>
  );
}
