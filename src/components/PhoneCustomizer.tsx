import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Settings, X, Smartphone, Check, Sliders, Battery, Globe, Watch, RefreshCw } from "lucide-react";
import { PhoneSettings, CHASSIS_PRESETS, NotchStyleId, PhoneChassisId } from "./MobilePhoneFrame";

interface PhoneCustomizerProps {
  settings: PhoneSettings;
  onSettingsChange: (updater: (prev: PhoneSettings) => PhoneSettings) => void;
}

export default function PhoneCustomizer({ settings, onSettingsChange }: PhoneCustomizerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const updateSetting = <K extends keyof PhoneSettings>(key: K, value: PhoneSettings[K]) => {
    onSettingsChange((prev) => ({
      ...prev,
      [key]: value
    }));
  };

  const notchStyles: { id: NotchStyleId; name: string }[] = [
    { id: "island", name: "Dynamic Island" },
    { id: "notch", name: "Retro Notch" },
    { id: "punchhole", name: "Punch Hole" },
    { id: "none", name: "Bezel Free" }
  ];

  return (
    <div className="relative pointer-events-auto" ref={menuRef} id="phone-customizer-root">
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`p-2 rounded-full border transition-all duration-300 ${
          isOpen
            ? "bg-cyan-500/20 text-cyan-400 border-cyan-500/45 scale-105"
            : "bg-white/5 border-white/10 hover:bg-white/10 text-white/80 hover:text-white"
        }`}
        title="Customize Mobile Phone"
        aria-label="Customize mobile phone mockup"
        id="phone-customizer-toggle-btn"
      >
        <Smartphone size={18} className={isOpen ? "animate-pulse" : ""} />
      </button>

      {/* Popover Customizer Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute right-0 top-12 w-80 md:w-[350px] bg-zinc-950/95 border border-white/15 rounded-3xl p-5 shadow-2xl backdrop-blur-2xl z-50 overflow-hidden"
            id="phone-customizer-panel"
          >
            {/* Header */}
            <div className="flex justify-between items-center pb-3 mb-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Settings size={16} className="text-cyan-400" />
                <span className="font-semibold text-xs uppercase tracking-widest text-white">
                  Device Lab Customizer
                </span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-full text-white/50 hover:text-white hover:bg-white/10 transition-colors"
                id="phone-customizer-close-btn"
              >
                <X size={14} />
              </button>
            </div>

            <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1 scrollbar-hide">
              {/* Toggle Mock Frame */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                <div>
                  <span className="block text-xs font-semibold text-white tracking-wide">
                    Smartphone Bezel Shell
                  </span>
                  <span className="block text-[10px] text-white/40 mt-0.5">
                    Frame Zoya in high-tech handheld frame
                  </span>
                </div>
                <button
                  onClick={() => updateSetting("useFrame", !settings.useFrame)}
                  className={`relative w-11 h-6 rounded-full transition-colors duration-300 ${
                    settings.useFrame ? "bg-cyan-500" : "bg-zinc-800"
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform duration-300 ${
                      settings.useFrame ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {/* Chassis style */}
              <div className="space-y-2">
                <span className="block text-[11px] font-bold text-white/60 uppercase tracking-widest pl-1">
                  Chassis & Finish
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {CHASSIS_PRESETS.map((preset) => {
                    const isSelected = settings.chassis === preset.id;
                    return (
                      <button
                        key={preset.id}
                        onClick={() => updateSetting("chassis", preset.id)}
                        className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all ${
                          isSelected
                            ? "bg-white/10 border-white/30 text-white"
                            : "bg-white/5 border-transparent text-white/70 hover:bg-white/8 hover:border-white/10"
                        }`}
                      >
                        <span className="text-xs font-medium truncate">{preset.name}</span>
                        {isSelected && <Check size={12} className="text-cyan-400 shrink-0 ml-1" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Notch Selection */}
              <div className="space-y-2">
                <span className="block text-[11px] font-bold text-white/60 uppercase tracking-widest pl-1">
                  Dynamic Camera Notch
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {notchStyles.map((style) => {
                    const isSelected = settings.notchStyle === style.id;
                    return (
                      <button
                        key={style.id}
                        onClick={() => updateSetting("notchStyle", style.id)}
                        className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all ${
                          isSelected
                            ? "bg-white/10 border-white/30 text-white"
                            : "bg-white/5 border-transparent text-white/70 hover:bg-white/8 hover:border-white/10"
                        }`}
                      >
                        <span className="text-xs font-medium">{style.name}</span>
                        {isSelected && <Check size={12} className="text-cyan-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Carrier Network Input */}
              <div className="space-y-1.5 p-3 rounded-xl bg-white/5 border border-white/5">
                <div className="flex items-center gap-2 text-white/70 text-[11px] font-semibold">
                  <Globe size={12} className="text-cyan-400" />
                  <span>SIM Carrier Customizer</span>
                </div>
                <input
                  type="text"
                  maxLength={15}
                  value={settings.carrierText}
                  onChange={(e) => updateSetting("carrierText", e.target.value)}
                  placeholder="Carrier (e.g. Zoya Net)"
                  className="w-full bg-black/60 border border-white/10 rounded-lg py-1.5 px-3 text-xs text-white placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50"
                />
              </div>

              {/* Simulated Battery Slide */}
              <div className="space-y-2 p-3 rounded-xl bg-white/5 border border-white/5">
                <div className="flex justify-between items-center text-white/70 text-[11px] font-semibold">
                  <div className="flex items-center gap-2">
                    <Battery size={12} className="text-cyan-400" />
                    <span>Battery Indicator</span>
                  </div>
                  <span className="text-cyan-300 font-mono">{settings.batteryPercent}%</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={settings.batteryPercent}
                  onChange={(e) => updateSetting("batteryPercent", parseInt(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-zinc-800 rounded-lg outline-none"
                />
              </div>

              {/* Time Format */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                <div className="flex items-center gap-2 text-white/70 text-[11px] font-semibold">
                  <Watch size={12} className="text-cyan-400" />
                  <span>Clock System</span>
                </div>
                <div className="flex gap-1 bg-black/40 p-0.5 rounded-lg border border-white/10">
                  {(["12h", "24h"] as const).map((fmt) => (
                    <button
                      key={fmt}
                      onClick={() => updateSetting("timeFormat", fmt)}
                      className={`px-2 py-0.5 text-[10px] font-semibold rounded ${
                        settings.timeFormat === fmt
                          ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                          : "text-white/40 hover:text-white/70"
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Edge rim glow pulse */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                <div>
                  <span className="block text-xs font-semibold text-white tracking-wide">
                    Edge Rim LED Lighting
                  </span>
                  <span className="block text-[10px] text-white/40 mt-0.5">
                    Reactive ambient edge neon tube
                  </span>
                </div>
                <button
                  onClick={() => updateSetting("edgeGlow", !settings.edgeGlow)}
                  className={`relative w-11 h-6 rounded-full transition-colors duration-300 ${
                    settings.edgeGlow ? "bg-cyan-500" : "bg-zinc-800"
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform duration-300 ${
                      settings.edgeGlow ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Quick action: Reset presets */}
            <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[10px] text-white/40">
              <button
                onClick={() => {
                  onSettingsChange(() => ({
                    chassis: "titanium",
                    notchStyle: "island",
                    carrierText: "Zoya Link",
                    batteryPercent: 88,
                    edgeGlow: true,
                    useFrame: true,
                    timeFormat: "12h"
                  }));
                }}
                className="flex items-center gap-1.5 hover:text-cyan-400 transition-colors"
              >
                <RefreshCw size={10} />
                <span>Reset to Factory Specs</span>
              </button>
              <span className="font-mono text-cyan-400/80 uppercase">Interactive</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
