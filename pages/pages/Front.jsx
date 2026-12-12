import './Front.css';
import Login from './Login';
import Register from './Register';

export default function Front({
  mode,
  submitLogin,
  onRegister,
  onSubmit,
  onLogin,
  message,
}) {
  const isRegister = mode === 'register';

  return (
    <main className="auth-landing">
      <section className="auth-landing__hero" aria-label="OVRAMANA introduction">
        <div className="auth-landing__brand">
          <span className="auth-landing__brand-mark" aria-hidden="true">O</span>
          OVRAMANA
        </div>

        <div className="auth-landing__hero-copy">
          <p className="auth-landing__eyebrow">Your assignment dashboard</p>
          <h1>
            Plan your work.
            <span> Keep every deadline in view.</span>
          </h1>
          <p>
            Organize assignments, spot conflicts, and follow your progress
            from one simple place.
          </p>
        </div>
      </section>

      <section className="auth-landing__panel">
        <div className="auth-landing__panel-header">
          <span>{isRegister ? 'Create your account' : 'Welcome back'}</span>
          <strong>{isRegister ? 'Register' : 'Log in'}</strong>
        </div>
        {isRegister ? (
          <Register
            onSubmit={onSubmit}
            onLogin={onLogin}
            message={message}
          />
        ) : (
          <Login
            submitLogin={submitLogin}
            onRegister={onRegister}
            message={message}
          />
        )}
      </section>
    </main>
  );
}
