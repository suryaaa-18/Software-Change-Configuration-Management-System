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
  if (!authToken) {
    document.getElementById('loginModal').classList.add('show');
  } else {
    document.getElementById('loginModal').classList.remove('show');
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
  document.getElementById('filter-product')?.addEventListener('change', filterChanges);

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
  } else if (page === 'project-software-change') {
    loadProjectChanges();
  } else if (page === 'config-change') {
    loadConfigChanges();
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

  if (!email || !password) {
    showNotification('Please enter email and password', 'error');
    return;
  }

  console.log('Attempting login with email:', email);

  fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })
  .then(res => {
    console.log('Login response status:', res.status);
    return res.json().then(data => ({ status: res.status, data }));
  })
  .then(({ status, data }) => {
    console.log('Login response data:', data);
    if (status === 200 && data.token) {
      authToken = data.token;
      currentUser = data.user;
      localStorage.setItem('authToken', authToken);
      localStorage.setItem('currentUser', JSON.stringify(currentUser));
      
      // Hide login modal and show dashboard
      document.getElementById('loginModal').classList.remove('show');
      document.getElementById('home-page').classList.remove('active');
      
      // Clear form
      document.getElementById('loginForm').reset();
      
      // Navigate to dashboard
      navigateTo('dashboard');
      
      showNotification('Logged in successfully!', 'success');
      
      // Load data
      setTimeout(() => {
        loadProducts();
        loadChanges();
      }, 100);
    } else {
      showNotification(data.error || 'Login failed. Please check your credentials.', 'error');
    }
  })
  .catch(err => {
    console.error('Login error:', err);
    showNotification('Login error: ' + err.message, 'error');
  });
}

function handleRegister(event) {
  event.preventDefault();
  const name = document.getElementById('register-name').value;
  const email = document.getElementById('register-email').value;
  const password = document.getElementById('register-password').value;

  if (!name || !email || !password) {
    showNotification('Please fill in all fields', 'error');
    return;
  }

  if (password.length < 4) {
    showNotification('Password must be at least 4 characters', 'error');
    return;
  }

  console.log('Attempting registration with email:', email);

  fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password })
  })
  .then(res => {
    console.log('Register response status:', res.status);
    return res.json().then(data => ({ status: res.status, data }));
  })
  .then(({ status, data }) => {
    console.log('Register response data:', data);
    if (status === 200 && data.success) {
      showNotification('Account created! Signing you in...', 'success');
      
      // Clear register form
      document.getElementById('registerForm').reset();
      
      // Auto-login after registration
      setTimeout(() => {
        document.getElementById('login-email').value = email;
        document.getElementById('login-password').value = password;
        handleLogin(new Event('submit', { cancelable: true }));
      }, 500);
    } else {
      showNotification(data.error || 'Registration failed', 'error');
    }
  })
  .catch(err => {
    console.error('Registration error:', err);
    showNotification('Registration error: ' + err.message, 'error');
  });
}

function toggleRegister(event) {
  event.preventDefault();
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  
  const loginHidden = loginForm.style.display === 'none';
  loginForm.style.display = loginHidden ? 'block' : 'none';
  registerForm.style.display = loginHidden ? 'none' : 'block';
  
  // Clear forms when switching
  document.getElementById('loginForm').reset();
  document.getElementById('registerForm').reset();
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
      ['change-product', 'config-product', 'select-product', 'filter-product'].forEach(id => {
        const select = document.getElementById(id);
        if (select) {
          const currentValue = select.value;
          select.innerHTML = '<option value="">Select Product</option>' +
            products.map(p => `<option value="${p.id}">${p.name} (v${p.version})</option>`).join('');
          // Restore previous selection if it's now in the list
          if (currentValue && select.querySelector(`option[value="${currentValue}"]`)) {
            select.value = currentValue;
          }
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
        <tr onclick="showChangeDetails('${change.id}')" data-product="${change.product_id}">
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
  const search = document.getElementById('search-changes')?.value.toLowerCase() || '';
  const status = document.getElementById('filter-status')?.value || '';
  const priority = document.getElementById('filter-priority')?.value || '';
  const product = document.getElementById('filter-product')?.value || '';

  const rows = document.querySelectorAll('#changes-list tr');
  rows.forEach(row => {
    const title = row.textContent.toLowerCase();
    const rowStatus = row.textContent.toLowerCase();
    const rowPriority = row.textContent.toLowerCase();
    const rowDataProduct = row.getAttribute('data-product') || '';

    const matchSearch = title.includes(search);
    const matchStatus = !status || rowStatus.includes(status.toLowerCase());
    const matchPriority = !priority || rowPriority.includes(priority.toLowerCase());
    const matchProduct = !product || rowDataProduct === product;

    row.style.display = matchSearch && matchStatus && matchPriority && matchProduct ? '' : 'none';
  });
}

function showChangeModal() {
  loadProducts();
  document.getElementById('changeModal').classList.add('show');
}

function closeChangeModal() {
  document.getElementById('changeModal').classList.remove('show');
  document.getElementById('changeForm').reset();
}

function submitChangeRequest(event) {
  event.preventDefault();

  const productId = document.getElementById('change-product').value;
  
  if (!productId || productId === '') {
    showNotification('Please select a product', 'error');
    return;
  }

  const changeData = {
    productId: productId,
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

      // Display as grid of cards with better formatting
      container.innerHTML = '<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 15px;">' + 
        configs.map(config => `
        <div class="config-card" style="border: 1px solid #ddd; border-radius: 8px; padding: 15px; background: #f9f9f9;">
          <h4 style="margin: 0 0 10px 0; color: #333;">${config.key}</h4>
          <span class="config-type" style="display: inline-block; background: #3498db; color: white; padding: 4px 8px; border-radius: 3px; font-size: 12px;">${config.type}</span>
          <div class="config-value" style="background: white; padding: 10px; border-radius: 5px; margin: 10px 0; word-break: break-all; font-family: monospace; border-left: 3px solid #3498db;">
            ${config.value}
          </div>
          <p style="font-size: 12px; color: #666; margin: 10px 0;">${config.description || 'No description'}</p>
          <div class="config-actions" style="display: flex; gap: 8px; margin-top: 10px;">
            <button class="btn-edit" onclick="editConfig('${config.id}', '${config.value.replace(/'/g, "\\'")}', '${config.key}')" style="flex: 1; padding: 8px; background: #f39c12; color: white; border: none; border-radius: 4px; cursor: pointer;">Edit</button>
            <button class="btn-delete" style="flex: 1; padding: 8px; background: #e74c3c; color: white; border: none; border-radius: 4px; cursor: pointer;">Delete</button>
          </div>
        </div>
      `).join('') + '</div>';
    })
    .catch(err => console.error('Configs error:', err));
}

document.getElementById('select-product')?.addEventListener('change', loadConfigs);

function showConfigModal() {
  loadProducts();
  document.getElementById('configModal').classList.add('show');
}

function closeConfigModal() {
  document.getElementById('configModal').classList.remove('show');
  document.getElementById('configForm').reset();
}

function submitConfig(event) {
  event.preventDefault();

  const productId = document.getElementById('config-product').value;
  
  if (!productId || productId === '') {
    showNotification('Please select a product', 'error');
    return;
  }

  const configData = {
    productId: productId,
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

function editConfig(configId, oldValue, configKey) {
  const newValue = prompt(`Edit configuration "${configKey}":`, oldValue);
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

// ==================== PROJECT SOFTWARE CHANGES ====================
function loadProjectChanges() {
  fetch(`${API_BASE_URL}/changes`)
    .then(res => res.json())
    .then(changes => {
      const tbody = document.getElementById('project-changes-list');
      if (changes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="no-data">No project changes found</td></tr>';
        return;
      }

      tbody.innerHTML = changes.map(change => `
        <tr onclick="showProjectChangeDetails('${change.id}')" data-product="${change.product_id}">
          <td><strong>${change.id.substring(0, 8)}</strong></td>
          <td>${change.product_name || 'Project Software'}</td>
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
    .catch(err => console.error('Project changes error:', err));
}

function showProjectChangeModal() {
  loadProducts();
  document.getElementById('changeModal')?.classList.add('show') || showNotification('Change modal not found', 'error');
}

function showProjectChangeDetails(changeId) {
  fetch(`${API_BASE_URL}/changes/${changeId}`)
    .then(res => res.json())
    .then(change => {
      showNotification(`Project Change: ${change.title} (${change.status})`, 'info');
    })
    .catch(err => showNotification('Error loading project change: ' + err.message, 'error'));
}

// ==================== CONFIGURATION CHANGES ====================
function loadConfigChanges() {
  fetch(`${API_BASE_URL}/configs`)
    .then(res => res.json())
    .then(configs => {
      const tbody = document.getElementById('config-changes-list');
      if (configs.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="no-data">No configuration changes found</td></tr>';
        return;
      }

      tbody.innerHTML = configs.map((config, index) => `
        <tr onclick="showConfigChangeDetails('${config.id}')">
          <td><strong>CONFIG-${String(index + 1).padStart(4, '0')}</strong></td>
          <td>${config.key}</td>
          <td>Update</td>
          <td><code style="background: #f0f0f0; padding: 2px 4px; border-radius: 3px;">${config.old_value || 'N/A'}</code></td>
          <td><code style="background: #f0f0f0; padding: 2px 4px; border-radius: 3px;">${config.value}</code></td>
          <td><span class="badge badge-info">Applied</span></td>
          <td>
            <span class="badge" style="background-color: ${getPriorityColor(config.priority || 'medium')}; color: white;">
              ${config.priority || 'Medium'}
            </span>
          </td>
          <td>${formatDate(config.created_at)}</td>
          <td>
            <button class="btn btn-primary" style="padding: 5px 10px; font-size: 12px;">View</button>
          </td>
        </tr>
      `).join('');
    })
    .catch(err => console.error('Config changes error:', err));
}

function showConfigChangeModal() {
  loadProducts();
  document.getElementById('configModal')?.classList.add('show') || showNotification('Config modal not found', 'error');
}

function showConfigChangeDetails(configId) {
  fetch(`${API_BASE_URL}/configs/${configId}`)
    .then(res => res.json())
    .then(config => {
      showNotification(`Configuration Change: ${config.key}`, 'info');
    })
    .catch(err => showNotification('Error loading config change: ' + err.message, 'error'));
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
