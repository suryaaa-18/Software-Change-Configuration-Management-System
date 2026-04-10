const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Database initialization
const db = new sqlite3.Database(path.join(__dirname, 'scm.db'), (err) => {
  if (err) {
    console.error('Database connection error:', err);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

// JWT Secret
const JWT_SECRET = 'sccms-secret-key-2025';
let DEFAULT_USER_ID = 'default-user';

// Initialize Database Tables
function initializeDatabase() {
  db.serialize(() => {
    // Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )`);

    // Software Products table
    db.run(`CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      version TEXT NOT NULL,
      description TEXT,
      owner_id TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(owner_id) REFERENCES users(id)
    )`);

    // Change Requests table
    db.run(`CREATE TABLE IF NOT EXISTS change_requests (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      type TEXT NOT NULL,
      priority TEXT DEFAULT 'medium',
      status TEXT DEFAULT 'draft',
      requester_id TEXT NOT NULL,
      reviewer_id TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      reviewed_at TEXT,
      FOREIGN KEY(product_id) REFERENCES products(id),
      FOREIGN KEY(requester_id) REFERENCES users(id),
      FOREIGN KEY(reviewer_id) REFERENCES users(id)
    )`);

    // Change History (for tracking change status flow)
    db.run(`CREATE TABLE IF NOT EXISTS change_history (
      id TEXT PRIMARY KEY,
      change_id TEXT NOT NULL,
      status TEXT NOT NULL,
      comment TEXT,
      actor_id TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(change_id) REFERENCES change_requests(id),
      FOREIGN KEY(actor_id) REFERENCES users(id)
    )`);

    // Configuration Items table
    db.run(`CREATE TABLE IF NOT EXISTS config_items (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      key TEXT NOT NULL,
      value TEXT,
      type TEXT,
      description TEXT,
      version TEXT,
      status TEXT DEFAULT 'active',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(product_id) REFERENCES products(id)
    )`);

    // Configuration History (for version control)
    db.run(`CREATE TABLE IF NOT EXISTS config_history (
      id TEXT PRIMARY KEY,
      config_id TEXT NOT NULL,
      old_value TEXT,
      new_value TEXT,
      changed_by TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(config_id) REFERENCES config_items(id),
      FOREIGN KEY(changed_by) REFERENCES users(id)
    )`);

    // Performance Metrics table
    db.run(`CREATE TABLE IF NOT EXISTS metrics (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      total_changes INTEGER DEFAULT 0,
      successful_changes INTEGER DEFAULT 0,
      failed_changes INTEGER DEFAULT 0,
      avg_time_to_implement REAL DEFAULT 0,
      date TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(product_id) REFERENCES products(id)
    )`);

    console.log('Database tables initialized');
    
    // Add sample products if none exist
    initializeSampleProducts();
  });
}

// Initialize Sample Products
function initializeSampleProducts() {
  const { v4: uuidv4 } = require('uuid');
  
  db.get('SELECT COUNT(*) as count FROM products', (err, row) => {
    if (err) {
      console.error('Error checking products:', err);
      return;
    }
    
    if (row.count === 0) {
      const sampleProducts = [
        {
          name: 'Product Alpha',
          version: '1.0.0',
          description: 'Core system management module'
        },
        {
          name: 'Product Beta',
          version: '2.1.0',
          description: 'User interface and frontend framework'
        },
        {
          name: 'Product Gamma',
          version: '1.5.2',
          description: 'Database layer and ORM tools'
        },
        {
          name: 'Product Delta',
          version: '3.0.1',
          description: 'Authentication and security services'
        },
        {
          name: 'Product Omega',
          version: '1.2.0',
          description: 'Reporting and analytics engine'
        },
        {
          name: 'Product Nova',
          version: '2.4.3',
          description: 'Integration and API gateway'
        },
        {
          name: 'Product Orion',
          version: '1.8.5',
          description: 'Deployment and infrastructure tools'
        },
        {
          name: 'Product Zenith',
          version: '2.0.0',
          description: 'Monitoring and observability suite'
        }
      ];
      
      sampleProducts.forEach(product => {
        const productId = uuidv4();
        db.run(
          'INSERT INTO products (id, name, version, description, owner_id) VALUES (?, ?, ?, ?, ?)',
          [productId, product.name, product.version, product.description, DEFAULT_USER_ID],
          function(err) {
            if (err) {
              console.error('Error inserting product:', err);
            } else {
              console.log(`Sample product added: ${product.name} (ID: ${productId})`);
            }
          }
        );
      });
      
      // Insert demo user for testing
      setTimeout(() => insertDemoUser(), 1000);
    }
  });
}

// Insert a demo user for testing
function insertDemoUser() {
  const bcrypt = require('bcryptjs');
  db.get('SELECT COUNT(*) as count FROM users', (err, row) => {
    if (!err && row.count === 0) {
      const hashedPassword = bcrypt.hashSync('demo123', 10);
      const userId = require('uuid').v4();
      
      db.run(
        'INSERT INTO users (id, email, password, name, role) VALUES (?, ?, ?, ?, ?)',
        [userId, 'demo@sccms.com', hashedPassword, 'Demo User', 'user'],
        (err) => {
          if (err) {
            console.error('Error inserting demo user:', err);
          } else {
            console.log('Demo user created: demo@sccms.com / demo123');
          }
        }
      );
    }
  });
}

// ==================== AUTH ROUTES ====================

app.post('/api/auth/register', (req, res) => {
  const { email, password, name } = req.body;
  
  if (!email || !password || !name) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);
  const userId = require('uuid').v4();

  db.run(
    'INSERT INTO users (id, email, password, name, role) VALUES (?, ?, ?, ?, ?)',
    [userId, email, hashedPassword, name, 'user'],
    function(err) {
      if (err) {
        return res.status(400).json({ error: 'Email already exists' });
      }
      res.json({ success: true, message: 'User registered successfully' });
    }
  );
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: 'Missing email or password' });
  }

  db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
    if (err || !user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const validPassword = bcrypt.compareSync(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  });
});

// ==================== PRODUCT ROUTES ====================

app.get('/api/products', (req, res) => {
  db.all('SELECT * FROM products ORDER BY created_at DESC', (err, rows) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(rows || []);
  });
});

app.post('/api/products', (req, res) => {
  const { name, version, description } = req.body;
  const productId = require('uuid').v4();
  const ownerId = DEFAULT_USER_ID; // In production, get from JWT token

  if (!name || !version) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  db.run(
    'INSERT INTO products (id, name, version, description, owner_id) VALUES (?, ?, ?, ?, ?)',
    [productId, name, version, description, ownerId],
    function(err) {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json({ id: productId, name, version, description, owner_id: ownerId });
    }
  );
});

// ==================== CHANGE REQUEST ROUTES ====================

app.get('/api/changes', (req, res) => {
  db.all(`
    SELECT cr.*, p.name as product_name, u.name as requester_name 
    FROM change_requests cr
    LEFT JOIN products p ON cr.product_id = p.id
    LEFT JOIN users u ON cr.requester_id = u.id
    ORDER BY cr.created_at DESC
  `, (err, rows) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(rows || []);
  });
});

app.get('/api/changes/:id', (req, res) => {
  db.get(
    `SELECT cr.*, p.name as product_name, u.name as requester_name 
     FROM change_requests cr
     LEFT JOIN products p ON cr.product_id = p.id
     LEFT JOIN users u ON cr.requester_id = u.id
     WHERE cr.id = ?`,
    [req.params.id],
    (err, row) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      if (!row) return res.status(404).json({ error: 'Change not found' });
      res.json(row);
    }
  );
});

app.post('/api/changes', (req, res) => {
  const { productId, title, description, type, priority } = req.body;
  const changeId = require('uuid').v4();
  const requesterId = DEFAULT_USER_ID;

  if (!productId || !title || !type) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  db.run(
    `INSERT INTO change_requests 
     (id, product_id, title, description, type, priority, requester_id, status) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [changeId, productId, title, description, type, priority || 'medium', requesterId, 'draft'],
    function(err) {
      if (err) return res.status(500).json({ error: 'Database error' });
      
      // Add history entry
      const historyId = require('uuid').v4();
      db.run(
        `INSERT INTO change_history (id, change_id, status, actor_id) 
         VALUES (?, ?, ?, ?)`,
        [historyId, changeId, 'draft', requesterId]
      );

      res.json({ id: changeId, productId, title, description, type, priority, status: 'draft' });
    }
  );
});

app.patch('/api/changes/:id/status', (req, res) => {
  const { status, comment } = req.body;
  const reviewer = DEFAULT_USER_ID;

  if (!status) {
    return res.status(400).json({ error: 'Status is required' });
  }

  const validStatuses = ['draft', 'submitted', 'review', 'approved', 'rejected', 'implementation', 'testing', 'release', 'completed'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  db.run(
    'UPDATE change_requests SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [status, req.params.id],
    function(err) {
      if (err) return res.status(500).json({ error: 'Database error' });

      // Add history entry
      const historyId = require('uuid').v4();
      db.run(
        `INSERT INTO change_history (id, change_id, status, comment, actor_id) 
         VALUES (?, ?, ?, ?, ?)`,
        [historyId, req.params.id, status, comment, reviewer]
      );

      res.json({ success: true, status });
    }
  );
});

// ==================== CONFIGURATION ROUTES ====================

app.get('/api/configs/:productId', (req, res) => {
  db.all(
    'SELECT * FROM config_items WHERE product_id = ? AND status = "active" ORDER BY created_at DESC',
    [req.params.productId],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json(rows || []);
    }
  );
});

app.post('/api/configs', (req, res) => {
  const { productId, key, value, type, description } = req.body;
  const configId = require('uuid').v4();
  const userId = DEFAULT_USER_ID;

  if (!productId || !key) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  db.run(
    `INSERT INTO config_items (id, product_id, key, value, type, description, version, status) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [configId, productId, key, value, type || 'string', description, '1.0', 'active'],
    function(err) {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json({ id: configId, productId, key, value, type, status: 'active' });
    }
  );
});

app.put('/api/configs/:id', (req, res) => {
  const { value } = req.body;
  const userId = DEFAULT_USER_ID;

  if (value === undefined) {
    return res.status(400).json({ error: 'Value is required' });
  }

  // Get old value for history
  db.get('SELECT * FROM config_items WHERE id = ?', [req.params.id], (err, config) => {
    if (err || !config) return res.status(500).json({ error: 'Config not found' });

    // Update config
    db.run(
      'UPDATE config_items SET value = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [value, req.params.id],
      function(err) {
        if (err) return res.status(500).json({ error: 'Database error' });

        // Add history entry
        const historyId = require('uuid').v4();
        db.run(
          `INSERT INTO config_history (id, config_id, old_value, new_value, changed_by) 
           VALUES (?, ?, ?, ?, ?)`,
          [historyId, req.params.id, config.value, value, userId]
        );

        res.json({ success: true, id: req.params.id, oldValue: config.value, newValue: value });
      }
    );
  });
});

// ==================== METRICS ROUTES ====================

app.get('/api/metrics/:productId', (req, res) => {
  db.get(
    'SELECT * FROM metrics WHERE product_id = ? ORDER BY date DESC LIMIT 1',
    [req.params.productId],
    (err, row) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      
      if (!row) {
        // Calculate metrics from change requests
        db.all(
          'SELECT status FROM change_requests WHERE product_id = ?',
          [req.params.productId],
          (err, changes) => {
            const metrics = calculateMetrics(changes || []);
            res.json(metrics);
          }
        );
      } else {
        res.json(row);
      }
    }
  );
});

function calculateMetrics(changes) {
  const total = changes.length;
  const successful = changes.filter(c => c.status === 'completed').length;
  const failed = changes.filter(c => c.status === 'rejected').length;

  return {
    totalChanges: total,
    successfulChanges: successful,
    failedChanges: failed,
    changeEfficiency: total > 0 ? ((successful / total) * 100).toFixed(2) : 0,
    failureRate: total > 0 ? ((failed / total) * 100).toFixed(2) : 0
  };
}

// ==================== DASHBOARD STATS ====================

app.get('/api/dashboard/stats', (req, res) => {
  db.all('SELECT status FROM change_requests', (err, changes) => {
    if (err) return res.status(500).json({ error: 'Database error' });

    const stats = {
      totalChanges: changes.length,
      pendingReview: changes.filter(c => c.status === 'review').length,
      approved: changes.filter(c => c.status === 'approved').length,
      inProgress: changes.filter(c => c.status === 'implementation').length,
      completed: changes.filter(c => c.status === 'completed').length
    };

    res.json(stats);
  });
});

// Serve static files
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.listen(PORT, () => {
  console.log(`SCCMS Backend running on http://localhost:${PORT}`);
});
