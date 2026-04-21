import { useTheme } from "../context/ThemeContext";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      onClick={toggleTheme}
      aria-label="Toggle colour theme"
      style={{
        display: "inline-flex",
        alignItems: "center",
        background: isDark ? "#0d1220" : "#f0f0f0",
        border: isDark ? "1px solid rgba(255,255,255,0.12)" : "1px solid #d1d5db",
        borderRadius: "3px",
        padding: "2px",
        cursor: "pointer",
        gap: 0,
        flexShrink: 0,
      }}
    >
      {["light", "dark"].map((opt) => {
        const active = theme === opt;
        return (
          <span
            key={opt}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "5px",
              padding: "5px 11px",
              fontSize: "9px",
              fontWeight: 800,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              borderRadius: "2px",
              color: active
                ? opt === "dark" ? "#fff" : "#111"
                : isDark ? "rgba(255,255,255,0.3)" : "#9ca3af",
              background: active
                ? opt === "dark" ? "#1e293b" : "#fff"
                : "transparent",
              transition: "all 0.18s ease",
              userSelect: "none",
            }}
          >
            {opt === "light" ? (
              <svg width={10} height={10} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            ) : (
              <svg width={10} height={10} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
            {opt}
          </span>
        );
      })}
    </button>
  );
}
