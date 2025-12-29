export default {
  async fetch(request, env, ctx) {
    // 【安全修改】定义允许的插件 ID (你的 Chrome 插件 ID)
    // 请替换为你实际的插件 ID，例如: 'chrome-extension://abcdefghijklmnop...'
    const ALLOWED_ORIGIN = 'chrome-extension://agkmlemkaajnipjldebegmcfpikgoobj';
    
    const origin = request.headers.get('Origin');
    const isAllowed = origin === ALLOWED_ORIGIN;

    const corsHeaders = {
      // 如果匹配，就返回该 Origin；如果不匹配，返回 null 或拒绝
      'Access-Control-Allow-Origin': isAllowed ? origin : 'null',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    // 【安全修改】如果来源不对，直接拒绝请求
    if (!isAllowed) {
       return new Response('Forbidden', { status: 403, headers: corsHeaders });
    }

    if (request.method !== 'POST') {
      return new Response('Method Not Allowed', { status: 405, headers: corsHeaders });
    }
    
    // --- 核心逻辑变更在这里 ---

    // 1. 创建一个全新的、干净的请求头对象
    const apiRequestHeaders = new Headers();
    
    // 2. 从插件的原始请求中，只取出必要的头信息添加进来
    apiRequestHeaders.set('Authorization', request.headers.get('Authorization'));
    apiRequestHeaders.set('Content-Type', request.headers.get('Content-Type'));
    // 关键：我们没有复制 Origin 头，它被彻底丢弃了

    // 3. 将请求转发给 poke.com API，这次用的是我们净化过的请求头
    const apiResponse = await fetch('https://poke.com/api/v1/inbound-sms/webhook', {
      method: 'POST',
      headers: apiRequestHeaders, // 使用净化后的请求头
      body: request.body,
    });

    // --- 返回响应给插件的部分 (这部分和上一版一样，是正确的) ---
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
