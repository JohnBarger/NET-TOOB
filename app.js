const splashWindow = document.querySelector("#splashWindow");
const appWindow = document.querySelector("#appWindow");
const shadeFrame = document.querySelector("#shadeFrame");
const infoButton = document.querySelector("#infoButton");
const helpButton = document.querySelector("#helpButton");
const closeButton = document.querySelector("#closeButton");
const systemMonitorButton = document.querySelector("#systemMonitorButton");
const passwordButton = document.querySelector("#passwordButton");
const launchPlayerButton = document.querySelector("#launchPlayerButton");
const mediaFilePicker = document.querySelector("#mediaFilePicker");
const passwordModalLayer = document.querySelector("#passwordModalLayer");
const passwordAlert = document.querySelector("#passwordAlert");
const passwordAlertMessage = document.querySelector("#passwordAlertMessage");
const currentPasswordInput = document.querySelector("#currentPasswordInput");
const newPasswordInput = document.querySelector("#newPasswordInput");
const confirmPasswordInput = document.querySelector("#confirmPasswordInput");
const passwordOkButton = document.querySelector("#passwordOkButton");
const passwordCancelButton = document.querySelector("#passwordCancelButton");
const passwordAlertOkButton = document.querySelector("#passwordAlertOkButton");
const playerModalLayer = document.querySelector("#playerModalLayer");
const playerWindow = document.querySelector("#playerWindow");
const playerMedia = document.querySelector("#playerMedia");
const playerScrubTrack = document.querySelector("#playerScrubTrack");
const playerScrubFill = document.querySelector("#playerScrubFill");
const playerScrubThumb = document.querySelector("#playerScrubThumb");
const playerBackButton = document.querySelector("#playerBackButton");
const playerPlayPauseButton = document.querySelector("#playerPlayPauseButton");
const playerPlayPauseIcon = document.querySelector("#playerPlayPauseIcon");
const playerForwardButton = document.querySelector("#playerForwardButton");
const playerFullscreenButton = document.querySelector("#playerFullscreenButton");
const playerEjectButton = document.querySelector("#playerEjectButton");
const playerMuteButton = document.querySelector("#playerMuteButton");
const playerMuteIcon = document.querySelector("#playerMuteIcon");
const playerStatusBox = document.querySelector("#playerStatusBox");
const playerStopButton = document.querySelector("#playerStopButton");
const playerLoopButton = document.querySelector("#playerLoopButton");
const playbackLocationButton = document.querySelector("#playbackLocationButton");
const playbackLocationModalLayer = document.querySelector("#playbackLocationModalLayer");
const playbackLocationOkButton = document.querySelector("#playbackLocationOkButton");
const playbackLocationCancelButton = document.querySelector("#playbackLocationCancelButton");
const playbackLocationRadios = [...document.querySelectorAll('input[name="playbackLocation"]')];
const screenSaverPasswordModalLayer = document.querySelector("#screenSaverPasswordModalLayer");
const screenSaverPasswordInput = document.querySelector("#screenSaverPasswordInput");
const screenSaverPasswordOkButton = document.querySelector("#screenSaverPasswordOkButton");
const screenSaverPasswordCancelButton = document.querySelector("#screenSaverPasswordCancelButton");
const screenSaverTestButton = document.querySelector("#screenSaverTestButton");
const screenSaverOverlay = document.querySelector("#screenSaverOverlay");
const screenSaverStage = document.querySelector("#screenSaverStage");
const screenSaverMedia = document.querySelector("#screenSaverMedia");
const soundOnceToggle = document.querySelector("#soundOnceToggle");
const screenSaverToggle = document.querySelector("#screenSaverToggle");
const panelButtons = [...document.querySelectorAll("[data-panel-toggle]")];
const panels = [...document.querySelectorAll("[data-panel]")];
const rockerToggles = [...document.querySelectorAll(".rocker-toggle")];
const mediaSelectButtons = [...document.querySelectorAll("[data-select-media]")];
const stepperValue = document.querySelector(".stepper-field__value");
const stepperButtons = [...document.querySelectorAll("[data-stepper-direction]")];
const playerMediaDisplay = document.querySelector("#playerMediaDisplay");
const screenSaverMediaDisplay = document.querySelector("#screenSaverMediaDisplay");

const SHADE_DURATION_MS = 500;
const INFO_URL =
  "http://web.archive.org/web/19991018194250/http://www.wired.com:80/wired/archive/4.05/top_ten.html";
const HELP_URL = "https://web.archive.org/web/20000303015207/http://www.bitcasting.com/";
const PLAYER_ICON_PATH = "./Assets/Buttons/Media Player Buttons";
const PLAYER_PLAY_ICON = `${PLAYER_ICON_PATH}/NET TOOB - Button Icon - Player Play.png`;
const PLAYER_PAUSE_ICON = `${PLAYER_ICON_PATH}/NET TOOB - Button Icon - Player Pause.png`;
const PLAYER_MUTE_ICON = `${PLAYER_ICON_PATH}/NET TOOB - Button Icon - Player Mute.png`;
const PLAYER_UNMUTE_ICON = `${PLAYER_ICON_PATH}/NET TOOB - Button Icon - Player Unmute.png`;
const SETTINGS_STORAGE_KEY = "net-toob-settings-ini";
const BROWSER_PATH_PLACEHOLDER = "[unavailable in browser prototype]";
const PANEL_HEIGHTS = {
  player: 46,
  screensaver: 137,
};

let activePanel = null;
let isTransitioning = false;
let savedPassword = "";
let playerSourceUrl = "";
let playerLoopEnabled = false;
let playerScrubDragging = false;
let playerMediaFileName = "nettoob.m15";
let playerMediaFileReference = null;
let playerMediaPath = "";
let screenSaverMediaFileName = "nettoob.m15";
let screenSaverMediaFileReference = null;
let screenSaverMediaPath = "";
let screenSaverSourceUrl = "";
let screenSaverCloseTimer = null;
let screenSaverLoopCount = 0;
let screenSaverCloseHandler = null;
let screenSaverPlaybackLocation = "fullscreen";
let lastUserActivityAt = Date.now();
let screenSaverIdleInterval = null;
let screenSaverAutoStarting = false;
let screenSaverAwaitingPassword = false;

loadSettings().finally(() => {
  window.setTimeout(() => {
    splashWindow.classList.add("is-hidden");
    appWindow.classList.remove("is-hidden");
    startScreenSaverIdleTimer();
  }, 2000);
});

panelButtons.forEach((button) => {
  button.addEventListener("click", () => togglePanel(button.dataset.panelToggle));
});

infoButton?.addEventListener("click", () => {
  window.open(INFO_URL, "_blank", "noopener,noreferrer");
});

helpButton?.addEventListener("click", () => {
  window.open(HELP_URL, "_blank", "noopener,noreferrer");
});

closeButton?.addEventListener("click", () => {
  attemptCloseWindow();
});

systemMonitorButton?.addEventListener("click", () => {
  const platform = navigator.userAgent.toLowerCase();
  const monitorName = platform.includes("mac") ? "Activity Monitor" : "Task Manager";
  const commandHint = platform.includes("mac")
    ? 'open -a "Activity Monitor"'
    : "taskmgr";

  window.alert(
    `This browser prototype cannot launch ${monitorName} directly.\n\n` +
      `When we package NET TOOB as a native app, we can wire this button to run:\n${commandHint}`,
  );
});

passwordButton?.addEventListener("click", () => {
  openPasswordDialog();
});

passwordCancelButton?.addEventListener("click", () => {
  closePasswordDialog();
});

passwordOkButton?.addEventListener("click", () => {
  handlePasswordSave();
});

passwordAlertOkButton?.addEventListener("click", () => {
  hidePasswordAlert();
  if (screenSaverAwaitingPassword) {
    screenSaverPasswordInput?.focus();
    return;
  }
  currentPasswordInput?.focus();
});

playbackLocationButton?.addEventListener("click", () => {
  openPlaybackLocationDialog();
});

playbackLocationCancelButton?.addEventListener("click", () => {
  closePlaybackLocationDialog();
});

playbackLocationOkButton?.addEventListener("click", () => {
  const selectedLocation =
    playbackLocationRadios.find((radio) => radio.checked)?.value ?? "fullscreen";
  screenSaverPlaybackLocation = selectedLocation;
  persistSettings();
  closePlaybackLocationDialog();
});

screenSaverPasswordOkButton?.addEventListener("click", () => {
  if ((screenSaverPasswordInput?.value ?? "") === savedPassword) {
    closeScreenSaverPasswordPrompt();
    closeScreenSaverTest(true);
    return;
  }

  showPasswordAlert("Password is not correct.");
});

screenSaverPasswordCancelButton?.addEventListener("click", () => {
  closeScreenSaverPasswordPrompt();
  rearmScreenSaverCloseDetection(100);
});

launchPlayerButton?.addEventListener("click", async () => {
  await openPlayerWindow();
});

playerBackButton?.addEventListener("click", () => {
    if (!playerMedia) {
      return;
    }
    playerMedia.currentTime = Math.max(0, playerMedia.currentTime - 15);
    updatePlayerScrubPosition();
});

playerPlayPauseButton?.addEventListener("click", async () => {
  if (!playerMedia) {
    return;
  }

  if (!playerMedia.src) {
    await openPlayerWindow();
  }

  if (playerMedia.paused || playerMedia.ended) {
    try {
      await playerMedia.play();
      updatePlayerStatus("PLAYING");
    } catch (_error) {
      updatePlayerStatus("PAUSED");
    }
  } else {
    playerMedia.pause();
    updatePlayerStatus("PAUSED");
  }

  syncPlayerButtons();
});

playerForwardButton?.addEventListener("click", () => {
  if (!playerMedia || !Number.isFinite(playerMedia.duration)) {
    return;
  }
  playerMedia.currentTime = Math.min(playerMedia.duration, playerMedia.currentTime + 15);
  updatePlayerScrubPosition();
});

playerFullscreenButton?.addEventListener("click", () => {
  playerWindow?.classList.toggle("is-fullscreen");
});

playerEjectButton?.addEventListener("click", () => {
  closePlayerWindow();
});

playerMuteButton?.addEventListener("click", () => {
  if (!playerMedia) {
    return;
  }
  playerMedia.muted = !playerMedia.muted;
  syncPlayerButtons();
});

playerStopButton?.addEventListener("click", () => {
  stopPlayer();
});

playerLoopButton?.addEventListener("click", () => {
  playerLoopEnabled = !playerLoopEnabled;
  if (playerMedia) {
    playerMedia.loop = playerLoopEnabled;
  }
  playerLoopButton?.classList.toggle("is-active", playerLoopEnabled);
});

screenSaverTestButton?.addEventListener("click", async () => {
  await openScreenSaverTest();
});

playerScrubThumb?.addEventListener("pointerdown", (event) => {
  if (!playerMedia || !Number.isFinite(playerMedia.duration) || playerMedia.duration <= 0) {
    return;
  }
  playerScrubDragging = true;
  playerScrubThumb.setPointerCapture(event.pointerId);
  seekPlayerFromClientX(event.clientX);
});

playerScrubThumb?.addEventListener("pointermove", (event) => {
  if (!playerScrubDragging) {
    return;
  }
  seekPlayerFromClientX(event.clientX);
});

playerScrubThumb?.addEventListener("pointerup", (event) => {
  playerScrubDragging = false;
  playerScrubThumb.releasePointerCapture(event.pointerId);
});

playerScrubThumb?.addEventListener("pointercancel", () => {
  playerScrubDragging = false;
});

playerScrubTrack?.addEventListener("pointerdown", (event) => {
  if (!playerMedia || !Number.isFinite(playerMedia.duration) || playerMedia.duration <= 0) {
    return;
  }
  seekPlayerFromClientX(event.clientX);
});

playerMedia?.addEventListener("play", () => {
  updatePlayerStatus("PLAYING");
  syncPlayerButtons();
});

playerMedia?.addEventListener("pause", () => {
  if (playerMedia.ended) {
    return;
  }
  if (playerMedia.currentTime === 0) {
    updatePlayerStatus("STOP");
  } else {
    updatePlayerStatus("PAUSED");
  }
  syncPlayerButtons();
});

playerMedia?.addEventListener("ended", () => {
  if (playerLoopEnabled) {
    updatePlayerStatus("PLAYING");
    return;
  }
  playerMedia.currentTime = 0;
  updatePlayerStatus("STOP");
  syncPlayerButtons();
});

playerMedia?.addEventListener("timeupdate", () => {
  if (!playerScrubDragging) {
    updatePlayerScrubPosition();
  }
});

playerMedia?.addEventListener("loadedmetadata", () => {
  updatePlayerScrubPosition();
});

screenSaverMedia?.addEventListener("ended", async () => {
  if (!screenSaverMedia) {
    return;
  }

  screenSaverLoopCount += 1;
  screenSaverMedia.currentTime = 0;
  applyScreenSaverSoundMode();
  applyScreenSaverPlaybackLocation();

  try {
    await screenSaverMedia.play();
  } catch (_error) {
    closeScreenSaverTest();
  }
});

rockerToggles.forEach((toggle) => {
  toggle.addEventListener("click", () => {
    const nextState = toggle.dataset.toggleState === "on" ? "off" : "on";
    toggle.dataset.toggleState = nextState;
    toggle.setAttribute("aria-pressed", String(nextState === "on"));
    resetScreenSaverIdleTimer();
    persistSettings();
  });
});

stepperButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (!stepperValue) {
      return;
    }

    const currentValue = Number.parseInt(stepperValue.textContent ?? "0", 10);
    const direction = button.dataset.stepperDirection === "up" ? 1 : -1;
    const nextValue = Math.max(0, currentValue + direction);
    stepperValue.textContent = String(nextValue);
    resetScreenSaverIdleTimer();
    persistSettings();
  });
});

["mousemove", "mousedown", "keydown"].forEach((eventName) => {
  window.addEventListener(eventName, () => {
  if (!isScreenSaverVisible()) {
      resetScreenSaverIdleTimer();
    }
  });
});

mediaSelectButtons.forEach((button) => {
  button.addEventListener("click", async () => {
    const mediaTarget = button.dataset.selectMedia;
    const isPlayerTarget = mediaTarget === "player";
    const mediaDisplay = isPlayerTarget ? playerMediaDisplay : screenSaverMediaDisplay;

    if (!mediaDisplay) {
      return;
    }

    try {
      const mediaSelection = await pickMediaFile();

      if (mediaSelection) {
        updateStoredMediaSelection(mediaTarget, mediaSelection);
      }
    } catch (_error) {
      return;
    }
  });
});

async function togglePanel(panelName) {
  if (isTransitioning) {
    return;
  }

  if (activePanel === panelName) {
    isTransitioning = true;
    setButtonStates(null);
    await closeShade();
    setVisiblePanel(null);
    activePanel = null;
    isTransitioning = false;
    return;
  }

  isTransitioning = true;
  setButtonStates(panelName);

  if (activePanel) {
    await closeShade();
  }

  setVisiblePanel(panelName);
  await openShade(panelName);
  activePanel = panelName;
  isTransitioning = false;
}

function setButtonStates(panelName) {
  panelButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.panelToggle === panelName);
  });
}

function setVisiblePanel(panelName) {
  panels.forEach((panel) => {
    panel.classList.toggle("is-visible", panel.dataset.panel === panelName);
  });
}

function closeShade() {
  shadeFrame.style.height = "0px";
  return waitForShade();
}

function openShade(panelName) {
  shadeFrame.style.height = `${PANEL_HEIGHTS[panelName]}px`;
  return waitForShade();
}

function waitForShade() {
  return new Promise((resolve) => {
    window.setTimeout(resolve, SHADE_DURATION_MS);
  });
}

async function pickMediaFile() {
  if ("showOpenFilePicker" in window) {
    try {
      const [fileHandle] = await window.showOpenFilePicker({
        multiple: false,
        excludeAcceptAllOption: false,
        types: [
          {
            description: "Media files",
            accept: {
              "audio/*": [".mp3", ".wav", ".aif", ".aiff", ".m4a", ".aac", ".flac", ".ogg"],
              "video/*": [".mp4", ".mov", ".m4v", ".avi", ".mkv", ".wmv", ".webm", ".mpeg", ".mpg"],
            },
          },
        ],
      });
      const file = await fileHandle.getFile();
      return {
        fileName: file.name,
        selectedFile: file,
        filePath: BROWSER_PATH_PLACEHOLDER,
      };
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return null;
      }
    }
  }

  if (!mediaFilePicker) {
    return null;
  }

  return new Promise((resolve) => {
    const handleChange = () => {
      const selectedFile = mediaFilePicker.files?.[0] ?? null;
      mediaFilePicker.removeEventListener("change", handleChange);
      resolve(
        selectedFile
          ? {
              fileName: selectedFile.name,
              selectedFile,
              filePath: BROWSER_PATH_PLACEHOLDER,
            }
          : null,
      );
    };

    mediaFilePicker.addEventListener("change", handleChange);
    mediaFilePicker.click();
  });
}

async function openPlayerWindow() {
  if (!playerModalLayer) {
    return;
  }

  if (playerMediaFileReference && !playerMedia?.src) {
    loadPlayerFile(playerMediaFileReference);
  }

  playerModalLayer.classList.remove("is-hidden");
  playerModalLayer.setAttribute("aria-hidden", "false");

  if (playerMedia?.src && playerMedia.paused && playerMedia.currentTime === 0) {
    try {
      await playerMedia.play();
    } catch (_error) {
      updatePlayerStatus("PAUSED");
    }
  }

  syncPlayerButtons();
}

function closePlayerWindow() {
  if (playerMedia) {
    playerMedia.pause();
  }
  playerWindow?.classList.remove("is-fullscreen");
  playerModalLayer?.classList.add("is-hidden");
  playerModalLayer?.setAttribute("aria-hidden", "true");
}

function stopPlayer() {
  if (!playerMedia) {
    return;
  }
  playerMedia.pause();
  playerMedia.currentTime = 0;
  updatePlayerStatus("STOP");
  updatePlayerScrubPosition();
  syncPlayerButtons();
}

function loadPlayerFile(file, options = {}) {
  if (!playerMedia) {
    return;
  }

  const shouldForceReload = options.forceReload ?? false;

  if (!shouldForceReload && playerMediaFileReference === file && playerMedia.src) {
    return;
  }

  if (playerSourceUrl) {
    URL.revokeObjectURL(playerSourceUrl);
  }

  playerMediaFileReference = file;
  playerSourceUrl = URL.createObjectURL(file);
  playerMedia.src = playerSourceUrl;
  playerMedia.loop = playerLoopEnabled;
  playerMedia.load();
  updatePlayerStatus("STOP");
  updatePlayerScrubPosition();
  syncPlayerButtons();
}

function updatePlayerStatus(status) {
  if (playerStatusBox) {
    playerStatusBox.textContent = status;
  }
}

function syncPlayerButtons() {
  if (playerPlayPauseIcon && playerMedia) {
    const isPlaying = !playerMedia.paused && !playerMedia.ended;
    playerPlayPauseIcon.src = isPlaying ? PLAYER_PAUSE_ICON : PLAYER_PLAY_ICON;
    playerPlayPauseIcon.alt = isPlaying ? "Pause" : "Play";
  }

  if (playerMuteIcon && playerMedia) {
    playerMuteIcon.src = playerMedia.muted ? PLAYER_UNMUTE_ICON : PLAYER_MUTE_ICON;
    playerMuteIcon.alt = playerMedia.muted ? "Unmute" : "Mute";
  }

  playerLoopButton?.classList.toggle("is-active", playerLoopEnabled);
}

function updatePlayerScrubPosition() {
  if (!playerMedia || !playerScrubTrack || !playerScrubFill || !playerScrubThumb) {
    return;
  }

  const duration = playerMedia.duration;
  const progress = Number.isFinite(duration) && duration > 0 ? playerMedia.currentTime / duration : 0;
  const clampedProgress = Math.max(0, Math.min(1, progress));
  const usableWidth = Math.max(0, playerScrubTrack.clientWidth - 2);
  const position = clampedProgress * usableWidth;

  playerScrubFill.style.width = `${position}px`;
  playerScrubThumb.style.left = `${position + 1}px`;
}

function seekPlayerFromClientX(clientX) {
  if (!playerMedia || !playerScrubTrack || !Number.isFinite(playerMedia.duration) || playerMedia.duration <= 0) {
    return;
  }

  const rect = playerScrubTrack.getBoundingClientRect();
  const relativeX = Math.max(0, Math.min(rect.width, clientX - rect.left));
  const progress = rect.width > 0 ? relativeX / rect.width : 0;
  playerMedia.currentTime = progress * playerMedia.duration;
  updatePlayerScrubPosition();
}

async function openScreenSaverTest() {
  if (!screenSaverOverlay || !screenSaverMedia || !screenSaverMediaFileReference) {
    return;
  }

  loadScreenSaverFile(screenSaverMediaFileReference);
  screenSaverLoopCount = 0;
  applyScreenSaverSoundMode();
  applyScreenSaverPlaybackLocation();
  screenSaverOverlay.classList.remove("is-hidden");
  screenSaverOverlay.setAttribute("aria-hidden", "false");

  if (screenSaverCloseTimer) {
    window.clearTimeout(screenSaverCloseTimer);
  }

  removeScreenSaverCloseListeners();

  screenSaverCloseTimer = window.setTimeout(() => {
    screenSaverCloseHandler = () => closeScreenSaverTest();
    window.addEventListener("mousemove", screenSaverCloseHandler, { once: true });
    window.addEventListener("mousedown", screenSaverCloseHandler, { once: true });
    window.addEventListener("keydown", screenSaverCloseHandler, { once: true });
  }, 2000);

  try {
    await screenSaverMedia.play();
  } catch (_error) {
    closeScreenSaverTest();
  }
}

function closeScreenSaverTest(forceClose = false) {
  if (!forceClose && savedPassword && !screenSaverAwaitingPassword) {
    requestScreenSaverPassword();
    return;
  }

  if (screenSaverCloseTimer) {
    window.clearTimeout(screenSaverCloseTimer);
    screenSaverCloseTimer = null;
  }

  removeScreenSaverCloseListeners();
  closeScreenSaverPasswordPrompt();

  if (screenSaverMedia) {
    screenSaverMedia.pause();
    screenSaverMedia.currentTime = 0;
    screenSaverMedia.muted = true;
  }

  screenSaverOverlay?.classList.add("is-hidden");
  screenSaverOverlay?.setAttribute("aria-hidden", "true");
  screenSaverAutoStarting = false;
  resetScreenSaverIdleTimer();
}

function loadScreenSaverFile(file) {
  if (!screenSaverMedia || !file) {
    return;
  }

  if (screenSaverSourceUrl) {
    URL.revokeObjectURL(screenSaverSourceUrl);
  }

  screenSaverSourceUrl = URL.createObjectURL(file);
  screenSaverMedia.src = screenSaverSourceUrl;
  screenSaverMedia.loop = false;
  screenSaverMedia.load();
}

function openPlaybackLocationDialog() {
  playbackLocationRadios.forEach((radio) => {
    radio.checked = radio.value === screenSaverPlaybackLocation;
  });
  playbackLocationModalLayer?.classList.remove("is-hidden");
  playbackLocationModalLayer?.setAttribute("aria-hidden", "false");
}

function closePlaybackLocationDialog() {
  playbackLocationModalLayer?.classList.add("is-hidden");
  playbackLocationModalLayer?.setAttribute("aria-hidden", "true");
}

function applyScreenSaverSoundMode() {
  if (!screenSaverMedia) {
    return;
  }

  const soundOnceEnabled = soundOnceToggle?.dataset.toggleState === "on";
  screenSaverMedia.muted = !soundOnceEnabled || screenSaverLoopCount > 0;
}

function applyScreenSaverPlaybackLocation() {
  if (!screenSaverStage) {
    return;
  }

  screenSaverStage.classList.remove("screen-saver-stage--fullscreen", "screen-saver-stage--windowed");
  screenSaverStage.style.left = "";
  screenSaverStage.style.top = "";
  screenSaverStage.style.transform = "";
  screenSaverStage.style.width = "";
  screenSaverStage.style.height = "";

  if (screenSaverPlaybackLocation === "fullscreen") {
    screenSaverStage.classList.add("screen-saver-stage--fullscreen");
    return;
  }

  screenSaverStage.classList.add("screen-saver-stage--windowed");

  if (screenSaverPlaybackLocation === "random") {
    const maxLeft = Math.max(0, window.innerWidth - Math.min(window.innerWidth * 0.92, 430));
    const maxTop = Math.max(0, window.innerHeight - Math.min(window.innerWidth * 0.92, 430) * 0.75);
    screenSaverStage.style.position = "absolute";
    screenSaverStage.style.left = `${Math.round(Math.random() * maxLeft)}px`;
    screenSaverStage.style.top = `${Math.round(Math.random() * maxTop)}px`;
    screenSaverStage.style.transform = "none";
    return;
  }

  screenSaverStage.style.position = "absolute";
  screenSaverStage.style.left = "50%";
  screenSaverStage.style.top = "50%";
  screenSaverStage.style.transform = "translate(-50%, -50%)";
}

function removeScreenSaverCloseListeners() {
  if (!screenSaverCloseHandler) {
    return;
  }

  window.removeEventListener("mousemove", screenSaverCloseHandler);
  window.removeEventListener("mousedown", screenSaverCloseHandler);
  window.removeEventListener("keydown", screenSaverCloseHandler);
  screenSaverCloseHandler = null;
}

function startScreenSaverIdleTimer() {
  if (screenSaverIdleInterval) {
    window.clearInterval(screenSaverIdleInterval);
  }

  resetScreenSaverIdleTimer();
  screenSaverIdleInterval = window.setInterval(checkScreenSaverIdleTimeout, 1000);
}

function resetScreenSaverIdleTimer() {
  lastUserActivityAt = Date.now();
}

async function checkScreenSaverIdleTimeout() {
  if (screenSaverAutoStarting || isScreenSaverVisible() || screenSaverAwaitingPassword) {
    return;
  }

  if (!isScreenSaverEnabled()) {
    return;
  }

  const startAfterMinutes = getScreenSaverStartAfterMinutes();

  if (startAfterMinutes <= 0) {
    return;
  }

  const idleForMs = Date.now() - lastUserActivityAt;
  const thresholdMs = startAfterMinutes * 60 * 1000;

  if (idleForMs < thresholdMs) {
    return;
  }

  screenSaverAutoStarting = true;
  await openScreenSaverTest();
}

function getScreenSaverStartAfterMinutes() {
  const parsedValue = Number.parseInt(stepperValue?.textContent ?? "0", 10);
  return Number.isFinite(parsedValue) ? Math.max(0, parsedValue) : 0;
}

function isScreenSaverEnabled() {
  return screenSaverToggle?.dataset.toggleState === "on";
}

function isScreenSaverVisible() {
  return !screenSaverOverlay?.classList.contains("is-hidden");
}

function updateStoredMediaSelection(target, mediaSelection) {
  const fileLabel = `Media File is ${mediaSelection.fileName}`;

  if (target === "player") {
    playerMediaFileName = mediaSelection.fileName;
    playerMediaFileReference = mediaSelection.selectedFile;
    playerMediaPath = mediaSelection.filePath;
    if (playerMediaDisplay) {
      playerMediaDisplay.textContent = fileLabel;
    }
    if (playerMedia && !playerModalLayer?.classList.contains("is-hidden")) {
      loadPlayerFile(playerMediaFileReference, { forceReload: true });
    }
    persistSettings();
    return;
  }

  screenSaverMediaFileName = mediaSelection.fileName;
  screenSaverMediaFileReference = mediaSelection.selectedFile;
  screenSaverMediaPath = mediaSelection.filePath;
  if (screenSaverMediaDisplay) {
    screenSaverMediaDisplay.textContent = fileLabel;
  }
  persistSettings();
}

function openPasswordDialog() {
  passwordModalLayer?.classList.remove("is-hidden");
  passwordModalLayer?.setAttribute("aria-hidden", "false");
  hidePasswordAlert();
  clearPasswordInputs();
  currentPasswordInput?.focus();
}

function closePasswordDialog() {
  hidePasswordAlert();
  clearPasswordInputs();
  passwordModalLayer?.classList.add("is-hidden");
  passwordModalLayer?.setAttribute("aria-hidden", "true");
}

function handlePasswordSave() {
  const currentPassword = currentPasswordInput?.value ?? "";
  const nextPassword = newPasswordInput?.value ?? "";
  const confirmedPassword = confirmPasswordInput?.value ?? "";

  if (currentPassword !== savedPassword) {
    showPasswordAlert("Old Password is not correct.");
    return;
  }

  if (nextPassword !== confirmedPassword) {
    showPasswordAlert("Passwords don't match.");
    return;
  }

  savedPassword = nextPassword;
  persistSettings();
  closePasswordDialog();
}

function clearPasswordInputs() {
  if (currentPasswordInput) {
    currentPasswordInput.value = "";
  }

  if (newPasswordInput) {
    newPasswordInput.value = "";
  }

  if (confirmPasswordInput) {
    confirmPasswordInput.value = "";
  }
}

function showPasswordAlert(message) {
  if (passwordAlertMessage) {
    passwordAlertMessage.textContent = message;
  }

  passwordAlert?.classList.remove("is-hidden");
  passwordAlertOkButton?.focus();
}

function hidePasswordAlert() {
  passwordAlert?.classList.add("is-hidden");
}

function requestScreenSaverPassword() {
  screenSaverAwaitingPassword = true;
  removeScreenSaverCloseListeners();
  screenSaverPasswordInput && (screenSaverPasswordInput.value = "");
  screenSaverPasswordModalLayer?.classList.remove("is-hidden");
  screenSaverPasswordModalLayer?.setAttribute("aria-hidden", "false");
  screenSaverPasswordInput?.focus();
}

function closeScreenSaverPasswordPrompt() {
  screenSaverAwaitingPassword = false;
  screenSaverPasswordModalLayer?.classList.add("is-hidden");
  screenSaverPasswordModalLayer?.setAttribute("aria-hidden", "true");
  if (screenSaverPasswordInput) {
    screenSaverPasswordInput.value = "";
  }
}

function rearmScreenSaverCloseDetection(delayMs = 2000) {
  if (!isScreenSaverVisible()) {
    return;
  }

  if (screenSaverCloseTimer) {
    window.clearTimeout(screenSaverCloseTimer);
  }

  removeScreenSaverCloseListeners();

  screenSaverCloseTimer = window.setTimeout(() => {
    screenSaverCloseHandler = () => closeScreenSaverTest();
    window.addEventListener("mousemove", screenSaverCloseHandler, { once: true });
    window.addEventListener("mousedown", screenSaverCloseHandler, { once: true });
    window.addEventListener("keydown", screenSaverCloseHandler, { once: true });
  }, delayMs);
}

async function loadSettings() {
  let settings = null;

  try {
    const response = await fetch("/api/settings", { cache: "no-store" });
    if (response.ok) {
      settings = await response.json();
    }
  } catch (_error) {
    settings = parseIniString(window.localStorage.getItem(SETTINGS_STORAGE_KEY) ?? "");
  }

  if (!settings) {
    settings = parseIniString(window.localStorage.getItem(SETTINGS_STORAGE_KEY) ?? "");
  }

  applyLoadedSettings(settings);
}

function applyLoadedSettings(settings) {
  if (!settings) {
    return;
  }

  if (settings.playerFileName) {
    playerMediaFileName = settings.playerFileName;
    playerMediaPath = settings.playerFilePath ?? "";
    if (playerMediaDisplay) {
      playerMediaDisplay.textContent = `Media File is ${playerMediaFileName}`;
    }
  }

  if (settings.screenSaverFileName) {
    screenSaverMediaFileName = settings.screenSaverFileName;
    screenSaverMediaPath = settings.screenSaverFilePath ?? "";
    if (screenSaverMediaDisplay) {
      screenSaverMediaDisplay.textContent = `Media File is ${screenSaverMediaFileName}`;
    }
  }

  if (settings.screenSaverPosition) {
    screenSaverPlaybackLocation = settings.screenSaverPosition;
  }

  if (typeof settings.screenSaverEnabled === "boolean" && screenSaverToggle) {
    applyToggleState(screenSaverToggle, settings.screenSaverEnabled ? "on" : "off");
  }

  if (typeof settings.soundOnceEnabled === "boolean" && soundOnceToggle) {
    applyToggleState(soundOnceToggle, settings.soundOnceEnabled ? "on" : "off");
  }

  if (settings.startAfterMinutes !== undefined && stepperValue) {
    stepperValue.textContent = String(settings.startAfterMinutes);
  }

  if (typeof settings.password === "string") {
    savedPassword = settings.password;
  }
}

function applyToggleState(toggle, state) {
  toggle.dataset.toggleState = state;
  toggle.setAttribute("aria-pressed", String(state === "on"));
}

function buildSettingsObject() {
  return {
    playerFileName: playerMediaFileName,
    playerFilePath: playerMediaPath,
    screenSaverFileName: screenSaverMediaFileName,
    screenSaverFilePath: screenSaverMediaPath,
    screenSaverPosition: screenSaverPlaybackLocation,
    screenSaverEnabled: isScreenSaverEnabled(),
    soundOnceEnabled: isSoundOnceEnabled(),
    password: savedPassword,
    startAfterMinutes: getScreenSaverStartAfterMinutes(),
  };
}

function buildIniString(settings) {
  return [
    "[Player]",
    `FileName=${settings.playerFileName ?? ""}`,
    `FilePath=${settings.playerFilePath ?? ""}`,
    "",
    "[ScreenSaver]",
    `FileName=${settings.screenSaverFileName ?? ""}`,
    `FilePath=${settings.screenSaverFilePath ?? ""}`,
    `Position=${settings.screenSaverPosition ?? "fullscreen"}`,
    `Enabled=${settings.screenSaverEnabled ? "ON" : "OFF"}`,
    `SoundOnce=${settings.soundOnceEnabled ? "ON" : "OFF"}`,
    `Password=${settings.password ?? ""}`,
    `StartAfter=${settings.startAfterMinutes ?? 10}`,
    "",
  ].join("\n");
}

function parseIniString(iniString) {
  if (!iniString) {
    return null;
  }

  const result = {};
  let currentSection = "";

  iniString.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return;
    }
    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      currentSection = trimmed.slice(1, -1);
      return;
    }
    const separatorIndex = trimmed.indexOf("=");
    if (separatorIndex === -1) {
      return;
    }
    const key = trimmed.slice(0, separatorIndex);
    const value = trimmed.slice(separatorIndex + 1);

    if (currentSection === "Player") {
      if (key === "FileName") result.playerFileName = value;
      if (key === "FilePath") result.playerFilePath = value;
    }

    if (currentSection === "ScreenSaver") {
      if (key === "FileName") result.screenSaverFileName = value;
      if (key === "FilePath") result.screenSaverFilePath = value;
      if (key === "Position") result.screenSaverPosition = value.toLowerCase();
      if (key === "Enabled") result.screenSaverEnabled = value.toUpperCase() === "ON";
      if (key === "SoundOnce") result.soundOnceEnabled = value.toUpperCase() === "ON";
      if (key === "Password") result.password = value;
      if (key === "StartAfter") result.startAfterMinutes = Number.parseInt(value, 10) || 0;
    }
  });

  return result;
}

async function persistSettings() {
  const settings = buildSettingsObject();
  const iniString = buildIniString(settings);
  window.localStorage.setItem(SETTINGS_STORAGE_KEY, iniString);

  try {
    await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
  } catch (_error) {
    return;
  }
}

function isSoundOnceEnabled() {
  return soundOnceToggle?.dataset.toggleState === "on";
}

function attemptCloseWindow() {
  window.close();

  if (!window.closed) {
    window.open("", "_self");
    window.close();
  }

  if (!window.closed) {
    document.body.innerHTML = "";
    document.body.style.background = "#000";
  }
}
