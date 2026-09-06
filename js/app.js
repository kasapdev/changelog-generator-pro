/* =====================================================================
   Changelog Generator — app.js
   Build a CHANGELOG.md that follows the Keep a Changelog spec:
   https://keepachangelog.com/en/1.1.0/ — categorized entries per
   version, reorder/edit/delete at both the version and item level,
   a live raw-Markdown preview, .md export, and localStorage autosave.
   Classic script (no modules). Depends on window.WUS.
   ===================================================================== */
(function () {
  'use strict';

  var WUS = window.WUS;
  var STORE_KEY = 'changelog.state';

  var CATEGORIES = [
    { key: 'added', label: 'Added', cls: 'cat-added' },
    { key: 'changed', label: 'Changed', cls: 'cat-changed' },
    { key: 'deprecated', label: 'Deprecated', cls: 'cat-deprecated' },
    { key: 'removed', label: 'Removed', cls: 'cat-removed' },
    { key: 'fixed', label: 'Fixed', cls: 'cat-fixed' },
    { key: 'security', label: 'Security', cls: 'cat-security' }
  ];

  /* ----------------------------- DOM refs ---------------------------- */
  var projectNameEl = document.getElementById('projectName');
  var versionsList = document.getElementById('versionsList');
  var mdOutput = document.getElementById('mdOutput');
  var previewStats = document.getElementById('previewStats');
  var statusText = document.getElementById('statusText');

  var versionCardTpl = document.getElementById('versionCardTpl');
  var categoryBlockTpl = document.getElementById('categoryBlockTpl');
  var itemRowTpl = document.getElementById('itemRowTpl');

  var state = { projectName: 'My Project', versions: [] };

  /* =================================================================
     STATE HELPERS
     ================================================================= */
  function emptyCategories() {
    var c = {};
    CATEGORIES.forEach(function (cat) { c[cat.key] = []; });
    return c;
  }
  function newVersion(opts) {
    opts = opts || {};
    return {
      id: WUS.uid(),
      unreleased: !!opts.unreleased,
      version: opts.version || '',
      date: opts.date || '',
      categories: opts.categories || emptyCategories()
    };
  }

  function todayISO() { return new Date().toISOString().slice(0, 10); }

  /* =================================================================
     MARKDOWN GENERATION (Keep a Changelog format)
     ================================================================= */
  function versionHeading(v) {
    if (v.unreleased) return '## [Unreleased]';
    var name = v.version.trim() || 'Unversioned';
    return '## [' + name + ']' + (v.date ? ' - ' + v.date : '');
  }

  function generateMarkdown() {
    var lines = [];
    lines.push('# Changelog');
    lines.push('');
    lines.push('All notable changes to **' + (state.projectName.trim() || 'this project') + '** will be documented in this file.');
    lines.push('');
    lines.push('The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),');
    lines.push('and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).');
    lines.push('');

    state.versions.forEach(function (v) {
      lines.push(versionHeading(v));
      var hasAny = false;
      CATEGORIES.forEach(function (cat) {
        var items = v.categories[cat.key];
        if (items && items.length) {
          hasAny = true;
          lines.push('');
          lines.push('### ' + cat.label);
          lines.push('');
          items.forEach(function (item) { lines.push('- ' + item); });
        }
      });
      if (!hasAny) {
        lines.push('');
        lines.push('_Nothing yet._');
      }
      lines.push('');
    });

    // Trim trailing blank lines, keep a single final newline.
    while (lines.length && lines[lines.length - 1] === '') lines.pop();
    return lines.join('\n') + '\n';
  }

  function renderMarkdown() {
    var md = generateMarkdown();
    mdOutput.textContent = md;
    var bytes;
    try { bytes = new Blob([md]).size; } catch (e) { bytes = new TextEncoder().encode(md).length; }
    previewStats.textContent = md.split('\n').length + ' lines · ' + (bytes < 1024 ? bytes + ' B' : (bytes / 1024).toFixed(1) + ' KB');
    return md;
  }

  /* =================================================================
     PERSISTENCE
     ================================================================= */
  function persist() {
    WUS.store.set(STORE_KEY, state);
    statusText.textContent = 'Saved';
  }
  var persistDebounced = WUS.debounce(persist, 400);

  /* =================================================================
     ITEM ROW RENDERING (within one category, one version)
     ================================================================= */
  function renderItemsList(listEl, v, cat, countBadge) {
    listEl.innerHTML = '';
    var items = v.categories[cat.key];
    items.forEach(function (text, idx) {
      var frag = itemRowTpl.content.cloneNode(true);
      var row = frag.querySelector('[data-item-row]');
      var textEl = row.querySelector('[data-item-text]');
      textEl.textContent = text;

      row.querySelector('[data-item-up]').disabled = idx === 0;
      row.querySelector('[data-item-down]').disabled = idx === items.length - 1;

      row.querySelector('[data-item-up]').addEventListener('click', function () {
        var tmp = items[idx - 1]; items[idx - 1] = items[idx]; items[idx] = tmp;
        renderItemsList(listEl, v, cat, countBadge);
        renderMarkdown(); persist();
      });
      row.querySelector('[data-item-down]').addEventListener('click', function () {
        var tmp = items[idx + 1]; items[idx + 1] = items[idx]; items[idx] = tmp;
        renderItemsList(listEl, v, cat, countBadge);
        renderMarkdown(); persist();
      });
      row.querySelector('[data-item-remove]').addEventListener('click', function () {
        items.splice(idx, 1);
        renderItemsList(listEl, v, cat, countBadge);
        countBadge.textContent = items.length;
        renderMarkdown(); persist();
      });
      row.querySelector('[data-item-edit]').addEventListener('click', function () {
        startEditItem(row, textEl, items, idx, listEl, v, cat, countBadge);
      });

      listEl.appendChild(row);
    });
    if (countBadge) countBadge.textContent = items.length;
  }

  function startEditItem(row, textEl, items, idx, listEl, v, cat, countBadge) {
    if (row.classList.contains('is-editing')) return;
    row.classList.add('is-editing');
    var input = document.createElement('input');
    input.type = 'text';
    input.className = 'item-edit-input';
    input.value = items[idx];
    row.insertBefore(input, textEl);
    input.focus();
    input.select();

    var done = false;
    function commit() {
      if (done) return;
      done = true;
      var val = input.value.trim();
      if (!val) {
        items.splice(idx, 1);
      } else {
        items[idx] = val;
      }
      renderItemsList(listEl, v, cat, countBadge);
      countBadge.textContent = items.length;
      renderMarkdown(); persist();
    }
    function cancel() {
      if (done) return;
      done = true;
      row.classList.remove('is-editing');
      input.remove();
    }
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); commit(); }
      else if (e.key === 'Escape') { e.preventDefault(); cancel(); }
    });
    input.addEventListener('blur', function () { commit(); });
  }

  /* =================================================================
     CATEGORY BLOCK RENDERING
     ================================================================= */
  function buildCategoryBlock(v, cat) {
    var frag = categoryBlockTpl.content.cloneNode(true);
    var block = frag.querySelector('[data-category-block]');
    block.classList.add(cat.cls);
    block.querySelector('[data-category-name]').textContent = cat.label;
    var countBadge = block.querySelector('[data-category-count]');
    var listEl = block.querySelector('[data-items-list]');
    var input = block.querySelector('[data-item-input]');
    var addBtn = block.querySelector('[data-item-add]');

    renderItemsList(listEl, v, cat, countBadge);

    function addItem() {
      var val = input.value.trim();
      if (!val) return;
      v.categories[cat.key].push(val);
      input.value = '';
      renderItemsList(listEl, v, cat, countBadge);
      renderMarkdown(); persist();
      input.focus();
    }
    addBtn.addEventListener('click', addItem);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); addItem(); }
    });

    return block;
  }

  /* =================================================================
     VERSION CARD RENDERING
     ================================================================= */
  function buildVersionCard(v, idx, total) {
    var frag = versionCardTpl.content.cloneNode(true);
    var card = frag.querySelector('[data-version-card]');
    card.setAttribute('data-version-id', v.id);

    var unreleasedInput = card.querySelector('[data-field="unreleased"]');
    var versionInput = card.querySelector('[data-field="version"]');
    var dateInput = card.querySelector('[data-field="date"]');

    unreleasedInput.checked = v.unreleased;
    versionInput.value = v.version;
    dateInput.value = v.date;
    versionInput.disabled = v.unreleased;
    dateInput.disabled = v.unreleased;
    versionInput.placeholder = v.unreleased ? 'n/a' : '1.2.0';

    unreleasedInput.addEventListener('change', function () {
      v.unreleased = unreleasedInput.checked;
      versionInput.disabled = v.unreleased;
      dateInput.disabled = v.unreleased;
      versionInput.placeholder = v.unreleased ? 'n/a' : '1.2.0';
      renderMarkdown(); persist();
    });
    versionInput.addEventListener('input', function () { v.version = versionInput.value; renderMarkdown(); persistDebounced(); });
    dateInput.addEventListener('input', function () { v.date = dateInput.value; renderMarkdown(); persistDebounced(); });

    var upBtn = card.querySelector('[data-move-up]');
    var downBtn = card.querySelector('[data-move-down]');
    upBtn.disabled = idx === 0;
    downBtn.disabled = idx === total - 1;
    upBtn.addEventListener('click', function () {
      var i = state.versions.indexOf(v);
      if (i > 0) {
        state.versions.splice(i, 1);
        state.versions.splice(i - 1, 0, v);
        renderVersions(); renderMarkdown(); persist();
      }
    });
    downBtn.addEventListener('click', function () {
      var i = state.versions.indexOf(v);
      if (i > -1 && i < state.versions.length - 1) {
        state.versions.splice(i, 1);
        state.versions.splice(i + 1, 0, v);
        renderVersions(); renderMarkdown(); persist();
      }
    });
    card.querySelector('[data-remove-version]').addEventListener('click', function () {
      if (!window.confirm('Delete this version and all its entries?')) return;
      var i = state.versions.indexOf(v);
      if (i > -1) state.versions.splice(i, 1);
      renderVersions(); renderMarkdown(); persist();
    });

    var catList = card.querySelector('[data-categories-list]');
    CATEGORIES.forEach(function (cat) { catList.appendChild(buildCategoryBlock(v, cat)); });

    return card;
  }

  function renderVersions() {
    versionsList.innerHTML = '';
    if (state.versions.length === 0) {
      var empty = document.createElement('p');
      empty.className = 'muted';
      empty.style.margin = '0';
      empty.textContent = 'No versions yet — click "Add version" to start your changelog.';
      versionsList.appendChild(empty);
      return;
    }
    state.versions.forEach(function (v, idx) {
      versionsList.appendChild(buildVersionCard(v, idx, state.versions.length));
    });
  }

  /* =================================================================
     TOP-LEVEL ACTIONS
     ================================================================= */
  function addVersion() {
    var v = newVersion({ date: todayISO() });
    state.versions.unshift(v);
    renderVersions();
    renderMarkdown();
    persist();
    WUS.toast('Version added');
  }

  function copyMarkdown() {
    var md = renderMarkdown();
    WUS.copy(md, 'Markdown copied to clipboard');
  }

  function downloadMarkdown() {
    var md = renderMarkdown();
    WUS.download('CHANGELOG.md', md, 'text/markdown;charset=utf-8');
    WUS.toast('Downloaded CHANGELOG.md');
  }

  function clearAll() {
    if (!window.confirm('Clear the entire changelog? This cannot be undone.')) return;
    state = { projectName: state.projectName, versions: [] };
    WUS.store.remove(STORE_KEY);
    seedDefault(true);
    renderVersions();
    renderMarkdown();
    WUS.toast('Changelog cleared');
  }

  /* =================================================================
     SEED / RESTORE
     ================================================================= */
  function seedDefault(minimal) {
    if (minimal) {
      state.versions = [newVersion({ unreleased: true })];
      return;
    }
    state.projectName = 'My Project';
    var unreleased = newVersion({ unreleased: true });
    unreleased.categories.added.push('Nothing yet — start describing your next release here.');

    var v1 = newVersion({ version: '1.0.0', date: todayISO() });
    v1.categories.added.push('Initial public release.');
    v1.categories.fixed.push('N/A');

    state.versions = [unreleased, v1];
  }

  function restore() {
    var saved = WUS.store.get(STORE_KEY, null);
    if (saved && saved.versions) {
      state.projectName = saved.projectName || 'My Project';
      state.versions = saved.versions.map(function (v) {
        var cats = emptyCategories();
        CATEGORIES.forEach(function (cat) {
          if (v.categories && Array.isArray(v.categories[cat.key])) cats[cat.key] = v.categories[cat.key].slice();
        });
        return { id: v.id || WUS.uid(), unreleased: !!v.unreleased, version: v.version || '', date: v.date || '', categories: cats };
      });
    } else {
      seedDefault(false);
    }
    projectNameEl.value = state.projectName;
    renderVersions();
    renderMarkdown();
  }

  /* =================================================================
     SHORTCUTS HELP MODAL
     ================================================================= */
  var helpBackdrop = document.getElementById('helpBackdrop');
  var helpClose = document.getElementById('helpClose');
  var shortcutRows = document.getElementById('shortcutRows');

  var SHORTCUTS = [
    { keys: ['mod', '⏎'], desc: 'Add version' },
    { keys: ['mod', 'S'], desc: 'Download CHANGELOG.md' },
    { keys: ['?'], desc: 'Show this help' },
    { keys: ['Esc'], desc: 'Close dialog' }
  ];
  function buildShortcutTable() {
    var html = '';
    SHORTCUTS.forEach(function (s) {
      var kbds = s.keys.map(function (k) { return '<kbd>' + WUS.escapeHtml(k) + '</kbd>'; }).join('');
      html += '<tr><td>' + WUS.escapeHtml(s.desc) + '</td><td>' + kbds + '</td></tr>';
    });
    shortcutRows.innerHTML = html;
  }
  function openHelp() { helpBackdrop.hidden = false; helpClose.focus(); }
  function closeHelp() { helpBackdrop.hidden = true; }
  helpClose.addEventListener('click', closeHelp);
  helpBackdrop.addEventListener('click', function (e) { if (e.target === helpBackdrop) closeHelp(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !helpBackdrop.hidden) closeHelp(); });
  var helpBtns = document.querySelectorAll('[data-shortcut-help]');
  for (var i = 0; i < helpBtns.length; i++) helpBtns[i].addEventListener('click', openHelp);

  /* =================================================================
     WIRING
     ================================================================= */
  projectNameEl.addEventListener('input', function () {
    state.projectName = projectNameEl.value;
    renderMarkdown();
    persistDebounced();
  });

  document.getElementById('btnAddVersion').addEventListener('click', addVersion);
  document.getElementById('btnAddVersionBottom').addEventListener('click', addVersion);
  document.getElementById('btnCopyMd').addEventListener('click', copyMarkdown);
  document.getElementById('btnDownloadMd').addEventListener('click', downloadMarkdown);
  document.getElementById('btnClearAll').addEventListener('click', clearAll);

  WUS.registerShortcut('mod+enter', function () { addVersion(); }, 'Add version');
  WUS.registerShortcut('mod+s', function () { downloadMarkdown(); }, 'Download CHANGELOG.md');
  WUS.registerShortcut('?', function () { openHelp(); }, 'Show shortcuts');

  /* =================================================================
     INIT
     ================================================================= */
  buildShortcutTable();
  restore();
})();
