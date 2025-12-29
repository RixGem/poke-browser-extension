// /Users/chriszhao/Projects/Poke Broswer Extension/background.js
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg && msg.type === 'SEND_TO_POKE') {
    (async () => {
      try {
        const r = await fetch('https://pokeproxy.granger-peel-0o.workers.dev', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${msg.payload.apiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ message: msg.payload.message })
        })
        let data = {}
        try { data = await r.json() } catch (e) {}
        sendResponse({ ok: r.ok, status: r.status, data })
      } catch (e) {
        sendResponse({ ok: false, error: 'network_error' })
      }
    })()
    return true
  }
})