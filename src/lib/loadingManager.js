const SHOW_DELAY_MS = 100;
const MIN_VISIBLE_MS = 380;
const EXIT_DURATION_MS = 320;
const REPAINT_FALLBACK_MS = 120;
const BOOT_FAILSAFE_MS = 8000;
const FETCH_PATCH_FLAG = '__iyfFetchLoaderInstalled';
const SKIP_HEADER = 'x-skip-loader';

let activeCount = 0;
let isVisible = false;
let isClosing = false;
let bootDismissed = false;
let appMounted = false;
let shownAt = 0;
let showTimer = null;
let hideTimer = null;
let exitTimer = null;
let bootFailsafeTimer = null;
let currentReason = 'initial';
let generation = 0;

const listeners = new Set();

function buildSnapshot() {
  return {
    visible: isVisible && bootDismissed,
    closing: isClosing && bootDismissed,
    rendered: (isVisible || isClosing) && bootDismissed,
    activeCount,
    bootDismissed,
    reason: currentReason,
    generation,
  };
}

let cachedSnapshot = buildSnapshot();

function emit() {
  cachedSnapshot = buildSnapshot();
  listeners.forEach((listener) => listener());
}

function clearTimers() {
  if (showTimer !== null) {
    window.clearTimeout(showTimer);
    showTimer = null;
  }
  if (hideTimer !== null) {
    window.clearTimeout(hideTimer);
    hideTimer = null;
  }
  if (exitTimer !== null) {
    window.clearTimeout(exitTimer);
    exitTimer = null;
  }
}

export function waitForRepaint(callback) {
  if (typeof window === 'undefined') {
    callback();
    return;
  }

  let settled = false;
  const finish = () => {
    if (settled) return;
    settled = true;
    window.clearTimeout(fallbackTimer);
    callback();
  };

  // Fallback keeps cleanup moving in background tabs where rAF is paused.
  const fallbackTimer = window.setTimeout(finish, REPAINT_FALLBACK_MS);

  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(finish);
  });
}

function hasBootElement() {
  return typeof document !== 'undefined' && Boolean(document.getElementById('app-boot-loader'));
}

function finishBootLoaderRemoval() {
  if (typeof document === 'undefined') return;
  const bootEl = document.getElementById('app-boot-loader');
  if (!bootEl) {
    if (!bootDismissed) {
      bootDismissed = true;
      emit();
    }
    return;
  }

  if (bootEl.hasAttribute('data-closing')) return;

  bootEl.setAttribute('data-closing', '');
  const remove = () => {
    bootEl.remove();
  };

  bootDismissed = true;
  emit();

  if (typeof bootEl.getAnimations === 'function') {
    const animations = bootEl.getAnimations();
    if (animations.length > 0) {
      Promise.race([
        Promise.allSettled(animations.map((animation) => animation.finished)),
        new Promise((resolve) => window.setTimeout(resolve, 500)),
      ]).then(remove);
      return;
    }
  }

  window.setTimeout(remove, 420);
}

function maybeDismissBootLoader() {
  if (bootDismissed) return;
  if (!hasBootElement()) {
    bootDismissed = true;
    emit();
    return;
  }
  if (!appMounted || activeCount > 0) return;

  if (bootFailsafeTimer !== null) {
    window.clearTimeout(bootFailsafeTimer);
    bootFailsafeTimer = null;
  }

  waitForRepaint(() => {
    if (activeCount === 0 && !bootDismissed) {
      finishBootLoaderRemoval();
    }
  });
}

function showNow() {
  clearTimers();
  if (!isVisible || isClosing) {
    isVisible = true;
    isClosing = false;
    shownAt = performance.now();
    generation += 1;
    emit();
  }
}

function scheduleShow(immediate) {
  if (isVisible) {
    if (hideTimer !== null) {
      window.clearTimeout(hideTimer);
      hideTimer = null;
    }
    return;
  }
  if (!bootDismissed) return;

  if (immediate) {
    showNow();
    return;
  }

  if (showTimer === null) {
    showTimer = window.setTimeout(() => {
      showTimer = null;
      if (activeCount > 0 && bootDismissed) {
        showNow();
      }
    }, SHOW_DELAY_MS);
  }
}

function beginExit() {
  if (!isVisible) return;
  isVisible = false;
  isClosing = true;
  emit();

  if (exitTimer !== null) {
    window.clearTimeout(exitTimer);
  }
  exitTimer = window.setTimeout(() => {
    exitTimer = null;
    if (!isVisible && isClosing) {
      isClosing = false;
      emit();
    }
  }, EXIT_DURATION_MS);
}

function scheduleHide() {
  if (showTimer !== null) {
    window.clearTimeout(showTimer);
    showTimer = null;
  }
  if (!isVisible || hideTimer !== null) return;

  const elapsed = performance.now() - shownAt;
  const remaining = Math.max(0, MIN_VISIBLE_MS - elapsed);

  hideTimer = window.setTimeout(() => {
    hideTimer = null;
    if (activeCount === 0 && isVisible) {
      beginExit();
    }
  }, remaining);
}

export function beginLoading(reason = 'request', { immediate = false } = {}) {
  activeCount += 1;
  currentReason = reason;

  if (typeof window !== 'undefined') {
    scheduleShow(immediate);
  }

  let released = false;
  return () => {
    if (released) return;
    released = true;
    activeCount = Math.max(0, activeCount - 1);

    if (activeCount === 0) {
      if (!bootDismissed) {
        maybeDismissBootLoader();
      } else {
        scheduleHide();
      }
    }
  };
}

export function forceDismissOverlay() {
  if (showTimer !== null) {
    window.clearTimeout(showTimer);
    showTimer = null;
  }
  if (hideTimer !== null) {
    window.clearTimeout(hideTimer);
    hideTimer = null;
  }
  if (!bootDismissed) {
    finishBootLoaderRemoval();
  }
  if (isVisible) {
    beginExit();
  }
}

export function markAppMounted() {
  if (typeof window === 'undefined') return;
  appMounted = true;

  if (!bootDismissed && bootFailsafeTimer === null) {
    bootFailsafeTimer = window.setTimeout(() => {
      bootFailsafeTimer = null;
      finishBootLoaderRemoval();
    }, BOOT_FAILSAFE_MS);
  }

  maybeDismissBootLoader();
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSnapshot() {
  return cachedSnapshot;
}

function readRequestUrl(input) {
  if (typeof input === 'string') return input;
  if (input instanceof URL) return input.href;
  if (typeof Request !== 'undefined' && input instanceof Request) return input.url;
  return '';
}

function extractSkipHeader(input, init) {
  if (init?.headers) {
    const { headers } = init;
    if (headers instanceof Headers) {
      if (headers.has(SKIP_HEADER)) {
        const nextHeaders = new Headers(headers);
        nextHeaders.delete(SKIP_HEADER);
        return { skip: true, nextInput: input, nextInit: { ...init, headers: nextHeaders } };
      }
    } else if (Array.isArray(headers)) {
      const hasSkip = headers.some(([key]) => String(key).toLowerCase() === SKIP_HEADER);
      if (hasSkip) {
        const nextHeaders = headers.filter(([key]) => String(key).toLowerCase() !== SKIP_HEADER);
        return { skip: true, nextInput: input, nextInit: { ...init, headers: nextHeaders } };
      }
    } else if (typeof headers === 'object') {
      const matchingKey = Object.keys(headers).find((key) => key.toLowerCase() === SKIP_HEADER);
      if (matchingKey) {
        const nextHeaders = { ...headers };
        delete nextHeaders[matchingKey];
        return { skip: true, nextInput: input, nextInit: { ...init, headers: nextHeaders } };
      }
    }
  }

  if (typeof Request !== 'undefined' && input instanceof Request && input.headers.has(SKIP_HEADER)) {
    const nextHeaders = new Headers(input.headers);
    nextHeaders.delete(SKIP_HEADER);
    const nextRequest = new Request(input, { headers: nextHeaders });
    return { skip: true, nextInput: nextRequest, nextInit: init };
  }

  return { skip: false, nextInput: input, nextInit: init };
}

export function installFetchLoader() {
  if (typeof window === 'undefined' || typeof window.fetch !== 'function') return;
  if (window[FETCH_PATCH_FLAG]) return;

  if (!hasBootElement()) {
    bootDismissed = true;
  }

  const originalFetch = window.fetch.bind(window);
  window[FETCH_PATCH_FLAG] = true;

  window.fetch = function wrappedFetch(input, init) {
    const url = readRequestUrl(input);
    if (url.startsWith('data:') || url.startsWith('blob:')) {
      return originalFetch(input, init);
    }

    const { skip, nextInput, nextInit } = extractSkipHeader(input, init);
    if (skip) {
      return originalFetch(nextInput, nextInit);
    }

    const done = beginLoading('request', { immediate: false });
    let fetchPromise;

    try {
      fetchPromise = originalFetch(nextInput, nextInit);
    } catch (error) {
      waitForRepaint(done);
      throw error;
    }

    return Promise.resolve(fetchPromise).finally(() => {
      waitForRepaint(done);
    });
  };
}
