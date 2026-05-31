import { useState, useEffect } from "react";
import Home from "./pages/Home";
import Settings from "./pages/Settings";
import Archive from "./pages/Archive";
import ThemeDrawer from "./components/ThemeDrawer";
import styles from "./App.module.css";

type Page = "home" | "archive" | "settings";
export type Theme = "dark" | "blue" | "light-green" | "light" | "high-contrast";

export default function App() {
  const [page, setPage] = useState<Page>("home");
  const [theme, setTheme] = useState<Theme>("dark");
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);

  useEffect(() => {
    chrome.storage.local.get("theme", (result) => {
      const saved = result.theme ?? "dark";
      setTheme(saved);
      document.documentElement.setAttribute("data-theme", saved);
    });
  }, []);

  const changeTheme = (t: Theme) => {
    setTheme(t);
    document.documentElement.setAttribute("data-theme", t);
    chrome.storage.local.set({ theme: t });
  };

  return (
    <div className={styles.container}>
      <nav className={styles.sidebar}>
        <div className={styles.logo}>Tab Saver</div>

        <div className={styles.navItems}>
          {([
            { key: "home", icon: "home", label: "ホーム" },
            { key: "archive", icon: "archive", label: "アーカイブ" },
            { key: "settings", icon: "settings", label: "設定" },
          ] as { key: Page; icon: string; label: string }[]).map((item) => (
            <button
              key={item.key}
              onClick={() => setPage(item.key)}
              className={`${styles.navButton} ${page === item.key ? styles.navButtonActive : ""}`}
            >
              <span className="material-icons">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>

        <div className={styles.sidebarBottom}>
          <button className={styles.navButton} onClick={() => setDrawerOpen(true)}>
            <span className="material-icons">palette</span>
            テーマ
          </button>
        </div>
      </nav>

      <main className={styles.main}>
        {page === "home" && <Home />}
        {page === "archive" && <Archive />}
        {page === "settings" && <Settings theme={theme} onThemeChange={changeTheme} />}
      </main>

      <ThemeDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        theme={theme}
        onThemeChange={changeTheme}
      />
    </div>
  );
}