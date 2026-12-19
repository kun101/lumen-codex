// Keep the support control available without initializing the vendor dictionary
// on pages where chat is never opened.
const launcher = document.getElementById('chat-start');
let loading = false;
let expanded = false;

function open() {
  expanded = true;
  if (loading) return;
  loading = true;
  launcher.setAttribute('aria-busy', 'true');
  const script = document.createElement('script');
  script.src = '/vendor/chat-widget.js';
  script.onload = () => {
    const focused = document.activeElement === launcher;
    launcher.remove();
    if (expanded) window.Chatterly.open();
    if (focused) document.getElementById('chatterly-launcher')?.focus({ preventScroll: true });
  };
  script.onerror = () => {
    script.remove();
    launcher.removeAttribute('aria-busy');
    expanded = loading = false;
  };
  document.head.append(script);
}

function close() {
  expanded = false;
}

function toggle() {
  if (expanded) close();
  else open();
}

window.Chatterly = { open, close, toggle };
launcher.addEventListener('click', toggle);
launcher.hidden = false;
