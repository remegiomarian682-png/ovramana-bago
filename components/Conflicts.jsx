import React from "react";
import { useNavigate } from "react-router-dom";


function prettyDate(date) {
  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString();
}

function getConflicts(tasks) {
  const tasksByDate = {};

  tasks.forEach(task => {
    if (!task.completed && task.date) {
      if (!tasksByDate[task.date]) {
        tasksByDate[task.date] = [];
      }

      tasksByDate[task.date].push(task);
    }
  });

  return Object.keys(tasksByDate)
    .filter(date => tasksByDate[date].length > 1)
    .sort()
    .map(date => ({
      date,
      tasks: tasksByDate[date]
    }));
}

function Conflicts({ tasks = [] }) {
  const navigate = useNavigate();
  const onNavigateToTask = (taskId) => {
    const task = tasks.find((item) => String(item.id) === String(taskId));
    navigate('/add', { state: { taskId, selectedDate: task?.date || '' } });
  };
  const conflicts = getConflicts(tasks);

  return (
    <section className="page">
      <h2>Conflicts</h2>

      {conflicts.length ? (
        conflicts.map(conflict => (
          <div className="card conflict-card" key={conflict.date}>
            <h3 className="section-heading">
              <strong aria-hidden="true">!</strong>
              Conflict detected
            </h3>

            <b>{prettyDate(conflict.date)}</b>

            <ul>
              {conflict.tasks.map(task => (
                <li key={task.id}>
                  <button
                    className="text-button"
                    type="button"
                    onClick={() => onNavigateToTask(task.id)}
                  >
                    {task.title}
                  </button>
                </li>
              ))}
            </ul>

            <p>{conflict.tasks.length} tasks share the same deadline.</p>

            <button
              className="btn"
              type="button"
              onClick={() => onNavigateToTask(conflict.tasks[0].id)}
            >
              Open assignments
            </button>
          </div>
        ))
      ) : (
        <div className="card">
          No conflicts. No two incomplete tasks share the same deadline.
        </div>
      )}
    </section>
  );
}

export default Conflicts;