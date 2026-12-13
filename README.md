# Paywall Begone

A Chrome/Brave extension that removes Admiral ad-block-checker walls and unlocks page scroll.

Admiral is the vendor Sinclair stations such as KUTV load after the article renders. The article is already in the page when the wall appears, so the fix is to stop the vendor script from loading and to clear any wall that still lands.

## Install

1. Open `brave://extensions` in Brave.
2. Turn on Developer mode.
3. Click Load unpacked and pick this folder.
4. Reload the page.

No userscript manager needed.

## What it does

- Blocks every request to Admiral's CDN hosts `truescuba.com` and `getadmiral.com`, so the checker never initializes.
- On pages carrying Admiral's initializer only, deletes any element whose id or class contains `admiral`.
- On those same pages, when scroll is locked, deletes the near-fullscreen fixed layer stacked above everything else and restores scrolling. Admiral's wall class names are obfuscated, so it is found by shape, not by name.
- Leaves every other site alone.

## Adding another vendor

Append a rule to `rules.json` with the vendor's host, or add a selector to `NAMED` in `content.js`. Reload the extension after editing.

## No-install fallback

Paste this as a bookmarklet while a wall is up:

```js
javascript:(()=>{const vw=innerWidth,vh=innerHeight;for(const e of document.querySelectorAll('body *')){const s=getComputedStyle(e),r=e.getBoundingClientRect();if((parseInt(s.zIndex)||0)>1000&&(s.position==='fixed'||s.position==='absolute')&&r.width>vw*.8&&r.height>vh*.4)e.remove()}for(const e of[document.documentElement,document.body]){e.style.removeProperty('overflow');e.style.removeProperty('position')}const st=document.createElement('style');st.textContent='html,body{overflow:auto!important;position:static!important}';document.head.append(st)})()
```
