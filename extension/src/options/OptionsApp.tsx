import React from 'react'

export default function OptionsApp() {
  return (
    <div className="container">
      <h1>Page Summarizer — Options</h1>
      <p>Configure the API endpoint and API key via environment variables.</p>
      <p>Set VITE_API_BASE_URL and optionally VITE_API_KEY in a .env file at the project root when running the build.</p>
    </div>
  )
}
