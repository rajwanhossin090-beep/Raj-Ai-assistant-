import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Palette, Check, X, Sparkles, Grid, Waves, Stars } from "lucide-react";
import { BACKGROUND_THEMES, BackgroundThemeId } from "./DynamicBackground";

interface BackgroundSelectorProps {
  currentTheme: BackgroundThemeId;
  onThemeChange: (themeId: BackgroundThemeId) => void;
}

export default function BackgroundSelector({
  currentTheme,
  onThemeChange,
}: BackgroundSelectorProps) {
  const [isOpen, setIsOpen] = React.useState(false);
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

  // Close on Escape key press
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const getThemeIcon = (id: BackgroundThemeId, size = 16) => {
    switch (id) {
      case "nebula":
        return <Sparkles size={size} className="text-violet-400" />;
      case "grid":
        return <Grid size={size} className="text-cyan-400" />;
      case "aurora":
        return <Waves size={size} className="text-emerald-400" />;
      case "stardust":
        return <Stars size={size} className="text-pink-400" />;
    }
  };

  return (
    <div className="relative pointer-events-auto" ref={menuRef} id="background-selector-root">
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`p-2 rounded-full border transition-all duration-300 ${
          isOpen
            ? "bg-violet-500/20 text-violet-400 border-violet-500/45 scale-105"
            : "bg-white/5 border-white/10 hover:bg-white/10 text-white/80 hover:text-white"
        }`}
        title="Change Background Animation"
        aria-label="Change background theme"
        id="bg-selector-toggle-btn"
      >
        <Palette size={18} className={isOpen ? "animate-spin-slow" : ""} />
      </button>

      {/* Popover Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute right-0 top-12 w-72 md:w-80 bg-black/85 border border-white/15 rounded-2xl p-4 shadow-2xl backdrop-blur-xl z-50 overflow-hidden"
            id="bg-selector-menu"
          >
            {/* Header */}
            <div className="flex justify-between items-center pb-3 mb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Palette size={16} className="text-violet-400" />
                <span className="font-semibold text-sm tracking-wide text-white">
                  Ambient Atmosphere
                </span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-full text-white/50 hover:text-white hover:bg-white/10 transition-colors"
                id="bg-selector-close-btn"
              >
                <X size={14} />
              </button>
            </div>

            {/* Theme Options */}
            <div className="flex flex-col gap-2">
              {BACKGROUND_THEMES.map((theme) => {
                const isSelected = currentTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    onClick={() => {
                      onThemeChange(theme.id);
                      // Provide subtle sensory confirmation and keep menu open for rapid comparison, or close on selected
                    }}
                    className={`group w-full flex items-start gap-3 p-3 rounded-xl border text-left transition-all duration-300 ${
                      isSelected
                        ? "bg-white/10 border-white/20 shadow-lg shadow-black/40"
                        : "bg-white/0 border-transparent hover:bg-white/5 hover:border-white/10"
                    }`}
                    id={`bg-theme-option-${theme.id}`}
                  >
                    {/* Icon container */}
                    <div
                      className={`flex items-center justify-center p-2 rounded-lg transition-colors ${
                        isSelected
                          ? "bg-white/10 text-white"
                          : "bg-white/5 text-white/60 group-hover:bg-white/10 group-hover:text-white"
                      }`}
                    >
                      {getThemeIcon(theme.id, 18)}
                    </div>

                    {/* Meta info */}
                    <div className="flex-1 min-w-0 pr-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-xs text-white tracking-wide">
                          {theme.name}
                        </span>
                        {isSelected && (
                          <motion.span
                            layoutId="active-theme-check"
                            initial={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="text-violet-400"
                          >
                            <Check size={14} />
                          </motion.span>
                        )}
                      </div>
                      <p className="text-[10px] text-white/50 mt-0.5 leading-normal font-sans tracking-wide">
                        {theme.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Status footer inside menu */}
            <div className="mt-4 pt-2.5 border-t border-white/5 flex items-center justify-between text-[10px] text-white/40">
              <span>Saved to device preferences</span>
              <span className="font-mono text-cyan-400/80 uppercase">Active</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
