import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import './App.css';
import Front from './pages/Front';
import Login from './pages/Login';
import Register from './pages/Register';
import { SidebarLayout } from './components/Sidebar';
import Home from './pages/Home';
import AddAssignment from './components/AddAssignment';
import Notification from './components/Notification';
import Profile from './components/Profile';
import Reports from './components/Reports';
import Logout from './pages/Logout';
import backgroundVideo from './assets/background.mp4';

  function App() {
    return (
      <Router>
        <div className="app-background">
          <div className="video-background" aria-hidden="true">
            <video autoPlay muted loop playsInline preload="metadata" tabIndex={-1}>
              <source src={backgroundVideo} type="video/mp4" />
            </video>
          </div>
          <div className="app-background__content">
            <Routes>
              <Route path="/" element={<Front />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/logout" element={<Logout />} />
              <Route element={<SidebarLayout />}>
                <Route path="/home" element={<Home />} />
                <Route path="/notifications" element={<Notification />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/add" element={<AddAssignment />} />
                <Route path="/reports" element={<Reports />} />
              </Route>
            </Routes>
          </div>
        </div>
      </Router>
    );
  }

  export default App;
