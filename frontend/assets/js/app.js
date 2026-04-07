// ==================== CONFIG ====================
const API_BASE_URL = 'http://localhost:5000/api';
let authToken = localStorage.getItem('authToken');
let currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');

// Chart instances
let statusChart, trendChart, typeChart;

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', function() {
  initializeApp();
  setupEventListeners();
});

function initializeApp() {
  // Check if user is logged in
  const loginModal = document.getElementById('loginModal');
  if (!authToken) {
    loginModal.classList.add('show');
    loginModal.style.display = 'flex';
  } else {
    loginModal.classList.remove('show');
    loginModal.style.display = 'none';
    loadDashboard();
    loadProducts();
    loadChanges();
  }
}

function setupEventListeners() {
  // Navigation
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const page = link.getAttribute('data-page');
      navigateTo(page);
    });
  });

  // Mobile menu toggle
  const hamburger = document.querySelector('.hamburger');
  const navMenu = document.querySelector('.nav-menu');
  if (hamburger) {
    hamburger.addEventListener('click', () => {
      navMenu.classList.toggle('active');
    });
  }

  // Change filters
  document.getElementById('search-changes')?.addEventListener('input', filterChanges);
  document.getElementById('filter-status')?.addEventListener('change', filterChanges);
  document.getElementById('filter-priority')?.addEventListener('change', filterChanges);

  // Close modals when clicking outside
  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('show');
      }
    });
  });
}

// ==================== NAVIGATION ====================
function navigateTo(page) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  
  // Show selected page
  const pageId = page + '-page';
  const pageElement = document.getElementById(pageId);
  if (pageElement) {
    pageElement.classList.add('active');
  }

  // Update active nav link
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('data-page') === page) {
      link.classList.add('active');
    }
  });

  // Load page-specific data
  if (page === 'dashboard') {
    loadDashboard();
  } else if (page === 'changes') {
    loadChanges();
  } else if (page === 'configs') {
    loadConfigs();
  } else if (page === 'analytics') {
    loadAnalytics();
  }

  // Close mobile menu
  document.querySelector('.nav-menu')?.classList.remove('active');
}

// ==================== AUTHENTICATION ====================
function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;

  fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })
  .then(res => res.json())
  .then(data => {
    if (data.token) {
      authToken = data.token;
      currentUser = data.user;
      localStorage.setItem('authToken', authToken);
      localStorage.setItem('currentUser', JSON.stringify(currentUser));
      const loginModal = document.getElementById('loginModal');
      loginModal.classList.remove('show');
      loginModal.style.display = 'none';
      document.getElementById('loginForm').reset();
      initializeApp();
      loadDashboard();
      navigateTo('dashboard');
      showNotification('Logged in successfully!', 'success');
    } else {
      showNotification(data.error || 'Login failed', 'error');
    }
  })
  .catch(err => showNotification('Login error: ' + err.message, 'error'));
}

function handleRegister(event) {
  event.preventDefault();
  const name = document.getElementById('register-name').value;
  const email = document.getElementById('register-email').value;
  const password = document.getElementById('register-password').value;

  fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      showNotification('Account created! Please login.', 'success');
      toggleRegister({ preventDefault: () => {} });
    } else {
      showNotification(data.error || 'Registration failed', 'error');
    }
  })
  .catch(err => showNotification('Registration error: ' + err.message, 'error'));
}

function toggleRegister(event) {
  event.preventDefault();
  document.getElementById('loginForm').style.display = 
    document.getElementById('loginForm').style.display === 'none' ? 'block' : 'none';
  document.getElementById('registerForm').style.display = 
    document.getElementById('registerForm').style.display === 'none' ? 'block' : 'none';
}

function handleLogout() {
  authToken = null;
  currentUser = null;
  localStorage.removeItem('authToken');
  localStorage.removeItem('currentUser');
  document.getElementById('loginModal').classList.add('show');
  location.reload();
}

document.getElementById('logout-btn')?.addEventListener('click', (e) => {
  e.preventDefault();
  handleLogout();
});

// ==================== DASHBOARD ====================
function loadDashboard() {
  fetch(`${API_BASE_URL}/dashboard/stats`)
    .then(res => res.json())
    .then(data => {
      document.getElementById('total-changes').textContent = data.totalChanges || 0;
      document.getElementById('pending-review').textContent = data.pendingReview || 0;
      document.getElementById('approved').textContent = data.approved || 0;
      document.getElementById('in-progress').textContent = data.inProgress || 0;
    })
    .catch(err => console.error('Dashboard error:', err));

  loadRecentChanges();
  loadStatusChart();
}

function loadRecentChanges() {
  fetch(`${API_BASE_URL}/changes`)
    .then(res => res.json())
    .then(changes => {
      const listElement = document.getElementById('recent-changes-list');
      if (changes.length === 0) {
        listElement.innerHTML = '<p class="no-data">No changes yet</p>';
        return;
      }

      listElement.innerHTML = changes.slice(0, 5).map(change => `
        <div class="item-row" onclick="showChangeDetails('${change.id}')">
          <div>
            <div class="item-title">${change.title}</div>
            <div class="item-meta">${change.product_name || 'Unknown'} • ${formatDate(change.created_at)}</div>
          </div>
          <span class="badge badge-${change.status}">${change.status.toUpperCase()}</span>
        </div>
      `).join('');
    })
    .catch(err => console.error('Recent changes error:', err));
}

function loadStatusChart() {
  fetch(`${API_BASE_URL}/changes`)
    .then(res => res.json())
    .then(changes => {
      const statuses = {};
      changes.forEach(change => {
        statuses[change.status] = (statuses[change.status] || 0) + 1;
      });

      const canvas = document.getElementById('status-chart');
      if (!canvas) return;

      // Simple pie chart using canvas
      const ctx = canvas.getContext('2d');
      const colors = ['#3498db', '#2ecc71', '#f39c12', '#e74c3c', '#9b59b6', '#1abc9c'];
      const labels = Object.keys(statuses);
      const data = Object.values(statuses);

      drawPieChart(ctx, data, labels, colors, canvas.width, canvas.height);
    })
    .catch(err => console.error('Status chart error:', err));
}

// ==================== CHANGES ====================
function loadProducts() {
  fetch(`${API_BASE_URL}/products`)
    .then(res => res.json())
    .then(products => {
      // Populate product selectors
      ['change-product', 'config-product', 'select-product'].forEach(id => {
        const select = document.getElementById(id);
        if (select) {
          select.innerHTML = '<option value="">Select Product</option>' +
            products.map(p => `<option value="${p.id}">${p.name} (v${p.version})</option>`).join('');
        }
      });
    })
    .catch(err => console.error('Products error:', err));
}

function loadChanges() {
  fetch(`${API_BASE_URL}/changes`)
    .then(res => res.json())
    .then(changes => {
      const tbody = document.getElementById('changes-list');
      if (changes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="no-data">No changes found</td></tr>';
        return;
      }

      tbody.innerHTML = changes.map(change => `
        <tr onclick="showChangeDetails('${change.id}')">
          <td><strong>${change.id.substring(0, 8)}</strong></td>
          <td>${change.title}</td>
          <td>${change.type}</td>
          <td><span class="badge badge-${change.status}">${change.status}</span></td>
          <td>
            <span class="badge" style="background-color: ${getPriorityColor(change.priority)}; color: white;">
              ${change.priority}
            </span>
          </td>
          <td>${formatDate(change.created_at)}</td>
          <td>
            <button class="btn btn-primary" style="padding: 5px 10px; font-size: 12px;">View</button>
          </td>
        </tr>
      `).join('');
    })
    .catch(err => console.error('Changes error:', err));
}

function filterChanges() {
  const search = document.getElementById('search-changes').value.toLowerCase();
  const status = document.getElementById('filter-status').value;
  const priority = document.getElementById('filter-priority').value;

  const rows = document.querySelectorAll('#changes-list tr');
  rows.forEach(row => {
    const title = row.textContent.toLowerCase();
    const rowStatus = row.textContent.toLowerCase();
    const rowPriority = row.textContent.toLowerCase();

    const matchSearch = title.includes(search);
    const matchStatus = !status || rowStatus.includes(status.toLowerCase());
    const matchPriority = !priority || rowPriority.includes(priority.toLowerCase());

    row.style.display = matchSearch && matchStatus && matchPriority ? '' : 'none';
  });
}

function showChangeModal() {
  document.getElementById('changeModal').classList.add('show');
}

function closeChangeModal() {
  document.getElementById('changeModal').classList.remove('show');
  document.getElementById('changeForm').reset();
}

function submitChangeRequest(event) {
  event.preventDefault();

  const changeData = {
    productId: document.getElementById('change-product').value,
    title: document.getElementById('change-title').value,
    description: document.getElementById('change-description').value,
    type: document.getElementById('change-type').value,
    priority: document.getElementById('change-priority').value
  };

  fetch(`${API_BASE_URL}/changes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(changeData)
  })
  .then(res => res.json())
  .then(data => {
    showNotification('Change request created successfully!', 'success');
    closeChangeModal();
    loadChanges();
    loadDashboard();
  })
  .catch(err => showNotification('Error creating change: ' + err.message, 'error'));
}

function showChangeDetails(changeId) {
  const modal = document.getElementById('changeDetailsModal');
  const content = document.getElementById('changeDetailsContent');

  fetch(`${API_BASE_URL}/changes/${changeId}`)
    .then(res => res.json())
    .then(change => {
      content.innerHTML = `
        <div style="display: grid; gap: 15px;">
          <div>
            <h3>${change.title}</h3>
            <p style="color: #666; margin-top: 5px;">ID: ${change.id}</p>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
            <div>
              <strong>Status:</strong>
              <p><span class="badge badge-${change.status}">${change.status.toUpperCase()}</span></p>
            </div>
            <div>
              <strong>Priority:</strong>
              <p><span class="badge" style="background-color: ${getPriorityColor(change.priority)}; color: white; display: inline-block;">${change.priority}</span></p>
            </div>
            <div>
              <strong>Type:</strong>
              <p>${change.type}</p>
            </div>
            <div>
              <strong>Product:</strong>
              <p>${change.product_name || 'Unknown'}</p>
            </div>
            <div>
              <strong>Created:</strong>
              <p>${formatDate(change.created_at)}</p>
            </div>
            <div>
              <strong>Requester:</strong>
              <p>${change.requester_name || 'Unknown'}</p>
            </div>
          </div>
          <div>
            <strong>Description:</strong>
            <p style="background: #f5f5f5; padding: 10px; border-radius: 5px; margin-top: 8px;">
              ${change.description || 'No description provided'}
            </p>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <select id="status-select" value="${change.status}">
              <option value="draft">Draft</option>
              <option value="review">Under Review</option>
              <option value="approved">Approved</option>
              <option value="implementation">Implementation</option>
              <option value="testing">Testing</option>
              <option value="completed">Completed</option>
              <option value="rejected">Rejected</option>
            </select>
            <button class="btn btn-primary" onclick="updateChangeStatus('${changeId}')">Update Status</button>
          </div>
        </div>
      `;
      modal.classList.add('show');
    })
    .catch(err => showNotification('Error loading change: ' + err.message, 'error'));
}

function closeChangeDetailsModal() {
  document.getElementById('changeDetailsModal').classList.remove('show');
}

function updateChangeStatus(changeId) {
  const newStatus = document.getElementById('status-select').value;

  fetch(`${API_BASE_URL}/changes/${changeId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: newStatus })
  })
  .then(res => res.json())
  .then(data => {
    showNotification('Change status updated!', 'success');
    closeChangeDetailsModal();
    loadChanges();
    loadDashboard();
  })
  .catch(err => showNotification('Error updating status: ' + err.message, 'error'));
}

// ==================== CONFIGURATIONS ====================
function loadConfigs() {
  const productSelect = document.getElementById('select-product');
  const productId = productSelect?.value;

  if (!productId) {
    document.getElementById('configs-list').innerHTML = '<p class="no-data">Select a product to view configurations</p>';
    return;
  }

  fetch(`${API_BASE_URL}/configs/${productId}`)
    .then(res => res.json())
    .then(configs => {
      const container = document.getElementById('configs-list');
      if (configs.length === 0) {
        container.innerHTML = '<p class="no-data">No configurations for this product</p>';
        return;
      }

      container.innerHTML = configs.map(config => `
        <div class="config-card">
          <h4>${config.key}</h4>
          <span class="config-type">${config.type}</span>
          <div class="config-value">${config.value}</div>
          <p style="font-size: 12px; color: #666; margin: 10px 0;">${config.description || 'No description'}</p>
          <div class="config-actions">
            <button class="btn-edit" onclick="editConfig('${config.id}', '${config.value}')">Edit</button>
            <button class="btn-delete">Delete</button>
          </div>
        </div>
      `).join('');
    })
    .catch(err => console.error('Configs error:', err));
}

document.getElementById('select-product')?.addEventListener('change', loadConfigs);

function showConfigModal() {
  document.getElementById('configModal').classList.add('show');
}

function closeConfigModal() {
  document.getElementById('configModal').classList.remove('show');
  document.getElementById('configForm').reset();
}

function submitConfig(event) {
  event.preventDefault();

  const configData = {
    productId: document.getElementById('config-product').value,
    key: document.getElementById('config-key').value,
    value: document.getElementById('config-value').value,
    type: document.getElementById('config-type').value,
    description: document.getElementById('config-description').value
  };

  fetch(`${API_BASE_URL}/configs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(configData)
  })
  .then(res => res.json())
  .then(data => {
    showNotification('Configuration added successfully!', 'success');
    closeConfigModal();
    loadConfigs();
  })
  .catch(err => showNotification('Error adding config: ' + err.message, 'error'));
}

function editConfig(configId, oldValue) {
  const newValue = prompt('Enter new value:', oldValue);
  if (newValue === null || newValue === oldValue) return;

  fetch(`${API_BASE_URL}/configs/${configId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ value: newValue })
  })
  .then(res => res.json())
  .then(data => {
    showNotification('Configuration updated!', 'success');
    loadConfigs();
  })
  .catch(err => showNotification('Error updating config: ' + err.message, 'error'));
}

// ==================== ANALYTICS ====================
function loadAnalytics() {
  fetch(`${API_BASE_URL}/changes`)
    .then(res => res.json())
    .then(changes => {
      const metrics = calculateMetrics(changes);
      
      document.getElementById('efficiency-value').textContent = metrics.efficiency + '%';
      document.getElementById('failure-rate-value').textContent = metrics.failureRate + '%';
      document.getElementById('change-density-value').textContent = (metrics.changeDensity || 0).toFixed(2);
      document.getElementById('mttc-value').textContent = (metrics.mttc || 0).toFixed(1);

      drawTrendChart(changes);
      drawTypeChart(changes);
    })
    .catch(err => console.error('Analytics error:', err));
}

function calculateMetrics(changes) {
  const total = changes.length;
  const successful = changes.filter(c => c.status === 'completed').length;
  const failed = changes.filter(c => c.status === 'rejected').length;

  return {
    efficiency: total > 0 ? Math.round((successful / total) * 100) : 0,
    failureRate: total > 0 ? Math.round((failed / total) * 100) : 0,
    changeDensity: total / 10, // simplified
    mttc: total > 0 ? (24 / total) : 0 // simplified
  };
}

function drawTrendChart(changes) {
  const canvas = document.getElementById('trend-chart');
  if (!canvas) return;

  // Group changes by date
  const dateGroups = {};
  changes.forEach(change => {
    const date = formatDate(change.created_at).split(' ')[0];
    dateGroups[date] = (dateGroups[date] || 0) + 1;
  });

  const dates = Object.keys(dateGroups).slice(-10);
  const values = dates.map(d => dateGroups[d]);

  const ctx = canvas.getContext('2d');
  drawLineChart(ctx, dates, values, canvas.width, canvas.height);
}

function drawTypeChart(changes) {
  const canvas = document.getElementById('type-chart');
  if (!canvas) return;

  const types = {};
  changes.forEach(change => {
    types[change.type] = (types[change.type] || 0) + 1;
  });

  const labels = Object.keys(types);
  const data = Object.values(types);
  const colors = ['#3498db', '#2ecc71', '#f39c12', '#e74c3c'];

  const ctx = canvas.getContext('2d');
  drawPieChart(ctx, data, labels, colors, canvas.width, canvas.height);
}

// ==================== CHARTS ====================
function drawPieChart(ctx, data, labels, colors, width, height) {
  const total = data.reduce((a, b) => a + b, 0);
  let angle = 0;
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(width, height) / 2 - 20;

  data.forEach((value, index) => {
    const sliceAngle = (value / total) * 2 * Math.PI;

    ctx.fillStyle = colors[index % colors.length];
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, radius, angle, angle + sliceAngle);
    ctx.closePath();
    ctx.fill();

    angle += sliceAngle;
  });
}

function drawLineChart(ctx, labels, data, width, height) {
  const padding = 40;
  const graphWidth = width - 2 * padding;
  const graphHeight = height - 2 * padding;
  const maxValue = Math.max(...data, 1);
  const pointSpacing = graphWidth / (labels.length - 1 || 1);

  // Draw axes
  ctx.strokeStyle = '#ddd';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padding, padding);
  ctx.lineTo(padding, height - padding);
  ctx.lineTo(width - padding, height - padding);
  ctx.stroke();

  // Draw line
  ctx.strokeStyle = '#3498db';
  ctx.lineWidth = 2;
  ctx.beginPath();

  data.forEach((value, index) => {
    const x = padding + index * pointSpacing;
    const y = height - padding - (value / maxValue) * graphHeight;

    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });

  ctx.stroke();

  // Draw points
  ctx.fillStyle = '#3498db';
  data.forEach((value, index) => {
    const x = padding + index * pointSpacing;
    const y = height - padding - (value / maxValue) * graphHeight;
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, 2 * Math.PI);
    ctx.fill();
  });
}

// ==================== UTILITIES ====================
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
}

function getPriorityColor(priority) {
  const colors = {
    low: '#3498db',
    medium: '#f39c12',
    high: '#e74c3c',
    critical: '#8e44ad'
  };
  return colors[priority] || '#95a5a6';
}

function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 100px;
    right: 20px;
    padding: 15px 25px;
    background-color: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
    color: white;
    border-radius: 5px;
    box-shadow: 0 5px 15px rgba(0,0,0,0.2);
    z-index: 10000;
    animation: slideIn 0.3s ease;
  `;
  notification.textContent = message;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from { transform: translateX(400px); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  @keyframes slideOut {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(400px); opacity: 0; }
  }
`;
document.head.appendChild(style);
