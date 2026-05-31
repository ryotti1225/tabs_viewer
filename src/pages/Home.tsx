import { useState, useEffect } from "react";
import styles from "./Home.module.css";

type ArchiveEntry = {
  id: string;
  name: string;
  date: string;
  urls: string[];
};

export default function Home() {
  const [urls, setUrls] = useState<string[]>([]);

  useEffect(() => {
    chrome.storage.local.get("urls", (result) => {
      setUrls(result.urls ?? []);
    });

    const listener = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (changes.urls) {
        setUrls(changes.urls.newValue ?? []);
      }
    };

    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }, []);

  const deleteUrl = (url: string) => {
    const updated = urls.filter((u) => u !== url);
    chrome.storage.local.set({ urls: updated });
  };

  const clearAll = () => {
    chrome.storage.local.set({ urls: [] });
  };

  const archiveAll = () => {
    if (urls.length === 0) return;
    const now = new Date();
    const name = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const entry: ArchiveEntry = {
      id: String(now.getTime()),
      name,
      date: `${urls.length}件`,
      urls,
    };

    chrome.storage.local.get("archives", (result) => {
      const archives: ArchiveEntry[] = result.archives ?? [];
      chrome.storage.local.set({ archives: [entry, ...archives] });
      chrome.storage.local.set({ urls: [] });
    });
  };

  const exportUrls = () => {
    const blob = new Blob([urls.join("\n")], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "urls.txt";
    a.click();
  };

  return (
    <div className={styles.container}>
      <div className={styles.titleRow}>
        <h1 className={styles.title}>保存済みURL</h1>
        <div className={styles.actions}>
          <button className={styles.actionButton} onClick={exportUrls} title="エクスポート">
            <span className="material-icons" style={{ fontSize: "20px" }}>download</span>
          </button>
          <button className={styles.actionButton} onClick={archiveAll} title="アーカイブ">
            <span className="material-icons" style={{ fontSize: "20px" }}>archive</span>
          </button>
          <button className={styles.actionButton} onClick={clearAll} title="全削除">
            <span className="material-icons" style={{ fontSize: "20px" }}>delete_sweep</span>
          </button>
        </div>
      </div>
      {urls.length === 0 ? (
        <p className={styles.empty}>URLがまだ保存されていません</p>
      ) : (
        <ul className={styles.list}>
          {urls.map((url) => (
            <li key={url} className={styles.urlItem}>
              <a href={url} target="_blank" rel="noreferrer" className={styles.link}>{url}</a>
              <button className={styles.deleteButton} onClick={() => deleteUrl(url)}>
                <span className="material-icons" style={{ fontSize: "18px" }}>close</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}