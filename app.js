const STORAGE_KEY = 'reading-dashboard-books';

const sampleBooks = [
  {
    id: crypto.randomUUID(),
    title: 'Project Hail Mary',
    author: 'Andy Weir',
    genre: 'Science Fiction',
    status: 'finished',
    pages: 496
  },
  {
    id: crypto.randomUUID(),
    title: 'Atomic Habits',
    author: 'James Clear',
    genre: 'Non-fiction',
    status: 'finished',
    pages: 320
  },
  {
    id: crypto.randomUUID(),
    title: 'Tomorrow, and Tomorrow, and Tomorrow',
    author: 'Gabrielle Zevin',
    genre: 'Literary Fiction',
    status: 'reading',
    pages: 401
  },
  {
    id: crypto.randomUUID(),
    title: 'The Creative Act',
    author: 'Rick Rubin',
    genre: 'Non-fiction',
    status: 'planned',
    pages: 432
  },
  {
    id: crypto.randomUUID(),
    title: 'Legends & Lattes',
    author: 'Travis Baldree',
    genre: 'Fantasy',
    status: 'finished',
    pages: 304
  }
];

const elements = {
  form: document.getElementById('entry-form'),
  entriesBody: document.getElementById('entries'),
  emptyState: document.getElementById('empty-state'),
  stats: document.getElementById('stats'),
  search: document.getElementById('search'),
  statusFilter: document.getElementById('status-filter'),
  sortBy: document.getElementById('sort-by'),
  cancelEdit: document.getElementById('cancel-edit'),
  seedBtn: document.getElementById('seed-btn'),
  entryId: document.getElementById('entry-id'),
  title: document.getElementById('title'),
  author: document.getElementById('author'),
  genre: document.getElementById('genre'),
  status: document.getElementById('status'),
  pages: document.getElementById('pages')
};

let books = loadBooks();
render();

// Event listeners -----------------------------------------------------------
elements.form.addEventListener('submit', handleSubmit);
elements.cancelEdit.addEventListener('click', () => {
  elements.entryId.value = '';
  elements.form.reset();
});

elements.search.addEventListener('input', render);
elements.statusFilter.addEventListener('change', render);
elements.sortBy.addEventListener('change', render);
elements.seedBtn.addEventListener('click', () => {
  if (confirm('Reset the dashboard to sample data?')) {
    books = seedBooks();
    render();
  }
});

elements.entriesBody.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;

  const row = button.closest('tr');
  const id = row?.dataset.id;
  if (!id) return;

  if (button.dataset.action === 'edit') {
    populateForm(id);
  }

  if (button.dataset.action === 'delete') {
    if (confirm('Delete this book?')) {
      books = books.filter((book) => book.id !== id);
      saveBooks(books);
      render();
    }
  }
});

// Storage helpers ----------------------------------------------------------
function loadBooks() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return seedBooks();
  }

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : seedBooks();
  } catch (error) {
    console.error('Failed to parse stored data', error);
    return seedBooks();
  }
}

function saveBooks(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function seedBooks() {
  saveBooks(sampleBooks);
  return [...sampleBooks];
}

// Rendering ----------------------------------------------------------------
function render() {
  renderStats();
  renderTable();
}

function renderStats() {
  if (!books.length) {
    elements.stats.innerHTML = '';
    return;
  }

  const total = books.length;
  const finished = books.filter(({ status }) => status === 'finished').length;
  const inProgress = books.filter(({ status }) => status === 'reading').length;
  const totalPages = books.reduce((sum, { pages }) => sum + Number(pages || 0), 0);

  const statConfig = [
    { label: 'Total books', value: total },
    { label: 'Finished', value: finished },
    { label: 'Reading now', value: inProgress },
    { label: 'Pages tracked', value: totalPages }
  ];

  elements.stats.innerHTML = statConfig
    .map(
      ({ label, value }) => `
        <article class="stat-card">
          <span class="stat-label">${label}</span>
          <span class="stat-value">${value}</span>
        </article>
      `
    )
    .join('');
}

function renderTable() {
  const filtered = filterBooks(books);
  const sorted = sortBooks(filtered);

  elements.entriesBody.innerHTML = '';

  if (!sorted.length) {
    elements.emptyState.style.display = 'block';
    return;
  }

  elements.emptyState.style.display = 'none';
  const template = document.getElementById('entry-row');

  sorted.forEach((book) => {
    const { id, title, author, genre, status, pages } = book;
    const clone = template.content.cloneNode(true);
    const row = clone.querySelector('tr');
    row.dataset.id = id;

    clone.querySelector('[data-field="title"]').textContent = title;
    clone.querySelector('[data-field="author"]').textContent = author;
    clone.querySelector('[data-field="genre"]').textContent = genre;
    clone.querySelector('[data-field="status"]').textContent = capitalize(status);
    clone.querySelector('[data-field="pages"]').textContent = pages;

    elements.entriesBody.appendChild(clone);
  });
}

function filterBooks(collection) {
  const searchTerm = elements.search.value.trim().toLowerCase();
  const { value: status } = elements.statusFilter;

  return collection.filter((book) => {
    const matchesSearch = [book.title, book.author, book.genre]
      .filter(Boolean)
      .some((field) => field.toLowerCase().includes(searchTerm));

    const matchesStatus = status === 'all' || book.status === status;

    return matchesSearch && matchesStatus;
  });
}

function sortBooks(collection) {
  const { value: sortBy } = elements.sortBy;
  const sorted = [...collection];

  return sorted.sort((a, b) => {
    if (sortBy === 'pages') {
      return Number(a.pages) - Number(b.pages);
    }

    const fieldA = a[sortBy].toLowerCase();
    const fieldB = b[sortBy].toLowerCase();
    return fieldA.localeCompare(fieldB);
  });
}

// Form handling ------------------------------------------------------------
function handleSubmit(event) {
  event.preventDefault();
  const formData = new FormData(event.target);
  const data = Object.fromEntries(formData.entries());
  const pages = Number(data.pages);

  if (Number.isNaN(pages) || pages <= 0) {
    alert('Please provide a valid number of pages.');
    return;
  }

  const payload = {
    ...data,
    id: data.id || crypto.randomUUID(),
    pages
  };

  if (data.id) {
    books = books.map((book) => (book.id === data.id ? payload : book));
  } else {
    books = [...books, payload];
  }

  saveBooks(books);
  event.target.reset();
  elements.entryId.value = '';
  render();
}

function populateForm(id) {
  const book = books.find((item) => item.id === id);
  if (!book) return;

  const { title, author, genre, status, pages } = book;
  elements.entryId.value = id;
  elements.title.value = title;
  elements.author.value = author;
  elements.genre.value = genre;
  elements.status.value = status;
  elements.pages.value = pages;
  elements.title.focus();
}

function capitalize(value) {
  if (value === 'all') return 'All';
  return value.charAt(0).toUpperCase() + value.slice(1);
}
