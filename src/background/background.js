chrome.runtime.onInstalled.addListener(() => {
  console.info("AI Conversation Export installed");
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "download-export" && message?.type !== "DOWNLOAD_FILE") {
    return false;
  }

  const dataUrl = message.dataUrl || `data:${message.mimeType};base64,${base64Encode(message.content)}`;
  chrome.downloads.download(
    {
      url: dataUrl,
      filename: message.filename,
      saveAs: false
    },
    (downloadId) => {
      if (chrome.runtime.lastError) {
        sendResponse({ ok: false, error: chrome.runtime.lastError.message });
        return;
      }
      sendResponse({ ok: true, downloadId });
    }
  );

  return true;
});

function base64Encode(value) {
  const bytes = new TextEncoder().encode(String(value));
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}
