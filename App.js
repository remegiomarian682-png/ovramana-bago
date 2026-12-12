import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Navigate, Outlet, Route, Routes, useNavigate } from 'react-router-dom';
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
import Reports from './pages/Reports';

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

function LoginPage() {
  const navigate = useNavigate();
  const [message, setMessage] = useState('');

  return (
    <main className="auth-page">
      <Login
        submitLogin={() => setMessage('Sign-in is not connected to an authentication service yet.')}
        onRegister={() => navigate('/register')}
        message={message}
      />
    </main>
  );
}

function RegisterPage() {
  const navigate = useNavigate();
  const [message, setMessage] = useState('');

  return (
    <main className="auth-page">
      <Register
        onSubmit={() => setMessage('Registration is not connected to an authentication service yet.')}
        onLogin={() => navigate('/login')}
        message={message}
      />
    </main>
  );
}

function LogoutPage() {
  const navigate = useNavigate();

  function handleLogout() {
    ['token', 'authToken', 'accessToken', 'refreshToken', 'user', 'deadlineUser', 'deadlineEmail'].forEach((key) => {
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

function ConflictsPage({ tasks }) {
  const navigate = useNavigate();
  return <Conflicts tasks={tasks} onNavigateToTask={() => navigate('/add')} />;
}

function DeadlinePage({ tasks }) {
  const navigate = useNavigate();
  return <Deadline tasks={tasks} onNavigateToTask={() => navigate('/add')} />;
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
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        String(task.id) === String(id) ? { ...task, completed: !task.completed } : task,
      ),
    );
  }

  const homeProps = { tasks, onAdd: addTask, onDelete: deleteTask, onComplete: toggleTask };

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/logout" element={<LogoutPage />} />
        <Route path="/" element={<AppShell />}>
        <Route path="/" element={<Home {...homeProps} />} />
        <Route path="alerts" element={<DeadlinePage tasks={tasks} />} />
        <Route path="conflicts" element={<ConflictsPage tasks={tasks} />} />
        <Route path="notifications" element={<Notification />} />
        <Route path="profile" element={<Profile />} />
        <Route path="/add" element={<AddAssignment onAdd={addTask} />} />
        <Route path="/reports" element={<Reports tasks={tasks} />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
