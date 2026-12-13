import { useEffect, useState } from 'react';
import {
  BrowserRouter as Router,
  Outlet,
  Route,
  Routes,
  useNavigate,
} from 'react-router-dom';

import './App.css';
import AddAssignment from './components/AddAssignment';
import Conflicts from './components/Conflicts';
import Deadline from './components/Deadline';
import Notification from './components/Notification';
import Profile from './components/Profile';
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import Login from './pages/Login';
import Logout from './pages/Logout';
import Register from './pages/Register';
import Reports from './components/Reports';


const API_URL = process.env.REACT_APP_API_URL
  || `${window.location.protocol}//${window.location.hostname}:3001/api`;

function readTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem('deadlineTasks') || '[]');
    if (!Array.isArray(savedTasks)) return [];

    return savedTasks
      .filter((task) => task && typeof task === 'object')
      .map((task) => ({
        ...task,
        date: typeof task.date === 'string'
          ? task.date
          : typeof task.deadline === 'string'
            ? task.deadline
            : '',
        completed: typeof task.completed === 'boolean'
          ? task.completed
          : task.status === 'Completed',
      }));
  } catch {
    return [];
  }
}

async function readResponse(response) {
  return response.json().catch(() => ({}));
}

function LoginPage() {
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(credentials) {
    setLoading(true);
    setMessage('');
    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      const data = await readResponse(response);
      if (!response.ok) {
        throw new Error(data.error || data.message || 'Login failed');
      }

      localStorage.setItem('user', JSON.stringify(data));
      if (data.userId != null) localStorage.setItem('deadlineUserId', String(data.userId));
      if (data.username) localStorage.setItem('deadlineUser', data.username);
      if (data.email) localStorage.setItem('deadlineEmail', data.email);
      localStorage.setItem('deadlineProfile', JSON.stringify({
        name: data.username || 'User Name',
        email: data.email || '',
        role: 'Student',
      }));
      navigate('/', { replace: true });
    } catch (error) {
      setMessage(error.message || 'Unable to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <Login
        onSubmit={handleLogin}
        onRegister={() => navigate('/register')}
        message={message}
        loading={loading}
      />
    </main>
  );
}

function RegisterPage() {
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [registrationSucceeded, setRegistrationSucceeded] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleRegister(userData) {
    setLoading(true);
    setMessage('');
    setRegistrationSucceeded(false);
    try {
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });
      const data = await readResponse(response);
      if (!response.ok) {
        throw new Error(data.error || data.message || 'Registration failed');
      }

      setMessage(`Account created successfully: ${data.username} (${data.email}). You can now log in.`);
      setRegistrationSucceeded(true);
    } catch (error) {
      setMessage(error.message || 'Unable to register. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <Register
        onSubmit={handleRegister}
        onLogin={() => navigate('/login')}
        message={message}
        registrationSucceeded={registrationSucceeded}
        loading={loading}
      />
    </main>
  );
}

function LogoutPage() {
  const navigate = useNavigate();

  function handleLogout() {
    ['token', 'authToken', 'accessToken', 'refreshToken', 'user', 'deadlineUser', 'deadlineUserId', 'deadlineEmail', 'deadlineProfile']
      .forEach((key) => {
        localStorage.removeItem(key);
        sessionStorage.removeItem(key);
      });
    navigate('/login', { replace: true });
  }

  return (
    <main className="page">
      <Logout onLogout={handleLogout} />
    </main>
  );
}

function openTask(navigate, tasks, taskId) {
  const task = tasks.find((item) => String(item.id) === String(taskId));
  navigate('/add', { state: { taskId, selectedDate: task?.date || '' } });
}

function AppShell() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((collapsed) => !collapsed)}
      />
      <main className={`app-main${sidebarCollapsed ? ' sidebar-collapsed' : ''}`}>
        <Outlet />
      </main>
    </div>
  );
}

function DeadlineRoute({ tasks }) {
  const navigate = useNavigate();
  return <Deadline tasks={tasks} onNavigateToTask={(taskId) => openTask(navigate, tasks, taskId)} />;
}

function ConflictsRoute({ tasks }) {
  const navigate = useNavigate();
  return <Conflicts tasks={tasks} onNavigateToTask={(taskId) => openTask(navigate, tasks, taskId)} />;
}

function App() {
  const [tasks, setTasks] = useState(readTasks);

  useEffect(() => {
    localStorage.setItem('deadlineTasks', JSON.stringify(tasks));
  }, [tasks]);

  function addTask(task) {
    const id = task.id || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setTasks((currentTasks) => [{ ...task, id, completed: false }, ...currentTasks]);
  }

  function deleteTask(id) {
    setTasks((currentTasks) => currentTasks.filter((task) => String(task.id) !== String(id)));
  }

  function toggleTask(id) {
    setTasks((currentTasks) => currentTasks.map((task) => (
      String(task.id) === String(id) ? { ...task, completed: !task.completed } : task
    )));
  }

  const taskActions = { onAdd: addTask, onDelete: deleteTask, onComplete: toggleTask };

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/logout" element={<LogoutPage />} />
        <Route path="/" element={<AppShell />}>
          <Route index element={<Home tasks={tasks} {...taskActions} />} />
          <Route path="alerts" element={<DeadlineRoute tasks={tasks} />} />
          <Route path="deadline" element={<DeadlineRoute tasks={tasks} />} />
          <Route path="conflicts" element={<ConflictsRoute tasks={tasks} />} />
          <Route path="notifications" element={<Notification />} />
          <Route path="profile" element={<Profile tasks={tasks} />} />
          <Route path="add" element={<AddAssignment tasks={tasks} {...taskActions} />} />
          <Route path="reports" element={<Reports tasks={tasks} />} />
        </Route>
        <Route path="*" element={<LoginPage />} />
      </Routes>
    </Router>
  );
}

export default App;
