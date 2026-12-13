// Removes Admiral ad-block-checker walls and unlocks page scroll.
// Admiral only runs on pages that carry its initializer, so every other site is untouched.

const INITIALIZER = '#admiral-initializer';
const VENDOR_HOST = /truescuba\.com|getadmiral\.com/i;
const NAMED = '[id*="admiral" i],[class*="admiral" i]';

let admiralSeen = false;
let unlocked = false;
let scheduled = false;

function admiralOnPage() {
  if (admiralSeen) {
    return true;
  }
  if (document.querySelector(INITIALIZER) || typeof window.admiral === 'function') {
    admiralSeen = true;
  } else if ([...document.scripts].some((s) => VENDOR_HOST.test(s.src || ''))) {
    admiralSeen = true;
  }
  return admiralSeen;
}

// Admiral locks scrolling with inline styles on html and body.
function scrollLocked() {
  return (
    document.body?.style.overflow === 'hidden' ||
    document.documentElement.style.overflow === 'hidden'
  );
}

function unlockScroll() {
  for (const el of [document.documentElement, document.body]) {
    if (!el) {
      continue;
    }
    for (const cls of [...el.classList]) {
      if (cls.toLowerCase().includes('admiral')) {
        el.classList.remove(cls);
      }
    }
    el.style.removeProperty('overflow');
    el.style.removeProperty('position');
  }

  if (unlocked) {
    return;
  }
  unlocked = true;
  const style = document.createElement('style');
  style.id = 'paywall-begone-scroll';
  style.textContent = 'html,body{overflow:auto !important;position:static !important;}';
  (document.head || document.documentElement).appendChild(style);
}

function coversViewport(el) {
  const rect = el.getBoundingClientRect();
  return rect.width > innerWidth * 0.8 && rect.height > innerHeight * 0.4;
}

function sweep() {
  if (!admiralOnPage()) {
    return;
  }

  let cleared = false;

  for (const el of document.querySelectorAll(NAMED)) {
    if (el === document.documentElement || el === document.body) {
      continue;
    }
    el.remove();
    cleared = true;
  }

  // Admiral's wall class names are obfuscated, so find it by shape instead: a near-fullscreen
  // layer stacked above everything else. Only look when the page is actually scroll-locked.
  if (scrollLocked()) {
    for (const el of document.querySelectorAll('body *')) {
      if (!el.isConnected) {
        continue;
      }
      const style = getComputedStyle(el);
      if (style.position !== 'fixed' && style.position !== 'absolute') {
        continue;
      }
      if ((parseInt(style.zIndex, 10) || 0) < 1000) {
        continue;
      }
      if (!coversViewport(el)) {
        continue;
      }
      el.remove();
      cleared = true;
    }
  }

  if (cleared || scrollLocked()) {
    unlockScroll();
  }
}

function queueSweep() {
  if (scheduled) {
    return;
  }
  scheduled = true;
  setTimeout(() => {
    scheduled = false;
    sweep();
  }, 250);
}

sweep();
new MutationObserver(queueSweep).observe(document.documentElement, { childList: true, subtree: true });
document.addEventListener('DOMContentLoaded', queueSweep);
window.addEventListener('load', queueSweep);
