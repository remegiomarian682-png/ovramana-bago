import {useState} from "react";
import '../components/Reports.css';

function Reports({ tasks }) {

    const total = tasks.length;

    const completed = tasks.filter(
        (task) => task.completed
    ).length;

    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    return (
        <div className="progress-section">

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
