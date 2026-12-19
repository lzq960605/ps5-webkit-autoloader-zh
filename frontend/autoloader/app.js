// Presentation only: runs through the standalone builder's awaited --js hook.
// Keep the actual console, payloads and exploit in this document.
(function () {
  'use strict';
  var output = document.getElementById('console');
  if (!output || document.getElementById('loader')) return;

  function element(tag, id, parent, text) {
    var node = document.createElement(tag);
    node.id = id;
    if (text) node.textContent = text;
    parent.appendChild(node);
    return node;
  }

  var loader = element('main', 'loader', document.body);
  var wrapper = element('div', 'logWrapper', loader);
  wrapper.appendChild(output);
  var progress = element('div', 'progressContainer', loader);
  progress.setAttribute('role', 'progressbar');
  progress.setAttribute('aria-valuemin', '0');
  progress.setAttribute('aria-valuemax', '100');
  var bar = element('div', 'progressBar', progress);
  var label = element('div', 'progressLabel', progress);
  var config = window.WKAL_PAGE || {};
  if (config.version) {
    document.title = 'WebKit Autoloader v' + config.version + ' · PLK' +
      (config.buildTime ? '（构建于 ' + config.buildTime + '）' : '');
  }
  var footer = element('div', 'footer', document.body);
  element('div', 'buildInfo', footer, 'WebKit Autoloader' +
    (config.version ? ' v' + config.version : '') + ' · PLK' +
    (config.buildTime ? '（构建于 ' + config.buildTime + '）' : ''));
  var source = element('div', 'sourceInfo', footer, '本项目免费开源：');
  var link = element('a', 'sourceLink', source, 'github.com/itsPLK/ps5-webkit-autoloader');
  link.href = 'https://github.com/itsPLK/ps5-webkit-autoloader';

  var percent = 0;
  var finished = false;
  var sent = false;
  function update(next, message, state) {
    percent = Math.max(percent, next);
    bar.style.width = percent + '%';
    label.textContent = message;
    progress.setAttribute('aria-valuenow', String(percent));
    progress.setAttribute('aria-valuetext', message);
    progress.setAttribute('data-state', state || 'running');
  }
  update(0, '正在启动 WebKit 漏洞利用…');

  function readLine(line) {
    var text = line.textContent || '';
    var error = /(?:^|\s)log-(?:error|minus)(?:\s|$)/.test(line.className);
    var summary = /queue finished: \d+\/\d+ completed, (\d+) failed/.exec(text);
    if (summary) {
      finished = true;
      if (Number(summary[1]) !== 0) update(percent, '自动加载失败，请查看上方日志。', 'error');
      else update(100, sent ? '自动加载完成。' : '载荷执行完成。', 'done');
      return;
    }
    if (/queue stopped:/.test(text)) {
      finished = true;
      if (error) update(percent, '已停止，请查看上方日志。', 'error');
      else if (/ELF loader is already accepting connections/.test(text))
        update(100, 'ELF 加载器已在运行，无需操作。', 'done');
      else update(percent, '已停止，请查看上方日志。', 'stopped');
      return;
    }
    if (error) {
      update(percent, '发生错误，请查看上方日志。', 'error');
      return;
    }
    if (finished) return;
    if (/Autoload: sent \d+ bytes/.test(text)) {
      sent = true;
      update(98, '正在完成自动加载…');
    } else if (/Staging and sending|Autoload: staging/i.test(text)) update(95, '正在加载自动加载载荷…');
    else if (/Wobkot Relapse completed|Created bin thread|kernel exploit complete, we are root/i.test(text)) update(90, 'ELF 加载器已就绪…');
    else if (/Achieved jailbreak|ps9_stage4.*PASS/i.test(text)) update(80, '权限已就绪…');
    else if (/Achieved (?:unrestricted kernel RW|kernel ARW)|ps8_stage3.*PASS/i.test(text)) update(65, '内核读写已就绪…');
    else if (/Wobkot Relapse|===RELAPSE===|kernel exploit starting/i.test(text)) update(40, '正在启动内核漏洞利用…');
    else if (/Wobkot userland ready|Achieved ROP/i.test(text)) update(30, 'WebKit 已就绪…');
    else if (/Achieved ARW/i.test(text)) update(20, '正在准备 WebKit…');
    else if (/Starting Wobkot userland/i.test(text)) update(10, '正在启动 WebKit 漏洞利用…');
    else {
      var stage = /\bSTAGE\s*([0-5])\b/i.exec(text);
      if (stage) update(40 + Number(stage[1]) * 10, '正在运行内核漏洞利用…');
    }
  }


  // 汉化控制台日志（仅显示层；上面的进度判断仍然读英文原文）。
  var LOG_ZH = [
    [/^Initiate ARW\.\.\.$/, '开始 ARW…'],
    [/^Achieved ARW !!$/, 'ARW 完成！'],
    [/^Initiate ROP\.\.\.$/, '开始 ROP…'],
    [/^Achieved ROP !!$/, 'ROP 完成！'],
    [/^===USERLAND===$/, '=== 用户态 ==='],
    [/^===KERNEL===$/, '=== 内核 ==='],
    [/^===END===$/, '=== 结束 ==='],
    [/^===LAPSE===$/, '=== 内核提权（LAPSE）==='],
    [/^===RELAPSE===$/, '=== 越狱（RELAPSE）==='],
    [/^Initiate jailbreak\.\.\.$/, '开始越狱…'],
    [/^Achieved jailbreak !!$/, '越狱成功！'],
    [/^Finding allproc\.\.\.$/, '查找 allproc…'],
    [/^Initiate kernel ARW\.\.\.$/, '开始内核 ARW…'],
    [/^Achieved kernel ARW !!$/, '内核 ARW 完成！'],
    [/^Initiate restricted kernel RW started\.\.\.$/, '开始受限内核 RW…'],
    [/^Achieved restricted kernel RW !!$/, '受限内核 RW 完成！'],
    [/^Initiate unrestricted kernel RW started\.\.\.$/, '开始无限制内核 RW…'],
    [/^Achieved unrestricted kernel RW !!$/, '无限制内核 RW 完成！'],
    [/^Environment init started\.\.\.$/, '环境初始化开始…'],
    [/^Environment init completed !!$/, '环境初始化完成！'],
    [/^Environment setup started\.\.\.$/, '环境准备开始…'],
    [/^Environment setup completed !!$/, '环境准备完成！'],
    [/^Environment cleanup started\.\.\.$/, '环境清理开始…'],
    [/^Environment cleanup completed !!$/, '环境清理完成！'],
    [/^Block AIO\.\.\.$/, '阻塞 AIO…'],
    [/^Spray AIO\.\.\.$/, '喷射 AIO…'],
    [/^Block AIO workers\.\.\.$/, '阻塞 AIO worker…'],
    [/^Attempt AIO double free race\.\.\.$/, '尝试 AIO 双重释放竞争…'],
    [/^Looking for rthdr twins\.\.\.$/, '查找 rthdr 双胞胎…'],
    [/^Found rthdr twins: (.+) !!$/, '找到 rthdr 双胞胎：$1'],
    [/^Found rthdr twins after (\d+) iterations !!$/, '第 $1 次迭代找到 rthdr 双胞胎！'],
    [/^Found pktopts twins after (\d+) iterations !!$/, '第 $1 次迭代找到 pktopts 双胞胎！'],
    [/^AIO double free achieved !!$/, 'AIO 双重释放成功！'],
    [/^AIO double free achieved after (\d+) iterations !!$/, '第 $1 次迭代 AIO 双重释放成功！'],
    [/^Leak evf started\.\.\.$/, '泄漏 evf 开始…'],
    [/^Leaked evf !!$/, 'evf 泄漏完成！'],
    [/^Leaked evf after (\d+) iterations !!$/, '第 $1 次迭代泄漏 evf 成功！'],
    [/^leak reqs2 started\.\.\.$/, '泄漏 reqs2 开始…'],
    [/^Leaked reqs2 !!$/, 'reqs2 泄漏完成！'],
    [/^Leaked reqs2 after (\d+) iterations !!$/, '第 $1 次迭代泄漏 reqs2 成功！'],
    [/^Leaked reqs2 index: (\d+)$/, 'reqs2 泄漏索引：$1'],
    [/^Find target_id started\.\.\.$/, '查找 target_id 开始…'],
    [/^Found target_id !!$/, '找到 target_id！'],
    [/^Found target_id at batch (.+) !!$/, '在第 $1 批找到 target_id！'],
    [/^Leak AIO queue entry started\.\.\.$/, '泄漏 AIO 队列项开始…'],
    [/^Leaked AIO queue entry !!$/, 'AIO 队列项泄漏完成！'],
    [/^Leaked AIO queue entry after (\d+) iterations !!$/, '第 $1 次迭代泄漏 AIO 队列项成功！'],
    [/^Craft AIO queue entry started\.\.\.$/, '构造 AIO 队列项开始…'],
    [/^Crafted AIO queue entry !!$/, 'AIO 队列项构造完成！'],
    [/^Spray crafted AIO queue entry started\.\.\.$/, '喷射构造的 AIO 队列项开始…'],
    [/^Overwritten crafted AIO queue entry !!$/, '构造的 AIO 队列项已被覆盖！'],
    [/^Overwritten crafted AIO queue entry after (\d+) iterations !!$/, '第 $1 次迭代覆盖构造的 AIO 队列项成功！'],
    [/^Make pktopts twins\.\.\.$/, '构造 pktopts 双胞胎…'],
    [/^Made pktopts twins: (.+) !!$/, '已构造 pktopts 双胞胎：$1'],
    [/^Overwrite (.+) pktopts started\.\.\.$/, '开始覆盖 $1 的 pktopts…'],
    [/^Overwritten (.+) pktopts !!$/, '$1 的 pktopts 已覆盖！'],
    [/^Overwritten (.+) pktopts after (\d+) iterations !!$/, '第 $2 次迭代覆盖 $1 的 pktopts 成功！'],
    [/^Found dirty rthdr: (.+) !!$/, '找到脏 rthdr：$1'],
    [/^Triggering UAF arbitrary decrement on targets started\.\.\.$/, '开始触发 UAF 任意减操作…'],
    [/^Triggered UAF arbitrary decrement on targets !!$/, 'UAF 任意减操作已触发！'],
    [/^Achieved decrement on target (.+) !!$/, '目标 $1 已成功减 1！'],
    [/^Leak kernel stack started\.\.\.$/, '泄漏内核栈开始…'],
    [/^Leaked kernel stack !!$/, '内核栈泄漏完成！'],
    [/^spawn race worker\.\.\.$/, '启动竞争 worker…'],
    [/^race worker spawned !!$/, '竞争 worker 已启动！'],
    [/^terminate race worker\.\.\.$/, '终止竞争 worker…'],
    [/^race worker terminated !!$/, '竞争 worker 已终止！'],
    [/^Thread (.+) initialized !!$/, '线程 $1 初始化完成！'],
    [/^Initializing thread (.+)\.\.\.$/, '正在初始化线程 $1…'],
    [/^registering function (.+) !!$/, '注册函数 $1！'],
    [/^Created bin thread with id (.+) !!$/, '已创建 bin 线程，id $1！'],
    [/^bin returned (.+) !!$/, 'bin 线程返回 $1！'],
    [/^Already found (\d+) syscalls !!$/, '已找到 $1 个系统调用！'],
    [/^Found (\d+) syscalls !!$/, '找到 $1 个系统调用！'],
    [/^Corrupted context cleanup started\.\.\.$/, '损坏上下文清理开始…'],
    [/^Corrupted context cleanup completed !!$/, '损坏上下文清理完成！'],
    [/^Firmware: detecting$/, '固件：检测中'],
    [/^Firmware: (.+)$/, '固件：$1'],
    [/^Agent: (.+)$/, '浏览器：$1'],
    [/^Starting Wobkot userland$/, '正在启动 Wobkot 用户态'],
    [/^Wobkot userland ready: ARW \+ ROP$/, 'Wobkot 用户态就绪：ARW + ROP'],
    [/^WebKit base: (.+)$/, 'WebKit 基址：$1'],
    [/^PS5 WebKit Remote Loader v(.+)$/, 'PS5 WebKit 远程加载器 v$1'],
    [/^PS5 WebKit Loader: (.+)$/, 'PS5 WebKit 加载器：$1'],
    [/^no socket: this file is the whole session$/, '无 socket：此文件就是整个会话'],
    [/^embedded binaries: (.+)$/, '内嵌二进制：$1'],
    [/^no embedded binaries in this file: api\.launchKexp\(\) will refuse$/, '此文件未内嵌二进制：api.launchKexp() 会拒绝执行'],
    [/^alert: (.+)$/, '弹窗：$1'],
    [/^unhandled error: (.+)$/, '未处理错误：$1'],
    [/^unhandled rejection: (.+)$/, '未处理 Promise 拒绝：$1'],
    [/^(\d+) payload\(s\) baked in: (.+)$/, '内置 $1 个载荷：$2']
  ];
  function zhLog(text) {
    var m = /^(\[[*+\-!]\] )([\s\S]*)$/.exec(text);
    var pre = m ? m[1] : '';
    var body = m ? m[2] : text;
    var i, r;
    for (i = 0; i < LOG_ZH.length; i++) {
      r = LOG_ZH[i];
      if (r[0].test(body)) return pre + body.replace(r[0], r[1]);
    }
    return text;
  }
  function zhLine(line) {
    var t = line.textContent || '';
    var z = zhLog(t);
    if (z !== t) line.textContent = z;
  }

  // Observe the native log instead of replacing writeLog or the module APIs.
  // Process only changed lines, including in-place stage updates.
  var observer = new MutationObserver(function (records) {
    var changed = [];
    function remember(node) {
      if (node.nodeType !== 1) node = node.parentNode;
      while (node && node.parentNode !== output) node = node.parentNode;
      if (node && changed.indexOf(node) < 0) changed.push(node);
    }
    records.forEach(function (record) {
      if (record.target === output) {
        for (var i = 0; i < record.addedNodes.length; i++) remember(record.addedNodes[i]);
      } else remember(record.target);
    });
    changed.forEach(function (line) { readLine(line); zhLine(line); });
    while (output.children.length > 80) output.removeChild(output.firstElementChild);
    wrapper.scrollTop = wrapper.scrollHeight;
  });
  observer.observe(output, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] });
}());
