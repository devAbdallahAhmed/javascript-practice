'use strict';

// 1. DOM Elements
const title = document.getElementById('title');
const price = document.getElementById('price');
const taxes = document.getElementById('texas'); // أو غيّر الـ id في HTML لـ taxes
const ads = document.getElementById('ads');
const discount = document.getElementById('discount');
const total = document.getElementById('total');
const count = document.getElementById('count');
const category = document.getElementById('category');
const submit = document.getElementById('submit');
const tbody = document.getElementById('tbody');
const deleteAllContainer = document.getElementById('deleteAll');
const searchInput = document.getElementById('search');

// 2. App State & Storage
const STORAGE_KEY = 'product';
let mode = 'create';
let editIndex = null;
let searchMode = 'title';

let dataProduct = loadProducts();

function loadProducts() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function saveProducts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(dataProduct));
}

// 3. Total Calculation
function getTotalPrice() {
  if (price.value.trim() !== '') {
    const result =
      Number(price.value) +
      Number(taxes.value) +
      Number(ads.value) -
      Number(discount.value);

    total.textContent = result;
    total.style.background = '#046307';
  } else {
    total.textContent = '';
    total.style.background = '#640404';
  }
}

// 4. Form Helpers
function clearForm() {
  title.value = '';
  price.value = '';
  taxes.value = '';
  ads.value = '';
  discount.value = '';
  count.value = '';
  category.value = '';
  total.textContent = '';
  getTotalPrice();
}

function buildProductFromInputs() {
  return {
    title: title.value.trim(),
    price: price.value.trim(),
    taxes: taxes.value.trim(),
    ads: ads.value.trim(),
    discount: discount.value.trim(),
    total: total.textContent.trim(),
    count: count.value.trim(),
    category: category.value.trim(),
  };
}

// 5. Create & Update
submit.addEventListener('click', function (e) {
  e.preventDefault();

  const product = buildProductFromInputs();
  const desiredCount = Number(product.count) || 1;

  const isValidTitle = product.title !== '';
  const isValidPrice = product.price !== '';
  const isValidCount = desiredCount > 0 && desiredCount < 100;

  if (!isValidTitle || !isValidPrice || !isValidCount) return;

  if (mode === 'create') {
    for (let i = 0; i < desiredCount; i++) {
      dataProduct.push({ ...product, count: '1' });
    }
  } else if (mode === 'update' && editIndex !== null) {
    dataProduct[editIndex] = { ...product, count: '1' };
    mode = 'create';
    editIndex = null;
    submit.textContent = 'Create';
    count.style.display = 'block';
  }

  saveProducts();
  clearForm();
  renderTable(dataProduct);
});

// 6. Delete & Update Actions
function deleteData(index) {
  dataProduct.splice(index, 1);
  saveProducts();
  renderTable(dataProduct);
}

deleteAllContainer.addEventListener('click', function (e) {
  if (!e.target.closest('button')) return;
  dataProduct = [];
  saveProducts();
  renderTable(dataProduct);
});

function updateData(index) {
  const item = dataProduct[index];
  if (!item) return;

  title.value = item.title;
  price.value = item.price;
  taxes.value = item.taxes;
  ads.value = item.ads;
  discount.value = item.discount;
  category.value = item.category;
  getTotalPrice();

  count.style.display = 'none';
  submit.textContent = 'Update';
  mode = 'update';
  editIndex = index;

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 7. Rendering (Single Source of Truth for Table Rows)
function renderTable(list) {
  const rowsHtml = list
    .map(item => {
      const originalIndex = dataProduct.indexOf(item);
      const displayIndex = originalIndex !== -1 ? originalIndex : 0;

      return `
        <tr>
          <td>${displayIndex + 1}</td>
          <td>${item.title.toLowerCase()}</td>
          <td>${item.price || 0}</td>
          <td>${item.taxes || 0}</td>
          <td>${item.ads || 0}</td>
          <td>${item.discount || 0}</td>
          <td>${item.total || 0}</td>
          <td>${item.category.toLowerCase()}</td>
          <td><button onclick="updateData(${displayIndex})" class="update">update</button></td>
          <td><button onclick="deleteData(${displayIndex})" class="delete">delete</button></td>
        </tr>
      `;
    })
    .join('');

  tbody.innerHTML = rowsHtml;

  deleteAllContainer.innerHTML =
    dataProduct.length > 0
      ? `<button>delete all (${dataProduct.length})</button>`
      : '';
}

// 8. Search
function getSearchMode(id) {
  searchMode = id === 'searchTitle' ? 'title' : 'category';
  searchInput.placeholder = `Search By ${searchMode}`;
  searchInput.value = '';
  searchInput.focus();
  renderTable(dataProduct);
}

function searchData(value) {
  const cleanValue = value.trim().toLowerCase();

  if (!cleanValue) {
    renderTable(dataProduct);
    return;
  }

  const filtered = dataProduct.filter(item => {
    const field =
      searchMode === 'title'
        ? (item.title || '').toLowerCase()
        : (item.category || '').toLowerCase();
    return field.includes(cleanValue);
  });

  renderTable(filtered);
}

// Initial Render
renderTable(dataProduct);
