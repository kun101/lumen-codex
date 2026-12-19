// Supply the browser context used by Pulse 3.2.1. The page owns history
// and sendBeacon. The unmodified SDK creates the session and event bodies.
self.onmessage = ({ data }) => {
  self.document = { referrer: data.referrer };
  self.window = {
    location: new URL(data.path, self.location.origin),
    screen: { width: data.width, height: data.height },
    navigator: {
      userAgent: navigator.userAgent,
      language: navigator.language,
      sendBeacon(url, body) {
        self.postMessage({ url, body, version: window.pulse.version });
        return true;
      },
    },
    history: { pushState() {} },
    addEventListener() {},
  };
  importScripts('/vendor/analytics.js');
  self.onmessage = ({ data: event }) => {
    window.location = new URL(event.path, self.location.origin);
    window.pulse.track(event.name, event.props);
  };
};
