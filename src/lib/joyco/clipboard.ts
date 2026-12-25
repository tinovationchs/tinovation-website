/**
 * Copies text to the system clipboard and triggers an ActionHint feedback badge.
 */
export async function copyWithHint(text: string, emit: (message: string) => void): Promise<void> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      emit("Copied!");
      return;
    }
  } catch {
    // Fall through to legacy feedback if clipboard API is unavailable
  }

  emit("Press Ctrl/Cmd+C");
}
