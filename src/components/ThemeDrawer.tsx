import { type Theme } from "../App";
import styles from "./ThemeDrawer.module.css";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  theme: Theme;
  onThemeChange: (t: Theme) => void;
};

const THEMES: { value: Theme; label: string; icon: string }[] = [
  { value: "dark", label: "ダーク", icon: "dark_mode" },
  { value: "blue", label: "ブルー", icon: "water" },
  { value: "light-green", label: "ライトグリーン", icon: "eco" },
  { value: "light", label: "ライト", icon: "light_mode" },
  { value: "high-contrast", label: "ハイコントラスト", icon: "contrast" },
];

export default function ThemeDrawer({ isOpen, onClose, theme, onThemeChange }: Props) {
  return (
    <>
      {isOpen && <div className={styles.overlay} onClick={onClose} />}
      <div className={`${styles.drawer} ${isOpen ? styles.drawerOpen : ""}`}>
        <button className={styles.closeButton} onClick={onClose}>
          <span className="material-icons">close</span>
        </button>
        <p className={styles.drawerTitle}>テーマ</p>
        <div className={styles.themeList}>
          {THEMES.map((t) => (
            <button
              key={t.value}
              onClick={() => { onThemeChange(t.value); onClose(); }}
              className={`${styles.themeButton} ${theme === t.value ? styles.themeButtonActive : ""}`}
            >
              <span className="material-icons">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}