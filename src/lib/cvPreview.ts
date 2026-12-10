export const CV_PREVIEW_EVENT = "cv-preview:open";

/** Opens the CV preview from anywhere (every theme has its own buttons). Pass a CV style id to start on that one. */
export function openCvPreview(id?: string): void {
  window.dispatchEvent(new CustomEvent<{ id?: string }>(CV_PREVIEW_EVENT, { detail: { id } }));
}
