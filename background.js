// Toolbar click clears the current page, including walls from vendors we do not know yet.

chrome.action.onClicked.addListener((tab) => {
  if (!tab.id) {
    return;
  }
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => globalThis.__paywallBegoneClear?.()
  });
});
