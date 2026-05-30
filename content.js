// content.js - Facebook Privacy Guard (Fixed Videos with Play Support)

console.log("Facebook Privacy Guard loaded");

// Default settings
let settings = {
  blurProfilePic: true,
  blurUsername: true,
  blurImages: true,
  blurVideos: true
};

// CSS classes for blurring
const BLUR_CLASSES = {
  profilePic: 'fpg-blur-profile',
  username: 'fpg-blur-username',
  image: 'fpg-blur-image',
  video: 'fpg-blur-video'
};

// Track videos that have been processed
let processedVideos = new WeakSet();

// Load settings from storage
async function loadSettings() {
  return new Promise((resolve) => {
    chrome.storage.local.get(['fpgSettings'], (result) => {
      if (result.fpgSettings) {
        settings = result.fpgSettings;
      }
      console.log("Settings loaded:", settings);
      resolve();
    });
  });
}

// Apply all blurs based on current settings
function applyAllBlurs() {
  if (settings.blurProfilePic) {
    blurProfilePictures();
  } else {
    unblurProfilePictures();
  }
  
  if (settings.blurUsername) {
    blurUsernames();
  } else {
    unblurUsernames();
  }
  
  if (settings.blurImages) {
    blurImages();
  } else {
    unblurImages();
  }
  
  if (settings.blurVideos) {
    blurVideos();
  } else {
    unblurVideos();
  }
}

// ============================================
// PROFILE PICTURE BLURRING
// ============================================

function blurProfilePictures() {
  console.log("Looking for profile pictures...");
  let count = 0;
  
  const profileImgs = document.querySelectorAll(`
    img[width="40"][height="40"],
    img[width="32"][height="32"],
    img[width="24"][height="24"],
    img[src*="_s40x40"],
    img[src*="_s24x24"],
    img[src*="_s32x32"],
    img[class*="xz74otr"][width="40"],
    img[referrerpolicy="origin-when-cross-origin"][width="40"]
  `);
  
  profileImgs.forEach(img => {
    if (img.classList.contains(BLUR_CLASSES.profilePic)) return;
    
    const width = parseInt(img.getAttribute('width')) || img.width;
    if (width <= 48) {
      img.classList.add(BLUR_CLASSES.profilePic);
      addHoverHandler(img, BLUR_CLASSES.profilePic);
      count++;
    }
  });
  
  const svgContainers = document.querySelectorAll(`
    a[aria-label] svg,
    div[class*="x1n2onr6"] > svg,
    span[class*="xjp7ctv"] svg
  `);
  
  svgContainers.forEach(svg => {
    if (svg.classList.contains(BLUR_CLASSES.profilePic)) return;
    
    const style = svg.getAttribute('style') || '';
    const heightMatch = style.match(/height:\s*(\d+)px/);
    const height = heightMatch ? parseInt(heightMatch[1]) : 0;
    
    if (height <= 48 || height === 0) {
      svg.classList.add(BLUR_CLASSES.profilePic);
      addHoverHandler(svg, BLUR_CLASSES.profilePic);
      count++;
    }
  });
  
  console.log(`Total profile pictures blurred: ${count}`);
}

function unblurProfilePictures() {
  const elements = document.querySelectorAll(`.${BLUR_CLASSES.profilePic}`);
  elements.forEach(el => {
    el.classList.remove(BLUR_CLASSES.profilePic);
    removeHoverHandler(el, BLUR_CLASSES.profilePic);
  });
}

// ============================================
// USERNAME BLURRING
// ============================================

function blurUsernames() {
  console.log("Looking for usernames...");
  let count = 0;
  
  const nameSpans = document.querySelectorAll(`
    span[dir="auto"]:not(:has(span)):not(:has(div)),
    a[role="link"] span[dir="auto"],
    div[class*="x1c1uobl"] > span[dir="auto"],
    span[class*="xt0psk2"] > span,
    a[href*="/user/"] span
  `);
  
  nameSpans.forEach(span => {
    const text = span.textContent || span.innerText;
    if (text && text.trim().length > 0 && text.trim().length < 50 && /[a-zA-Z]/.test(text)) {
      if (!span.classList.contains(BLUR_CLASSES.username)) {
        span.classList.add(BLUR_CLASSES.username);
        addHoverHandler(span, BLUR_CLASSES.username);
        count++;
      }
    }
  });
  
  console.log(`Total usernames blurred: ${count}`);
}

function unblurUsernames() {
  const elements = document.querySelectorAll(`.${BLUR_CLASSES.username}`);
  elements.forEach(el => {
    el.classList.remove(BLUR_CLASSES.username);
    removeHoverHandler(el, BLUR_CLASSES.username);
  });
}

// ============================================
// IMAGE BLURRING
// ============================================

function blurImages() {
  console.log("Looking for content and story images...");
  let count = 0;
  
  const storyImages = document.querySelectorAll(`
    div[class*="x1ey2m1c"] img[height="100%"],
    img[height="100%"][class*="x1fmog5m"],
    img[class*="x5yr21d"],
    img[class*="xl1xv1r"],
    img[class*="xh8yej3"]
  `);
  
  storyImages.forEach(img => {
    if (img.classList.contains(BLUR_CLASSES.profilePic)) return;
    if (img.classList.contains(BLUR_CLASSES.image)) return;
    
    img.classList.add(BLUR_CLASSES.image);
    addHoverHandler(img, BLUR_CLASSES.image);
    count++;
  });
  
  const feedImages = document.querySelectorAll(`
    div[role="article"] img,
    div[data-pagelet="FeedUnit"] img,
    img[data-visualcompletion="media-vc"]
  `);
  
  feedImages.forEach(img => {
    if (img.classList.contains(BLUR_CLASSES.profilePic)) return;
    if (img.classList.contains(BLUR_CLASSES.image)) return;
    
    const width = img.width || parseInt(img.getAttribute('width')) || 0;
    const src = img.src || '';
    const isProfileByUrl = src.includes('_s40x40') || src.includes('_s24x24');
    const isSmall = width > 0 && width <= 48;
    
    if (!isProfileByUrl && !isSmall) {
      img.classList.add(BLUR_CLASSES.image);
      addHoverHandler(img, BLUR_CLASSES.image);
      count++;
    }
  });
  
  console.log(`Total content/story images blurred: ${count}`);
}

function unblurImages() {
  const elements = document.querySelectorAll(`.${BLUR_CLASSES.image}`);
  elements.forEach(el => {
    el.classList.remove(BLUR_CLASSES.image);
    removeHoverHandler(el, BLUR_CLASSES.image);
  });
}

// ============================================
// VIDEO BLURRING - IMPROVED VERSION
// ============================================

function blurVideos() {
  console.log("Looking for videos...");
  let count = 0;
  
  // Find all video elements
  const videos = document.querySelectorAll(`
    video,
    div[role="feed"] video,
    div[data-pagelet="FeedUnit"] video,
    div[class*="x1n2onr6"] video,
    video[class*="x1c4vz4f"],
    video[playsinline]
  `);
  
  videos.forEach(video => {
    if (processedVideos.has(video)) return;
    if (video.classList.contains(BLUR_CLASSES.video)) return;
    
    console.log("Found video, adding blur and event listeners");
    
    // Add blur class
    video.classList.add(BLUR_CLASSES.video);
    processedVideos.add(video);
    count++;
    
    // Find container for better hover effect
    const container = video.closest('div[class*="x1n2onr6"]') || 
                      video.closest('div[role="article"]') || 
                      video.parentElement;
    
    // Add hover handler to video itself
    addVideoHandlers(video);
    
    // Also add hover handler to container if it's different
    if (container && container !== video) {
      addContainerHandlers(container, video);
    }
  });
  
  console.log(`Total videos blurred: ${count}`);
}

function addVideoHandlers(video) {
  // Remove blur on hover
  video.addEventListener('mouseenter', () => {
    video.classList.add(`${BLUR_CLASSES.video}-hover`);
  });
  
  video.addEventListener('mouseleave', () => {
    // Only remove hover class if video is not playing
    if (video.paused || video.ended) {
      video.classList.remove(`${BLUR_CLASSES.video}-hover`);
    }
  });
  
  // Remove blur when video starts playing
  video.addEventListener('play', () => {
    console.log("Video playing, removing blur");
    video.classList.add(`${BLUR_CLASSES.video}-hover`);
  });
  
  // Add blur back when video is paused or ends
  video.addEventListener('pause', () => {
    console.log("Video paused, adding blur back");
    // Small delay to avoid flickering
    setTimeout(() => {
      if (video.paused && !video.matches(':hover')) {
        video.classList.remove(`${BLUR_CLASSES.video}-hover`);
      }
    }, 100);
  });
  
  video.addEventListener('ended', () => {
    console.log("Video ended, adding blur back");
    video.classList.remove(`${BLUR_CLASSES.video}-hover`);
  });
  
  // Also handle click on video (for Facebook's video player)
  video.addEventListener('click', () => {
    setTimeout(() => {
      if (!video.paused) {
        video.classList.add(`${BLUR_CLASSES.video}-hover`);
      }
    }, 50);
  });
}

function addContainerHandlers(container, video) {
  // Hover over container removes blur from video
  container.addEventListener('mouseenter', () => {
    video.classList.add(`${BLUR_CLASSES.video}-hover`);
  });
  
  container.addEventListener('mouseleave', () => {
    if (video.paused || video.ended) {
      video.classList.remove(`${BLUR_CLASSES.video}-hover`);
    }
  });
}

function unblurVideos() {
  const videos = document.querySelectorAll(`.${BLUR_CLASSES.video}`);
  videos.forEach(video => {
    video.classList.remove(BLUR_CLASSES.video);
    video.classList.remove(`${BLUR_CLASSES.video}-hover`);
    processedVideos.delete(video);
  });
}

// ============================================
// HOVER HANDLERS for non-video elements
// ============================================

function addHoverHandler(element, blurClass) {
  if (element.hasAttribute('data-fpg-hover')) return;
  
  element.setAttribute('data-fpg-hover', 'true');
  
  const handleMouseEnter = () => {
    element.classList.add(`${blurClass}-hover`);
  };
  
  const handleMouseLeave = () => {
    element.classList.remove(`${blurClass}-hover`);
  };
  
  element.addEventListener('mouseenter', handleMouseEnter);
  element.addEventListener('mouseleave', handleMouseLeave);
  
  element._fpgHandlers = { handleMouseEnter, handleMouseLeave };
}

function removeHoverHandler(element, blurClass) {
  if (element._fpgHandlers) {
    element.removeEventListener('mouseenter', element._fpgHandlers.handleMouseEnter);
    element.removeEventListener('mouseleave', element._fpgHandlers.handleMouseLeave);
    delete element._fpgHandlers;
  }
  element.removeAttribute('data-fpg-hover');
  element.classList.remove(`${blurClass}-hover`);
}

// ============================================
// OBSERVER FOR DYNAMIC CONTENT
// ============================================

let observer = null;
let debounceTimer = null;

function startObserver() {
  if (observer) observer.disconnect();
  
  observer = new MutationObserver((mutations) => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      let needsUpdate = false;
      for (const mutation of mutations) {
        if (mutation.addedNodes.length > 0) {
          needsUpdate = true;
          break;
        }
      }
      if (needsUpdate) {
        console.log("DOM changed, reapplying blurs");
        applyAllBlurs();
      }
    }, 500);
  });
  
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// ============================================
// MESSAGE HANDLING
// ============================================

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log("Content received:", message);
  
  if (message.action === "updateSettings") {
    settings = message.settings;
    applyAllBlurs();
    sendResponse({ success: true });
  } else if (message.action === "getSettings") {
    sendResponse({ settings: settings });
  }
  
  return true;
});

// ============================================
// INITIALIZATION
// ============================================

async function init() {
  console.log("Initializing Facebook Privacy Guard...");
  await loadSettings();
  startObserver();
  
  setTimeout(() => {
    applyAllBlurs();
    console.log("Initial blur application complete");
  }, 2000);
  
  setTimeout(() => {
    applyAllBlurs();
  }, 5000);
  
  setTimeout(() => {
    applyAllBlurs();
  }, 10000);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

setInterval(() => {
  if (settings.blurProfilePic || settings.blurUsername || settings.blurImages || settings.blurVideos) {
    applyAllBlurs();
  }
}, 3000);