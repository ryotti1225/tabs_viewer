import { useState, useEffect } from "react";
import styles from "./Settings.module.css";
import { type Theme } from "../App";

type Props = {
  theme: Theme;
  onThemeChange: (t: Theme) => void;
};

export default function Settings({ theme, onThemeChange }: Props) {
  const [patterns, setPatterns] = useState<string[]>([]);
  const [input, setInput] = useState<string>("");
  const [isError, setIsError] = useState<boolean>(false);
  const [interval, setInterval] = useState<number>(10);
  const [saved, setSaved] = useState<boolean>(false);

  useEffect(() => {
    chrome.storage.local.get(["patterns", "interval"], (result) => {
      setPatterns(result.patterns ?? []);
      setInterval(result.interval ?? 10);
    });
  }, []);

  const addPattern = () => {
    if (!input) return;
    try {
      new RegExp(input);
      setIsError(false);
    } catch {
      setIsError(true);
      return;
    }

    if (patterns.includes(input)) {
      setIsError(true);
      return;
    }

    const newPatterns = [...patterns, input];
    setPatterns(newPatterns);
    chrome.storage.local.set({ patterns: newPatterns });

    chrome.tabs.query({}, (tabs) => {
      const currentUrls = tabs
        .map((tab) => tab.url ?? "")
        .filter((url) => url !== "" && !url.startsWith("chrome"));

      chrome.storage.local.get("urls", (result) => {
        const existing: string[] = result.urls ?? [];
        const regex = new RegExp(input);
        const matched = currentUrls.filter((url) => regex.test(url));
        const merged = Array.from(new Set([...existing, ...matched]));
        chrome.storage.local.set({ urls: merged });
      });
    });

    setInput("");
  };

  const removePattern = (pattern: string) => {
    const newPatterns = patterns.filter((p) => p !== pattern);
    setPatterns(newPatterns);
    chrome.storage.local.set({ patterns: newPatterns });

    chrome.tabs.query({}, (tabs) => {
      const currentUrls = tabs
        .map((tab) => tab.url ?? "")
        .filter((url) => url !== "" && !url.startsWith("chrome"));

      chrome.storage.local.get("urls", (result) => {
        const existing: string[] = result.urls ?? [];
        const allUrls = Array.from(new Set([...existing, ...currentUrls]));

        if (newPatterns.length === 0) {
          chrome.storage.local.set({ urls: [] });
          return;
        }

        const filtered = allUrls.filter((url) =>
          newPatterns.some((p) => {
            try {
              return new RegExp(p).test(url);
            } catch {
              return false;
            }
          })
        );

        chrome.storage.local.set({ urls: filtered });
      });
    });
  };

  const exportPatterns = () => {
    const blob = new Blob([patterns.join("\n")], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "patterns.txt";
    a.click();
  };

  const saveInterval = () => {
    chrome.storage.local.set({ interval });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className={styles.container}>
      <div className={styles.section}>
        <h1 className={styles.title}>設定</h1>

        <div className={styles.sectionTitleRow}>
          <h2 className={styles.subtitle}>正規表現フィルター</h2>
          <button className={styles.iconButton} onClick={exportPatterns} title="エクスポート">
            <span className="material-icons" style={{ fontSize: "18px" }}>download</span>
          </button>
        </div>

        <div className={styles.inputRow}>
          <div className={styles.inputWrapper}>
            <input
              type="text"
              value={input}
              onChange={(e) => { setInput(e.target.value); setIsError(false); }}
              placeholder="例: ^https://github\.com"
              onKeyDown={(e) => e.key === "Enter" && addPattern()}
              className={`${styles.input} ${isError ? styles.inputError : ""}`}
            />
            {isError && (
              <span className={`material-icons ${styles.errorIcon}`}>close</span>
            )}
          </div>
          <button onClick={addPattern} className={styles.button}>追加</button>
        </div>

        <ul className={styles.patternList}>
          {patterns.map((pattern) => (
            <li key={pattern} className={styles.patternItem}>
              <code className={styles.patternCode}>{pattern}</code>
              <button onClick={() => removePattern(pattern)} className={styles.deleteButton}>
                <span className="material-icons">delete</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.section}>
        <h2 className={styles.subtitle}>スキャン間隔</h2>
        <div className={styles.inputRow}>
          <input
            type="number"
            value={interval}
            min={1}
            onChange={(e) => setInterval(Number(e.target.value))}
            className={styles.intervalInput}
          />
          <span className={styles.unit}>分</span>
          <button onClick={saveInterval} className={styles.button}>保存</button>
        </div>
        {saved && <p className={styles.savedMessage}>保存しました</p>}
      </div>
    </div>
  );
}