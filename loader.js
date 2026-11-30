// 洗牌核心 · 加载器
// 从公开仓库取最新的一版; 卡有更新时, 刷新酒馆或重新打开聊天就是新的.
(async () => {
  let 版 = 'main';
  try {
    const 回 = await fetch('https://api.github.com/repos/zin1111917-blip/tavern-shuffle-test/commits/main', { cache: 'no-store' });
    if (回.ok) 版 = (await 回.json()).sha || 'main';
  } catch {
    // 查不到最新提交号就用 main (可能慢一阵才更新)
  }
  await import(`https://testingcf.jsdelivr.net/gh/zin1111917-blip/tavern-shuffle-test@${版}/xipai-core.js`);
})();
