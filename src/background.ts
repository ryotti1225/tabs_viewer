const scanAllTabs = () => {
  chrome.tabs.query({}, (tabs) => {
    const currentUrls = tabs
      .map((tab) => tab.url ?? "")
      .filter((url) => url !== "" && !url.startsWith("chrome"));

    chrome.storage.local.get(["urls", "patterns"], (result) => {
      const existing: string[] = result.urls ?? [];
      const patterns: string[] = result.patterns ?? [];

      let newUrls = currentUrls;

      if (patterns.length > 0) {
        newUrls = currentUrls.filter((url) =>
          patterns.some((pattern) => {
            try {
              return new RegExp(pattern).test(url);
            } catch {
              return false;
            }
          })
        );
      }

      const merged = Array.from(new Set([...existing, ...newUrls]));
      chrome.storage.local.set({ urls: merged });
    });
  });
};

// 定期スキャン
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "scanTabs") scanAllTabs();
});

// インターバル設定を反映
chrome.storage.onChanged.addListener((changes) => {
  if (changes.interval) {
    chrome.alarms.clear("scanTabs", () => {
      chrome.alarms.create("scanTabs", {
        periodInMinutes: changes.interval.newValue ?? 10,
      });
    });
  }
});

// 起動時にアラームを設定
chrome.runtime.onStartup.addListener(() => {
  chrome.storage.local.get("interval", (result) => {
    chrome.alarms.create("scanTabs", {
      periodInMinutes: result.interval ?? 10,
    });
  });
});

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get("interval", (result) => {
    chrome.alarms.create("scanTabs", {
      periodInMinutes: result.interval ?? 10,
    });
  });
});

// タブ更新時に保存
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete" && tab.url) {
    const url = tab.url;
    if (url.startsWith("chrome")) return;

    chrome.storage.local.get(["urls", "patterns"], (result) => {
      const existing: string[] = result.urls ?? [];
      const patterns: string[] = result.patterns ?? [];

      if (patterns.length > 0) {
        const match = patterns.some((pattern) => {
          try {
            return new RegExp(pattern).test(url);
          } catch {
            return false;
          }
        });
        if (!match) return;
      }

      if (!existing.includes(url)) {
        chrome.storage.local.set({ urls: [...existing, url] });
      }
    });
  }
});

chrome.action.onClicked.addListener(() => {
  chrome.tabs.create({
    url: chrome.runtime.getURL("index.html"),
  });
});