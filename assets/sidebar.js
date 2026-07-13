/* ═══════════════════════════════════════════════════════
   知识库 · 共享侧边栏组件 v4
   三分区独立滚动 · Lucide 图标 · 文件夹折叠 · 硬切无过渡
   用法：<script src="路径/sidebar.js" data-base="../" data-active="页面名" data-emoji="📄"></script>
   ═══════════════════════════════════════════════════════ */

(function() {
  var script = document.currentScript;
  var base = script.getAttribute('data-base') || '';
  var active = script.getAttribute('data-active') || '';

  // 从文件路径中提取相对于知识库根目录的路径
  var fullPath = decodeURI(window.location.pathname);
  var currentHref;
  var kIdx = fullPath.indexOf('/knowledge/');
  var pIdx = fullPath.indexOf('/projects/');
  if (kIdx !== -1) {
    currentHref = 'knowledge/' + fullPath.substring(kIdx + '/knowledge/'.length);
  } else if (pIdx !== -1) {
    currentHref = 'projects/' + fullPath.substring(pIdx + '/projects/'.length);
  } else {
    currentHref = 'index.html';
  }

  /* ── Lucide SVG 内联 ── */
  function ico(inner, w, h) {
    w = w || 15; h = h || 15;
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"' +
      ' stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>';
  }

  var ICONS = {
    home:
      '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>' +
      '<polyline points="9 22 9 12 15 12 15 22"/>',
    'file-text':
      '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/>' +
      '<path d="M14 2v4a2 2 0 0 0 2 2h4"/>' +
      '<path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    folder:
      '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
    'folder-git':
      '<path d="M4 19V9a2 2 0 0 1 2-2h8l2 2h4a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4Z"/>' +
      '<circle cx="13" cy="13" r="3"/><path d="M2 12h3l2 4h8l3-6"/>',
    history:
      '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>' +
      '<path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
    'chevron-left':
      '<path d="M15 18l-6-6 6-6"/>',
    'chevron-right':
      '<path d="M9 18l6-6-6-6"/>',
    plus:
      '<path d="M5 12h14"/><path d="M12 5v14"/>',
  };

  /* ── 分组数据 ── */
  var groups = [
    { id:'编程', items:[
      { id:'火星人范式八步', title:'火星人范式八步', href:'knowledge/火星人范式八步.html' },
      { id:'AI协作三原则', title:'AI协作三原则', href:'knowledge/AI协作三原则.html' },
      { id:'React动画状态机', title:'React动画状态机', href:'knowledge/React动画状态机.html' },
      { id:'知识库插件架构设计', title:'知识库插件架构设计', suffix:'纯文本', href:'knowledge/知识库插件架构设计-纯文本.html' },
      { id:'AI-First架构与知识存储分层', title:'AI-First架构与知识存储分层', suffix:'纯文本', href:'knowledge/AI-First架构与知识存储分层-纯文本.html' },
      { id:'文本创作工具的深层连接', title:'文本创作工具的深层连接', suffix:'纯文本', href:'knowledge/文本创作工具的深层连接-纯文本.html' },
      { id:'技术选择的隐藏逻辑', title:'技术选择的隐藏逻辑', suffix:'纯文本', href:'knowledge/技术选择的隐藏逻辑-纯文本.html' },
    ]},
    { id:'生命教育', items:[
      { id:'习惯的力量', title:'习惯的力量', badge:'8章', href:'knowledge/习惯的力量.html' },
      { id:'AI写作助手设计', title:'AI写作助手设计', href:'knowledge/AI写作助手设计.html' },
      { id:'生命体验与认知错配', title:'生命体验与认知错配', suffix:'纯文本', href:'knowledge/生命体验与认知错配-纯文本.html' },
    ]},
    { id:'社会', items:[
      { id:'制胜联盟-独裁者手册', title:'制胜联盟-独裁者手册', href:'knowledge/制胜联盟-独裁者手册.html' },
    ]},
    { id:'设计', items:[
      { id:'零跳转配置原则', title:'零跳转配置原则', href:'knowledge/零跳转配置原则.html' },
      { id:'Emoji盖章感理论', title:'Emoji盖章感理论', href:'knowledge/Emoji盖章感理论.html' },
      { id:'笔记工具光谱', title:'笔记工具光谱', href:'knowledge/笔记工具光谱.html' },
      { id:'源架肤-底层原理', title:'源·架·肤：底层原理', href:'knowledge/源架肤-底层原理.html' },
    ]},
    { id:'其他', items:[
      { id:'深夜散步与灵感的非科学观察', title:'深夜散步与灵感的非科学观察', suffix:'纯文本', href:'knowledge/深夜散步与灵感的非科学观察-纯文本.html' },
    ]}
  ];

  var projects = [
    { id:'二级生命教练考核', title:'二级生命教练考核', badge:'39%', href:'projects/二级生命教练考核.html' },
    { id:'Otopia产品开发', title:'Otopia 产品开发', href:'projects/Otopia产品开发.html' },
  ];

  /* ── 辅助：生成文件条目 ── */
  function mkItem(item) {
    var itemHref = item.href || 'knowledge/' + item.id + '.html';
    var isActive = currentHref === itemHref;
    var cls = isActive ? 'sb-item active' : 'sb-item';
    var href = base + (item.href || 'knowledge/' + item.id + '.html');
    var badge = item.badge ? ' <span class="sb-badge">' + item.badge + '</span>' : '';
    var suf = item.suffix ? ' <span class="sb-suffix">' + item.suffix + '</span>' : '';
    return '<a href="' + href + '" class="' + cls + '" draggable="true">' +
      '<span class="sb-icon">' + ico(ICONS['file-text']) + '</span>' +
      item.title + suf + badge + '</a>';
  }

  // 判断是否有活跃项在某文件夹内（用于自动展开）
  function folderHasActive(items) {
    for (var i = 0; i < items.length; i++) {
      var iHref = items[i].href || 'knowledge/' + items[i].id + '.html';
      if (currentHref === iHref) return true;
    }
    return false;
  }

  /* ═══════════════════════════════════════════════
     构建三区 HTML
     ═══════════════════════════════════════════════ */
  var html = '';

  html += '<button class="sidebar-toggle" id="sbToggle" title="隐藏侧边栏" style="left:248px;">' +
    ico(ICONS['chevron-left'], 14, 14) + '</button>';

  html += '<aside class="sidebar">';

  /* ── 顶部固定区 ── */
  html += '<div class="sb-top">';
  html += '<a href="' + base + 'index.html" class="sb-brand">Ketter<span class="sb-dot">.</span></a>';
  html += '<div class="sb-row">';
  html += '<a href="' + base + 'index.html" class="sb-item' + (currentHref === 'index.html' ? ' active' : '') + '">' +
    '<span class="sb-icon">' + ico(ICONS.home) + '</span>主页</a>';
  html += '<button class="sb-new-btn" id="sb-new-btn" title="新建纯文本">' +
    ico(ICONS.plus, 14, 14) + '新建</button>';
  html += '</div></div>';

  /* ── 最近打开区（独立滚动） ── */
  html += '<div class="sb-zone sb-zone-recent" id="recent-section" style="display:none;">';
  html += '<div class="sb-label"><span class="sb-icon">' + ico(ICONS.history, 12, 12) + '</span> 最近打开</div>';
  html += '<div class="sb-zone-body" id="sb-recent"></div>';
  html += '</div>';

  /* ── 主区（我的文件 + 文件夹） ── */
  html += '<div class="sb-zone sb-zone-main">';
  html += '<div class="sb-label"><span class="sb-icon">' + ico(ICONS['file-text'], 12, 12) + '</span> 我的文件</div>';
  html += '<div class="sb-zone-body">';
  // 调试：显示所有文件夹 + 条目
  for (var g = 0; g < groups.length; g++) {
    var group = groups[g];
    var gid = 'kb-folder-' + g;
    var shouldOpen = folderHasActive(group.items);

    html += '<div class="sb-folder" data-folder="' + gid + '">' +
      '<span class="sb-icon">' + ico(ICONS.folder) + '</span>' + group.id + '</div>';
    html += '<div class="sb-folder-items' + (shouldOpen ? '' : ' collapsed') + '" id="' + gid + '">';
    for (var j = 0; j < group.items.length; j++) {
      html += mkItem(group.items[j]);
    }
    html += '</div>';
  }
  html += '</div></div>';

  /* ── 项目区（独立滚动） ── */
  html += '<div class="sb-zone sb-zone-projects">';
  html += '<div class="sb-label"><span class="sb-icon">' + ico(ICONS['folder-git'], 12, 12) + '</span> 项目</div>';
  html += '<div class="sb-zone-body" id="sb-projects">';
  for (var p = 0; p < projects.length; p++) {
    html += mkItem(projects[p]);
  }
  html += '</div></div>';

  html += '</aside>';
  document.body.insertAdjacentHTML('afterbegin', html);

  /* ── 新建按钮 ── */
  var newBtn = document.getElementById('sb-new-btn');
  if (newBtn) {
    newBtn.onclick = function() {
      var title = prompt('新建纯文本页面\n输入标题：');
      if (!title || !title.trim()) return;
      title = title.trim();
      var slug = title.replace(/[\s　]+/g, '');
      var md = '# ' + title + '\n\n> 待填写...\n';
      var mdRelPath = 'knowledge/' + slug + '.md';
      var htmlRelPath = 'knowledge/' + slug + '-纯文本.html';

      var htmlContent = '<!DOCTYPE html>\n<html lang="zh-CN">\n<head>\n<meta charset="UTF-8">\n' +
        '<meta name="viewport" content="width=device-width, initial-scale=1.0">\n' +
        '<title>' + title + ' · 知识库</title>\n' +
        '<link rel="stylesheet" href="../assets/style.css">\n</head>\n<body>\n\n' +
        '<div class="main">\n<div class="pure-text reveal" id="content">\n\n' +
        '  <h1 class="pt-title">' + title + '</h1>\n' +
        '  <p class="pt-sub">待填写...</p>\n\n' +
        '  <hr class="pt-divider">\n\n' +
        '  <div class="pt-section">\n    <p>开始写内容...</p>\n  </div>\n\n' +
        '</div>\n</div>\n\n' +
        '<script src="../assets/sidebar.js" data-base="../" data-active="' + title + '" data-emoji="📄"><\/script>\n\n' +
        '<script>\n' +
        'var o=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting)x.target.classList.add(\'visible\');})},{threshold:.04});\n' +
        'document.querySelectorAll(\'.reveal\').forEach(function(el){o.observe(el)});\n' +
        '<\/script>\n</body>\n</html>\n';

      if (window.kbAPI && window.kbAPI.writeFile) {
        window.kbAPI.writeFile(mdRelPath, md).then(function() {
          return window.kbAPI.writeFile(htmlRelPath, htmlContent);
        }).then(function() {
          window.location.href = base + htmlRelPath;
        }).catch(function(err) {
          alert('创建失败：' + err.message);
        });
      } else {
        alert('请在 Ketter 应用中创建新页面。\n\n浏览器无法直接写入文件。');
      }
    };
  }

  /* ── 文件夹折叠 ── */
  var FOLD_KEY = 'kb_folds3';
  var folds = {};
  try { folds = JSON.parse(localStorage.getItem(FOLD_KEY)) || {}; } catch(e) {}

  var folders = document.querySelectorAll('.sb-folder');
  folders.forEach(function(f) {
    var fid = f.getAttribute('data-folder');
    var items = document.getElementById(fid);
    if (!items) return;
    if (folds[fid] === true) items.classList.add('collapsed');
    if (folds[fid] === false) items.classList.remove('collapsed');

    f.onclick = function() {
      var now = items.classList.toggle('collapsed');
      folds[fid] = now;
      localStorage.setItem(FOLD_KEY, JSON.stringify(folds));
    };
  });

  /* ── 侧边栏完全折叠 ── */
  var sb = document.querySelector('.sidebar');
  var mn = document.querySelector('.main');
  var btn = document.getElementById('sbToggle');
  var B_KEY = 'kb_sidebar';

  function updateToggle() {
    var c = sb.classList.contains('collapsed');
    btn.style.left = c ? '12px' : '248px';
    btn.innerHTML = c ? ico(ICONS['chevron-right'], 14, 14) : ico(ICONS['chevron-left'], 14, 14);
    btn.title = c ? '显示侧边栏' : '隐藏侧边栏';
    if (mn) mn.classList.toggle('expanded', c);
  }

  btn.onclick = function() {
    sb.classList.toggle('collapsed');
    localStorage.setItem(B_KEY, sb.classList.contains('collapsed') ? '1' : '0');
    updateToggle();
  };

  if (localStorage.getItem(B_KEY) === '1') sb.classList.add('collapsed');
  updateToggle();
  setTimeout(function() { btn.classList.add('visible'); }, 200);

  /* ── 拖拽排序 ── */
  var dragSrc = null, dragGroup = null, dragIndex = -1;

  document.querySelectorAll('.sb-item[draggable]').forEach(function(el) {
    el.addEventListener('dragstart', function(e) {
      var parent = el.parentElement;
      // 只在 sb-zone-body 或 sb-folder-items 内允许拖拽
      if (!parent || (!parent.classList.contains('sb-zone-body') && !parent.classList.contains('sb-folder-items'))) return;
      dragGroup = parent;
      var siblings = Array.from(parent.querySelectorAll('.sb-item'));
      dragIndex = siblings.indexOf(el);
      dragSrc = el;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', '');
      setTimeout(function() { if (dragSrc) dragSrc.classList.add('sb-dragging'); }, 0);
    });

    el.addEventListener('dragend', function() {
      if (dragSrc) dragSrc.classList.remove('sb-dragging');
      document.querySelectorAll('.sb-item.sb-drag-over').forEach(function(x) { x.classList.remove('sb-drag-over'); });
      dragSrc = null; dragGroup = null; dragIndex = -1;
    });

    el.addEventListener('dragover', function(e) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      if (el !== dragSrc && el.parentElement === dragGroup) {
        document.querySelectorAll('.sb-item.sb-drag-over').forEach(function(x) { x.classList.remove('sb-drag-over'); });
        el.classList.add('sb-drag-over');
      }
    });

    el.addEventListener('dragleave', function() { el.classList.remove('sb-drag-over'); });

    el.addEventListener('drop', function(e) {
      e.preventDefault();
      el.classList.remove('sb-drag-over');
      if (!dragSrc || el === dragSrc || el.parentElement !== dragGroup) return;

      var siblings = Array.from(dragGroup.querySelectorAll('.sb-item'));
      var ti = siblings.indexOf(el);
      if (ti > dragIndex) { dragGroup.insertBefore(dragSrc, el.nextSibling); }
      else { dragGroup.insertBefore(dragSrc, el); }

      var gid = dragGroup.id;
      if (gid === 'sb-projects') {
        var moved = projects.splice(dragIndex, 1)[0];
        var nt = ti > dragIndex ? ti - 1 : ti;
        projects.splice(nt < 0 ? 0 : nt, 0, moved);
      } else {
        // 文件夹拖拽
        var m = gid.match(/^kb-folder-(\d+)$/);
        if (m) {
          var gIdx = parseInt(m[1]);
          moved = groups[gIdx].items.splice(dragIndex, 1)[0];
          nt = ti > dragIndex ? ti - 1 : ti;
          groups[gIdx].items.splice(nt < 0 ? 0 : nt, 0, moved);
        }
      }
    });
  });

  /* ── 最近打开 ── */
  var MAX_RECENT = 5;
  var R_KEY = 'kb_recent';
  var pageTitle = active;
  var pageEmoji = script.getAttribute('data-emoji') || '📄';

  var recent = [];
  try { recent = JSON.parse(localStorage.getItem(R_KEY)) || []; } catch(e) {}
  recent = recent.filter(function(item) { return item.href !== currentHref; });
  if (currentHref !== 'index.html') {
    recent.unshift({ title: pageTitle, emoji: pageEmoji, href: currentHref });
  }
  if (recent.length > MAX_RECENT) recent = recent.slice(0, MAX_RECENT);
  localStorage.setItem(R_KEY, JSON.stringify(recent));

  var section = document.getElementById('recent-section');
  var list = document.getElementById('sb-recent');
  if (recent.length === 0) {
    if (section) section.style.display = 'none';
  } else {
    if (section) section.style.display = '';
    if (list) {
      list.innerHTML = recent.map(function(item) {
        var activeCls = currentHref === item.href ? ' active' : '';
        return '<a href="' + base + item.href + '" class="sb-item' + activeCls + '">' +
          '<span class="sb-icon">' + ico(ICONS['file-text']) + '</span>' + item.title + '</a>';
      }).join('');
    }
  }
})();
