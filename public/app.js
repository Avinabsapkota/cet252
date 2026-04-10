const API_URL = 'http://localhost:3000/api/fruits';

// DOM Elements
const directoryView = document.getElementById('directoryView');
const detailView = document.getElementById('detailView');
const fruitsGrid = document.getElementById('fruitsGrid');
const loadingMessage = document.getElementById('loadingMessage');
const errorMessage = document.getElementById('errorMessage');
const emptyMessage = document.getElementById('emptyMessage');

const viewToggleBtn = document.getElementById('viewToggleBtn');
const refreshBtn = document.getElementById('refreshBtn');
const backToDirectoryBtn = document.getElementById('backToDirectoryBtn');

// Form Elements
const fruitForm = document.getElementById('fruitForm');
const formTitle = document.getElementById('formTitle');
const saveBtn = document.getElementById('saveBtn');
const deleteBtn = document.getElementById('deleteBtn');

// Inputs
const idInput = document.getElementById('fruitId');
const nameInput = document.getElementById('fruitName');
const colorInput = document.getElementById('fruitColor');
const tasteInput = document.getElementById('tasteInput');
const caloriesInput = document.getElementById('fruitCalories');
const priceInput = document.getElementById('fruitPrice');
const fruitTaste = document.getElementById('fruitTaste');

// Preview Elements
const previewPanel = document.getElementById('previewPanel');
const previewName = document.getElementById('previewName');
const previewColor = document.getElementById('previewColor');
const previewTaste = document.getElementById('previewTaste');
const previewCalories = document.getElementById('previewCalories');
const previewPrice = document.getElementById('previewPrice');
const previewEyebrow = document.getElementById('previewEyebrow');
const headerTitle = document.getElementById('headerTitle');

// State
let fruits = [];
let currentView = 'directory'; // 'directory' | 'detail' | 'new'

function getFruitColor(colorStr) {
  if (!colorStr) return 'var(--primary)';
  const c = colorStr.toLowerCase();
  if (c.includes('red')) return '#ff4757';
  if (c.includes('yellow')) return '#eccc68';
  if (c.includes('orange')) return '#ffa502';
  if (c.includes('purple')) return '#9b59b6';
  if (c.includes('green')) return '#2ed573';
  if (c.includes('blue')) return '#1e90ff';
  if (c.includes('pink')) return '#ff6b81';
  return 'var(--primary)';
}

// Router equivalent logic wrapper to fit TestCafe tests using pathnames
function handleRouting() {
  const path = window.location.pathname;
  if(path === '/' || path === '/index.html') {
    renderDirectory();
  } else if (path === '/fruit/new') {
    renderDetail(null);
  } else if (path.startsWith('/fruit/')) {
    const id = path.split('/')[2];
    const fruit = fruits.find(f => String(f.id) === String(id));
    renderDetail(fruit || null);
  }
}

// Use history API to update URL without refresh
function navigate(url) {
  window.history.pushState({}, '', url);
  handleRouting();
}

// Intercept popstate for back button
window.addEventListener('popstate', handleRouting);

async function loadFruits() {
  showLoading(true);
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error('API down');
    const data = await res.json();
    fruits = data.fruits || [];
    showError('');
  } catch (e) {
    showError('Failed to load fruits. Is the API server running?');
    fruits = [];
  } finally {
    showLoading(false);
    handleRouting();
  }
}

function showLoading(isLoading) {
  let existing = document.getElementById('loadingMessage');
  if (isLoading) {
    if (!existing) {
      existing = document.createElement('section');
      existing.id = 'loadingMessage';
      existing.className = 'message';
      existing.textContent = 'Loading fresh fruits...';
      document.querySelector('.page-shell').insertBefore(existing, directoryView);
    }
    directoryView.style.display = 'none';
    detailView.style.display = 'none';
  } else {
    if (existing) existing.remove();
  }
}

function showError(msg) {
  let existing = document.getElementById('errorMessage');
  if (msg) {
    if (!existing) {
      existing = document.createElement('section');
      existing.id = 'errorMessage';
      existing.className = 'message error';
      document.querySelector('.page-shell').insertBefore(existing, document.getElementById('loadingMessage') || directoryView);
    }
    existing.textContent = msg;
  } else {
    if (existing) existing.remove();
  }
}

function renderDirectory() {
  currentView = 'directory';
  detailView.style.display = 'none';
  directoryView.style.display = 'block';
  headerTitle.textContent = 'Fresh Fruits Directory';
  viewToggleBtn.textContent = 'Add New Fruit';
  viewToggleBtn.onclick = (e) => { e.preventDefault(); navigate('/fruit/new'); };

  fruitsGrid.innerHTML = '';
  
  if (fruits.length === 0) {
    emptyMessage.style.display = 'block';
  } else {
    emptyMessage.style.display = 'none';
    fruits.forEach(f => {
      const card = document.createElement('article');
      card.className = 'fruit-card';
      card.style.setProperty('--primary', getFruitColor(f.color));
      
      card.innerHTML = `
        <div class="fruit-name-row">
          <div class="fruit-name">${f.name}</div>
          <span class="pill">${f.color}</span>
        </div>
        <div class="fruit-divider"></div>
        <div class="fruit-detail">
          <span class="detail-label">Taste</span>
          <span class="detail-value">${f.taste || 'N/A'}</span>
        </div>
        <div class="fruit-detail">
          <span class="detail-label">Calories</span>
          <span class="detail-value">${f.calories || 0} kcal</span>
        </div>
        <div class="fruit-card-footer">
          <div class="price-tag">$${Number(f.price_per_kg || 0).toFixed(2)} / kg</div>
          <a href="/fruit/${f.id}" class="btn primary manage-link">Manage</a>
        </div>
      `;
      fruitsGrid.appendChild(card);
    });
    
    document.querySelectorAll('.manage-link').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        navigate(link.getAttribute('href'));
      });
    });
  }
}

function renderDetail(fruit) {
  currentView = fruit ? 'detail' : 'new';
  directoryView.style.display = 'none';
  detailView.style.display = 'grid';
  viewToggleBtn.textContent = 'Directory';
  viewToggleBtn.onclick = (e) => { e.preventDefault(); navigate('/'); };
  backToDirectoryBtn.style.display = fruit ? 'inline-flex' : 'none';
  
  headerTitle.textContent = fruit ? 'Fruit Management' : 'Create Fruit';
  formTitle.textContent = fruit ? 'Update Fruit' : 'Add Fruit';
  saveBtn.textContent = fruit ? 'Save Changes' : 'Add Fruit';
  deleteBtn.style.display = fruit ? 'inline-flex' : 'none';

  idInput.value = fruit ? fruit.id : '';
  nameInput.value = fruit ? fruit.name : '';
  colorInput.value = fruit ? fruit.color : '';
  fruitTaste.value = fruit ? (fruit.taste || '') : '';
  caloriesInput.value = fruit ? (fruit.calories || '') : '';
  priceInput.value = fruit ? (fruit.price_per_kg || '') : '';

  updatePreview();
}

function updatePreview() {
  const name = nameInput.value;
  const color = colorInput.value;
  const taste = fruitTaste.value;
  const calories = caloriesInput.value;
  const price = priceInput.value;

  previewName.textContent = name || 'Untitled Fruit';
  previewColor.textContent = color || 'N/A';
  previewTaste.textContent = taste || 'N/A';
  previewCalories.textContent = (calories || 0) + ' kcal';
  previewPrice.textContent = '$' + Number(price || 0).toFixed(2) + ' / kg';
  previewEyebrow.textContent = currentView === 'new' ? 'New Entry' : `Fruit #${idInput.value}`;
  
  previewPanel.style.setProperty('--primary', getFruitColor(color));
}

// Setup Event Listeners
[nameInput, colorInput, fruitTaste, caloriesInput, priceInput].forEach(inp => {
  inp.addEventListener('input', updatePreview);
});

refreshBtn.addEventListener('click', loadFruits);

backToDirectoryBtn.addEventListener('click', (e) => {
  e.preventDefault();
  navigate('/');
});

fruitForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  saveBtn.disabled = true;
  showError('');
  
  const payload = {
    name: nameInput.value,
    color: colorInput.value,
    taste: fruitTaste.value,
    calories: caloriesInput.value ? Number(caloriesInput.value) : null,
    price_per_kg: priceInput.value ? Number(priceInput.value) : null
  };

  try {
    if (currentView === 'new') {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Create failed');
      const data = await res.json();
      await loadFruits();
      navigate(`/fruit/${data.id || data.fruit?.id}`);
    } else {
      const res = await fetch(`${API_URL}/${idInput.value}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Update failed');
      await loadFruits();
      navigate(`/fruit/${idInput.value}`);
    }
  } catch (err) {
    showError(currentView === 'new' ? 'Failed to add fruit.' : 'Failed to update fruit.');
  } finally {
    saveBtn.disabled = false;
  }
});

deleteBtn.addEventListener('click', async () => {
  const c = window.confirm(`Delete ${nameInput.value}?`);
  if (!c) return;

  deleteBtn.disabled = true;
  showError('');

  try {
    const res = await fetch(`${API_URL}/${idInput.value}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Delete failed');
    await loadFruits();
    navigate('/');
  } catch (err) {
    showError('Failed to delete fruit.');
    deleteBtn.disabled = false;
  }
});

// Initialization
loadFruits();
