// Some browsers deny wake locks or revoke them while the page is visible.
// The trial remains usable with ordinary taps in either case.
export function keepScreenAwake(hint: HTMLElement) {
  let stopped = false;
  let lock: WakeLockSentinel | undefined;
  const fallback = () => {
    if (!stopped)
      hint.textContent =
        "Tap the planet or this message to keep the screen awake.";
  };
  const release = (held: WakeLockSentinel) =>
    void held.release().catch(() => {});
  async function request() {
    try {
      if (!navigator.wakeLock) return fallback();
      const held = await navigator.wakeLock.request("screen");
      if (stopped) return release(held);
      if (held.released) return fallback();
      lock = held;
      held.addEventListener("release", fallback, { once: true });
      hint.textContent = "Screen wake lock active. Taps are safe.";
    } catch {
      fallback();
    }
  }
  hint.hidden = false;
  fallback();
  void request();
  return () => {
    stopped = true;
    hint.hidden = true;
    if (lock) {
      lock.removeEventListener("release", fallback);
      release(lock);
    }
  };
}
