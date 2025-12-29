# Poke Browser Extension 🚀

An unofficial browser extension to easily push selected web text to your [Poke](https://poke.com/) account with smart formatting.

---

## ✨ Features
- **Selection Icon**: A sleek icon automatically appears when you highlight text on any webpage.
- **Smart Formatting**: Automatically combines the page title, URL, and your selected text into a well-formatted message.
- **Draggable UI**: The sending panel can be freely moved around so it never blocks your reading.
- **Security First**: Uses a self-hosted Cloudflare Worker proxy to ensure your API key remains private and the service is protected from unauthorized use.

## 🛠 Prerequisites
- **Google Chrome** or **Microsoft Edge** browser.
- A **[Cloudflare](https://dash.cloudflare.com/)** account (The Free tier is perfectly fine).
- A **[Poke](https://poke.com/)** account and your personal API Key.

## 📦 Step-by-Step Installation

### Step 1: Install the Extension
1.  **Download** this repository as a ZIP file and extract it, or use `git clone`.
2.  Open your browser and navigate to `chrome://extensions/`.
3.  Enable **"Developer mode"** using the toggle in the top right corner.
4.  Click **"Load unpacked"** and select the folder you just extracted.
5.  **Important**: Look at the Poke extension card and copy the **"ID"** (a 32-character string like `agkmlem...`). You will need this in the next step.

### Step 2: Deploy Your Cloudflare Worker Proxy
Since Poke's server has strict security policies, you need a small "proxy" to forward requests correctly.
1.  Log in to your [Cloudflare Dashboard](https://dash.cloudflare.com/).
2.  Navigate to **Workers & Pages** -> **Create application** -> **Create Worker**.
3.  Give it a name (e.g., `poke-proxy`) and click **Deploy**.
4.  Click **Edit Code**, delete all existing code, and paste the following:

```javascript
export default {
  async fetch(request, env, ctx) {
    // --- SECURITY CONFIGURATION ---
    // Replace with your actual Extension ID from chrome://extensions
    const ALLOWED_ORIGIN = 'chrome-extension://YOUR_EXTENSION_ID';
    
    const origin = request.headers.get('Origin');
    const isAllowed = origin === ALLOWED_ORIGIN;

    const corsHeaders = {
      'Access-Control-Allow-Origin': isAllowed ? origin : 'null',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    if (!isAllowed) {
      return new Response('Forbidden', { status: 403, headers: corsHeaders });
    }
    
    if (request.method !== 'POST') {
      return new Response('Method Not Allowed', { status: 405, headers: corsHeaders });
    }
    
    const apiRequestHeaders = new Headers();
    apiRequestHeaders.set('Authorization', request.headers.get('Authorization'));
    apiRequestHeaders.set('Content-Type', request.headers.get('Content-Type'));

    const apiResponse = await fetch('https://poke.com/api/v1/inbound-sms/webhook', {
      method: 'POST',
      headers: apiRequestHeaders,
      body: request.body,
    });

    const apiResponseBody = await apiResponse.text();
    const responseHeaders = new Headers();
    Object.entries(corsHeaders).forEach(([key, value]) => {
      responseHeaders.set(key, value);
    });
    const apiContentType = apiResponse.headers.get('Content-Type');
    if (apiContentType) responseHeaders.set('Content-Type', apiContentType);

    return new Response(apiResponseBody, { status: apiResponse.status, headers: responseHeaders });
  },
};
```
5.  **Crucial**: Replace `YOUR_EXTENSION_ID` on line 4 with the ID you copied in Step 1.
6.  Click **Deploy**. Copy the **Worker URL** (e.g., `https://poke-proxy.yourname.workers.dev`).

### Step 3: Connect Extension to Proxy
1.  In your local project folder, open `background.js`.
2.  Update the URL on line 6 with your new **Worker URL**.
3.  Go back to `chrome://extensions/` and click the **Reload** (circular arrow) icon on the Poke extension card.
4.  Click the Poke icon in your browser's toolbar, enter your **Poke API Key**, and click **Save Configuration**.

## 🔒 Privacy & Security
- **Direct Data Flow**: Your data only travels from your browser to *your* private Worker, and then to Poke. No third parties are involved.
- **Access Control**: Your Worker is locked to your specific Extension ID, preventing others from using your proxy.
- **Minimal Exposure**: Only the Page Title, URL, and the text you specifically select are transmitted.

---

# Poke 划词推送助手 🚀

一款非官方浏览器插件，助您将网页选中的文字一键智能格式化并推送到 [Poke](https://poke.com/) 账户。

---

## ✨ 功能特点
- **划词弹出**: 在任何网页选中文字，图标即刻自动浮现。
- **智能格式化**: 自动拼接“页面标题”、“页面链接”及“选中的内容”，无需手动整理。
- **自由拖拽**: 发送面板可在屏幕内随意移动，绝不遮挡原文阅读。
- **安全保障**: 采用自建 Cloudflare Worker 代理，确保 API Key 私密且防止代理被他人盗刷。

## 🛠 准备工作
- **Chrome** 或 **Edge** 浏览器。
- **[Cloudflare](https://dash.cloudflare.com/)** 账号（免费版即可满足需求）。
- **[Poke](https://poke.com/)** 账号及个人 API Key。

## 📦 分步安装教程

### 第一步：安装插件
1.  **下载** 本项目代码（下载 ZIP 并解压，或使用 `git clone`）。
2.  打开浏览器，进入插件管理页面 `chrome://extensions/`。
3.  开启右上角的 **“开发者模式”**。
4.  点击 **“加载已解压的扩展程序”**，选择刚才解压的文件夹。
5.  **关键步骤**：在 Poke 插件卡片上找到 **“ID”**（一串 32 位的字母，如 `agkmlem...`），**复制这个 ID**，下一步会用到。

### 第二步：部署 Cloudflare Worker 代理
由于 Poke 服务器的安全策略限制，需要一个微型代理来正确转发请求。
1.  登录 [Cloudflare 控制台](https://dash.cloudflare.com/)。
2.  依次点击 **Workers & Pages** -> **Create application** -> **Create Worker**。
3.  随便起个名字（如 `poke-proxy`），点击 **Deploy**。
4.  点击 **Edit Code**，删除原有所有内容，粘贴以下代码：

```javascript
export default {
  async fetch(request, env, ctx) {
    // --- 安全配置 ---
    // 请替换为您在 chrome://extensions 页面看到的实际插件 ID
    const ALLOWED_ORIGIN = 'chrome-extension://您的插件ID';
    
    const origin = request.headers.get('Origin');
    const isAllowed = origin === ALLOWED_ORIGIN;

    const corsHeaders = {
      'Access-Control-Allow-Origin': isAllowed ? origin : 'null',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    if (!isAllowed) {
      return new Response('Forbidden', { status: 403, headers: corsHeaders });
    }
    
    if (request.method !== 'POST') {
      return new Response('Method Not Allowed', { status: 405, headers: corsHeaders });
    }
    
    const apiRequestHeaders = new Headers();
    apiRequestHeaders.set('Authorization', request.headers.get('Authorization'));
    apiRequestHeaders.set('Content-Type', request.headers.get('Content-Type'));

    const apiResponse = await fetch('https://poke.com/api/v1/inbound-sms/webhook', {
      method: 'POST',
      headers: apiRequestHeaders,
      body: request.body,
    });

    const apiResponseBody = await apiResponse.text();
    const responseHeaders = new Headers();
    Object.entries(corsHeaders).forEach(([key, value]) => {
      responseHeaders.set(key, value);
    });
    const apiContentType = apiResponse.headers.get('Content-Type');
    if (apiContentType) responseHeaders.set('Content-Type', apiContentType);

    return new Response(apiResponseBody, { status: apiResponse.status, headers: responseHeaders });
  },
};
```
5.  **注意**：将第 4 行的 `您的插件ID` 替换为你第一步记录的插件 ID。
6.  点击 **Deploy**。复制生成的 **Worker 地址**（例如 `https://poke-proxy.yourname.workers.dev`）。

### 第三步：连接插件与代理
1.  在本地项目文件夹中，打开 `background.js`。
2.  将第 6 行的地址修改为你刚才生成的 **Worker 地址**。
3.  回到 `chrome://extensions/` 页面，点击 Poke 插件卡片上的 **“刷新”**（圆形箭头）图标。
4.  点击浏览器工具栏的插件图标，输入你的 **Poke API Key** 并点击 **保存配置**。

## 🔒 隐私与安全
- **数据直连**：数据仅在您的浏览器、您的私人 Worker 以及 Poke 官方服务器之间传输，不经过任何第三方。
- **权限锁定**：Worker 已配置来源检查，仅限您本人的插件 ID 调用，他人无法盗刷。
- **极简传输**：插件仅传输当前页面标题、链接以及您主动选中的文字内容。