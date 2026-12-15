"use client";

import { useEffect, useState } from "react";

type Appearance = {
  theme: "system" | "light" | "dark";
  font: "system" | "source-sans" | "literata" | "merriweather" | "source-serif";
  size: string;
};

const DEFAULTS: Appearance = {
  theme: "system",
  font: "system",
  size: "1.125rem",
};

const SIZES = [
  { label: "Small", value: "1rem" },
  { label: "Medium", value: "1.125rem" },
  { label: "Large", value: "1.25rem" },
  { label: "X-Large", value: "1.4rem" },
];

function apply(a: Appearance) {
  const root = document.documentElement;
  if (a.theme === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", a.theme);
  root.setAttribute("data-font", a.font);
  root.style.setProperty("--reader-size", a.size);
}

export function AppearanceSettings() {
  const [appearance, setAppearance] = useState<Appearance>(DEFAULTS);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("bible-appearance");
      if (raw) {
        const parsed = { ...DEFAULTS, ...JSON.parse(raw) } as Appearance;
        setAppearance(parsed);
        apply(parsed);
      }
    } catch {
      /* ignore */
    }
  }, []);

  function update(partial: Partial<Appearance>) {
    const next = { ...appearance, ...partial };
    setAppearance(next);
    apply(next);
    localStorage.setItem("bible-appearance", JSON.stringify(next));
  }

  const field = "rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm";

  return (
    <div className="space-y-6 max-w-md">
      <div className="space-y-2">
        <label className="text-sm font-medium">Color theme</label>
        <select
          className={field + " w-full"}
          value={appearance.theme}
          onChange={(e) => update({ theme: e.target.value as Appearance["theme"] })}
        >
          <option value="system">System (prefers-color-scheme)</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Reading font</label>
        <select
          className={field + " w-full"}
          value={appearance.font}
          onChange={(e) => update({ font: e.target.value as Appearance["font"] })}
        >
          <option value="system">System</option>
          <option value="source-sans">Source Sans</option>
          <option value="literata">Literata</option>
          <option value="merriweather">Merriweather</option>
          <option value="source-serif">Source Serif</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Reading size</label>
        <select
          className={field + " w-full"}
          value={appearance.size}
          onChange={(e) => update({ size: e.target.value })}
        >
          {SIZES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <p className="reader-text rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
        In the beginning, God created the heavens and the earth.
      </p>
    </div>
  );
}
