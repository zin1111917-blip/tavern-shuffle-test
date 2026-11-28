// 洗牌核心 · 加载器 (填进酒馆助手的脚本里)
// 电脑上开着开发服务: 用本机正在编译的那份 (配合“实时监听”, 改完马上生效);
// 手机或开发服务没开: 用公开仓库最新一次推送的那份 (热更新, 推送后重新打开聊天或刷新就是新的).
(async () => {
  try {
    await import('http://127.0.0.1:15501/%E6%B4%97%E7%89%8C/%E8%84%9A%E6%9C%AC/%E6%A0%B8%E5%BF%83/index.js');
    return;
  } catch {
    // 连不上本机开发服务: 走公开仓库
  }
  let 版 = 'main';
  try {
    const 回 = await fetch('https://api.github.com/repos/zin1111917-blip/tavern-shuffle-test/commits/main', { cache: 'no-store' });
    if (回.ok) 版 = (await 回.json()).sha || 'main';
  } catch {
    // 查不到最新提交号就用 main (可能慢几分钟到几小时才更新)
  }
  await import(`https://testingcf.jsdelivr.net/gh/zin1111917-blip/tavern-shuffle-test@${版}/xipai-core.js`);
})();
