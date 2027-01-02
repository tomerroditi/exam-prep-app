// Hands a child's own writing to the device's share sheet (WhatsApp, mail…), or copies it where
// there is none. The app itself sends and saves nothing: the child picks where the text goes.

/** The form as one message: a title, then every part with what was written in it. */
export const writingText = (title: string, parts: { label: string; text: string }[]) => [title, ...parts.map((p) => `*${p.label}*\n${p.text.trim()}`)].join("\n\n");

export type ShareOutcome = "shared" | "copied" | "cancelled" | "failed";

export async function shareText(text: string): Promise<ShareOutcome> {
  if (navigator.share) {
    try {
      await navigator.share({ text });
      return "shared";
    } catch (e) {
      // Closing the share sheet is a choice, not a failure.
      if (e instanceof DOMException && e.name === "AbortError") return "cancelled";
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    return "copied";
  } catch {
    return "failed";
  }
}
