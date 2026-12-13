# Paywall Begone

A Chrome and Brave extension that clears paywall and ad-block walls on news sites and unlocks page scroll.

Walls that punish ad blocking, meter articles, or gate the text behind an overlay are usually drawn after the article is already in the page. This removes the overlay, restores the text, and unlocks scrolling.

## Install

1. Open `brave://extensions` or `chrome://extensions`.
2. Turn on Developer mode.
3. Click Load unpacked and pick this folder.
4. Reload the page.

Clicking the toolbar button clears the current page even when no known vendor is detected, which covers sites not listed below.

## What it does

- Blocks the vendors whose scripts are safe to block: Admiral, Piano, and Sophi.
- On any page carrying a wall vendor, deletes the wall elements by name, restores Piano's truncated article text, and removes the modal-open classes.
- When scroll is locked on such a page, deletes the near-fullscreen fixed layer stacked above everything else. Wall class names are often obfuscated, so the layer is found by shape.
- Leaves every other page untouched.

## Vendors covered

| Vendor | How it is cleared | Notes |
| --- | --- | --- |
| Admiral | Network block plus DOM removal | Sinclair stations such as KUTV. Its wall punishes ad blocking. |
| Piano / Tinypass | Network block plus DOM removal and untruncation | Some sites serve it from their own domain, so DOM removal carries the load. |
| Sophi Demeter | Network block plus DOM removal | Registration walls. |
| Zephr | DOM removal only | Blocking its host can break sites that gate on the server. |
| OneTrust, Sourcepoint, Didomi, BlueConic | Structural removal only | Consent vendors. Their hosts stay unblocked because sites read consent state from them. |

## Known limits

- Boston Globe and CNBC Pro cut the article server-side. The overlay goes away, but the missing text was never sent.
- Sites that hard-paywall at the CDN return a short article to begin with. Nothing client-side can restore it.

## No-install fallback

Paste this as a bookmarklet while a wall is up:

```js
javascript:(()=>{const vw=innerWidth,vh=innerHeight;for(const e of document.querySelectorAll('body *')){const s=getComputedStyle(e),r=e.getBoundingClientRect();if((parseInt(s.zIndex)||0)>1000&&(s.position==='fixed'||s.position==='absolute')&&r.width>vw*.8&&r.height>vh*.4)e.remove()}for(const e of[document.documentElement,document.body]){e.style.removeProperty('overflow');e.style.removeProperty('position')}const st=document.createElement('style');st.textContent='html,body{overflow:auto!important;position:static!important}';document.head.append(st)})()
```

## License

MIT. See LICENSE.
