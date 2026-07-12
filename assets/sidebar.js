/* ═══════════════════════════════════════════════════════
   知识库 · 共享侧边栏组件
   一个文件管理：侧边栏 + 折叠分组 + 全屏切换 + 最近打开
   用法：<script src="路径/sidebar.js" data-base="../" data-active="页面名"></script>
   ═══════════════════════════════════════════════════════ */

(function() {
  var script = document.currentScript;
  var base = script.getAttribute('data-base') || '';
  var active = script.getAttribute('data-active') || '';

  /* ── 分组数据 ── */
  var groups = [
    { emoji:'💻', name:'编程', items:[
      { id:'火星人范式八步', emoji:'🪐', title:'火星人范式八步' },
      { id:'AI协作三原则', emoji:'🤝', title:'AI协作三原则' },
      { id:'React动画状态机', emoji:'⚛️', title:'React动画状态机' },
    ]},
    { emoji:'🌱', name:'生命教育', items:[
      { id:'习惯的力量', emoji:'🌻', title:'习惯的力量', badge:'<span class="sb-badge">8章</span>', href:'knowledge/习惯的力量.html' },
      { id:'AI写作助手设计', emoji:'🎭', title:'AI写作助手设计' },
      { id:'生命体验与认知错配', emoji:'🧠', title:'生命体验与认知错配', suffix:'纯文本', href:'knowledge/生命体验与认知错配-纯文本.html' },
    ]},
    { emoji:'🏛️', name:'社会', items:[
      { id:'制胜联盟-独裁者手册', emoji:'👑', title:'制胜联盟-独裁者手册' },
    ]},
    { emoji:'🎨', name:'设计', items:[
      { id:'零跳转配置原则', emoji:'⚡', title:'零跳转配置原则' },
      { id:'Emoji盖章感理论', emoji:'🏷️', title:'Emoji盖章感理论' },
      { id:'笔记工具光谱', emoji:'🌈', title:'笔记工具光谱' },
    ]},
    { emoji:'📦', name:'其他', items:[
      { id:'深夜散步与灵感的非科学观察', emoji:'🌙', title:'深夜散步与灵感的非科学观察', suffix:'纯文本', href:'knowledge/深夜散步与灵感的非科学观察-纯文本.html' },
    ]}
  ];

  var projects = [
    { id:'二级生命教练考核', emoji:'📋', title:'二级生命教练考核', badge:'<span class="sb-badge" style="background:var(--accent-dim);color:var(--accent);">39%</span>', href:'projects/二级生命教练考核.html' },
    { id:'Otopia产品开发', emoji:'🛠️', title:'Otopia 产品开发', href:'projects/Otopia产品开发.html' },
  ];

  /* ── 辅助：生成知识库链接 ── */
  function mkLink(item) {
    var slug = item.id;
    var href = item.href || ('knowledge/' + slug + '.html');
    var cls = (active === item.title) ? ' class="active"' : '';
    var badge = item.badge || '';
    var suf = item.suffix ? ' <span class="sb-suffix">' + item.suffix + '</span>' : '';
    return '<a href="' + base + href + '"' + cls + '><span class="sb-icon">' + item.emoji + '</span> ' + item.title + suf + badge + '</a>';
  }

  /* ── 构建侧边栏 ── */
  var html = '';
  html += '<button class="sidebar-toggle" id="sbToggle" title="隐藏侧边栏" style="left:226px;">◂</button>';
  html += '<aside class="sidebar">';
  html += '<a href="' + base + 'index.html" class="sb-brand">📓 知识<span>库</span></a>';

  /* 首页 */
  html += '<div class="sb-section">';
  html += '<a href="' + base + 'index.html"' + (active==='首页'?' class="active"':'') + '><span class="sb-icon">🏠</span> 首页</a>';
  html += '</div>';

  /* 最近打开 */
  html += '<div class="sb-section" id="recent-section" style="display:none;">';
  html += '<div class="sb-group-toggle" data-group="recent">最近打开 <span class="sb-chevron">▾</span></div>';
  html += '<div class="sb-group-items" id="recent-list"></div>';
  html += '</div>';

  /* 知识库分组 */
  html += '<div class="sb-section">';
  html += '<div class="sb-section-title">📓 知识库</div>';

  for (var g = 0; g < groups.length; g++) {
    var group = groups[g];
    var groupId = 'group-' + g;
    /* 检查这个分组里是否有当前活跃的页面 */
    var hasActive = false;
    for (var i = 0; i < group.items.length; i++) {
      if (active === group.items[i].title) { hasActive = true; break; }
    }
    var collapsedClass = hasActive ? '' : ' collapsed';
    html += '<div class="sb-group-toggle" data-group="' + groupId + '">' +
      '<span class="sb-chevron">' + (hasActive ? '▾' : '▸') + '</span> ' +
      group.emoji + ' ' + group.name + '</div>';
    html += '<div class="sb-group-items' + collapsedClass + '" id="' + groupId + '">';
    for (var j = 0; j < group.items.length; j++) {
      html += mkLink(group.items[j]);
    }
    html += '</div>';
  }

  html += '</div>';

  /* 项目 */
  html += '<div class="sb-section">';
  html += '<div class="sb-section-title">🎯 项目</div>';
  for (var p = 0; p < projects.length; p++) {
    html += mkLink(projects[p]);
  }
  html += '</div>';

  html += '</aside>';

  /* ── 注入到 body 最前面 ── */
  document.body.insertAdjacentHTML('afterbegin', html);

  /* ── 分组折叠逻辑 ── */
  var G_KEY = 'kb_groups';
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(G_KEY)) || {}; } catch(e) {}

  var toggles = document.querySelectorAll('.sb-group-toggle');
  toggles.forEach(function(toggle) {
    var gid = toggle.getAttribute('data-group');
    var items = document.getElementById(gid);
    var chevron = toggle.querySelector('.sb-chevron');

    /* 恢复保存状态 */
    if (saved[gid] === true && !items.classList.contains('collapsed')) {
      items.classList.add('collapsed');
      if (chevron) chevron.textContent = '▸';
    }
    if (saved[gid] === false && items.classList.contains('collapsed')) {
      items.classList.remove('collapsed');
      if (chevron) chevron.textContent = '▾';
    }

    toggle.onclick = function() {
      var isNow = items.classList.toggle('collapsed');
      if (chevron) chevron.textContent = isNow ? '▸' : '▾';
      saved[gid] = isNow;
      localStorage.setItem(G_KEY, JSON.stringify(saved));
    };
  });

  /* ── 侧边栏折叠（Mac 风格按钮） ── */
  var sb = document.querySelector('.sidebar');
  var mn = document.querySelector('.main');
  var btn = document.getElementById('sbToggle');
  var B_KEY = 'kb_sidebar';

  function updateToggle() {
    var c = sb.classList.contains('collapsed');
    btn.style.left = c ? '8px' : '224px';
    btn.textContent = c ? '▸' : '◂';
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

  /* ── 最近打开 ── */
  var MAX_RECENT = 5;
  var R_KEY = 'kb_recent';
  var pageTitle = active;
  var pageEmoji = script.getAttribute('data-emoji') || '📄';
  var parts = window.location.pathname.split('/').filter(Boolean);
  var relHref = parts.slice(-2).join('/');
  if (!relHref.includes('.')) relHref = 'index.html';

  var recent = [];
  try { recent = JSON.parse(localStorage.getItem(R_KEY)) || []; } catch(e) {}
  recent = recent.filter(function(item) { return item.href !== relHref; });
  recent.unshift({ title: pageTitle, emoji: pageEmoji, href: relHref });
  if (recent.length > MAX_RECENT) recent = recent.slice(0, MAX_RECENT);
  localStorage.setItem(R_KEY, JSON.stringify(recent));

  var section = document.getElementById('recent-section');
  var list = document.getElementById('recent-list');
  if (recent.length === 0) {
    if (section) section.style.display = 'none';
  } else {
    if (section) section.style.display = '';
    if (list) {
      list.innerHTML = recent.map(function(item) {
        return '<a href="' + base + item.href + '"><span class="sb-icon">' + (item.emoji || '📄') + '</span> ' + item.title + '</a>';
      }).join('');
    }
    /* 最近打开分组默认展开 */
    if (saved['recent'] === undefined || saved['recent'] === false) {
      var rItems = document.getElementById('recent-section');
      if (rItems) {
        var rList = rItems.querySelector('.sb-group-items');
        var rChev = rItems.querySelector('.sb-chevron');
        if (rList) rList.classList.remove('collapsed');
        if (rChev) rChev.textContent = '▾';
      }
    }
  }
})();
