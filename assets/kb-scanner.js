/* ═══════════════════════════════════════════════════════
   知识库 · 元数据扫描器 v2
   扫描 .md 文件的 YAML frontmatter，按 category 分组。
   降级时回退到 .html 的 <script id="kb-meta">。

   用法：<script src="../assets/kb-scanner.js"></script>
   暴露：window.__KB_FALLBACK__ 和 window.__KB_SCANNER__
   ═══════════════════════════════════════════════════════ */

(function() {
  'use strict';

  var CACHE_KEY = 'kb_scanner_cache_v5';
  var CACHE_TTL = 5 * 60 * 1000;

  /* ── 降级数据（浏览器无 kbAPI 时使用）── */
  var FALLBACK = {
    groups: [
      { id:'编程', items:[
        { id:'火星人范式八步', title:'火星人范式八步', href:'knowledge/火星人范式八步.html' },
        { id:'AI协作三原则', title:'AI协作三原则', href:'knowledge/AI协作三原则.html' },
        { id:'React动画状态机', title:'React动画状态机', href:'knowledge/React动画状态机.html' },
        { id:'知识库插件架构设计', title:'知识库插件架构设计', href:'knowledge/知识库插件架构设计.html' },
        { id:'AI-First架构与知识存储分层', title:'AI-First架构与知识存储分层', href:'knowledge/AI-First架构与知识存储分层.html' },
        { id:'文本创作工具的深层连接', title:'文本创作工具的深层连接', href:'knowledge/文本创作工具的深层连接.html' },
        { id:'技术选择的隐藏逻辑', title:'技术选择的隐藏逻辑', href:'knowledge/技术选择的隐藏逻辑.html' },
        { id:'Shader弥散渐变背景探索', title:'Shader弥散渐变背景探索', href:'knowledge/Shader弥散渐变背景探索.html' },
        { id:'命名约定的单一真相源', title:'命名约定的单一真相源', href:'knowledge/命名约定的单一真相源.html' }
      ]},
      { id:'生命教育', items:[
        { id:'习惯的力量', title:'习惯的力量', href:'knowledge/习惯的力量.html' },
        { id:'抚仙湖新生命模型', title:'抚仙湖新生命模型', href:'knowledge/抚仙湖新生命模型.html' },
        { id:'AI写作助手设计', title:'AI写作助手设计', href:'knowledge/AI写作助手设计.html' },
        { id:'生命体验与认知错配', title:'生命体验与认知错配', href:'knowledge/生命体验与认知错配.html' }
      ]},
      { id:'社会', items:[
        { id:'制胜联盟-独裁者手册', title:'制胜联盟-独裁者手册', href:'knowledge/制胜联盟-独裁者手册.html' }
      ]},
      { id:'设计', items:[
        { id:'零跳转配置原则', title:'零跳转配置原则', href:'knowledge/零跳转配置原则.html' },
        { id:'Emoji盖章感理论', title:'Emoji盖章感理论', href:'knowledge/Emoji盖章感理论.html' },
        { id:'笔记工具光谱', title:'笔记工具光谱', href:'knowledge/笔记工具光谱.html' },
        { id:'源架肤-底层原理', title:'源·架·肤：底层原理', href:'knowledge/源架肤-底层原理.html' }
      ]},
      { id:'其他', items:[
        { id:'深夜散步与灵感的非科学观察', title:'深夜散步与灵感的非科学观察', href:'knowledge/深夜散步与灵感的非科学观察.html' }
      ]}
    ],
    projects: [
      { id:'二级生命教练考核', title:'二级生命教练考核', badge:'39%', href:'projects/二级生命教练考核.html' },
      { id:'Otopia产品开发', title:'Otopia 产品开发', href:'projects/Otopia产品开发.html' }
    ]
  };

  /* ── YAML frontmatter 微型解析器 ── */
  function parseYamlFrontmatter(content) {
    var lines = content.split('\n');
    if (lines[0] && lines[0].trim() !== '---') return null;

    var meta = {};
    for (var i = 1; i < lines.length; i++) {
      var line = lines[i];
      if (line.trim() === '---') break;
      var m = line.match(/^(\w+):\s*(.*)/);
      if (m) {
        var key = m[1];
        var val = m[2].trim();
        // 数组
        if (val.startsWith('[') && val.endsWith(']')) {
          try { val = JSON.parse(val); } catch (_) {
            val = val.slice(1, -1).split(',').map(function(s) { return s.trim().replace(/^["']|["']$/g, ''); });
          }
        }
        // 字符串引号
        if (typeof val === 'string' && (val.startsWith('"') || val.startsWith("'"))) {
          val = val.slice(1, -1);
        }
        meta[key] = val;
      }
    }
    return Object.keys(meta).length > 0 ? meta : null;
  }

  /* ── 从 .md 文件提取元数据 ── */
  function extractMeta(mdContent, mdFileName) {
    var fm = parseYamlFrontmatter(mdContent);
    if (fm) {
      fm._mdFile = mdFileName;
      fm._htmlFile = mdFileName.replace(/\.md$/, '.html');
      return fm;
    }
    // 降级：从文件名推导
    var name = mdFileName.replace('.md', '');
    return {
      title: name,
      category: '其他',
      tags: [],
      emoji: '📄',
      date: '',
      description: '',
      _mdFile: mdFileName,
      _htmlFile: mdFileName.replace(/\.md$/, '.html')
    };
  }

  /* ── 回退：从 .html 的 kb-meta 提取（旧格式兼容）── */
  function extractMetaFromHtml(htmlContent, htmlFileName) {
    var match = htmlContent.match(/<script\b[^>]*id="kb-meta"[^>]*>([\s\S]*?)<\/script>/);
    if (match) {
      try {
        var meta = JSON.parse(match[1]);
        meta._htmlFile = htmlFileName;
        meta._mdFile = htmlFileName.replace(/\.html$/, '.md');
        return meta;
      } catch (e) {}
    }
    var name = htmlFileName.replace('.html', '');
    return {
      title: name,
      category: '其他',
      tags: [],
      emoji: '📄',
      date: '',
      description: '',
      _htmlFile: htmlFileName,
      _mdFile: htmlFileName.replace(/\.html$/, '.md')
    };
  }

  /* ── 扫描所有文件 ── */
  async function scanAll() {
    if (!window.kbAPI) return null;

    try {
      var dirs = await Promise.all([
        window.kbAPI.listDir('knowledge'),
        window.kbAPI.listDir('projects')
      ]);
      var kFiles = dirs[0] || [];
      var pFiles = dirs[1] || [];

      // 优先扫描 .md 文件，没有 .md 的回退到 .html
      var kMdFiles = kFiles.filter(function(f) { return f.endsWith('.md'); });
      var pHtmlFiles = pFiles.filter(function(f) { return f.endsWith('.html'); });
      // 扫描 projects 下的子目录
      var pSubdirs = pFiles.filter(function(f) { return !f.includes('.'); });

      var allReads = [];

      // 读 knowledge/*.md
      kMdFiles.forEach(function(f) {
        allReads.push(
          window.kbAPI.readFile('knowledge/' + f).then(function(content) {
            var meta = extractMeta(content, f);
            meta._dir = 'knowledge';
            return meta;
          }).catch(function() { return null; })
        );
      });

      // 如果某个页面有 .html 但没有 .md（旧文件），从 .html 的 kb-meta 读取
      var kHtmlFiles = kFiles.filter(function(f) { return f.endsWith('.html'); });
      var mdNameSet = {};
      kMdFiles.forEach(function(f) { mdNameSet[f.replace(/\.md$/, '')] = true; });
      kHtmlFiles.forEach(function(f) {
        var baseName = f.replace('.html', '');
        if (!mdNameSet[baseName]) {
          allReads.push(
            window.kbAPI.readFile('knowledge/' + f).then(function(content) {
              var meta = extractMetaFromHtml(content, f);
              meta._dir = 'knowledge';
              return meta;
            }).catch(function() { return null; })
          );
        }
      });

      // 读 projects/*.html
      pHtmlFiles.forEach(function(f) {
        allReads.push(
          window.kbAPI.readFile('projects/' + f).then(function(content) {
            var meta = extractMetaFromHtml(content, f);
            meta._dir = 'projects';
            return meta;
          }).catch(function() { return null; })
        );
      });

      // 扫描 projects 子目录中的 .md/.html
      var subReads = [];
      pSubdirs.forEach(function(sub) {
        subReads.push(
          window.kbAPI.listDir('projects/' + sub).then(function(subFiles) {
            var subMdFiles = subFiles.filter(function(f) { return f.endsWith('.md'); });
            var subHtmlFiles = subFiles.filter(function(f) { return f.endsWith('.html'); });
            return { sub: sub, mdFiles: subMdFiles, htmlFiles: subHtmlFiles };
          }).catch(function() { return null; })
        );
      });

      var subResults = (await Promise.all(subReads)).filter(Boolean);
      subResults.forEach(function(sr) {
        var sub = sr.sub;
        sr.mdFiles.forEach(function(f) {
          allReads.push(
            window.kbAPI.readFile('projects/' + sub + '/' + f).then(function(content) {
              var meta = extractMeta(content, f);
              meta._dir = 'projects';
              meta._subdir = sub;
              return meta;
            }).catch(function() { return null; })
          );
        });
        // 回退到 .html
        var mdNames = {};
        sr.mdFiles.forEach(function(f) { mdNames[f.replace(/\.md$/, '')] = true; });
        sr.htmlFiles.forEach(function(f) {
          var baseName = f.replace('.html', '');
          if (!mdNames[baseName]) {
            allReads.push(
              window.kbAPI.readFile('projects/' + sub + '/' + f).then(function(content) {
                var meta = extractMetaFromHtml(content, f);
                meta._dir = 'projects';
                meta._subdir = sub;
                return meta;
              }).catch(function() { return null; })
            );
          }
        });
      });

      var allMeta = (await Promise.all(allReads)).filter(Boolean);

      // 去重（按 title）
      var seen = {};
      allMeta = allMeta.filter(function(m) {
        var key = m.title + '|' + (m._dir || '');
        if (seen[key]) return false;
        seen[key] = true;
        return true;
      });

      // 分离 projects
      var projMeta = [];
      var knowledgeMeta = [];
      allMeta.forEach(function(m) {
        if (m.category === '项目' || m._dir === 'projects') {
          projMeta.push(m);
        } else {
          knowledgeMeta.push(m);
        }
      });

      // 按 category 分组
      var CAT_ORDER = ['编程', '生命教育', '社会', '设计', '其他'];
      var groupMap = {};
      knowledgeMeta.forEach(function(m) {
        var cat = m.category || '其他';
        if (!groupMap[cat]) groupMap[cat] = [];
        groupMap[cat].push(m);
      });

      var groups = [];
      CAT_ORDER.forEach(function(cat) {
        if (groupMap[cat] && groupMap[cat].length > 0) {
          groups.push({ id: cat, items: metaToItems(groupMap[cat], 'knowledge') });
          delete groupMap[cat];
        }
      });
      Object.keys(groupMap).sort().forEach(function(cat) {
        if (groupMap[cat] && groupMap[cat].length > 0) {
          groups.push({ id: cat, items: metaToItems(groupMap[cat], 'knowledge') });
        }
      });

      var projects = metaToItems(projMeta, 'projects');

      return { groups: groups, projects: projects, ts: Date.now() };
    } catch (e) {
      console.error('[kb-scanner] 扫描失败:', e);
      return null;
    }
  }

  /* ── meta → sidebar 条目 ── */
  function metaToItems(metaList, dir) {
    return metaList.map(function(m) {
      var hrefFile = m._htmlFile || m._mdFile.replace(/\.md$/, '') + '.html';
      var prefix = m._subdir ? dir + '/' + m._subdir + '/' : dir + '/';
      var item = {
        id: m.title,
        title: m.title,
        href: prefix + hrefFile,
        _meta: m
      };
      return item;
    });
  }

  /* ── localStorage 缓存 ── */
  function getCache() {
    try {
      var raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      var cache = JSON.parse(raw);
      if (cache.ts && (Date.now() - cache.ts) < CACHE_TTL) return cache;
    } catch (e) {}
    return null;
  }

  function saveCache(data) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({
        v: 5, ts: Date.now(),
        groups: data.groups, projects: data.projects
      }));
    } catch (e) {}
  }

  function clearCache() {
    try { localStorage.removeItem(CACHE_KEY); } catch (e) {}
  }

  /* ── 暴露全局 API ── */
  window.__KB_FALLBACK__ = FALLBACK;
  window.__KB_SCANNER__ = {
    scanAll: scanAll,
    getCache: getCache,
    saveCache: saveCache,
    clearCache: clearCache
  };
})();
