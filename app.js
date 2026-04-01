(function () {
  const STORAGE_KEY = "color-display-seconds";
  const COLORS = ["red", "green", "blue"];
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const app = document.getElementById("app");
  const controlBar = document.getElementById("controlBar");
  const hintCard = document.getElementById("hintCard");
  const secondsInput = document.getElementById("secondsInput");
  const toggleButton = document.getElementById("toggleButton");
  const statusText = document.getElementById("statusText");

  let currentColorIndex = 0;
  let seconds = clampSeconds(Number(localStorage.getItem(STORAGE_KEY)) || 3);
  let running = true;
  let cycleTimeoutId = null;
  let overlayTimeoutId = null;
  let wakeLock = null;

  secondsInput.value = String(seconds);
  renderColor();
  renderStatus();
  registerServiceWorker();
  requestWakeLock();
  scheduleNextColor();

  app.addEventListener("pointerdown", handleUserPresence, { passive: true });
  document.addEventListener("visibilitychange", handleVisibilityChange);

  secondsInput.addEventListener("input", () => {
    const digitsOnly = secondsInput.value.replace(/[^\d]/g, "");
    secondsInput.value = digitsOnly;

    if (!digitsOnly) {
      showControls();
      return;
    }

    const parsed = clampSeconds(Number(digitsOnly));
    seconds = parsed;
    secondsInput.value = String(parsed);
    localStorage.setItem(STORAGE_KEY, String(parsed));
    renderStatus();
    rescheduleCycle();
    showControls();
  });

  secondsInput.addEventListener("focus", () => {
    showControls();
  });

  secondsInput.addEventListener("blur", () => {
    if (!secondsInput.value) {
      secondsInput.value = String(seconds);
    }
    showControlsTemporarily();
  });

  toggleButton.addEventListener("click", () => {
    running = !running;
    renderStatus();

    if (running) {
      scheduleNextColor();
    } else if (cycleTimeoutId !== null) {
      clearTimeout(cycleTimeoutId);
      cycleTimeoutId = null;
    }

    showControlsTemporarily();
  });

  function handleUserPresence() {
    showControlsTemporarily();
  }

  function clampSeconds(value) {
    if (!Number.isFinite(value)) {
      return 3;
    }

    return Math.min(Math.max(Math.round(value), 1), 600);
  }

  function renderColor() {
    const current = COLORS[currentColorIndex];
    app.className = `app app--${current}`;

    if (themeMeta) {
      const colorMap = {
        red: "#ff3b30",
        green: "#30d158",
        blue: "#0a84ff"
      };
      themeMeta.setAttribute("content", colorMap[current]);
    }
  }

  function renderStatus() {
    const current = COLORS[currentColorIndex];
    if (running) {
      statusText.textContent = `Showing ${current}. Switching every ${seconds} second${seconds === 1 ? "" : "s"}.`;
    } else {
      statusText.textContent = `Paused on ${current}. Resume to continue switching every ${seconds} second${seconds === 1 ? "" : "s"}.`;
    }

    toggleButton.textContent = running ? "Pause" : "Resume";
  }

  function scheduleNextColor() {
    if (!running) {
      return;
    }

    if (cycleTimeoutId !== null) {
      clearTimeout(cycleTimeoutId);
    }

    cycleTimeoutId = window.setTimeout(() => {
      currentColorIndex = (currentColorIndex + 1) % COLORS.length;
      renderColor();
      renderStatus();
      scheduleNextColor();
    }, seconds * 1000);
  }

  function rescheduleCycle() {
    if (!running) {
      return;
    }

    scheduleNextColor();
  }

  function showControls() {
    controlBar.classList.add("is-visible");
    clearTimeout(overlayTimeoutId);
  }

  function showControlsTemporarily() {
    showControls();
    clearTimeout(overlayTimeoutId);
    overlayTimeoutId = window.setTimeout(() => {
      if (document.activeElement !== secondsInput) {
        controlBar.classList.remove("is-visible");
      }
    }, 4000);
  }

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) {
      return;
    }

    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {
        // Ignore registration errors and continue as a normal web page.
      });
    });
  }

  async function requestWakeLock() {
    if (!("wakeLock" in navigator)) {
      return;
    }

    try {
      wakeLock = await navigator.wakeLock.request("screen");
      wakeLock.addEventListener("release", () => {
        wakeLock = null;
      });
    } catch {
      wakeLock = null;
    }
  }

  function handleVisibilityChange() {
    if (document.visibilityState === "visible") {
      requestWakeLock();
      if (running) {
        rescheduleCycle();
      }
      return;
    }

    if (cycleTimeoutId !== null) {
      clearTimeout(cycleTimeoutId);
      cycleTimeoutId = null;
    }
  }

  if (window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone) {
    hintCard.classList.add("is-hidden");
  }
})();
