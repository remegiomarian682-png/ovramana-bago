import { useNavigate } from 'react-router-dom';

export default function LogoutButton({ userName }) {
  const navigate = useNavigate();

  function handleLogout() {
    [
      'token',
      'authToken',
      'accessToken',
      'refreshToken',
      'user',
      'deadlineUser',
      'deadlineUserId',
      'deadlineEmail',
      'deadlineProfile',
    ].forEach((key) => {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    });
    navigate('/login', { replace: true });
  }

  return (
    <main className="page">
      <section className="logout-button" aria-label="Account actions">
        {userName && <p className="logout-button__user">Signed in as <strong>{userName}</strong></p>}
        <button type="button" onClick={handleLogout}>Log out</button>
      </section>
    </main>
  );
}