import { useNavigate } from 'react-router-dom';

function prettyDate(date) {
  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString();
}

function daysUntil(date, today) {
  const parts = date.split('-').map(Number);

  if (parts.length !== 3 || parts.some(part => Number.isNaN(part))) {
    return null;
  }

  const deadlineTime = Date.UTC(parts[0], parts[1] - 1, parts[2]);
  return Math.round((deadlineTime - today) / 86400000);
}

function AlertList({ title, alerts, marker, onNavigateToTask }) {
  return (
    <div className="card">
      <p className="alert-marker" aria-hidden="true">{marker}</p>
      <h3 className="section-heading">{title} ({alerts.length})</h3>

      {alerts.length ? (
        alerts.map(alert => (
          <div
            key={`${alert.type}-${alert.task.id}`}
            className={`alert-row note ${alert.type}`}
          >
            <button
              type="button"
              onClick={() => onNavigateToTask(alert.task.id)}
            >
              <b>{alert.task.title}</b>
            </button>
            <p>
              {prettyDate(alert.task.date)} · {alert.text}
            </p>
          </div>
        ))
      ) : (
        <small>Nothing here.</small>
      )}
    </div>
  );
}

function Deadline({ tasks = [] }) {
  const navigate = useNavigate();
  const onNavigateToTask = (taskId) => {
    const task = tasks.find((item) => String(item.id) === String(taskId));
    navigate('/add', { state: { taskId, selectedDate: task?.date || '' } });
  };
  const currentDate = new Date();
  const today = Date.UTC(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    currentDate.getDate()
  );
  const pendingTasks = tasks.filter(task => !task.completed);

  const deadlineAlerts = pendingTasks
    .filter(task => task.date)
    .map(task => ({
      task,
      daysLeft: daysUntil(task.date, today)
    }))
    .filter(alert => alert.daysLeft !== null && alert.daysLeft <= 7)
    .map(alert => ({
      task: alert.task,
      daysLeft: alert.daysLeft,
      type: alert.daysLeft < 0 ? 'overdue' : 'upcoming',
      text: alert.daysLeft < 0
        ? 'Overdue'
        : alert.daysLeft === 0
          ? 'Due today'
          : `Due in ${alert.daysLeft} day${alert.daysLeft === 1 ? '' : 's'}`
    }));

  const overdue = deadlineAlerts.filter(alert => alert.type === 'overdue');
  const dueWithinThreeDays = deadlineAlerts.filter(
    alert => alert.type === 'upcoming' && alert.daysLeft <= 3
  );
  const dueInSevenToThreeDays = deadlineAlerts.filter(
    alert => alert.type === 'upcoming' && alert.daysLeft >= 4 && alert.daysLeft <= 7
  );
  const unknownDeadlines = pendingTasks.filter(task => !task.date);

  return (
    <section className="page">
      <h2>Deadline alerts</h2>

      <AlertList
        title="Overdue"
        alerts={overdue}
        marker="!"
        onNavigateToTask={onNavigateToTask}
      />

      <AlertList
        title="Due within 3 days"
        alerts={dueWithinThreeDays}
        marker="!"
        onNavigateToTask={onNavigateToTask}
      />

      <AlertList
        title="Due in 7 to 3 days"
        alerts={dueInSevenToThreeDays}
        marker="!"
        onNavigateToTask={onNavigateToTask}
      />

      <div className="card">
        <h3 className="section-heading">
          Daily reminder: deadline not set ({unknownDeadlines.length})
        </h3>

        {unknownDeadlines.length ? (
          <>
            <p>These assignments have an unknown deadline. Assign a deadline when you know it.</p>
            {unknownDeadlines.map(task => (
              <div
                key={task.id}
                className="alert-row note unknown"
              >
                <button
                  type="button"
                  onClick={() => onNavigateToTask(task.id)}
                >
                  <b>{task.title}</b>
                </button>
                <p>Deadline unknown · High Priority</p>
              </div>
            ))}
          </>
        ) : (
          <small>No assignments are missing a deadline.</small>
        )}
      </div>
    </section>
  );
}

export default Deadline;