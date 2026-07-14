/* ═══════════════════════════════════════════════════════
   知识库 · 共享侧边栏组件 v5
   元数据驱动：扫描 kb-meta → 自动生成导航
   依赖：assets/kb-scanner.js（需在 sidebar.js 之前加载）

   用法：<script src="路径/kb-scanner.js"></script>
         <script src="路径/sidebar.js" data-base="../" data-active="页面名" data-emoji="📄"></script>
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
    tag:
      '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/>' +
      '<line x1="7" y1="7" x2="7.01" y2="7"/>'
  };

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
     buildSidebarHTML — 纯函数，根据数据生成 HTML
     ═══════════════════════════════════════════════ */
  function buildSidebarHTML(groups, projects) {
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

    /* ── 标签入口 ── */
    html += '<div class="sb-zone sb-zone-tags">';
    html += '<a href="' + base + 'tags.html" class="sb-item' + (currentHref === 'tags.html' ? ' active' : '') + '">' +
      '<span class="sb-icon">' + ico(ICONS.tag) + '</span>标签</a>';
    html += '</div>';

    html += '</aside>';

    /* ── 右侧内容工具栏 ── */
    html += '<nav class="content-toolbar" id="contentToolbar">';
    html += '<button class="tb-btn" id="tb-add-text" data-tip="添加文字块" title="添加文字块">T</button>';
    html += '<button class="tb-btn" id="tb-add-image" data-tip="添加图片块" title="添加图片块">' + ico('<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>', 18, 18) + '</button>';
    html += '</nav>';
    return html;
  }

  /* ═══════════════════════════════════════════════
     setupSidebarEvents — 绑定所有交互事件
     ═══════════════════════════════════════════════ */
  function setupSidebarEvents(groups, projects) {
    /* ── 新建按钮 ── */
    var newBtn = document.getElementById('sb-new-btn');
    if (newBtn) {
      newBtn.onclick = function() {
        var title = prompt('新建页面\n输入标题：');
        if (!title || !title.trim()) return;
        title = title.trim();
        var today = new Date().toISOString().slice(0, 10);
        var slug = title.replace(/[\s　]+/g, '');

        // YAML frontmatter + 基础内容
        var mdContent = '---\n' +
          'title: ' + title + '\n' +
          'category: 其他\n' +
          'tags: []\n' +
          'emoji: 📄\n' +
          'date: ' + today + '\n' +
          'description: 待填写...\n' +
          '---\n\n' +
          '# ' + title + '\n\n' +
          '待填写...\n';

        var mdRelPath = 'knowledge/' + slug + '.md';
        var htmlRelPath = 'knowledge/' + slug + '.html';

        if (window.kbAPI && window.kbAPI.writeFile && window.kbAPI.mdToHtml) {
          window.kbAPI.writeFile(mdRelPath, mdContent).then(function() {
            return window.kbAPI.mdToHtml(mdContent, {});
          }).then(function(htmlContent) {
            return window.kbAPI.writeFile(htmlRelPath, htmlContent);
          }).then(function() {
            if (window.__KB_SCANNER__) window.__KB_SCANNER__.clearCache();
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

        // 拖拽只做视觉移动，不持久化（刷新后从元数据重新生成）
      });
    });

    /* ── 右侧工具栏按钮 ── */
    var toolbar = document.getElementById('contentToolbar');
    var content = document.querySelector('.content') || document.querySelector('.pure-text');

    // 只在内容页显示工具栏
    if (toolbar && content) {
      setTimeout(function() { toolbar.classList.add('visible'); }, 300);

      // 添加文字块
      var tbText = document.getElementById('tb-add-text');
      if (tbText) {
        tbText.onclick = function() {
          var div = document.createElement('div');
          div.className = 'pt-block';
          div.innerHTML = '<p>新段落...</p>';
          var hr = document.createElement('hr');
          hr.className = 'pt-divider';
          content.appendChild(hr);
          content.appendChild(div);
          content.scrollTop = content.scrollHeight;
        };
      }

      // 添加图片块
      var tbImg = document.getElementById('tb-add-image');
      if (tbImg) {
        tbImg.onclick = function() {
          var div = document.createElement('div');
          div.className = 'pt-block';
          div.innerHTML = '<figure class="figure-single" style="border:2px dashed var(--border);border-radius:var(--radius);padding:48px 24px;text-align:center;cursor:pointer;background:var(--bg);"><div style="font-size:32px;color:var(--light-muted);margin-bottom:8px;">+</div><p style="font-size:13px;color:var(--light-muted);">点击选择图片</p></figure>';
          var hr = document.createElement('hr');
          hr.className = 'pt-divider';
          content.appendChild(hr);
          content.appendChild(div);
          content.scrollTop = content.scrollHeight;

          // 点击占位框 → 选择图片
          var placeholder = div.querySelector('figure');
          if (placeholder) {
            placeholder.onclick = function() {
              // 创建隐藏的 file input
              var input = document.createElement('input');
              input.type = 'file';
              input.accept = 'image/*';
              input.onchange = function() {
                var file = input.files[0];
                if (!file) return;
                // 对于 Electron，用 kbAPI 复制文件到 knowledge/
                if (window.kbAPI && window.kbAPI.readFile) {
                  // 暂时用 file:// 路径显示预览
                  var reader = new FileReader();
                  reader.onload = function(e) {
                    var img = document.createElement('img');
                    img.src = e.target.result;
                    img.alt = file.name;
                    var figcaption = document.createElement('figcaption');
                    figcaption.textContent = file.name + ' · 待补充设计师信息';
                    placeholder.innerHTML = '';
                    placeholder.style.border = 'none';
                    placeholder.style.padding = '0';
                    placeholder.style.background = 'transparent';
                    placeholder.style.cursor = 'default';
                    placeholder.style.textAlign = '';
                    placeholder.appendChild(img);
                    placeholder.appendChild(figcaption);
                  };
                  reader.readAsDataURL(file);
                }
              };
              input.click();
            };
          }
        };
      }
    }
  }

  /* ═══════════════════════════════════════════════
     setupRecent — 最近打开记录
     ═══════════════════════════════════════════════ */
  function setupRecent() {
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
  }

  /* ═══════════════════════════════════════════════
     renderSidebar — 渲染侧边栏到 DOM
     ═══════════════════════════════════════════════ */
  function renderSidebar(groups, projects) {
    // 移除旧 sidebar（如果存在）
    var oldSb = document.querySelector('.sidebar');
    if (oldSb) oldSb.remove();
    var oldBtn = document.getElementById('sbToggle');
    if (oldBtn) oldBtn.remove();

    // 插入新 HTML
    var html = buildSidebarHTML(groups, projects);
    document.body.insertAdjacentHTML('afterbegin', html);

    // 绑定事件
    setupSidebarEvents(groups, projects);
    setupRecent();
  }

  /* ═══════════════════════════════════════════════
     主流程：缓存 → 降级 → 异步刷新
     ═══════════════════════════════════════════════ */

  // Step 1: 从 localStorage 缓存获取（立刻渲染）
  var cached = window.__KB_SCANNER__ ? window.__KB_SCANNER__.getCache() : null;
  if (cached && cached.groups && cached.groups.length > 0) {
    renderSidebar(cached.groups, cached.projects || []);
  } else if (window.__KB_FALLBACK__) {
    // Step 2: 降级到硬编码数据
    renderSidebar(window.__KB_FALLBACK__.groups, window.__KB_FALLBACK__.projects || []);
  }

  // Step 3: 后台异步刷新（仅 Ketter 环境）
  if (window.kbAPI && window.__KB_SCANNER__) {
    setTimeout(function() {
      window.__KB_SCANNER__.scanAll().then(function(result) {
        if (result && result.groups) {
          window.__KB_SCANNER__.saveCache(result);
          // 重新渲染以获取最新数据
          renderSidebar(result.groups, result.projects || []);
        }
      }).catch(function(e) {
        console.warn('[sidebar] 后台扫描失败:', e);
      });
    }, 100);
  }
})();
