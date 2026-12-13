// Clears paywall and ad-block walls on news sites.
//
// Two layers. The network rules in rules.json stop the vendors whose scripts are safe to block.
// This script removes the walls that survive that, and leaves every other site untouched: the
// structural sweep only runs when one of the known vendors is actually on the page.

// Presence of any of these means a wall vendor is running here.
const VENDOR_MARKERS = [
  '#admiral-initializer',
  '.tp-modal',
  '.tp-iframe-wrapper',
  '.tp-backdrop',
  '#inline-paywall',
  '[id*="paywall" i]',
  '[class*="paywall" i]',
  '.piano-truncate-content',
  '#zephr-container',
  '[id$="-zephr-container"]',
  '#digisubs-wrapper-large',
  '#digisubs-toggle',
  '#onetrust-consent-sdk',
  '[id^="sp_message_container_"]',
  '#didomi-host',
  '#bc-target-body'
];

// Any script from one of these hosts also counts as a vendor being present.
const VENDOR_HOSTS = /truescuba\.com|getadmiral\.com|tinypass\.com|piano\.io|sophi\.io|zephr\.com|blueconic\.net|privacy-mgmt\.com|privacy-center\.org|cookielaw\.org/i;

// Globals the vendors install on window.
const VENDOR_GLOBALS = [
  () => typeof window.admiral === 'function',
  () => typeof window.tinypass === 'object' && window.tinypass !== null,
  () => typeof window.tp === 'object' && window.tp !== null && 'container' in window.tp,
  () => typeof window.__duetZephrBackend !== 'undefined',
  () => typeof window.sophi === 'object' && window.sophi !== null
];

// Walls that can be deleted outright.
const REMOVE = [
  '[id*="admiral" i]',
  '[class*="admiral" i]',
  '.tp-modal',
  '.tp-iframe-wrapper',
  '.tp-backdrop',
  '#inline-paywall',
  '#zephr-container',
  '[id$="-zephr-container"]',
  '#zephr-outcome',
  '#digisubs-wrapper-large',
  '#digisubs-toggle',
  '[class*="digisubs"]'
];

// Piano truncates the article in the DOM and restores it on unlock. Drop the truncation.
const UNTRUNCATE = '.piano-truncate-content';
const UNLOCK_CLASSES = ['tp-modal-open', 'tp-article-modal-open'];

let vendorSeen = false;
let unlocked = false;
let scheduled = false;

function vendorOnPage() {
  if (vendorSeen) {
    return true;
  }
  if (VENDOR_MARKERS.some((sel) => document.querySelector(sel))) {
    vendorSeen = true;
  } else if (VENDOR_GLOBALS.some((test) => test())) {
    vendorSeen = true;
  } else if ([...document.scripts].some((s) => VENDOR_HOSTS.test(s.src || ''))) {
    vendorSeen = true;
  }
  return vendorSeen;
}

// Every vendor here locks scrolling with inline styles on html or body.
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
    for (const cls of UNLOCK_CLASSES) {
      el.classList.remove(cls);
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

function sweep(force) {
  if (!force && !vendorOnPage()) {
    return;
  }

  let cleared = false;

  for (const sel of REMOVE) {
    for (const el of document.querySelectorAll(sel)) {
      if (el === document.documentElement || el === document.body) {
        continue;
      }
      el.remove();
      cleared = true;
    }
  }

  for (const el of document.querySelectorAll(UNTRUNCATE)) {
    el.classList.remove(UNTRUNCATE.slice(1));
  }

  // Wall class names are often obfuscated, so find the wall by shape instead: a near-fullscreen
  // layer stacked above everything else. Only look when the page is actually scroll-locked.
  if (force || scrollLocked()) {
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
    sweep(false);
  }, 250);
}

// The toolbar button clears the current page even when no vendor was detected.
globalThis.__paywallBegoneClear = () => sweep(true);

sweep(false);
new MutationObserver(queueSweep).observe(document.documentElement, { childList: true, subtree: true });
document.addEventListener('DOMContentLoaded', queueSweep);
window.addEventListener('load', queueSweep);
