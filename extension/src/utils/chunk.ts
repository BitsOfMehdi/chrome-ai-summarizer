/**
 * Truncate or reduce the given text to approximately maxChars characters,
 * keeping the start and end with an ellipsis in the middle to preserve context.
 */
export function truncateWithEllipsis(text: string, maxChars = 12000): string {
  if (!text) return ''
  if (text.length <= maxChars) return text

  const head = Math.floor(maxChars * 0.6)
  const tail = maxChars - head
  return text.slice(0, head) + '\n\n…\n\n' + text.slice(-tail)
}
