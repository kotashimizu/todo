(function () {
  'use strict';

  // ---- State & Storage ----
  const STORAGE_KEY = 'todos-v1';
  let todos = load();
  let currentFilter = 'all'; // all | active | completed
  let currentQuery = '';

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  // ---- DOM refs ----
  const $form = document.getElementById('add-form');
  const $input = document.getElementById('new-todo');
  const $list = document.getElementById('todo-list');
  const $counter = document.getElementById('counter');
  const $filters = Array.from(document.querySelectorAll('.filter'));
  const $search = document.getElementById('search');
  const $clearCompleted = document.getElementById('clear-completed');
  const $clearAll = document.getElementById('clear-all');

  // ---- Helpers ----
  const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);

  function applyFilter(list) {
    let out = list;
    if (currentFilter === 'active') out = out.filter(t => !t.completed);
    if (currentFilter === 'completed') out = out.filter(t => t.completed);
    if (currentQuery) {
      const q = currentQuery.toLowerCase();
      out = out.filter(t => t.title.toLowerCase().includes(q));
    }
    return out;
  }

  function updateCounter() {
    const total = todos.length;
    const done = todos.filter(t => t.completed).length;
    $counter.textContent = `${total}件（完了${done}件）`;
  }

  function setActiveFilterBtn() {
    $filters.forEach(btn => btn.classList.toggle('active', btn.dataset.filter === currentFilter));
  }

  // ---- Render ----
  function render() {
    const items = applyFilter(todos);
    $list.innerHTML = '';

    for (const t of items) {
      const li = document.createElement('li');
      li.className = 'todo-item' + (t.completed ? ' completed' : '');
      li.dataset.id = t.id;

      // checkbox
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.className = 'checkbox';
      cb.checked = t.completed;
      cb.addEventListener('change', onToggle);

      // title (editable)
      const title = document.createElement('input');
      title.type = 'text';
      title.value = t.title;
      title.className = 'title';
      title.placeholder = '無題';
      title.addEventListener('keydown', e => {
        if (e.key === 'Enter') title.blur();
      });
      title.addEventListener('blur', onEdit);

      // actions
      const actions = document.createElement('div');
      actions.className = 'actions';

      const delBtn = document.createElement('button');
      delBtn.className = 'btn danger';
      delBtn.textContent = '削除';
      delBtn.addEventListener('click', onDelete);

      actions.appendChild(delBtn);

      li.appendChild(cb);
      li.appendChild(title);
      li.appendChild(actions);
      $list.appendChild(li);
    }

    updateCounter();
    setActiveFilterBtn();
  }

  // ---- Event handlers ----
  $form.addEventListener('submit', e => {
    e.preventDefault();
    const title = ($input.value || '').trim();
    if (!title) return;
    todos.unshift({ id: uid(), title, completed: false, createdAt: Date.now() });
    save();
    $input.value = '';
    render();
  });

  function findTodoIdFromEvent(e) {
    const li = e.target.closest('li.todo-item');
    return li ? li.dataset.id : null;
  }

  function onToggle(e) {
    const id = findTodoIdFromEvent(e);
    const t = todos.find(x => x.id === id);
    if (!t) return;
    t.completed = !!e.target.checked;
    save();
    render();
  }

  function onEdit(e) {
    const id = findTodoIdFromEvent(e);
    const t = todos.find(x => x.id === id);
    if (!t) return;
    const v = (e.target.value || '').trim();
    if (!v) {
      // 空なら削除扱い
      todos = todos.filter(x => x.id !== id);
    } else {
      t.title = v;
    }
    save();
    render();
  }

  function onDelete(e) {
    const id = findTodoIdFromEvent(e);
    if (!id) return;
    todos = todos.filter(x => x.id !== id);
    save();
    render();
  }

  $filters.forEach(btn => {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.filter;
      render();
    });
  });

  $search.addEventListener('input', () => {
    currentQuery = ($search.value || '').trim();
    render();
  });

  $clearCompleted.addEventListener('click', () => {
    if (!todos.some(t => t.completed)) return;
    if (confirm('完了済みの項目を削除します。よろしいですか？')) {
      todos = todos.filter(t => !t.completed);
      save();
      render();
    }
  });

  $clearAll.addEventListener('click', () => {
    if (!todos.length) return;
    if (confirm('すべてのToDoを削除します。よろしいですか？')) {
      todos = [];
      save();
      render();
    }
  });

  // 初期描画
  render();
})();
