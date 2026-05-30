// background.js - Facebook Privacy Guard (Chrome Manifest V3)

console.log("Facebook Privacy Guard Background loaded");

// Initialize default settings on install
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log("Extension installed/updated:", details.reason);
  
  const defaultSettings = {
    blurProfilePic: true,
    blurUsername: true,
    blurImages: true,
    blurVideos: true
  };
  
  const result = await chrome.storage.local.get(['fpgSettings']);
  if (!result.fpgSettings) {
    await chrome.storage.local.set({ fpgSettings: defaultSettings });
    console.log("Default settings saved");
  }
});

// Optional: Handle tab updates to reapply settings
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url && tab.url.includes('facebook.com')) {
    console.log("Facebook tab updated, reapplying settings");
    
    // Send settings to content script
    setTimeout(async () => {
      const result = await chrome.storage.local.get(['fpgSettings']);
      if (result.fpgSettings) {
        chrome.tabs.sendMessage(tabId, {
          action: "updateSettings",
          settings: result.fpgSettings
        }).catch(err => console.log("Content script not ready yet"));
      }
    }, 1000);
  }
});