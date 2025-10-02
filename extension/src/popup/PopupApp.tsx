import React, { useState } from 'react'

export default function PopupApp() {
  const [summary, setSummary] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function summarize() {
    setLoading(true)
    setError(null)
    try {
      const resp = await chrome.runtime.sendMessage({ type: 'summarize-visible-text' })
      if (resp?.error) setError(resp.error)
      else setSummary(resp?.summary || '')
    } catch (e: any) {
      setError(e?.message || String(e))
    } finally {
      setLoading(false)
    }
  }

  function copySummary() {
    if (!summary) return
    navigator.clipboard.writeText(summary)
  }

  return (
    <div className="container">
      <h1>Page Summarizer</h1>
      <div>
        <button onClick={summarize} disabled={loading}>{loading ? 'Summarizing…' : 'Summarize Visible Text'}</button>
        <button onClick={copySummary} disabled={!summary}>Copy</button>
      </div>
      {error && <div className="error">{error}</div>}
      <textarea readOnly value={summary} placeholder="Summary will appear here..." />
    </div>
  )
}
