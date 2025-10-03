(() => {
  // Content script: extract visible text
  const text = (document.body && document.body.innerText) ? String(document.body.innerText) : ''
  // Expose via global to be read by chrome.scripting.executeScript returned result
  ;(window as any).__PAGE_VISIBLE_TEXT = text.trim()
})()
