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

async function getPageTextFromActiveTab(): Promise<string> {
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true })
    if (!tabs || tabs.length === 0) return ''
    const tab = tabs[0]
    if (!tab.id) return ''

    // Execute our content script which writes __PAGE_VISIBLE_TEXT on window
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['/src/content/contentScript.ts']
    })

    const res = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => (window as any).__PAGE_VISIBLE_TEXT || ''
    })

    if (!res || res.length === 0) return ''
    return String(res[0].result || '')
  } catch (e) {
    return ''
  }
}

chrome.runtime.onMessage.addListener((message: SummarizeMessage, _sender) => {
  if (message?.type === 'summarize-visible-text') {
    return (async () => {
      const providedText = message.text && message.text.trim()
      const pageText = providedText || (await getPageTextFromActiveTab())
      if (!pageText) return { error: 'No page text found' }

      const { truncateWithEllipsis } = await import('../utils/chunk')
      const truncated = truncateWithEllipsis(pageText, 12000)
      return fetchSummary(truncated)
    })()
  }
  return undefined
})
