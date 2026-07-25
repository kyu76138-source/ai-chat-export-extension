const statusElement = document.querySelector("#status");
const formatElement = document.querySelector("#format");
const exportButton = document.querySelector("#export");
const refreshButton = document.querySelector("#refresh");

refreshButton.addEventListener("click", loadConversation);
exportButton.addEventListener("click", exportCurrentConversation);

loadConversation();

async function loadConversation() {
  setStatus("正在检测页面...");
  exportButton.disabled = true;

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) {
      throw new Error("No active tab found");
    }
    const response = await chrome.tabs.sendMessage(tab.id, { type: "GET_PAGE_STATUS" });
    if (!response?.ok) {
      throw new Error("请在支持的 AI 对话页面中使用。");
    }
    setStatus("已识别支持的 AI 对话页面。");
    exportButton.disabled = false;
  } catch (error) {
    setStatus(error instanceof Error ? error.message : String(error));
  }
}

async function exportCurrentConversation() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) throw new Error("未识别到当前标签页。");
    const response = await chrome.tabs.sendMessage(tab.id, { type: "EXPORT_CURRENT_CONVERSATION", format: formatElement.value });
    if (!response?.ok) {
      throw new Error(response?.error || "导出失败。");
    }
    setStatus("已开始下载。");
  } catch (error) {
    setStatus(error instanceof Error ? error.message : String(error));
  }
}

function setStatus(message) {
  statusElement.textContent = message;
}
