import { useState } from "react";

export default function Notification() {
  const supportsBrowserNotifications = "Notification" in window;
  const [notificationPermission, setNotificationPermission] = useState(
    supportsBrowserNotifications ? window.Notification.permission : "unsupported",
  );
  const [notificationTitle, setNotificationTitle] = useState("Deadline reminder");
  const [notificationName, setNotificationName] = useState("Your deadline is approaching.");
  const [notifications, setNotifications] = useState([]);

  async function requestNotificationAccess() {
    if (!supportsBrowserNotifications) return;

    const permissionResult = await window.Notification.requestPermission();
    setNotificationPermission(permissionResult);
  }

  function createNotification(submitEvent) {
    submitEvent.preventDefault();

    const newTitle = notificationTitle.trim();
    const formattedMessage = notificationName.trim();
    if (!newTitle || !formattedMessage) return;

    const notification = {
      id: `${Date.now()}-${Math.random()}`,
      title: newTitle,
      body: formattedMessage,
    };

    setNotifications((existingNotifications) => [notification, ...existingNotifications]);

    if (supportsBrowserNotifications && notificationPermission === "granted") {
      new window.Notification(newTitle, { body: formattedMessage });
    }
  }

  function dismissNotification(notificationId) {
    setNotifications((existingNotifications) =>
      existingNotifications.filter((notificationItem) => notificationItem.id !== notificationId),
    );
  }

  return (
    <section className="notification-center" aria-labelledby="notification-heading">
      <div className="notification-center__header">
        <h2 id="notification-heading">Notifications</h2>
        {supportsBrowserNotifications && notificationPermission !== "granted" && (
          <button
            className="notification-center__permission"
            type="button"
            onClick={requestNotificationAccess}
            disabled={notificationPermission === "denied"}
          >
            {notificationPermission === "denied" ? "Browser notifications blocked" : "Enable browser notifications"}
          </button>
        )}
      </div>

      <form className="notification-center__form" onSubmit={createNotification}>
        <label htmlFor="notification-title">Title</label>
        <input
          id="notification-title"
          value={notificationTitle}
          onChange={(changeEvent) => setNotificationTitle(changeEvent.target.value)}
          required
        />

        <label htmlFor="notification-body">Message</label>
        <input
          id="notification-body"
          value={notificationName}
          onChange={(changeEvent) => setNotificationName(changeEvent.target.value)}
          required
        />

        <button type="submit">Send notification</button>
      </form>

      {notifications.length > 0 && (
        <div className="notification-center__list" aria-live="polite">
          {notifications.map((notificationItem) => (
            <article className="notification-center__notice" key={notificationItem.id}>
              <div>
                <strong>{notificationItem.title}</strong>
                <p>{notificationItem.body}</p>
              </div>
              <button
                type="button"
                aria-label={`Dismiss ${notificationItem.title}`}
                onClick={() => dismissNotification(notificationItem.id)}
              >
                &times;
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}