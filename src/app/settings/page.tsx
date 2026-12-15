import { AppearanceSettings } from "@/components/AppearanceSettings";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Appearance</h1>
        <p className="mt-1 text-[var(--muted)]">
          Colors follow system preference by default. Fonts default to the System stack. Choices
          persist in localStorage.
        </p>
      </div>
      <AppearanceSettings />
    </div>
  );
}
