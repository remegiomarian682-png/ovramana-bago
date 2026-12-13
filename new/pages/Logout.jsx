export default function LogoutButton({ onLogout, userName }) {
  return (
    <section className="logout-button" aria-label="Account actions">
      {userName && <p className="logout-button__user">Signed in as <strong>{userName}</strong></p>}
      <button type="button" onClick={onLogout}>Log out</button>
    </section>
  );
}