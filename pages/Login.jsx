import { useState } from "react";

export default function LoginForm({ submitLogin, onRegister, message }) {
  const [emailAddress, updateEmailAddress] = useState("");
  const [passwordValue, updatePasswordValue] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  function processSignIn(event) {
    event.preventDefault();
    submitLogin?.({ emailAddress, passwordValue });
  }

  return (
    <section className="auth-card sign-in-form" aria-labelledby="login-heading">
      <h2 className="auth-heading" id="login-heading">Log in</h2>
      <form className="form" onSubmit={processSignIn}>
        <label htmlFor="login-email">Email</label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          value={emailAddress}
          onChange={(event) => updateEmailAddress(event.target.value)}
          required
        />

        <label htmlFor="login-password">Password</label>
        <div className="sign-in-form__password-field">
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={passwordValue}
            onChange={(event) => updatePasswordValue(event.target.value)}
            required
          />
          <button
            className="sign-in-form__password-toggle"
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((visible) => !visible)}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>

        <button className="primary-button auth-submit" type="submit">Log in</button>
      </form>

      <p className="sign-in-register">
        Don&apos;t have an account?{" "}
        <button className="sign-in-link" type="button" onClick={onRegister}>
          Register
        </button>
      </p>
      {message && <p role="status">{message}</p>}
    </section>
  );
}