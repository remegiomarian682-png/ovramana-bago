import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route} from 'react-router-dom';
import {Outlet, useNavigate } from 'react-router-dom';
import './App.css';
import AddAssignment from './components/AddAssignment';
import Conflicts from './components/Conflicts';
import Deadline from './components/Deadline';
import Profile from './components/Profile';
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import Logout from './pages/Logout';
import Reports from './components/Reports';
import Front from './pages/Front';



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
    <Front
      mode="login"
      submitLogin={() => setMessage('Sign-in is not connected to an authentication service yet.')}
      onRegister={() => navigate('/register')}
      message={message}
    />
  );
}

function RegisterPage() {
  const navigate = useNavigate();
  const [message, setMessage] = useState('');

  return (
    <Front
      mode="register"
      onSubmit={() => setMessage('Registration is not connected to an authentication service yet.')}
      onLogin={() => navigate('/login')}
      message={message}
    />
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

  function openTask(taskId) {
    const task = tasks.find(item => String(item.id) === String(taskId));
    navigate('/add', {
      state: {
        taskId,
        selectedDate: task?.date || '',
      },
    });
  }

  return <Conflicts tasks={tasks} onNavigateToTask={openTask} />;
}

function DeadlinePage({ tasks }) {
  const navigate = useNavigate();

  function openTask(taskId) {
    const task = tasks.find(item => String(item.id) === String(taskId));
    navigate('/add', {
      state: {
        taskId,
        selectedDate: task?.date || '',
      },
    });
  }

  return <Deadline tasks={tasks} onNavigateToTask={openTask} />;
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
          <Route path="/deadline" element={<DeadlinePage tasks={tasks} />} />
          <Route path="Profile" element={<Profile tasks={tasks} />} />
          <Route
            path="add"
            element={
              <AddAssignment
                tasks={tasks}
                onAdd={addTask}
                onDelete={deleteTask}
                onComplete={toggleTask}
              />
            }
          />
          <Route path="/reports" element={<Reports tasks={tasks} />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
