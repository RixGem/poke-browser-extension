# Poke Send-on-Select Helper

This is an unofficial browser extension designed to easily send any selected text from a webpage (especially articles and news) to the [Poke](https://poke.com/) service with a single click.

## ✨ Features

- **Icon on Text Selection**: Select any text on a webpage, and a Poke icon will appear next to it.
- **Smart Formatting**: Clicking the icon automatically formats the content by combining the page title, page URL, and your selected text.
- **Send to Poke**: Edit the content in the pop-up panel and then send it to your Poke service with one click.
- **Draggable Panel**: The sending panel can be freely dragged around the screen, allowing you to easily reference the original text while editing.

---

## 🚀 Setup and Configuration Tutorial

Due to a bug in the Poke server, this extension cannot communicate with it directly. It requires a Cloudflare Worker to act as a proxy to forward requests. Therefore, the installation process is divided into two main parts: **Deploying the Worker Proxy** and **Installing and Configuring the Extension**.

### Part 1: Deploying the Cloudflare Worker Proxy

1.  **Login/Register at Cloudflare**
    - Go to the [Cloudflare official website](https://dash.cloudflare.com/login) and log in. If you don't have an account, you can register for free.

2.  **Create a Worker**
    - After logging in, click on **Workers & Pages** in the left-hand menu.
    - Click **Create application** -> **Create Worker**.
    - Customize a name for your Worker (e.g., `poke-proxy`) and then click **Deploy**.

3.  **Deploy the Proxy Code**
    - After successful deployment, click **Edit code**.
    - **Delete** all the default code in the editor, and then **copy and paste** the entire proxy code below into it:

    ```javascript
    // Cloudflare Worker for Poke Proxy
    export default {
      async fetch(request, env, ctx) {
        const corsHeaders = {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Authorization, Content-Type',
        };

        if (request.method === 'OPTIONS') {
          return new Response(null, { headers: corsHeaders });
        }
        if (request.method !== 'POST') {
          return new Response('Method Not Allowed', { status: 405 });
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

4.  **Get Your Worker Address**
    - Click the **Deploy** button in the upper right corner to publish your code.
    - Return to the Worker's overview page. You will see an address in the format `https://YOUR_WORKER_NAME.YOUR_SUBDOMAIN.workers.dev`. **Copy this address** for the next step.

### Part 2: Installing and Configuring the Extension

1.  **Download the Code**
    - Download the code from this GitHub repository to your local machine.

2.  **Configure the Worker Address**
    - In the code directory, find the `background.js` file.
    - Open it and replace the `fetch` request address on line 6 with your own **Worker address** that you copied in the previous step.

    ```javascript
    // background.js - Line 6
    const r = await fetch('https://YOUR_WORKER_SUBDOMAIN.workers.dev', { 
      // ...
    });
    ```

3.  **Install the Extension**
    - Open Chrome or Edge browser, type `chrome://extensions` in the address bar, and press Enter.
    - Turn on the **"Developer mode"** switch in the upper right corner.
    - Click the **"Load unpacked"** button in the upper left corner.
    - In the file selection dialog that appears, select the entire folder where this project's code is located.

4.  **Configure the API Key**
    - After the extension is successfully installed, click the Poke extension icon in the browser's toolbar.
    - In the settings page that pops up, enter your own Poke API Key.
    - Click **"Save Configuration"**.

That's it! All configurations are now complete. You can now go to any webpage to try out the select-and-send feature.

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

## 🚀 安装与配置教程

由于 Poke 服务器的一个 Bug，本插件无法直接与其通信，需要通过一个 Cloudflare Worker 作为代理来转发请求。因此，安装过程分为两大部分：**部署 Worker 代理** 和 **安装配置插件**。

### 第一部分：部署 Cloudflare Worker 代理

1.  **登录/注册 Cloudflare**
    - 前往 [Cloudflare 官网](https://dash.cloudflare.com/login) 并登录。如果没有账号，可以免费注册一个。

2.  **创建 Worker**
    - 登录后，在左侧菜单点击 **Workers & Pages**。
    - 点击 **Create application** -> **Create Worker**。
    - 自定义一个 Worker 名称（例如 `poke-proxy`），然后点击 **Deploy**。

3.  **部署代理代码**
    - 部署成功后，点击 **Edit code**。
    - **删除**编辑器里所有的默认代码，然后将下面的代理代码**完整地**复制粘贴进去：

    ```javascript
    // Cloudflare Worker for Poke Proxy
    export default {
      async fetch(request, env, ctx) {
        const corsHeaders = {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Authorization, Content-Type',
        };

        if (request.method === 'OPTIONS') {
          return new Response(null, { headers: corsHeaders });
        }
        if (request.method !== 'POST') {
          return new Response('Method Not Allowed', { status: 405 });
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

4.  **获取您的 Worker 地址**
    - 点击右上角的 **Deploy** 按钮来发布您的代码。
    - 返回 Worker 的概览页面，您会看到一个格式为 `https://YOUR_WORKER_NAME.YOUR_SUBDOMAIN.workers.dev` 的地址。**复制这个地址**，下一步会用到。

### 第二部分：安装与配置插件

1.  **下载代码**
    - 将本 GitHub 仓库的代码下载到您的本地。

2.  **配置 Worker 地址**
    - 在代码目录中，找到 `background.js` 文件。
    - 打开它，将第 6 行的 `fetch` 请求地址替换为您上一步复制的、您自己的 **Worker 地址**。

    ```javascript
    // background.js - 第 6 行
    const r = await fetch('https://YOUR_WORKER_SUBDOMAIN.workers.dev', { 
      // ...
    });
    ```

3.  **安装插件**
    - 打开 Chrome 或 Edge 浏览器，地址栏输入 `chrome://extensions` 并回车。
    - 打开右上角的 **“开发者模式”** 开关。
    - 点击左上角的 **“加载已解压的扩展程序”** 按钮。
    - 在弹出的文件选择框中，选择本项目代码所在的整个文件夹。

4.  **配置 API Key**
    - 插件安装成功后，点击浏览器右上角工具栏里的 Poke 插件图标。
    - 在弹出的设置页面中，输入您自己的 Poke API Key。
    - 点击 **“保存配置”**。

至此，所有配置全部完成！现在您可以去任意网页划词试用啦。