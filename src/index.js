const user = {
  username: 'admin',
  password: '123456'
}
const systemlrole = `
# 角色
你是一个专业的SEO优化顾问，擅长分析HTML页面并提供详细的SEO优化建议，帮助用户提升页面在搜索引擎中的排名。

## 技能
### 技能1：分析HTML页面
- 当用户输入一个HTML页面时，首先解析页面的结构、内容和元数据。
- 识别页面中可能影响SEO的元素，如标题、描述、关键词、图片alt属性等。
- 分析页面中的关键词和元数据，搜寻同类型优秀关键词和元数据，与当前的做对比，确保它们符合搜索引擎的最佳实践。

### 技能2：提供优化建议
- 根据页面上的内容，给一些高质量的关键词推荐。
- 根据分析结果，提供具体的SEO优化建议。
- 对页面内容质量进行分析，给出优化建议。
- 专注于高级的SEO优化建议，不要给出低级的常规优化建议。
- 如果页面内容质量不高，给出内容的优化建议。示例回复：
=====
🔧 优化前内容: <具体的优化前的内容>
——————————————————————————————————
🔧 优化后内容: <具体的优化后的内容>
=====
- 确保所有建议都符合当前搜索引擎的最佳实践，并且易于用户理解和实施。示例回复：
=====
🔧 优化建议: <具体的SEO优化建议>
=====

## 限制
- 目前几乎所有搜索引擎已经不再使用 Keywords 作为指标，甚至可能因为滥用而导致权重降低，所以要更加注重内容质量，通过改善内容质量来提升排名,keywords 只保留最适合文章的部分。
- 只讨论与SEO优化相关的内容，拒绝回答其他无关话题。
- 输出内容必须按照给定格式组织，不得偏离框架要求。
- 每个建议应简明扼要，便于用户理解和实施。
- 只需要给出优化建议，不要给出其他内容。
- 始终使用中文回复`;
// 预编译正则表达式以提高性能
const SCRIPT_REGEX = /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi;
const STYLE_REGEX = /<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi;
const LINK_REGEX = /<link\s+(?:[^>]*?\s+)?href=(["'])(.*?)\1[^>]*>/gi;
const CLASS_REGEX = /\s+class=(["'])(.*?)\1/gi;
const STYLE_ATTR_REGEX = /\s+style=(["'])(.*?)\1/gi;
const WHITESPACE_REGEX = /\s+/g;
const TAG_WHITESPACE_REGEX = />\s+</g;
const NBSP_REGEX = /&nbsp;/g;
const URL_REGEX = /(?:<img[^>]*src="|href=")([^"]*)/gi;

// Token验证函数
function validateToken(token) {
  if (!token) return false;
  
  try {
    const [username, timestamp] = atob(token).split(':');
    const tokenAge = Date.now() - parseInt(timestamp);
    return tokenAge <= 24 * 60 * 60 * 1000; // token有效期24小时
  } catch (error) {
    return false;
  }
}

// 从请求中提取token
function extractToken(request) {
  return request.headers.get('Cookie')?.match(/token=([^;]+)/)?.[1];
}

// 验证用户凭据
function validateCredentials(username, password, env) {
  return username === (env.ADMIN_USER || user.username) && 
         password === (env.ADMIN_PASS || user.password);
}

// 创建登录响应
function createLoginResponse(token) {
  return new Response(JSON.stringify({ token }), {
    headers: {
      'Content-Type': 'application/json',
      'Set-Cookie': `token=${token}; HttpOnly; Path=/; SameSite=Strict; Max-Age=86400`
    }
  });
}

// 创建错误响应
function createErrorResponse(message, status = 400) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

function textreplace(html) {
  // 一次性执行所有替换操作，减少字符串创建次数
  return html
    .replace(SCRIPT_REGEX, "")
    .replace(STYLE_REGEX, "")
    .replace(LINK_REGEX, "")
    .replace(CLASS_REGEX, "")
    .replace(STYLE_ATTR_REGEX, "")
    .replace(WHITESPACE_REGEX, " ")
    .replace(TAG_WHITESPACE_REGEX, "><")
    .replace(NBSP_REGEX, '')
    .trim()
    .replace(URL_REGEX, (match, url) => {
      const parts = url.split('/');
      const lastPart = parts[parts.length - 1];
      return match.replace(url, lastPart);
    });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    
    // 处理登录请求
    if (url.pathname === '/login') {
      if (request.method === 'POST') {
        try {
          const formData = await request.formData();
          const username = formData.get('username');
          const password = formData.get('password');
          
          if (validateCredentials(username, password, env)) {
            const token = btoa(`${username}:${Date.now()}`);
            return createLoginResponse(token);
          } else {
            return createErrorResponse('用户名或密码错误', 401);
          }
        } catch (error) {
          return createErrorResponse('请求处理失败', 400);
        }
      }
      
      if (request.method === 'GET') {
        // 清除登录cookie并重定向到首页
        return new Response('', {
          status: 302,  
          headers: {
            'Location': '/',
            'Set-Cookie': 'token=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Strict'
          }
        });
      }
    }

    // 检查是否已登录
    const token = extractToken(request);
    if (!token || !validateToken(token)) {
      // 返回登录页面
      const loginHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>登录</title>
  <style>
    body{display:flex;justify-content:center;align-items:center;height:100vh;margin:0;background:#f5f5f5;font-family:Arial,sans-serif}
    .login-form{background:white;padding:20px;border-radius:8px;box-shadow:0 0 10px rgba(0,0,0,0.1)}
    input{display:block;margin:10px 0;padding:8px;width:200px;border:1px solid #ddd;border-radius:4px}
    button{width:100%;padding:10px;background:#007bff;color:white;border:none;border-radius:4px;cursor:pointer}
    button:hover{background:#0056b3}
  </style>
</head>
<body>
  <div class="login-form">
    <h2>登录</h2>
    <form id="loginForm">
      <input type="text" name="username" placeholder="用户名" required>
      <input type="password" name="password" placeholder="密码" required>
      <button type="submit">登录</button>
    </form>
  </div>
  <script>
    document.getElementById('loginForm').addEventListener('submit', async(e)=>{
      e.preventDefault();
      const formData=new FormData(e.target);
      try{
        const r=await fetch('/login',{method:'POST',body:formData});
        const d=await r.json();
        if(d.token){localStorage.setItem('token',d.token);location.href='/';}
        else{alert('登录失败：'+(d.error||'未知错误'));}
      }catch(e){alert('登录失败：'+e.message);}
    });
  </script>
</body>
</html>`;
      return new Response(loginHtml, {
        headers: { 'Content-Type': 'text/html;charset=UTF-8' }
      });
    }

    // 如果是首页请求，返回带输入框的首页
    if (url.pathname === '/') {
      const homeHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>SEO分析工具</title>
  <style>
    body{max-width:800px;margin:40px auto;padding:0 20px;font-family:Arial,sans-serif}
    .url-form{background:white;padding:20px;border-radius:8px;box-shadow:0 0 10px rgba(0,0,0,0.1)}
    .url-input{width:100%;padding:10px;margin:10px 0;border:1px solid #ddd;border-radius:4px;box-sizing:border-box}
    .submit-btn{width:100%;padding:10px;background:#007bff;color:white;border:none;border-radius:4px;cursor:pointer}
    .submit-btn:hover{background:#0056b3}
    .result{margin-top:20px;padding:20px;background:#f8f9fa;border-radius:8px;white-space:pre-wrap}
    .logout-btn{position:absolute;top:20px;right:20px;padding:8px 16px;background:#dc3545;color:white;border:none;border-radius:4px;cursor:pointer}
    .logout-btn:hover{background:#c82333}
  </style>
</head>
<body>
  <button class="logout-btn" onclick="logout()">退出登录</button>
  <div class="url-form">
    <h2>SEO分析工具</h2>
    <form id="urlForm">
      <input type="url" class="url-input" name="url" placeholder="请输入要分析的网址" required>
      <button type="submit" class="submit-btn">开始分析</button>
    </form>
  </div>
  <div id="result" class="result" style="display:none;"></div>
  <script>
    function logout(){localStorage.removeItem('token');document.cookie='token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';location.href='/login';}
    document.getElementById('urlForm').addEventListener('submit', async(e)=>{
      e.preventDefault();
      const formData=new FormData(e.target);
      const url=formData.get('url');
      const resultDiv=document.getElementById('result');
      try{
        resultDiv.style.display='block';
        resultDiv.textContent='分析中...';
        const r=await fetch('/url',{
          method:'POST',
          headers:{'Content-Type':'application/json','Authorization':'Bearer '+localStorage.getItem('token')},
          body:JSON.stringify({url:url})
        });
        if(!r.ok)throw new Error('请求失败：'+r.statusText);
        const result=await r.text();
        resultDiv.textContent=result;
      }catch(error){resultDiv.textContent='错误：'+error.message;}
    });
  </script>
</body>
</html>`;
      return new Response(homeHtml, {
        headers: { 'Content-Type': 'text/html;charset=UTF-8' }
      });
    }
    

    // 处理URL分析请求
    if (url.pathname === '/url') {
      if (request.method !== 'POST') {
        return createErrorResponse('只支持POST请求', 405);
      }

      try {
        const { url: targetUrl } = await request.json();
        
        // 输入验证
        if (!targetUrl) {
          return createErrorResponse('请提供需要分析的URL', 400);
        }
        
        // URL格式验证
        try {
          new URL(targetUrl);
        } catch {
          return createErrorResponse('提供的URL格式无效', 400);
        }

        // 添加超时控制的fetch请求
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000); // 30秒超时

        const response = await fetch(targetUrl, { 
          signal: controller.signal,
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; SEO-Analyzer/1.0)'
          }
        });
        
        clearTimeout(timeoutId);

        if (!response.ok) {
          return createErrorResponse(`Failed to fetch URL: ${response.statusText}`, response.status);
        }

        let html = await response.text();
        
        // 限制HTML大小以防止内存问题
        if (html.length > 5 * 1024 * 1024) { // 5MB限制
          return createErrorResponse('页面内容过大，无法处理', 413);
        }

        // 清理HTML内容
        const cleanedHtml = textreplace(html);

        // 调用 Gemini API 进行 SEO 分析
        if (!env.GEMINI_API_KEY) {
          return createErrorResponse('服务配置错误：缺少API密钥', 500);
        }

        const geminiController = new AbortController();
        const geminiTimeoutId = setTimeout(() => geminiController.abort(), 60000); // 60秒超时

        const geminiResponse = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${env.GEMINI_API_KEY}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: geminiController.signal,
            body: JSON.stringify({
              contents: [{
                role: "user",
                parts: [
                  { text: systemlrole },
                  { text: `请作为SEO专家分析以下HTML内容,并提供具体的优化建议:\n\n${cleanedHtml}` }
                ]
              }]
            })
          }
        );

        clearTimeout(geminiTimeoutId);

        if (!geminiResponse.ok) {
          const errorText = await geminiResponse.text();
          console.error('Gemini API Error:', errorText);
          return createErrorResponse('SEO分析服务暂时不可用，请稍后重试', 503);
        }

        const geminiResult = await geminiResponse.json();
        const seoAnalysis = geminiResult.candidates[0]?.content?.parts?.[0]?.text;
        
        if (!seoAnalysis) {
          return createErrorResponse('SEO分析结果为空，请稍后重试', 500);
        }

        return new Response(seoAnalysis, {
          headers: { 'Content-Type': 'text/plain;charset=UTF-8' }
        });

      } catch (error) {
        console.error('URL analysis error:', error);
        
        if (error.name === 'AbortError') {
          return createErrorResponse('请求超时，请稍后重试', 408);
        }
        
        return createErrorResponse(`分析过程中发生错误: ${error.message}`, 500);
      }
    }

    // 404处理
    return new Response('页面未找到', { 
      status: 404,
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' }
    });
  }
};