export async function start(
  image: Pick<HTMLImageElement, "decode">,
  status: Pick<HTMLElement, "textContent" | "dataset">,
) {
  try {
    await image.decode();
    status.textContent = "Project ready";
    status.dataset.state = "ready";
  } catch {
    status.textContent = "Artwork unavailable. Reload to retry.";
    status.dataset.state = "error";
  }
}
