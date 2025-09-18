// frontend/src/App.js (With Authentication & Professional UI)
import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:5000/api';

// Create Auth Context
const AuthContext = createContext();

// Auth Provider Component
const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      // Set default authorization header
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      getCurrentUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const getCurrentUser = async () => {
    try {
      const response = await axios.get(`${API_URL}/auth/me`);
      setUser(response.data);
    } catch (error) {
      console.error('Get user error:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await axios.post(`${API_URL}/auth/login`, { email, password });
      const { token: newToken, user: userData } = response.data;
      
      localStorage.setItem('token', newToken);
      axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
      setToken(newToken);
      setUser(userData);
      
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Login failed' 
      };
    }
  };

  const register = async (name, email, password) => {
    try {
      const response = await axios.post(`${API_URL}/auth/register`, { name, email, password });
      const { token: newToken, user: userData } = response.data;
      
      localStorage.setItem('token', newToken);
      axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
      setToken(newToken);
      setUser(userData);
      
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Registration failed' 
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use auth context
const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Header Component
const Header = () => {
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="app-header">
      <div className="header-container">
        <div className="header-left">
          <div className="logo">
            <span className="logo-icon">✓</span>
            <span className="logo-text">TaskMaster Pro</span>
          </div>
          <nav className="main-nav">
            <Link to="/dashboard" className="nav-link">Dashboard</Link>
            <Link to="/tasks" className="nav-link">My Tasks</Link>
          </nav>
        </div>
        
        <div className="header-right">
          <div className="user-menu">
            <button 
              className="user-avatar"
              onClick={() => setDropdownOpen(!dropdownOpen)}
            >
              <span className="avatar-initials">
                {getInitials(user?.name || 'User')}
              </span>
              <span className="user-name">{user?.name}</span>
              <span className="dropdown-arrow">▼</span>
            </button>
            
            {dropdownOpen && (
              <div className="dropdown-menu">
                <div className="dropdown-header">
                  <div className="user-info">
                    <strong>{user?.name}</strong>
                    <small>{user?.email}</small>
                  </div>
                </div>
                <div className="dropdown-divider"></div>
                <button className="dropdown-item">Profile Settings</button>
                <button className="dropdown-item">Preferences</button>
                <div className="dropdown-divider"></div>
                <button className="dropdown-item logout" onClick={handleLogout}>
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

// Footer Component
const Footer = () => {
  return (
    <footer className="app-footer">
      <div className="footer-container">
        <div className="footer-content">
          <div className="footer-section">
            <h4>TaskMaster Pro</h4>
            <p>Organize your life, achieve your goals.</p>
            <div className="social-links">
              <a href="#" aria-label="Twitter">📱</a>
              <a href="#" aria-label="LinkedIn">💼</a>
              <a href="#" aria-label="GitHub">🐱</a>
            </div>
          </div>
          
          <div className="footer-section">
            <h4>Features</h4>
            <ul>
              <li><a href="#">Task Management</a></li>
              <li><a href="#">Priority System</a></li>
              <li><a href="#">Due Date Tracking</a></li>
              <li><a href="#">Category Organization</a></li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h4>Support</h4>
            <ul>
              <li><a href="#">Help Center</a></li>
              <li><a href="#">Contact Us</a></li>
              <li><a href="#">Feature Requests</a></li>
              <li><a href="#">Bug Reports</a></li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h4>Company</h4>
            <ul>
              <li><a href="#">About Us</a></li>
              <li><a href="#">Privacy Policy</a></li>
              <li><a href="#">Terms of Service</a></li>
              <li><a href="#">Careers</a></li>
            </ul>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>&copy; 2024 TaskMaster Pro. All rights reserved.</p>
          <p>Built with ❤️ using React & Node.js</p>
        </div>
      </div>
    </footer>
  );
};

// Login Component
const LoginForm = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await login(formData.email, formData.password);
    
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">
            <span className="logo-icon">✓</span>
            <span className="logo-text">TaskMaster Pro</span>
          </div>
          <h2>Welcome Back</h2>
          <p>Sign in to your account to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="error-message">{error}</div>}
          
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              className="auth-input"
              placeholder="Enter your email"
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              className="auth-input"
              placeholder="Enter your password"
            />
          </div>

          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Don't have an account? <Link to="/register">Create one here</Link></p>
        </div>
      </div>
    </div>
  );
};

// Register Component
const RegisterForm = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await register(formData.name, formData.email, formData.password);
    
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">
            <span className="logo-icon">✓</span>
            <span className="logo-text">TaskMaster Pro</span>
          </div>
          <h2>Create Account</h2>
          <p>Join TaskMaster Pro to organize your tasks</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="error-message">{error}</div>}
          
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              className="auth-input"
              placeholder="Enter your full name"
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              className="auth-input"
              placeholder="Enter your email"
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              className="auth-input"
              placeholder="Choose a strong password"
              minLength="6"
            />
          </div>

          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Already have an account? <Link to="/login">Sign in here</Link></p>
        </div>
      </div>
    </div>
  );
};

// Dashboard Component
const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({});
  const [recentTodos, setRecentTodos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsResponse, todosResponse] = await Promise.all([
        axios.get(`${API_URL}/stats`),
        axios.get(`${API_URL}/todos?limit=5`)
      ]);
      
      setStats(statsResponse.data);
      setRecentTodos(todosResponse.data.slice(0, 5));
    } catch (error) {
      console.error('Dashboard fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Welcome back, {user?.name}! 👋</h1>
        <p>Here's your productivity overview</p>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-icon">📝</div>
          <div className="stat-content">
            <h3>{stats.total || 0}</h3>
            <p>Total Tasks</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-content">
            <h3>{stats.pending || 0}</h3>
            <p>Pending</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <h3>{stats.completed || 0}</h3>
            <p>Completed</p>
          </div>
        </div>
        
        <div className="stat-card overdue">
          <div className="stat-icon">🔥</div>
          <div className="stat-content">
            <h3>{stats.overdue || 0}</h3>
            <p>Overdue</p>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="recent-tasks">
          <h2>Recent Tasks</h2>
          {recentTodos.length > 0 ? (
            <div className="task-list">
              {recentTodos.map(todo => (
                <div key={todo._id} className="task-item">
                  <div className="task-info">
                    <h4>{todo.title}</h4>
                    <p>{todo.category} • {todo.priority} priority</p>
                  </div>
                  <div className={`task-status ${todo.completed ? 'completed' : 'pending'}`}>
                    {todo.completed ? '✓' : '○'}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p>No tasks yet. <Link to="/tasks">Create your first task</Link></p>
          )}
        </div>

        <div className="quick-actions">
          <h2>Quick Actions</h2>
          <div className="action-buttons">
            <Link to="/tasks" className="action-button primary">
              <span className="action-icon">➕</span>
              Add New Task
            </Link>
            <Link to="/tasks?filter=overdue" className="action-button secondary">
              <span className="action-icon">🔥</span>
              View Overdue
            </Link>
            <Link to="/tasks?filter=high" className="action-button secondary">
              <span className="action-icon">⚡</span>
              High Priority
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

// Enhanced Tasks Component (Previous todo functionality with auth)
const TasksPage = () => {
  const { user } = useAuth();
  const [todos, setTodos] = useState([]);
  const [filteredTodos, setFilteredTodos] = useState([]);
  const [newTodo, setNewTodo] = useState({
    title: '',
    description: '',
    priority: 'medium',
    category: 'general',
    dueDate: ''
  });
  const [editingTodo, setEditingTodo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    category: 'all',
    priority: 'all',
    status: 'all'
  });
  const [categories, setCategories] = useState(['general']);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    fetchTodos();
    fetchCategories();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [todos, filters]);

  const fetchTodos = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/todos`);
      setTodos(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch todos');
      console.error('Error fetching todos:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API_URL}/categories`);
      setCategories(['general', ...response.data.filter(cat => cat !== 'general')]);
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  const applyFilters = () => {
    let filtered = [...todos];

    if (filters.category !== 'all') {
      filtered = filtered.filter(todo => todo.category === filters.category);
    }

    if (filters.priority !== 'all') {
      filtered = filtered.filter(todo => todo.priority === filters.priority);
    }

    if (filters.status === 'completed') {
      filtered = filtered.filter(todo => todo.completed);
    } else if (filters.status === 'pending') {
      filtered = filtered.filter(todo => !todo.completed);
    } else if (filters.status === 'overdue') {
      filtered = filtered.filter(todo => 
        !todo.completed && todo.dueDate && new Date(todo.dueDate) < new Date()
      );
    }

    setFilteredTodos(filtered);
  };

  const addTodo = async (e) => {
    e.preventDefault();
    
    if (!newTodo.title.trim()) {
      setError('Please enter a title');
      return;
    }

    try {
      const response = await axios.post(`${API_URL}/todos`, newTodo);
      setTodos([response.data, ...todos]);
      setNewTodo({
        title: '',
        description: '',
        priority: 'medium',
        category: 'general',
        dueDate: ''
      });
      setError('');
      fetchCategories();
    } catch (err) {
      setError('Failed to add todo');
      console.error('Error adding todo:', err);
    }
  };

  const startEdit = (todo) => {
    setEditingTodo({
      ...todo,
      dueDate: todo.dueDate ? new Date(todo.dueDate).toISOString().split('T')[0] : ''
    });
  };

  const cancelEdit = () => {
    setEditingTodo(null);
  };

  const saveEdit = async () => {
    if (!editingTodo.title.trim()) {
      setError('Please enter a title');
      return;
    }

    try {
      const response = await axios.put(`${API_URL}/todos/${editingTodo._id}`, editingTodo);
      setTodos(todos.map(todo => 
        todo._id === editingTodo._id ? response.data : todo
      ));
      setEditingTodo(null);
      setError('');
      fetchCategories();
    } catch (err) {
      setError('Failed to update todo');
      console.error('Error updating todo:', err);
    }
  };

  const toggleComplete = async (id, completed) => {
    try {
      const response = await axios.put(`${API_URL}/todos/${id}`, {
        completed: !completed
      });
      
      setTodos(todos.map(todo => 
        todo._id === id ? response.data : todo
      ));
    } catch (err) {
      setError('Failed to update todo');
      console.error('Error updating todo:', err);
    }
  };

  const deleteTodo = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await axios.delete(`${API_URL}/todos/${id}`);
        setTodos(todos.filter(todo => todo._id !== id));
        setError('');
      } catch (err) {
        setError('Failed to delete todo');
        console.error('Error deleting todo:', err);
      }
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return '#ff6b6b';
      case 'medium': return '#ffa726';
      case 'low': return '#66bb6a';
      default: return '#90a4ae';
    }
  };

  const isOverdue = (todo) => {
    return !todo.completed && todo.dueDate && new Date(todo.dueDate) < new Date();
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  if (loading) {
    return <div className="loading">Loading your tasks...</div>;
  }

  return (
    <div className={`tasks-page ${darkMode ? 'dark-mode' : ''}`}>
      <div className="page-header">
        <div className="page-title">
          <h1>My Tasks</h1>
          <p>Manage your tasks and stay productive</p>
        </div>
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="theme-toggle"
        >
          {darkMode ? '☀️' : '🌙'}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Add Todo Form */}
      <div className="add-todo-section">
        <form onSubmit={addTodo} className="add-todo-form">
          <h2>Create New Task</h2>
          
          <div className="form-row">
            <div className="form-group">
              <label>Task Title *</label>
              <input
                type="text"
                placeholder="What needs to be done?"
                value={newTodo.title}
                onChange={(e) => setNewTodo({...newTodo, title: e.target.value})}
                className="input-field"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Priority</label>
              <select
                value={newTodo.priority}
                onChange={(e) => setNewTodo({...newTodo, priority: e.target.value})}
                className="input-field"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Category</label>
              <input
                type="text"
                placeholder="e.g., work, personal, study"
                value={newTodo.category}
                onChange={(e) => setNewTodo({...newTodo, category: e.target.value})}
                className="input-field"
                list="categories"
              />
              <datalist id="categories">
                {categories.map(cat => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>
            
            <div className="form-group">
              <label>Due Date</label>
              <input
                type="date"
                value={newTodo.dueDate}
                onChange={(e) => setNewTodo({...newTodo, dueDate: e.target.value})}
                className="input-field"
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              placeholder="Add more details..."
              value={newTodo.description}
              onChange={(e) => setNewTodo({...newTodo, description: e.target.value})}
              className="input-field textarea-field"
              rows="3"
            />
          </div>

          <button type="submit" className="add-button">
            Create Task
          </button>
        </form>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <h3>Filter & Sort</h3>
        <div className="filters">
          <select
            value={filters.status}
            onChange={(e) => setFilters({...filters, status: e.target.value})}
            className="filter-select"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="overdue">Overdue</option>
          </select>

          <select
            value={filters.priority}
            onChange={(e) => setFilters({...filters, priority: e.target.value})}
            className="filter-select"
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>

          <select
            value={filters.category}
            onChange={(e) => setFilters({...filters, category: e.target.value})}
            className="filter-select"
          >
            <option value="all">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Todo List */}
      <div className="todos-section">
        <h2>Your Tasks ({filteredTodos.length})</h2>
        
        {filteredTodos.length === 0 ? (
          <div className="no-todos">
            {todos.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📝</div>
                <h3>No tasks yet</h3>
                <p>Create your first task to get started!</p>
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">🔍</div>
                <h3>No tasks match your filters</h3>
                <p>Try adjusting your filter settings</p>
              </div>
            )}
          </div>
        ) : (
          <div className="todos-list">
            {filteredTodos.map(todo => (
              <div key={todo._id} className={`todo-item ${todo.completed ? 'completed' : ''} ${isOverdue(todo) ? 'overdue' : ''}`}>
                {editingTodo && editingTodo._id === todo._id ? (
                  // Edit Mode
                  <div className="edit-todo">
                    <div className="form-row">
                      <input
                        type="text"
                        value={editingTodo.title}
                        onChange={(e) => setEditingTodo({...editingTodo, title: e.target.value})}
                        className="input-field"
                      />
                      <select
                        value={editingTodo.priority}
                        onChange={(e) => setEditingTodo({...editingTodo, priority: e.target.value})}
                        className="input-field"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                    </div>
                    
                    <div className="form-row">
                      <input
                        type="text"
                        placeholder="Category"
                        value={editingTodo.category}
                        onChange={(e) => setEditingTodo({...editingTodo, category: e.target.value})}
                        className="input-field"
                      />
                      <input
                        type="date"
                        value={editingTodo.dueDate}
                        onChange={(e) => setEditingTodo({...editingTodo, dueDate: e.target.value})}
                        className="input-field"
                      />
                    </div>
                    
                    <textarea
                      value={editingTodo.description}
                      onChange={(e) => setEditingTodo({...editingTodo, description: e.target.value})}
                      className="input-field textarea-field"
                      rows="2"
                    />
                    
                    <div className="edit-actions">
                      <button onClick={saveEdit} className="save-button">Save</button>
                      <button onClick={cancelEdit} className="cancel-button">Cancel</button>
                    </div>
                  </div>
                ) : (
                  // View Mode
                  <>
                    <div className="todo-content">
                      <div className="todo-header">
                        <h3 className="todo-title">{todo.title}</h3>
                        <div className="todo-badges">
                          <span 
                            className="priority-badge"
                            style={{ backgroundColor: getPriorityColor(todo.priority) }}
                          >
                            {todo.priority}
                          </span>
                          <span className="category-badge">
                            {todo.category}
                          </span>
                          {todo.dueDate && (
                            <span className={`due-date ${isOverdue(todo) ? 'overdue' : ''}`}>
                              📅 {formatDate(todo.dueDate)}
                            </span>
                          )}
                        </div>
                      </div>
                      
                      {todo.description && (
                        <p className="todo-description">{todo.description}</p>
                      )}
                      
                      <div className="todo-meta">
                        <small className="todo-date">
                          Created: {formatDate(todo.createdAt)}
                        </small>
                        {todo.updatedAt !== todo.createdAt && (
                          <small className="todo-date">
                            Updated: {formatDate(todo.updatedAt)}
                          </small>
                        )}
                      </div>
                    </div>
                    
                    <div className="todo-actions">
                      <button
                        onClick={() => toggleComplete(todo._id, todo.completed)}
                        className={`toggle-button ${todo.completed ? 'completed' : 'pending'}`}
                      >
                        {todo.completed ? '✓ Done' : '○ Mark Done'}
                      </button>
                      
                      <button
                        onClick={() => startEdit(todo)}
                        className="edit-button"
                        disabled={todo.completed}
                      >
                        Edit
                      </button>
                      
                      <button
                        onClick={() => deleteTodo(todo._id)}
                        className="delete-button"
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return user ? children : <Navigate to="/login" />;
};

// Main App Component
const App = () => {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/login" element={<LoginForm />} />
            <Route path="/register" element={<RegisterForm />} />
            <Route path="/" element={<Navigate to="/dashboard" />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Header />
                  <main className="main-content">
                    <Dashboard />
                  </main>
                  <Footer />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tasks"
              element={
                <ProtectedRoute>
                  <Header />
                  <main className="main-content">
                    <TasksPage />
                  </main>
                  <Footer />
                </ProtectedRoute>
              }
            />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;