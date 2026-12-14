
import { useEffect, useState } from 'react';
import './Notification.css';

// Calculate days remaining before deadline
function daysUntil(date) {
    const parts = date.split('-').map(Number);

    if (parts.length !== 3 || parts.some(Number.isNaN)) {
        return null;
    }

    const today = new Date();

    const todayValue = Date.UTC(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
    );

    const deadlineValue = Date.UTC(
        parts[0],
        parts[1] - 1,
        parts[2]
    );

    return Math.round(
        (deadlineValue - todayValue) / 86400000
    );
}

// Get notification history
function getSentNotifications() {
    try {
        const saved = JSON.parse(
            localStorage.getItem('sentDeadlineNotifications') || '{}'
        );

        return typeof saved === 'object' && saved !== null
            ? saved
            : {};
    } catch (error) {
        return {};
    }
}

// Save notification history
function saveSentNotifications(sent) {
    localStorage.setItem(
        'sentDeadlineNotifications',
        JSON.stringify(sent)
    );
}

export default function Notification({ tasks = [], isOpen = true }) {

    const supportsBrowserNotifications =
        typeof window !== 'undefined' &&
        'Notification' in window;

    const [permission, setPermission] = useState(() => {
        return supportsBrowserNotifications
            ? window.Notification.permission
            : 'unsupported';
    });

    // Enable browser notifications
    async function enableNotifications() {
        if (!supportsBrowserNotifications) {
            alert('Your browser does not support notifications.');
            return;
        }

        try {
            const result =
                await window.Notification.requestPermission();

            setPermission(result);

        } catch (error) {
            console.error(
                'Notification permission error:',
                error
            );
        }
    }

    // Send browser notification
    function sendNotification(title, message, key) {
        const sent = getSentNotifications();

        if (sent[key]) {
            return;
        }

        try {
            sent[key] = Date.now();
            saveSentNotifications(sent);

            new window.Notification(title, {
                body: message,
                icon: '/favicon.ico',
                tag: key
            });

        } catch (error) {
            console.error(
                'Could not send notification:',
                error
            );
        }
    }

    // Automatically check assignments
    useEffect(() => {

        if (
            !supportsBrowserNotifications ||
            permission !== 'granted'
        ) {
            return;
        }

        function checkDeadlines() {

            const today = new Date().toLocaleDateString('en-CA');

            const pendingTasks = tasks.filter(
                task => !task.completed
            );

            // CHECK DUPLICATE ASSIGNMENTS
            const groupedTasks = {};

            pendingTasks.forEach(task => {

                if (!task.date) {
                    return;
                }

                const title = (task.title || '')
                    .trim()
                    .toLowerCase();

                const key = `${title}-${task.date}`;

                if (!groupedTasks[key]) {
                    groupedTasks[key] = [];
                }

                groupedTasks[key].push(task);

            });

            Object.keys(groupedTasks).forEach(key => {

                const duplicateTasks = groupedTasks[key];

                if (duplicateTasks.length > 1) {

                    const taskTitle = duplicateTasks[0].title;
                    const date = duplicateTasks[0].date;

                    sendNotification(
                        'ASSIGNMENT CONFLICT',
                        `${duplicateTasks.length} assignments named "${taskTitle}" have the same deadline: ${date}.`,
                        `duplicate-${key}`
                    );

                }

            });

            // CHECK INDIVIDUAL ASSIGNMENTS
            pendingTasks.forEach(task => {

                // NO DEADLINE: EVERY 2 HOURS
                if (!task.date) {

                    const sent = getSentNotifications();

                    const notificationKey =
                        `no-deadline-${task.id}`;

                    const lastSent =
                        sent[notificationKey] || 0;

                    const twoHours =
                        2 * 60 * 60 * 1000;

                    if (Date.now() - lastSent >= twoHours) {

                        sendNotification(
                            'HIGH PRIORITY ASSIGNMENT',
                            `${task.title}: This assignment has no deadline. Complete it as soon as possible!`,
                            notificationKey
                        );

                    }

                    return;
                }

                const remainingDays = daysUntil(task.date);

                if (remainingDays === null) {
                    return;
                }

                let notificationTitle = '';
                let message = '';

                if (remainingDays < 0) {

                    notificationTitle = 'OVERDUE ASSIGNMENT';

                    message =
                        'This assignment is overdue. Complete it as soon as possible!';

                } else if (remainingDays === 7) {

                    notificationTitle = 'DEADLINE REMINDER';

                    message = 'Your assignment is due in 7 days!';

                } else if (remainingDays === 3) {

                    notificationTitle = 'DEADLINE REMINDER';

                    message = 'Your assignment is due in 3 days!';

                } else if (remainingDays === 1) {

                    notificationTitle = 'DEADLINE REMINDER';

                    message = 'Your assignment is due tomorrow!';

                } else if (remainingDays === 0) {

                    notificationTitle = 'DEADLINE REMINDER';

                    message = 'Your assignment is due TODAY!';

                } else {
                    return;
                }

                const notificationKey =
                    remainingDays < 0
                        ? `${task.id}-${task.date}-overdue-${today}`
                        : `${task.id}-${task.date}-${remainingDays}`;

                sendNotification(
                    notificationTitle,
                    `${task.title}: ${message}`,
                    notificationKey
                );

            });

        }

        // Check immediately
        checkDeadlines();

        // Check every minute
        const interval = setInterval(
            checkDeadlines,
            60000
        );

        return () => clearInterval(interval);

    }, [tasks, permission, supportsBrowserNotifications]);

    // Display pending assignments
    const pendingTasks = tasks
        .filter(task => !task.completed)
        .map(task => ({
            ...task,
            daysLeft: task.date
                ? daysUntil(task.date)
                : null
        }))
        .sort((a, b) => {

            if (a.daysLeft === null && b.daysLeft !== null) {
                return -1;
            }

            if (a.daysLeft !== null && b.daysLeft === null) {
                return 1;
            }

            if (a.daysLeft === null && b.daysLeft === null) {
                return 0;
            }

            return a.daysLeft - b.daysLeft;

        });

    return (

        <div
            className={`notification-center ${
                isOpen ? '' : 'notification-hidden'
            }`}
        >

            {/* NOTIFICATION HEADER */}
            <div className="notification-header">

                <div>
                    <h2>Notifications</h2>

                    <p>
                        Stay updated with your assignments and deadlines.
                    </p>
                </div>

                <div className="notification-header-actions">

                    {permission !== 'granted' && (

                        <button
                            type="button"
                            className="enable-notification-btn"
                            onClick={enableNotifications}
                            disabled={permission === 'unsupported'}
                        >
                            {permission === 'denied'
                                ? 'Notifications Blocked'
                                : permission === 'unsupported'
                                ? 'Not Supported'
                                : 'Enable Notifications'}
                        </button>

                    )}

                    {permission === 'granted' && (

                        <p className="notification-enabled">
                            Notifications Enabled
                        </p>

                    )}

                </div>

            </div>

            {/* ASSIGNMENT REMINDERS */}
            <div className="notification-list">

                <h3>Assignment Reminders</h3>

                {pendingTasks.length === 0 ? (

                    <p className="no-notifications">
                        No pending assignments.
                    </p>

                ) : (

                    pendingTasks.map(task => (

                        <div
                            className={`notification-item ${
                                !task.date
                                    ? 'high-priority-notice'
                                    : task.daysLeft < 0
                                    ? 'overdue-notice'
                                    : task.daysLeft === 0
                                    ? 'due-today-notice'
                                    : ''
                            }`}
                            key={task.id}
                        >

                            <div className="notification-details">

                                <h4>{task.title}</h4>

                                {task.date ? (
                                    <p>
                                        Deadline: {task.date}
                                    </p>
                                ) : (
                                    <p>
                                        No deadline assigned
                                    </p>
                                )}

                                {task.description && (
                                    <p>{task.description}</p>
                                )}

                            </div>

                            <div className="deadline-status">

                                {!task.date ? (

                                    <span className="high-priority">
                                        HIGH PRIORITY
                                    </span>

                                ) : task.daysLeft < 0 ? (

                                    <span className="overdue">
                                        OVERDUE
                                    </span>

                                ) : task.daysLeft === 0 ? (

                                    <span className="due-today">
                                        DUE TODAY
                                    </span>

                                ) : task.daysLeft === 1 ? (

                                    <span>
                                        DUE TOMORROW
                                    </span>

                                ) : (

                                    <span>
                                        {task.daysLeft} DAYS LEFT
                                    </span>

                                )}

                            </div>

                        </div>

                    ))

                )}

            </div>

        </div>

    );

}
