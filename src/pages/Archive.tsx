import { useState, useEffect } from "react";
import styles from "./Archive.module.css";

type ArchiveEntry = {
  id: string;
  name: string;
  date: string;
  urls: string[];
};

export default function Archive() {
  const [archives, setArchives] = useState<ArchiveEntry[]>([]);

  useEffect(() => {
    chrome.storage.local.get("archives", (result) => {
      setArchives(result.archives ?? []);
    });

    const listener = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (changes.archives) {
        setArchives(changes.archives.newValue ?? []);
      }
    };

    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }, []);

  const deleteArchive = (id: string) => {
    const updated = archives.filter((a) => a.id !== id);
    setArchives(updated);
    chrome.storage.local.set({ archives: updated });
  };

  const exportArchive = (archive: ArchiveEntry) => {
    const blob = new Blob([archive.urls.join("\n")], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `archive_${archive.name.replace(/[/:]/g, "-")}.txt`;
    a.click();
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>アーカイブ</h1>
      {archives.length === 0 ? (
        <p className={styles.empty}>アーカイブがありません</p>
      ) : (
        <div className={styles.archiveList}>
          {archives.map((archive) => (
            <div key={archive.id} className={styles.archiveItem}>
              <div className={styles.archiveMeta}>
                <span className={styles.archiveName}>{archive.name}</span>
                <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  <span className={styles.archiveDate}>{archive.date}</span>
                  <button className={styles.deleteButton} onClick={() => exportArchive(archive)} title="エクスポート">
                    <span className="material-icons" style={{ fontSize: "18px" }}>download</span>
                  </button>
                  <button className={styles.deleteButton} onClick={() => deleteArchive(archive.id)} title="削除">
                    <span className="material-icons" style={{ fontSize: "18px" }}>delete</span>
                  </button>
                </div>
              </div>
              <ul className={styles.urlList}>
                {archive.urls.map((url) => (
                  <li key={url} className={styles.urlItem}>
                    <a href={url} target="_blank" rel="noreferrer" className={styles.link}>{url}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}