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
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
              {showPassword ? (
                <>
                  <path
                    d="M3 3l18 18M10.6 10.7a2 2 0 002.7 2.7M9.9 5.2A10.8 10.8 0 0112 5c5.5 0 9 7 9 7a15.2 15.2 0 01-2.1 3M6.6 6.6C4.2 8.2 3 12 3 12s3.5 7 9 7a9.5 9.5 0 003.4-.6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </>
              ) : (
                <>
                  <path
                    d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
                </>
              )}
            </svg>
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