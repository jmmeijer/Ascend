export function setupMusic() {
  const button = document.querySelector<HTMLButtonElement>("#music")!;
  const theme = document.querySelector<HTMLAudioElement>("#theme")!;
  theme.volume = 0.3;
  let resume = false;

  function update(failed = false) {
    const active = !theme.paused && !failed;
    const action = failed ? "Retry" : active ? "Pause" : "Play";
    button.toggleAttribute("data-active", active);
    button.title = action + " The First Breath";
    button.setAttribute("aria-label", button.title);
  }

  function play() {
    if (!theme.src || theme.error) {
      theme.src = import.meta.env.BASE_URL + "audio/music/the-first-breath.mp3";
    }
    theme.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === "AbortError") return;
      update(true);
    });
  }

  button.addEventListener("click", () => {
    if (theme.paused || theme.error) play();
    else theme.pause();
  });
  theme.addEventListener("play", () => update());
  theme.addEventListener("pause", () => update(!!theme.error));
  theme.addEventListener("error", () => update(true));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      resume = !theme.paused && !theme.error;
      theme.pause();
    } else if (resume) {
      resume = false;
      play();
    }
  });
}
