// 初始化：从存储中读取 Key 并填入输入框
chrome.storage.local.get(['pokeApiKey'], (result) => {
  if (result.pokeApiKey) {
    document.getElementById('apiKey').value = result.pokeApiKey;
  }
});

// 保存按钮逻辑
document.getElementById('saveBtn').addEventListener('click', () => {
  const key = document.getElementById('apiKey').value.trim();
  
  if (!key) {
    updateMsg('❌ Key 不能为空', 'red');
    return;
  }

  chrome.storage.local.set({ pokeApiKey: key }, () => {
    updateMsg('✅ 保存成功！去网页试试吧', 'green');
  });
});

function updateMsg(text, color) {
  const msgDiv = document.getElementById('msg');
  msgDiv.innerText = text;
  msgDiv.style.color = color;
}