/* 朋友圈页面：构建期抓取的友链数据，纯前端渲染，不依赖外部服务 */
(function () {
  var DATA_URL = '/fcircle/friends.json';
  var state = { data: null, tab: 'posts', sort: 'created', query: '' };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fallbackAvatar(el) {
    var name = el.getAttribute('data-name') || '?';
    el.style.display = 'none';
    var span = document.createElement('span');
    span.className = 'friends-avatar-fallback';
    span.textContent = name.slice(0, 1);
    el.parentNode.appendChild(span);
  }

  function renderStats() {
    var s = state.data.statistics || {};
    var set = function (id, val) {
      var el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    set('fs-friends', s.friends || 0);
    set('fs-active', s.active || 0);
    set('fs-articles', s.articles || 0);
    set('fs-updated', (s.last_updated || '').slice(5, 10) || '--');
    var upEl = document.getElementById('fs-updated');
    if (upEl && s.last_updated) upEl.title = s.last_updated;
  }

  function matchQuery(item, query) {
    if (!query) return true;
    var q = query.toLowerCase();
    var hay = [item.title, item.author, item.site, item.name, item.link, item.descr]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return hay.indexOf(q) !== -1;
  }

  function renderPosts() {
    var box = document.getElementById('friends-posts');
    if (!box) return;
    var list = (state.data.articles || []).filter(function (it) {
      return matchQuery(it, state.query);
    });
    list.sort(function (a, b) {
      var ka = a[state.sort] || '';
      var kb = b[state.sort] || '';
      return kb.localeCompare(ka);
    });

    if (!list.length) {
      box.innerHTML = '';
      toggleEmpty(true);
      return;
    }
    toggleEmpty(false);

    box.innerHTML = list
      .map(function (it) {
        var date = it[state.sort] || it.created || it.updated || '';
        return (
          '<a class="friends-card" href="' + esc(it.link) + '" target="_blank" rel="noopener">' +
          '<span class="friends-card-avatar">' +
          '<img src="' + esc(it.avatar) + '" alt="' + esc(it.author) + '" loading="lazy" referrerpolicy="no-referrer" data-name="' + esc(it.author) + '" onerror="window.__friendAvatarFail(this)">' +
          '</span>' +
          '<span class="friends-card-body">' +
          '<span class="friends-card-title">' + esc(it.title) + '</span>' +
          '<span class="friends-card-meta"><span class="friends-card-site">' + esc(it.author) + '</span>' +
          '<span class="friends-card-date">' + esc(date) + '</span></span>' +
          '</span></a>'
        );
      })
      .join('');
  }

  function renderSites() {
    var box = document.getElementById('friends-sites');
    if (!box) return;
    var list = (state.data.friends || []).filter(function (it) {
      return matchQuery(it, state.query);
    });
    list.sort(function (a, b) {
      return (b.last_post || '').localeCompare(a.last_post || '');
    });

    if (!list.length) {
      box.innerHTML = '';
      toggleEmpty(true);
      return;
    }
    toggleEmpty(false);

    box.innerHTML = list
      .map(function (it) {
        var badge = it.active
          ? '<span class="friends-badge is-active">活跃</span>'
          : '<span class="friends-badge">静默</span>';
        var last = it.last_post ? '最近 ' + esc(it.last_post) : it.error ? '读取失败' : '暂无文章';
        return (
          '<a class="friends-site-card" href="' + esc(it.link) + '" target="_blank" rel="noopener">' +
          '<span class="friends-site-avatar">' +
          '<img src="' + esc(it.avatar) + '" alt="' + esc(it.name) + '" loading="lazy" referrerpolicy="no-referrer" data-name="' + esc(it.name) + '" onerror="window.__friendAvatarFail(this)">' +
          '</span>' +
          '<span class="friends-site-body">' +
          '<span class="friends-site-name">' + esc(it.name) + badge + '</span>' +
          '<span class="friends-site-desc">' + esc(it.descr || it.link) + '</span>' +
          '<span class="friends-site-date">' + last + '</span>' +
          '</span></a>'
        );
      })
      .join('');
  }

  function toggleEmpty(show) {
    var empty = document.getElementById('friends-empty');
    if (empty) empty.hidden = !show;
    var posts = document.getElementById('friends-posts');
    var sites = document.getElementById('friends-sites');
    if (posts) {
      if (state.tab === 'posts' && show) posts.innerHTML = '';
    }
    if (sites) {
      if (state.tab === 'sites' && show) sites.innerHTML = '';
    }
  }

  function render() {
    if (!state.data) return;
    var posts = document.getElementById('friends-posts');
    var sites = document.getElementById('friends-sites');
    if (posts) posts.hidden = state.tab !== 'posts';
    if (sites) sites.hidden = state.tab !== 'sites';
    if (state.tab === 'posts') renderPosts();
    else renderSites();
  }

  function bind() {
    var zone = document.getElementById('friends-zone');
    if (!zone) return false;
    if (zone.getAttribute('data-bound') === '1') return true;
    zone.setAttribute('data-bound', '1');

    zone.querySelectorAll('.friends-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        zone.querySelectorAll('.friends-tab').forEach(function (b) {
          b.classList.remove('is-active');
        });
        btn.classList.add('is-active');
        state.tab = btn.getAttribute('data-tab');
        render();
      });
    });

    zone.querySelectorAll('.friends-sort-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        zone.querySelectorAll('.friends-sort-btn').forEach(function (b) {
          b.classList.remove('is-active');
        });
        btn.classList.add('is-active');
        state.sort = btn.getAttribute('data-sort');
        render();
      });
    });

    var search = document.getElementById('friends-search');
    if (search) {
      var timer = null;
      search.addEventListener('input', function () {
        clearTimeout(timer);
        var val = search.value.trim();
        timer = setTimeout(function () {
          state.query = val;
          render();
        }, 160);
      });
    }
    return true;
  }

  window.__friendAvatarFail = fallbackAvatar;

  function start() {
    if (!bind()) return;
    if (state.data) {
      render();
      return;
    }
    fetch(DATA_URL, { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        state.data = data;
        var loading = document.getElementById('friends-loading');
        if (loading) loading.hidden = true;
        renderStats();
        render();
      })
      .catch(function (err) {
        var loading = document.getElementById('friends-loading');
        if (loading) loading.textContent = '友链数据读取失败：' + err.message;
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
  document.addEventListener('pjax:complete', function () {
    state.data = null;
    setTimeout(start, 60);
  });
})();
