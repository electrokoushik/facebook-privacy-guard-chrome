// popup.js - Facebook Privacy Guard

// DOM Elements
const toggleProfilePic = document.getElementById('blurProfilePic');
const toggleUsername = document.getElementById('blurUsername');
const toggleImages = document.getElementById('blurImages');
const toggleVideos = document.getElementById('blurVideos');
const resetBtn = document.getElementById('resetBtn');

// Default settings
const defaultSettings = {
  blurProfilePic: true,
  blurUsername: true,
  blurImages: true,
  blurVideos: true
};

// Load settings from storage
async function loadSettings() {
  const result = await chrome.storage.local.get(['fpgSettings']);
  const settings = result.fpgSettings || defaultSettings;
  
  toggleProfilePic.checked = settings.blurProfilePic;
  toggleUsername.checked = settings.blurUsername;
  toggleImages.checked = settings.blurImages;
  toggleVideos.checked = settings.blurVideos;
  
  return settings;
}

// Save settings to storage
async function saveSettings(settings) {
  await chrome.storage.local.set({ fpgSettings: settings });
}

// Send settings to content script
async function sendSettingsToContent(settings) {
  try {
    const tabs = await chrome.tabs.query({ url: "*://*.facebook.com/*" });
    for (const tab of tabs) {
      chrome.tabs.sendMessage(tab.id, {
        action: "updateSettings",
        settings: settings
      }).catch(err => console.log("Tab not ready:", err));
    }
  } catch (error) {
    console.log("Error sending settings:", error);
  }
}

// Update all settings
async function updateSettings() {
  const settings = {
    blurProfilePic: toggleProfilePic.checked,
    blurUsername: toggleUsername.checked,
    blurImages: toggleImages.checked,
    blurVideos: toggleVideos.checked
  };
  
  await saveSettings(settings);
  await sendSettingsToContent(settings);
  
  console.log("Settings updated:", settings);
}

// Reset to default
async function resetSettings() {
  toggleProfilePic.checked = defaultSettings.blurProfilePic;
  toggleUsername.checked = defaultSettings.blurUsername;
  toggleImages.checked = defaultSettings.blurImages;
  toggleVideos.checked = defaultSettings.blurVideos;
  
  await updateSettings();
}

// Add event listeners
toggleProfilePic.addEventListener('change', updateSettings);
toggleUsername.addEventListener('change', updateSettings);
toggleImages.addEventListener('change', updateSettings);
toggleVideos.addEventListener('change', updateSettings);
resetBtn.addEventListener('click', resetSettings);

// Initialize popup
async function init() {
  await loadSettings();
  console.log("Popup initialized");
}

init();