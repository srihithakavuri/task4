/* ---------------------------
  Portfolio + ToDo + Product JS
   - localStorage for todos
   - product filter & sort
   - simple contact form feedback
----------------------------*/
document.addEventListener('DOMContentLoaded', () => {
  // footer year
  document.getElementById('year').textContent = new Date().getFullYear();

  /* -------------------
     TO-DO APP (localStorage)
  --------------------*/
  const TODO_KEY = 'svs_todos_v1';
  const todoForm = document.getElementById('todo-form');
  const todoInput = document.getElementById('todo-input');
  const todoList = document.getElementById('todo-list');
  const filters = document.querySelectorAll('.filter');

  let todos = loadTodos();

  function loadTodos(){
    try {
      const raw = localStorage.getItem(TODO_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch(e){
      console.error('Failed to parse todos', e);
      return [];
    }
  }
  function saveTodos(){
    localStorage.setItem(TODO_KEY, JSON.stringify(todos));
  }

  function renderTodos(filter='all'){
    todoList.innerHTML = '';
    const list = todos.filter(t => filter === 'all' ? true : (filter==='done' ? t.done : !t.done));
    if(list.length === 0){
      const el = document.createElement('li');
      el.className = 'todo-item';
      el.innerHTML = `<div class="todo-left"><span class="todo-text" style="opacity:.7">No tasks — add one!</span></div>`;
      todoList.appendChild(el);
      return;
    }
    list.forEach(task => {
      const li = document.createElement('li');
      li.className = 'todo-item';
      li.dataset.id = task.id;
      li.innerHTML = `
        <div class="todo-left">
          <input type="checkbox" ${task.done ? 'checked' : ''} aria-label="complete task"/>
          <div>
            <div class="todo-text ${task.done ? 'done' : ''}">${escapeHtml(task.text)}</div>
            <div class="meta" style="font-size:12px; color: #b9cbff">Added: ${new Date(task.created).toLocaleString()}</div>
          </div>
        </div>
        <div class="actions">
          <button data-action="edit" title="Edit">✎</button>
          <button data-action="delete" title="Delete">🗑</button>
        </div>
      `;
      // checkbox toggle
      li.querySelector('input[type=checkbox]').addEventListener('change', (e) => {
        task.done = e.target.checked;
        saveTodos();
        renderTodos(currentFilter);
      });
      // edit
      li.querySelector('button[data-action=edit]').addEventListener('click', () => {
        const newText = prompt('Edit task', task.text);
        if(newText !== null){
          task.text = newText.trim() || task.text;
          saveTodos(); renderTodos(currentFilter);
        }
      });
      // delete
      li.querySelector('button[data-action=delete]').addEventListener('click', () => {
        if(confirm('Delete this task?')){
          todos = todos.filter(t => t.id !== task.id);
          saveTodos(); renderTodos(currentFilter);
        }
      });
      todoList.appendChild(li);
    });
  }

  function addTodo(text){
    const task = { id: cryptoId(), text: text.trim(), done: false, created: Date.now() };
    todos.unshift(task);
    saveTodos();
    renderTodos(currentFilter);
  }

  todoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = todoInput.value.trim();
    if(!v) return;
    addTodo(v);
    todoInput.value = '';
  });

  // filters
  let currentFilter = 'all';
  filters.forEach(btn => {
    btn.addEventListener('click', () => {
      filters.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      renderTodos(currentFilter);
    });
  });

  document.getElementById('clear-done').addEventListener('click', () => {
    todos = todos.filter(t => !t.done);
    saveTodos(); renderTodos(currentFilter);
  });

  renderTodos();

  /* -------------------
     PRODUCTS (filter & sort)
  --------------------*/
  const products = [
    { id:1, title:'Aurora Headphones', category:'audio', price:49.99, rating:4.6, img:'https://picsum.photos/seed/a1/400/260' },
    { id:2, title:'Nimbus Sneakers', category:'fashion', price:79.00, rating:4.2, img:'https://picsum.photos/seed/a2/400/260' },
    { id:3, title:'Lumen Lamp', category:'home', price:34.50, rating:4.8, img:'https://picsum.photos/seed/a3/400/260' },
    { id:4, title:'Orbit Smartwatch', category:'wearables', price:139.99, rating:4.5, img:'https://picsum.photos/seed/a4/400/260' },
    { id:5, title:'Canvas Backpack', category:'fashion', price:59.00, rating:4.1, img:'https://picsum.photos/seed/a5/400/260' },
    { id:6, title:'Pulse Speaker', category:'audio', price:24.99, rating:3.9, img:'https://picsum.photos/seed/a6/400/260' }
  ];

  const catSelect = document.getElementById('category-filter');
  const sortSelect = document.getElementById('sort-select');
  const productGrid = document.getElementById('product-grid');

  // populate categories dynamically
  const categories = Array.from(new Set(products.map(p => p.category)));
  categories.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c; opt.textContent = capitalize(c);
    catSelect.appendChild(opt);
  });

  function renderProducts(){
    const cat = catSelect.value;
    const sort = sortSelect.value;
    let list = products.slice();
    if(cat !== 'all') list = list.filter(p => p.category === cat);

    if(sort === 'price-asc') list.sort((a,b)=>a.price-b.price);
    else if(sort === 'price-desc') list.sort((a,b)=>b.price-a.price);
    else if(sort === 'rating-desc') list.sort((a,b)=>b.rating-b.rating?b.rating-a.rating:0);

    productGrid.innerHTML = '';
    list.forEach(p => {
      const card = document.createElement('div');
      card.className = 'product-card';
      card.innerHTML = `
        <img src="${p.img}" alt="${escapeHtml(p.title)}" />
        <h4>${escapeHtml(p.title)}</h4>
        <div class="meta">
          <div class="price">₹${p.price.toFixed(2)}</div>
          <div class="rating">${p.rating.toFixed(1)}</div>
        </div>
      `;
      productGrid.appendChild(card);
    });
  }

  catSelect.addEventListener('change', renderProducts);
  sortSelect.addEventListener('change', renderProducts);
  renderProducts();

  /* -------------------
     CONTACT FORM (simple feedback)
  --------------------*/
  document.getElementById('contact-form').addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Thanks! Message sent (demo).');
    e.target.reset();
  });

  /* -------------------
    Utilities
  --------------------*/
  function cryptoId(){ return 'id_'+Math.random().toString(36).slice(2,9) }
  function capitalize(s){ return s[0].toUpperCase()+s.slice(1) }
  function escapeHtml(str){
    return String(str).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  }
});
