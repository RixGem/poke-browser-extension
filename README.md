# Poke Send-on-Select Helper

This is an unofficial browser extension designed to easily send any selected text from a webpage (especially articles and news) to the [Poke](https://poke.com/) service with a single click.

## ✨ Features

- **Icon on Text Selection**: Select any text on a webpage, and a Poke icon will appear next to it.
- **Smart Formatting**: Clicking the icon automatically formats the content by combining the page title, page URL, and your selected text.
- **Send to Poke**: Edit the content in the pop-up panel and then send it to your Poke service with one click.
- **Draggable Panel**: The sending panel can be freely dragged around the screen, allowing you to easily reference the original text while editing.

---

## 🔒 Privacy & Security

- **Data Transmission**: This extension sends the title and URL of the page you are currently browsing, along with the text you select, to the [Poke](https://poke.com/) service via your own Cloudflare Worker. This is necessary for the core functionality of formatting and sending the message.
- **API Key**: Your Poke API Key is stored locally in your browser's storage (`chrome.storage.local`) and is only sent to your own Cloudflare Worker.
- **Worker Security**: The updated Worker code includes a security check to ensure that only your extension can use it. You must configure your **Extension ID** in the Worker code to enable this protection.

---

## 🚀 Setup and Configuration Tutorial

Due to a bug in the Poke server, this extension cannot communicate with it directly. It requires a Cloudflare Worker to act as a proxy to forward requests. Therefore, the installation process is divided into three main parts: **Installing the Extension**, **Deploying the Worker Proxy**, and **Final Configuration**.

### Part 1: Installing the Extension

1.  **Download the Code**
    - Download the code from this GitHub repository to your local machine.

2.  **Install the Extension**
    - Open Chrome or Edge browser, type `chrome://extensions` in the address bar, and press Enter.
    - Turn on the **"Developer mode"** switch in the upper right corner.
    - Click the **"Load unpacked"** button in the upper left corner.
    - In the file selection dialog that appears, select the entire folder where this project's code is located.

3.  **Get Your Extension ID**
    - Once installed, you will see an **"ID"** (a string of 32 random characters like `ocmheio...`) on the extension's card in the `chrome://extensions` page. **Copy this ID**.

### Part 2: Deploying the Cloudflare Worker Proxy

1.  **Login/Register at Cloudflare**
    - Go to the [Cloudflare official website](https://dash.cloudflare.com/login) and log in.

2.  **Create a Worker**
    - Click on **Workers & Pages** -> **Create application** -> **Create Worker**.
    - Customize a name (e.g., `poke-proxy`) and click **Deploy**.

3.  **Deploy the Proxy Code**
    - Click **Edit code**.
    - **Delete** all the default code and **copy and paste** the following code:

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
        const apiStatus = apiResponse.status;
        const apiContentType = apiResponse.headers.get('Content-Type');

        const responseHeaders = new Headers();
        Object.entries(corsHeaders).forEach(([key, value]) => {
          responseHeaders.set(key, value);
        });
        if (apiContentType) {
          responseHeaders.set('Content-Type', apiContentType);
        }

        return new Response(apiResponseBody, {
          status: apiStatus,
          headers: responseHeaders,
        });
      },
    };
    ```
    - **Crucial**: Replace `YOUR_EXTENSION_ID` on line 4 with the ID you copied in Part 1.

4.  **Get Your Worker Address**
    - Click **Deploy**.
    - Copy the Worker URL (e.g., `https://poke-proxy.yourname.workers.dev`).

### Part 3: Final Configuration

1.  **Configure the Worker Address in Extension**
    - In the code directory, open `background.js`.
    - Replace the URL on line 6 with your **Worker address**.

2.  **Update Extension**
    - Go back to `chrome://extensions` and click the **Reload** (circular arrow) icon on the Poke extension card.

3.  **Configure API Key**
    - Click the Poke extension icon in the toolbar, enter your Poke API Key, and click **Save**.

---
<br>

# Poke 划词推送助手

这是一个非官方的浏览器扩展，旨在方便地将网页上的任何文本（特别是文章、资讯）通过划词选择，一键推送到 [Poke](https://poke.com/) 服务。

## ✨ 功能

- **划词弹出图标**：在网页上用鼠标选中任意文字，旁边会浮出一个 Poke 图标。
- **智能格式化**：点击图标，会自动将“页面标题”、“页面链接”和“您选中的文字”拼接成格式化的内容。
- **发送到 Poke**：在弹出的面板中，可以编辑修改内容，然后一键发送到您的 Poke 服务。
- **可拖拽面板**：发送面板可以在屏幕上自由拖拽，方便您对照网页原文进行编辑。

---

## 🔒 隐私与安全说明

- **数据传输**：本插件会将您正在浏览的页面标题、URL 以及您选中的文字，通过您自建的 Cloudflare Worker 发送给 [Poke](https://poke.com/) 服务。这是实现核心功能所必需的。
- **API Key**：您的 Poke API Key 存储在浏览器本地 (`chrome.storage.local`)，且仅会发送给您自己的 Cloudflare Worker。
- **Worker 安全性**：更新后的 Worker 代码包含了来源检查，确保只有您自己的插件可以使用该代理。您需要在 Worker 代码中配置 **插件 ID** 才能启用此保护。

---

## 🚀 安装与配置教程

由于 Poke 服务器的一个 Bug，本插件无法直接与其通信，需要通过一个 Cloudflare Worker 作为代理。安装过程分为三部分：**安装插件**、**部署 Worker 代理** 以及 **最终配置**。

### 第一部分：安装插件

1.  **下载代码**
    - 将本仓库代码下载到本地。

2.  **安装插件**
    - 打开浏览器，进入 `chrome://extensions`。
    - 开启右侧的 **“开发者模式”**。
    - 点击 **“加载已解压的扩展程序”**，选择本项目文件夹。

3.  **获取插件 ID**
    - 安装后，在插件卡片上可以看到一个 **“ID”**（一串 32 位的随机字母）。**复制这个 ID**。

### 第二部分：部署 Cloudflare Worker 代理

1.  **创建 Worker**
    - 登录 Cloudflare，进入 **Workers & Pages** -> **Create application** -> **Create Worker**。

2.  **部署代码**
    - 点击 **Edit code**，清空原有内容，粘贴以下代码：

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
        const apiStatus = apiResponse.status;
        const apiContentType = apiResponse.headers.get('Content-Type');

        const responseHeaders = new Headers();
        Object.entries(corsHeaders).forEach(([key, value]) => {
          responseHeaders.set(key, value);
        });
        if (apiContentType) {
          responseHeaders.set('Content-Type', apiContentType);
        }

        return new Response(apiResponseBody, {
          status: apiStatus,
          headers: responseHeaders,
        });
      },
    };
    ```
    - **注意**：将第 4 行的 `您的插件ID` 替换为第一部分中复制的 ID。

3.  **发布并获取地址**
    - 点击 **Deploy**，复制生成的 Worker URL。

### 第三部分：最终配置

1.  **在插件中配置地址**
    - 打开本地代码文件夹中的 `background.js`。
    - 将第 6 行的 URL 替换为您的 **Worker 地址**。

2.  **刷新插件**
    - 在 `chrome://extensions` 页面，点击 Poke 插件卡片上的 **刷新** 图标。

3.  **设置 API Key**
    - 点击浏览器工具栏的插件图标，输入 API Key 并保存。
