// 洗牌核心 · 加载器
// 从公开仓库取最新的一版; 卡有更新时, 刷新酒馆或重新打开聊天就是新的.
// 网不好时换几条线路试; 都连不上就用这台设备上次存下的那一版 (每台设备第一次要能联网).
(async () => {
  const 仓 = 'zin1111917-blip/tavern-shuffle-test';
  const 线路 = ['https://testingcf.jsdelivr.net', 'https://fastly.jsdelivr.net', 'https://gcore.jsdelivr.net', 'https://cdn.jsdmirror.com'];
  // 几条线路错开 2 秒依次起跑, 谁先拿到合格的内容就用谁, 其余停掉 (不会被一条慢线路拖住, 也不会几份同时下完)
  const 抢 = (路径, 秒, 合格, 不缓存) =>
    new Promise(好 => {
      const 停 = 线路.map(() => new AbortController());
      let 剩 = 线路.length;
      let 完 = false;
      const 落 = 值 => {
        if (完) return;
        if (值 !== undefined) {
          完 = true;
          停.forEach(控 => 控.abort());
          好(值);
        } else if (--剩 === 0) 好(undefined);
      };
      线路.forEach((线, 序) =>
        setTimeout(async () => {
          if (完) return;
          const 计时 = setTimeout(() => 停[序].abort(), 秒 * 1000);
          try {
            const 回 = await fetch(线 + 路径, { cache: 不缓存 ? 'no-store' : 'default', signal: 停[序].signal });
            const 字 = 回.ok ? await 回.text() : '';
            落(合格(字) ? { 字, 线 } : undefined);
          } catch {
            落(undefined);
          } finally {
            clearTimeout(计时);
          }
        }, 序 * 2000),
      );
    });
  const 存处 = 读 =>
    new Promise((好, 坏) => {
      const 开 = indexedDB.open('洗牌离线', 1);
      开.onupgradeneeded = () => 开.result.createObjectStore('文件');
      开.onerror = () => 坏(开.error);
      开.onsuccess = () => 好(开.result.transaction('文件', 读 ? 'readonly' : 'readwrite').objectStore('文件'));
    });
  const 读存的 = async () => {
    try {
      const 店 = await 存处(true);
      return await new Promise(好 => {
        const 求 = 店.get('核心');
        求.onsuccess = () => 好(求.result);
        求.onerror = () => 好(undefined);
      });
    } catch {
      return undefined;
    }
  };
  const 存下 = async 值 => {
    try {
      (await 存处(false)).put(值, '核心');
    } catch {
      // 存不了 (比如无痕模式) 就算了, 联网时照常用
    }
  };
  // 这次从哪儿加载的, 留给面板设置页显示 (版本、线路)
  const 线名 = 线 =>
    ({ testingcf: '国内线路 testingcf', fastly: 'fastly 线路', gcore: 'gcore 线路', jsdmirror: '国内镜像 jsdmirror' })[
      String(线).match(/testingcf|fastly|gcore|jsdmirror/)?.[0]
    ] ?? 线;
  const 跑 = async (文, 版, 来源) => {
    window.洗牌加载信息 = { 版, 来源 };
    const 址 = URL.createObjectURL(new Blob([文], { type: 'text/javascript' }));
    try {
      await import(址);
    } finally {
      URL.revokeObjectURL(址);
    }
  };

  // 最新是哪一版 (都不用翻墙的先试):
  // 1. jsDelivr 的标签列表 (每次发布打一个 v日期-序号 的标签, 最多晚 5 分钟);
  // 2. 公开仓库里的 version.txt (走 jsDelivr 的 @main, 有时会晚几个小时);
  // 3. 问 GitHub; 4. 都不行就用这台设备上存的.
  // jsDelivr 的标签列表 (国内能连, 但发布后最多晚几分钟) 和 GitHub 上的版本号 (有梯子时一两秒就回来, 发布后立刻是新的) 同时问,
  // 取新的那个; GitHub 最多等 3 秒, 没梯子的玩家照旧用 jsDelivr (2026-11-30: 作者开着梯子也要等列表更新)
  const 新旧 = (甲, 乙) => {
    const 拆 = 号 => String(号 ?? '').match(/(\d{8})-(\d+)/)?.slice(1).map(Number);
    const 甲拆 = 拆(甲);
    const 乙拆 = 拆(乙);
    if (!甲拆) return 乙拆 ? -1 : 0;
    if (!乙拆) return 1;
    return 甲拆[0] - 乙拆[0] || 甲拆[1] - 乙拆[1];
  };
  const 问列表 = (async () => {
    try {
      const 回 = await fetch(`https://data.jsdelivr.com/v1/packages/gh/${仓}`, { cache: 'no-store', signal: AbortSignal.timeout?.(6000) });
      const 号们 = 回.ok ? ((await 回.json()).versions ?? []).map(一 => String(一?.version ?? '')).filter(号 => /^\d{8}-\d+$/.test(号)) : [];
      号们.sort((甲, 乙) => 新旧(乙, 甲));
      return 号们[0] ? `v${号们[0]}` : '';
    } catch {
      return '';
    }
  })();
  const 问GitHub = (async () => {
    try {
      const 回 = await fetch(`https://raw.githubusercontent.com/${仓}/main/version.txt`, { cache: 'no-store', signal: AbortSignal.timeout?.(3000) });
      const 字 = 回.ok ? (await 回.text()).trim() : '';
      return /^v\d{8}-\d+$/.test(字) ? 字 : '';
    } catch {
      return '';
    }
  })();
  const [列表版, GitHub版] = await Promise.all([问列表, 问GitHub]);
  let 版 = 新旧(GitHub版, 列表版) > 0 ? GitHub版 : 列表版;
  if (!版) 版 = ((await 抢(`/gh/${仓}@main/version.txt`, 6, 字 => /^[\w.-]{1,64}$/.test(字.trim()), true))?.字 ?? '').trim();
  if (!版) {
    try {
      const 回 = await fetch(`https://api.github.com/repos/${仓}/commits/main`, { cache: 'no-store', signal: AbortSignal.timeout?.(4000) });
      if (回.ok) 版 = (await 回.json()).sha || '';
    } catch {
      // 查不到就看这台设备上存的
    }
  }

  const 旧 = await 读存的();
  if (版 && 旧?.版 === 版 && 旧.文) return 跑(旧.文, 版, '这台设备存的（版本没变，没有重新下载）');
  // 这台设备存的比查到的还新 (比如列表还没更新): 用存的, 不被旧版盖掉
  if (版 && 旧?.文 && 新旧(旧.版, 版) > 0) return 跑(旧.文, 旧.版, '这台设备存的（比查到的还新）');
  // 版本号哪儿都查不到、这台设备也没存过: 试试 main 上的那一版
  const 取 = 版 || (旧?.文 ? '' : 'main');
  const 得 = 取 ? await 抢(`/gh/${仓}@${取}/xipai-core.js`, 60, 字 => 字.length > 1000) : undefined;
  if (得) {
    await 存下({ 版: 取, 文: 得.字 });
    return 跑(得.字, 取, 线名(得.线));
  }
  if (旧?.文) {
    // 不弹提示 (玩家会以为出了 bug), 只在后台记一笔
    console.info('[洗牌] 网络不好, 用这台设备上次存下的版本');
    return 跑(旧.文, 旧.版, '这台设备上次存的（这次没连上网）');
  }
  toastr.error('洗牌脚本下载不了：几条线路都连不上，这台设备上也还没有存过。请联网后刷新。', '洗牌', { timeOut: 15000 });
})();
