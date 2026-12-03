const SMALL_UPDATE_MAX_BYTES = 10 * 1024 * 1024; // Strictly less than 10 MB downloads silently first

let isBackgroundUpdating = false;
let pendingRefreshReady = false;
let pendingUpdateReg = null;

function isSmallBackgroundUpdate() {
  return hasAvailableUpdate() && typeof deltaBytes === 'number' && deltaBytes > 0 && deltaBytes < SMALL_UPDATE_MAX_BYTES;
}

function isLargeUpdate() {
  return hasAvailableUpdate() && typeof deltaBytes === 'number' && deltaBytes >= SMALL_UPDATE_MAX_BYTES;
}

// Show (1) badge for initial offline download, large updates (>= 10 MB),
// or completed small background updates waiting for a refresh choice.
function shouldShowBadge() {
  if (isBackgroundUpdating) return false;
  return isInitialDownloadNeeded() || isLargeUpdate() || pendingRefreshReady;
}

function renderBackgroundUpdatingStatus() {
  ensureStyles();
  syncUpdateBadge();
  syncDropdownCompactMode(true);
  currentView = 'background_updating';
  const host = getHostContainer();
  if (!host) return;

  host.innerHTML =
    `<div class="pwa-popover-box">` +
      `<div class="pwa-title">Updating offline cache in the background...</div>` +
    `</div>`;
}

function renderRefreshPrompt() {
  ensureStyles();
  syncUpdateBadge();
  syncDropdownCompactMode(false);
  currentView = 'refresh_ready';
  const host = getHostContainer();
  if (!host) return;

  host.innerHTML =
    `<div class="pwa-popover-box">` +
      `<div class="pwa-title">Update complete, refresh the page?</div>` +
      `<div class="pwa-btns">` +
        `<button type="button" class="pwa-btn pwa-no">No</button>` +
        `<button type="button" class="pwa-btn pwa-yes">Yes</button>` +
      `</div>` +
    `</div>`;

  const noBtn = host.querySelector('.pwa-no');
  const yesBtn = host.querySelector('.pwa-yes');

  if (noBtn) {
    noBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      pendingRefreshReady = false;
      syncUpdateBadge();
      setDropdownOpen(false);
    });
  }

  if (yesBtn) {
    yesBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      pendingRefreshReady = false;
      syncUpdateBadge();
      if (pendingUpdateReg && pendingUpdateReg.waiting) {
        pendingUpdateReg.waiting.postMessage({ type: 'SKIP_WAITING' });
      }
      window.location.reload();
    });
  }
}

// Call this when an update is detected
function handleDetectedUpdate(reg) {
  if (reg) {
    pendingUpdateReg = reg;
  }

  if (isSmallBackgroundUpdate()) {
    // Do not show (1) badge yet and do not pop open a progress dialog
    isBackgroundUpdating = true;
    pendingRefreshReady = false;
    syncUpdateBadge();
    startDownloadFlow(true, false); // background mode, no progress box
    return;
  }

  // Large updates (>= 10 MB) or unknown size keep the badge and user choice flow
  isBackgroundUpdating = false;
  syncUpdateBadge();
}

// Call this inside finishMonitor when a download completes
function onDownloadComplete(wasBackgroundSmallUpdate) {
  isBackgroundUpdating = false;

  if (wasBackgroundSmallUpdate) {
    pendingRefreshReady = true;
    syncUpdateBadge();

    // If the popover happens to be open, show the refresh prompt right away
    if (isDropdownOpen()) {
      renderRefreshPrompt();
    }
    return;
  }

  pendingRefreshReady = false;
  syncUpdateBadge();
  renderReadyState(true);
}

// Call this when the user opens/taps the download icon popover
function handleDownloadIconOpen() {
  if (pendingRefreshReady) {
    renderRefreshPrompt();
    return;
  }

  if (isBackgroundUpdating) {
    renderBackgroundUpdatingStatus();
    return;
  }

  if (isLargeUpdate()) {
    renderChoiceDialog();
    return;
  }

  if (isInitialDownloadNeeded()) {
    renderChoiceDialog();
    return;
  }

  renderReadyState(false);
}