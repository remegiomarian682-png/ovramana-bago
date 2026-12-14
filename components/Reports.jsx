import { useEffect, useState } from 'react';
import '../components/Reports.css';

function getDateValue(date) {
    const parts = date.split('-').map(Number);

    if (parts.length !== 3 || parts.some(Number.isNaN)) {
        return null;
    }

    return Date.UTC(parts[0], parts[1] - 1, parts[2]);
}

function Reports() {
    const [tasks, setTasks] = useState([]);
    const [tasksLoading, setTasksLoading] = useState(false);
    const [taskError, setTaskError] = useState('');

    useEffect(() => {
        const userId = localStorage.getItem('deadlineUserId');

        if (!userId) {
            setTasks([]);
            setTasksLoading(false);
            setTaskError('');
            return undefined;
        }

        let active = true;
        setTasksLoading(true);
        setTaskError('');

        fetch(`/api/tasks?userId=${encodeURIComponent(userId)}`)
            .then(async (response) => {
                const data = await response.json().catch(() => ({}));
                if (!response.ok) {
                    throw new Error(data.error || 'Unable to load assignments.');
                }
                return data;
            })
            .then((loadedTasks) => {
                if (active) setTasks(loadedTasks);
            })
            .catch((error) => {
                if (active) setTaskError(error.message || 'Unable to load assignments.');
            })
            .finally(() => {
                if (active) setTasksLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    const total = tasks.length;

    const completed = tasks.filter(
        (task) => task.completed
    ).length;

    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    const pendingTasks = tasks.filter(task => !task.completed);
    const today = new Date();
    const todayValue = Date.UTC(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
    );

    const deadlineTasks = pendingTasks
        .filter(task => task.date)
        .map(task => {
            const deadlineValue = getDateValue(task.date);

            return {
                task,
                daysLeft: deadlineValue === null
                    ? null
                    : Math.round((deadlineValue - todayValue) / 86400000),
            };
        });

    const overdueTasks = deadlineTasks.filter(
        item => item.daysLeft !== null && item.daysLeft < 0
    );
    const upcomingTasks = deadlineTasks.filter(
        item => item.daysLeft !== null && item.daysLeft >= 0 && item.daysLeft <= 3
    );
    const missingDeadlineTasks = pendingTasks.filter(task => !task.date);

    const tasksByDate = {};

    pendingTasks.forEach(task => {
        if (!task.date) return;
        tasksByDate[task.date] = [...(tasksByDate[task.date] || []), task];
    });

    const conflictDates = Object.entries(tasksByDate)
        .filter(([, dateTasks]) => dateTasks.length > 1)
        .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
        .map(([date, dateTasks]) => ({ date, tasks: dateTasks }));

    const conflictTaskCount = conflictDates.reduce(
        (count, conflict) => count + conflict.tasks.length,
        0
    );

    return (
        <div className="progress-section">
            {taskError && <p role="alert">{taskError}</p>}
            {tasksLoading && <p>Loading assignments...</p>}

            <div className="progress-heading">
                <h2>My Progress</h2>
                <p>Track your assignment progress.</p>
            </div>

            {/* SUMMARY CARDS */}
            <div className="summary-cards">

                <div className="summary-card total-card">
                    <p>Total Assignments</p>
                    <h2>{total}</h2>
                </div>

                <div className="summary-card completed-card">
                    <p>Completed</p>
                    <h2>{completed}</h2>
                </div>

                <div className="summary-card pending-card">
                    <p>Pending</p>
                    <h2>{pending}</h2>
                </div>

            </div>

            {/* CONFLICTS AND DEADLINE DASHBOARD */}
            <div className="report-dashboard">
                <div className="report-dashboard-heading">
                    <div>
                        <h3>Conflicts & Deadline Dashboard</h3>
                        <p>Review scheduling risks and upcoming deadlines.</p>
                    </div>
                </div>

                <div className="report-dashboard-cards">
                    <div className="report-dashboard-card conflict-dashboard-card">
                        <p>Conflict Dates</p>
                        <h2>{conflictDates.length}</h2>
                        <small>{conflictTaskCount} assignments are affected</small>
                    </div>

                    <div className="report-dashboard-card overdue-dashboard-card">
                        <p>Overdue</p>
                        <h2>{overdueTasks.length}</h2>
                        <small>Pending assignments past their deadline</small>
                    </div>

                    <div className="report-dashboard-card upcoming-dashboard-card">
                        <p>Due Within 3 Days</p>
                        <h2>{upcomingTasks.length}</h2>
                        <small>Upcoming pending deadlines</small>
                    </div>

                    <div className="report-dashboard-card missing-dashboard-card">
                        <p>Missing Deadline</p>
                        <h2>{missingDeadlineTasks.length}</h2>
                        <small>Pending assignments without a date</small>
                    </div>
                </div>

                <div className="report-dashboard-details">
                    <section className="report-detail-card">
                        <h3>Conflict Report</h3>

                        {conflictDates.length ? (
                            conflictDates.map(conflict => (
                                <div className="report-detail-row" key={conflict.date}>
                                    <div>
                                        <b>{conflict.date}</b>
                                        <p>
                                            {conflict.tasks.length} assignments share this deadline
                                        </p>
                                    </div>
                                    <span className="report-detail-badge conflict-badge">
                                        Conflict
                                    </span>
                                    <ul>
                                        {conflict.tasks.map(task => (
                                            <li key={task.id}>{task.title}</li>
                                        ))}
                                    </ul>
                                </div>
                            ))
                        ) : (
                            <p className="report-empty-message">
                                No conflicts. Pending assignments have unique deadlines.
                            </p>
                        )}
                    </section>

                    <section className="report-detail-card">
                        <h3>Deadline Report</h3>

                        {overdueTasks.length > 0 && (
                            <div className="report-deadline-group">
                                <h4>Overdue</h4>
                                {overdueTasks.map(({ task, daysLeft }) => (
                                    <div className="report-detail-row" key={task.id}>
                                        <div>
                                            <b>{task.title}</b>
                                            <p>{task.date} · {Math.abs(daysLeft)} day(s) overdue</p>
                                        </div>
                                        <span className="report-detail-badge overdue-badge">
                                            Overdue
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {upcomingTasks.length > 0 && (
                            <div className="report-deadline-group">
                                <h4>Upcoming</h4>
                                {upcomingTasks.map(({ task, daysLeft }) => (
                                    <div className="report-detail-row" key={task.id}>
                                        <div>
                                            <b>{task.title}</b>
                                            <p>
                                                {task.date} · {daysLeft === 0
                                                    ? 'Due today'
                                                    : `Due in ${daysLeft} day(s)`}
                                            </p>
                                        </div>
                                        <span className="report-detail-badge upcoming-badge">
                                            Upcoming
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {missingDeadlineTasks.length > 0 && (
                            <div className="report-deadline-group">
                                <h4>Missing deadline</h4>
                                {missingDeadlineTasks.map(task => (
                                    <div className="report-detail-row" key={task.id}>
                                        <div>
                                            <b>{task.title}</b>
                                            <p>Deadline not set</p>
                                        </div>
                                        <span className="report-detail-badge missing-badge">
                                            Missing
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {!overdueTasks.length &&
                            !upcomingTasks.length &&
                            !missingDeadlineTasks.length && (
                                <p className="report-empty-message">
                                    No deadline alerts for pending assignments.
                                </p>
                            )}
                    </section>
                </div>
            </div>

            {/* OVERALL PROGRESS */}
            <div className="overall-progress-card">

                <div className="overall-progress-heading">
                    <div>
                        <h3>Overall Progress</h3>
                        <p>Your assignment completion rate</p>
                    </div>

                    <h2>{percentage}%</h2>
                </div>

                <div className="progress-bar">
                    <div
                        className="progress-fill"
                        style={{ width: `${percentage}%` }}
                    ></div>
                </div>

                <p>{completed} out of {total} assignments completed</p>

            </div>

            {/* INDIVIDUAL ASSIGNMENT CARDS */}
            <div className="task-progress-section">

                <h3>Assignment Progress</h3>

                <div className="task-progress-grid">

                    {tasks.length === 0 ? (

                        <div className="empty-progress">
                            <h3>No Assignments Yet</h3>
                            <p>Your assignments will appear here.</p>
                        </div>

                    ) : (

                        tasks.map((task) => {

                            const taskProgress = task.completed ? 100 : 0;

                            let priorityClass = 'normal-priority';

                            if (task.priority === 'High Priority') {
                                priorityClass = 'high-priority';
                            } else if (task.priority === 'Low Priority') {
                                priorityClass = 'low-priority';
                            }

                            return (

                                <div className="task-progress-card" key={task.id}>

                                    <div className="task-card-top">

                                        <h3>{task.title}</h3>

                                        <div className={
                                            task.completed
                                                ? 'task-status completed-status'
                                                : 'task-status pending-status'
                                        }>
                                            {task.completed
                                                ? 'Completed'
                                                : 'Pending'}
                                        </div>

                                    </div>

                                    <p className="task-description">
                                        {task.description || 'No description provided.'}
                                    </p>

                                    <div className="task-priority">
                                        <p>Priority Level</p>

                                        <div className={`priority-badge ${priorityClass}`}>
                                            {task.priority || 'Priority'}
                                        </div>
                                    </div>

                                    <div className="task-deadline">
                                        <p>Deadline</p>
                                        <h4>{task.date || 'No Deadline'}</h4>
                                    </div>

                                    <div className="individual-progress">

                                        <div className="individual-progress-heading">
                                            <p>Task Progress</p>
                                            <p>{taskProgress}%</p>
                                        </div>

                                        <div className="progress-bar">
                                            <div
                                                className={
                                                    task.completed
                                                        ? 'progress-fill completed-fill'
                                                        : 'progress-fill pending-fill'
                                                }
                                                style={{
                                                    width: `${taskProgress}%`
                                                }}
                                            ></div>
                                        </div>

                                    </div>

                                </div>

                            );

                        })

                    )}

                </div>

            </div>

        </div>
    );
}

export default Reports;