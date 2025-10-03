const API_BASE = import.meta.env.VITE_API_BASE_URL
const API_KEY = import.meta.env.VITE_API_KEY

type SummarizeMessage = {
  type: 'summarize-visible-text'
  text?: string
}

async function fetchSummary(text: string): Promise<{ summary?: string; error?: string }> {
  if (!API_BASE) {
    // Mock behavior in dev when no API set
    const short = text.slice(0, 1200)
    return { summary: `MOCK SUMMARY (no API configured): ${short.slice(0, 200)}${short.length > 200 ? '…' : ''}` }
  }

  try {
    const res = await fetch(`${API_BASE.replace(/\/$/, '')}/summarize`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(API_KEY ? { 'x-api-key': API_KEY } : {})
      },
      body: JSON.stringify({ text })
    })

    if (!res.ok) {
      const textErr = await res.text().catch(() => '')
      return { error: `API error: ${res.status} ${res.statusText} ${textErr}` }
    }

    const data = await res.json()
    // If API returns { summary } or plain text
    if (typeof data === 'string') return { summary: data }
    if (data?.summary) return { summary: data.summary }
    return { error: 'Unexpected API response' }
  } catch (e: any) {
    return { error: e?.message || String(e) }
  }
}

chrome.runtime.onMessage.addListener((message: SummarizeMessage, _sender) => {
  if (message?.type === 'summarize-visible-text') {
    const text = message.text || ''
    return fetchSummary(text)
  }
  return undefined
})
