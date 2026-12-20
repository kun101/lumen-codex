// Pulse 3 computes its session fingerprint synchronously. Start it off the
// main thread, forwarding navigation and the URL at the time of each event.
(() => {
  const pushState = history.pushState;
  const path = () => location.pathname + location.search;
  let worker;
  let pending = [];
  function track(name, props) {
    const event = { name, props, path: path() };
    pending?.push([name, props]);
    worker.postMessage(event);
  }
  function pageView() {
    track('page_view');
  }

  function fallback() {
    worker?.terminate();
    history.pushState = pushState;
    removeEventListener('popstate', pageView);
    window.pulseQueue = pending;
    window.pulse = { track: (...args) => window.pulseQueue.push(args) };
    const script = document.createElement('script');
    script.src = '/vendor/analytics.js';
    document.head.append(script);
  }

  try {
    worker = new Worker('/pulse-worker.js');
    worker.onerror = (error) => {
      error.preventDefault();
      fallback();
    };
    worker.onmessage = ({ data }) => {
      // Once the SDK emits its initial page view it owns the session.
      if (pending) {
        pending = null;
        worker.onerror = null;
        window.pulse.__loaded = true;
        window.pulse.version = data.version;
      }
      try {
        if (navigator.sendBeacon?.(data.url, data.body)) return;
      } catch {
        // Match Pulse's fetch fallback when the browser refuses a beacon.
      }
      fetch(data.url, { method: 'POST', body: data.body, keepalive: true }).catch(() => {});
    };
    worker.postMessage({ path: path(), referrer: document.referrer, width: screen.width, height: screen.height });
    window.pulse = { track };
    window.pulseQueue = { push(args) { track(...args); return 0; } };
    history.pushState = function (...args) {
      const result = pushState.apply(this, args);
      pageView();
      return result;
    };
    addEventListener('popstate', pageView);
  } catch {
    fallback();
  }
})();
