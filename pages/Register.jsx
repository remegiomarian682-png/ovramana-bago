import { useState } from "react";

export default function RegisterForm({ onSubmit, onLogin, message }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setError("");
    onSubmit?.({ name, email, password });
  }

  return (
    <section className="auth-card register-form" aria-labelledby="register-heading">
      <h2 className="auth-heading" id="register-heading">Register</h2>
      <form className="form" onSubmit={handleSubmit}>
        <label htmlFor="register-name">Name</label>
        <input
          id="register-name"
          name="name"
          type="text"
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />

        <label htmlFor="register-email">Email</label>
        <input
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <label htmlFor="register-password">Password</label>
        <div className="register-form__password-field">
          <input
            id="register-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={8}
            required
          />
          <button
            className="register-form__password-toggle"
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((visible) => !visible)}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>

        <label htmlFor="register-confirm-password">Confirm password</label>
        <div className="register-form__password-field">
          <input
            id="register-confirm-password"
            name="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            minLength={8}
            required
          />
          <button
            className="register-form__password-toggle"
            type="button"
            aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
            aria-pressed={showConfirmPassword}
            onClick={() => setShowConfirmPassword((visible) => !visible)}
          >
            {showConfirmPassword ? "Hide" : "Show"}
          </button>
        </div>

        {error && <p className="register-form__error" role="alert">{error}</p>}
        <button className="primary-button auth-submit" type="submit">Create account</button>
      </form>

      <p className="register-form__login">
        Already have an account?{" "}
        <button className="register-form__link" type="button" onClick={onLogin}>
          Log in
        </button>
      </p>
      {message && <p role="status">{message}</p>}
    </section>
  );
}