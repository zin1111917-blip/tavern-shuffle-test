// 洗牌核心 · 加载器 (正式版, 给玩家的卡用)
// 从公开仓库取最新发布的那一版; 作者每次“发布”后, 玩家重新打开聊天或刷新就是新的.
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
