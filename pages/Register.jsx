
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Register() {
    const navigate = useNavigate();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const handleSignup = async (e) => {
        e.preventDefault();

        // Check if passwords match
        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setError("");
        setMessage("");

        try {
            const response = await fetch("http://localhost:3001/api/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: username,
                    email: username,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || "Signup failed.");
                return;
            }

            setMessage(data.message || "Signup successful!");
            localStorage.setItem("user", JSON.stringify({
                user: {
                    name: username,
                    email: username,
                    role: "Student"
                }
            }));
            localStorage.setItem("deadlineUser", username);
            localStorage.setItem("deadlineEmail", username);
            localStorage.setItem("deadlineProfile", JSON.stringify({
                name: username,
                email: username,
                role: "Student"
            }));

            // Clear input fields
            setUsername("");
            setPassword("");
            setConfirmPassword("");
            navigate("/profile", { replace: true });

        } catch (error) {
            setError("Cannot connect to the server. Please try again.");
        }
    };

    return (
        <div className="ngilo-user">
            <div className="user-login">

                <h2 className="auth-heading">Sign Up</h2>

                <form onSubmit={handleSignup} autoComplete="off">

                    <label>Username</label>
                    <input
                        type="text"
                        placeholder="Username"
                        autoComplete="off"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />

                    <label>Password</label>

                    <div className="register-form__password-field">
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Password"
                            autoComplete="new-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />

                        <button
                            type="button"
                            className="register-form__password-toggle"
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? "Hide" : "Show"}
                        </button>
                    </div>

                    <label>Confirm Password</label>

                    <div className="register-form__password-field">
                        <input
                            type={showConfirmPassword ? "text" : "password"}
                            placeholder="Confirm Password"
                            autoComplete="new-password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                        />

                        <button
                            type="button"
                            className="register-form__password-toggle"
                            onClick={() =>
                                setShowConfirmPassword(!showConfirmPassword)
                            }
                        >
                            {showConfirmPassword ? "Hide" : "Show"}
                        </button>
                    </div>

                    {error && (
                        <p className="register-form__error">
                            {error}
                        </p>
                    )}

                    {message && (
                        <p className="register-form__success">
                            {message}
                        </p>
                    )}

                    <button className="user-btn" type="submit">
                        Sign Up
                    </button>

                </form>

                <Link to="/login">
                    <button className="log" type="button">
                        Go back to Log In
                    </button>
                </Link>

            </div>
        </div>
    );
}

export default Register;
