// ==================================================
// 1. 初始化宿主环境 (Shadow DOM)
// ==================================================
const host = document.createElement('div');
host.id = 'poke-extension-root';
// 设置宿主容器样式：覆盖全屏但不可点击（穿透），确保 z-index 最高
Object.assign(host.style, {
  position: 'fixed',
  top: '0', left: '0',
  zIndex: '2147483647',
  pointerEvents: 'none'
});
document.body.appendChild(host);

const shadow = host.attachShadow({ mode: 'closed' });

// ==================================================
// 2. 注入样式 (完全隔离，不影响原网页)
// ==================================================
const style = document.createElement('style');
style.textContent = `
  /* 全局重置 */
  * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }

  /* 浮动图标 (Interaction Logo 风格) */
  #float-icon {
    position: absolute;
    display: none; /* 默认隐藏 */
    width: 38px; height: 38px;
    background: #ffffff;
    border-radius: 10px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    border: 1px solid rgba(0,0,0,0.05);
    align-items: center; justify-content: center;
    cursor: pointer;
    pointer-events: auto; /* 开启点击 */
    transition: transform 0.2s, opacity 0.2s;
    z-index: 10;
  }
  #float-icon:hover { transform: translateY(-2px) scale(1.05); box-shadow: 0 6px 16px rgba(0,0,0,0.2); }
  
  /* Logo 图片 */
  #float-icon img { width: 22px; height: 22px; opacity: 0.9; }

  /* 聊天面板 */
  #panel {
    position: fixed;
    top: 20px; right: 20px;
    width: 320px;
    background: #fff;
    border-radius: 12px;
    box-shadow: 0 12px 40px rgba(0,0,0,0.25);
    display: none; /* 默认隐藏 */
    flex-direction: column;
    overflow: hidden;
    pointer-events: auto;
    animation: slideIn 0.2s ease-out;
    border: 1px solid rgba(0,0,0,0.1);
  }

  @keyframes slideIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }

  /* 顶部标题栏 (可拖拽) */
  .header {
    padding: 12px 16px;
    background: #fff;
    border-bottom: 1px solid #f0f0f0;
    display: flex; justify-content: space-between; align-items: center;
    cursor: move; user-select: none;
  }
  .header strong { font-size: 14px; font-weight: 700; color: #000; }
  .close-btn { font-size: 20px; color: #ccc; cursor: pointer; line-height: 1; }
  .close-btn:hover { color: #000; }

  /* 内容区域 */
  .body { padding: 16px; background: #fff; }
  
  textarea {
    width: 100%; height: 110px;
    padding: 12px;
    margin-bottom: 12px;
    border: 1px solid #e0e0e0; border-radius: 8px;
    background: #f9f9f9;
    font-size: 14px; line-height: 1.5; color: #333;
    resize: vertical;
    transition: border 0.2s, background 0.2s;
  }
  textarea:focus { outline: none; border-color: #000; background: #fff; }

  /* 底部按钮 */
  .actions { display: flex; justify-content: flex-end; gap: 10px; }
  
  button {
    padding: 8px 16px;
    border-radius: 6px; border: none;
    font-size: 13px; font-weight: 600; cursor: pointer;
    transition: all 0.2s;
  }
  .btn-clear { background: transparent; color: #888; }
  .btn-clear:hover { color: #333; background: #f5f5f5; }
  
  .btn-send { background: #000; color: #fff; }
  .btn-send:hover { background: #333; transform: translateY(-1px); }
  .btn-send:disabled { background: #ccc; cursor: not-allowed; transform: none; }

  /* 状态条 */
  #status { margin-top: 8px; font-size: 12px; text-align: center; min-height: 18px; }
  .success { color: #00b84c; font-weight: 500; }
  .error { color: #ff3b30; }
`;
shadow.appendChild(style);

// ==================================================
// 3. 构建 HTML 结构
// ==================================================
const logoUrl = chrome.runtime.getURL('logo.svg');

const container = document.createElement('div');

// --- 悬浮图标 ---
const floatIconDiv = document.createElement('div');
floatIconDiv.id = 'float-icon';
const floatImg = document.createElement('img');
floatImg.src = logoUrl;
floatImg.draggable = false;
floatIconDiv.appendChild(floatImg);
container.appendChild(floatIconDiv);

// --- 主面板 ---
const panelDiv = document.createElement('div');
panelDiv.id = 'panel';

// 顶部标题栏
const headerDiv = document.createElement('div');
headerDiv.className = 'header';
headerDiv.id = 'drag-area';

const strongTitle = document.createElement('strong');
strongTitle.textContent = 'Send to Poke';
headerDiv.appendChild(strongTitle);

const closeSpan = document.createElement('span');
closeSpan.className = 'close-btn';
closeSpan.textContent = '×';
headerDiv.appendChild(closeSpan);

panelDiv.appendChild(headerDiv);

// 内容区域
const bodyDiv = document.createElement('div');
bodyDiv.className = 'body';

const textarea = document.createElement('textarea');
textarea.id = 'msg-input';
textarea.placeholder = '输入消息...';
bodyDiv.appendChild(textarea);

const actionsDiv = document.createElement('div');
actionsDiv.className = 'actions';

const btnClearEl = document.createElement('button');
btnClearEl.className = 'btn-clear';
btnClearEl.id = 'btn-clear';
btnClearEl.textContent = '清空';
actionsDiv.appendChild(btnClearEl);

const btnSendEl = document.createElement('button');
btnSendEl.className = 'btn-send';
btnSendEl.id = 'btn-send';
btnSendEl.textContent = '发送';
actionsDiv.appendChild(btnSendEl);

bodyDiv.appendChild(actionsDiv);

const statusDivEl = document.createElement('div');
statusDivEl.id = 'status';
bodyDiv.appendChild(statusDivEl);

panelDiv.appendChild(bodyDiv);
container.appendChild(panelDiv);

shadow.appendChild(container);

// ==================================================
// 4. 逻辑交互部分
// ==================================================
const floatIcon = shadow.getElementById('float-icon');
const panel = shadow.getElementById('panel');
const msgInput = shadow.getElementById('msg-input');
const btnSend = shadow.getElementById('btn-send');
const btnClear = shadow.getElementById('btn-clear');
const closeBtn = shadow.querySelector('.close-btn');
const dragArea = shadow.getElementById('drag-area');
const statusDiv = shadow.getElementById('status');
chrome.storage.local.get(['panelPos'], (res) => {
  const pos = res.panelPos;
  if (pos && typeof pos.left === 'number' && typeof pos.top === 'number') {
    panel.style.left = pos.left + 'px';
    panel.style.top = pos.top + 'px';
    panel.style.right = 'auto';
  }
});

let selectedText = "";

// [划词检测]
document.addEventListener('mouseup', (e) => {
  setTimeout(() => {
    // 如果点击的是插件内部，则忽略
    if (host.contains(e.target)) return;

    const selection = window.getSelection();
    const text = selection ? selection.toString().trim() : "";

    if (text.length > 0 && selection && selection.rangeCount > 0) {
      selectedText = text;
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();

      // 计算图标位置：在选区右下角
      floatIcon.style.top = (rect.bottom + 10) + 'px';
      floatIcon.style.left = (rect.right + 5) + 'px';
      floatIcon.style.display = 'flex';
    } else {
      floatIcon.style.display = 'none';
    }
  }, 10);
});

// [点击图标]
floatIcon.addEventListener('click', (e) => {
  e.stopPropagation(); // 防止触发 document 点击
  floatIcon.style.display = 'none';
  panel.style.display = 'flex';

  // 自动填入格式化内容
  const title = document.title;
  const url = window.location.href;
  msgInput.value = `【${title}】\n${url}\n\n> ${selectedText}`;
  msgInput.focus();
});

// [关闭面板]
closeBtn.addEventListener('click', () => panel.style.display = 'none');

// [清空内容]
btnClear.addEventListener('click', () => {
  msgInput.value = '';
  msgInput.focus();
});

// [拖拽功能]
let isDragging = false;
let startX, startY, initialLeft, initialTop;

dragArea.addEventListener('mousedown', (e) => {
  isDragging = true;
  dragArea.style.cursor = 'grabbing';
  
  const rect = panel.getBoundingClientRect();
  // 记录鼠标点击位置与面板左上角的偏移量
  startX = e.clientX;
  startY = e.clientY;
  initialLeft = rect.left;
  initialTop = rect.top;
});

document.addEventListener('mousemove', (e) => {
  if (!isDragging) return;
  e.preventDefault();
  
  const dx = e.clientX - startX;
  const dy = e.clientY - startY;
  
  panel.style.left = (initialLeft + dx) + 'px';
  panel.style.top = (initialTop + dy) + 'px';
  panel.style.right = 'auto'; // 必须清除默认的 right 定位
});

document.addEventListener('mouseup', () => {
  if (!isDragging) {
    dragArea.style.cursor = 'move';
    return;
  }
  isDragging = false;
  dragArea.style.cursor = 'move';
  const rect = panel.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const w = rect.width;
  const h = rect.height;
  let left = Math.max(0, Math.min(rect.left, vw - w));
  let top = Math.max(0, Math.min(rect.top, vh - h));
  panel.style.left = left + 'px';
  panel.style.top = top + 'px';
  panel.style.right = 'auto';
  chrome.storage.local.set({ panelPos: { left, top } });
});

// [发送 API 请求]
btnSend.addEventListener('click', async () => {
  const message = msgInput.value.trim();
  if (!message) return;

  chrome.storage.local.get(['pokeApiKey'], (res) => {
    const apiKey = res.pokeApiKey;

    if (!apiKey) {
      statusDiv.textContent = '请先在插件设置页输入 Key';
      statusDiv.className = 'error';
      return;
    }

    btnSend.disabled = true;
    btnSend.innerText = "发送中...";
    statusDiv.textContent = "";
    statusDiv.className = "";

    chrome.runtime.sendMessage({ type: 'SEND_TO_POKE', payload: { message, apiKey } }, (resp) => {
      // First, check if the extension context is still valid.
      if (chrome.runtime.lastError) {
        // This error happens if the extension is reloaded while this content script is still running.
        // We can safely ignore it.
        console.log('Poke extension context invalidated. Ignoring response.');
        return;
      }

      if (!resp) {
        statusDiv.textContent = '❌ 网络连接错误';
        statusDiv.className = 'error';
      } else if (resp.ok) {
        statusDiv.textContent = '✅ 发送成功!';
        statusDiv.className = 'success';
        setTimeout(() => {
          panel.style.display = 'none';
          statusDiv.textContent = "";
          statusDiv.className = "";
        }, 1500);
      } else {
        let msg = 'API Error';
        if (resp.status === 401) msg = 'Key 无效或已过期';
        else if (resp.status === 403) msg = '无权限';
        else if (resp.status === 429) msg = '请求过于频繁';
        else if (resp.status >= 500) msg = '服务端异常';
        else if (resp.data && resp.data.message) msg = resp.data.message;
        statusDiv.textContent = `❌ 失败: ${msg}`;
        statusDiv.className = 'error';
      }
      btnSend.disabled = false;
      btnSend.innerText = "发送";
    });
  });
});