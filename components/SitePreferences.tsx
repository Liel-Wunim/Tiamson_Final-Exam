"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

type Theme = "light" | "dark";
type Palette = "violet" | "ocean" | "sage";

const themeKey = "cpe-course-planner-theme";
const paletteKey = "cpe-course-planner-palette";
const preferencesChangedEvent = "cpe-course-planner-preferences-changed";

function subscribeToPreferences(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(preferencesChangedEvent, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(preferencesChangedEvent, onChange);
  };
}

function getPreferencesSnapshot() {
  const savedTheme = window.localStorage.getItem(themeKey);
  const savedPalette = window.localStorage.getItem(paletteKey);
  const theme = isTheme(savedTheme) ? savedTheme : "light";
  const palette = isPalette(savedPalette) ? savedPalette : "violet";
  return `${theme}|${palette}`;
}

function getServerPreferencesSnapshot() {
  return "light|violet";
}

function savePreference(key: string, value: string) {
  window.localStorage.setItem(key, value);
  window.dispatchEvent(new Event(preferencesChangedEvent));
}

function isTheme(value: string | null): value is Theme {
  return value === "light" || value === "dark";
}

function isPalette(value: string | null): value is Palette {
  return value === "violet" || value === "ocean" || value === "sage";
}

export default function SitePreferences() {
  const [isOpen, setIsOpen] = useState(false);
  const preferences = useSyncExternalStore(
    subscribeToPreferences,
    getPreferencesSnapshot,
    getServerPreferencesSnapshot,
  );
  const [savedTheme, savedPalette] = preferences.split("|");
  const theme: Theme = savedTheme === "dark" ? "dark" : "light";
  const palette: Palette = isPalette(savedPalette) ? savedPalette : "violet";
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.palette = palette;
  }, [theme, palette]);

  useEffect(() => {
    if (!isOpen) return;

    function closeOnOutsideClick(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !panelRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  return (
    <div className="preferences-control" ref={panelRef}>
      <button
        type="button"
        className="menu-button"
        aria-label="Site preferences"
        aria-expanded={isOpen}
        aria-controls="site-preferences-panel"
        onClick={() => setIsOpen((open) => !open)}
      >
        •••
      </button>
      {isOpen ? (
        <section
          className="preferences-panel"
          id="site-preferences-panel"
          aria-label="Site preferences"
        >
          <h2>Site preferences</h2>
          <fieldset>
            <legend>Appearance</legend>
            <label>
              <input
                type="radio"
                name="theme"
                value="light"
                checked={theme === "light"}
                onChange={() => savePreference(themeKey, "light")}
              />
              Light
            </label>
            <label>
              <input
                type="radio"
                name="theme"
                value="dark"
                checked={theme === "dark"}
                onChange={() => savePreference(themeKey, "dark")}
              />
              Dark
            </label>
          </fieldset>
          <fieldset>
            <legend>Color palette</legend>
            <label>
              <input
                type="radio"
                name="palette"
                value="violet"
                checked={palette === "violet"}
                onChange={() => savePreference(paletteKey, "violet")}
              />
              <span className="palette-swatch violet-swatch" aria-hidden="true" />
              Violet
            </label>
            <label>
              <input
                type="radio"
                name="palette"
                value="ocean"
                checked={palette === "ocean"}
                onChange={() => savePreference(paletteKey, "ocean")}
              />
              <span className="palette-swatch ocean-swatch" aria-hidden="true" />
              Ocean
            </label>
            <label>
              <input
                type="radio"
                name="palette"
                value="sage"
                checked={palette === "sage"}
                onChange={() => savePreference(paletteKey, "sage")}
              />
              <span className="palette-swatch sage-swatch" aria-hidden="true" />
              Sage
            </label>
          </fieldset>
        </section>
      ) : null}
    </div>
  );
}
