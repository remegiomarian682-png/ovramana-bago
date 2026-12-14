import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import './AddAssignment.css';
import Notification from './Notification';

async function sendTaskRequest(url, options = {}, fallbackMessage = 'Unable to save assignment.') {
    const response = await fetch(url, options);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.error || fallbackMessage);
    }

    return data;
}

function AssignmentCard({ task, selected, showCompletedStyle = false, onToggle, onDelete }) {
    const className = [
        'assignment-task-card',
        selected ? 'is-selected' : '',
        showCompletedStyle && task.completed ? 'is-completed' : '',
    ].filter(Boolean).join(' ');

    return (
        <div className={className}>
            <h4>{task.title}</h4>
            <p>{task.description}</p>
            {task.date ? (
                <p>Priority: {task.priority}</p>
            ) : (
                <p className="assignment-warning">High Priority</p>
            )}
            <p>Status: {task.completed ? 'Completed' : 'Pending'}</p>
            <button onClick={() => onToggle(task.id)}>
                {task.completed ? 'Mark as Pending' : 'Mark as Completed'}
            </button>
            <button className="assignment-delete-button" onClick={() => onDelete(task.id)}>
                Delete
            </button>
        </div>
    );
}

function AddAssignment() {
    
    const location = useLocation();

    const [tasks, setTasks] = useState([]);
    const [tasksLoading, setTasksLoading] = useState(false);
    const [taskError, setTaskError] = useState('');
    const [showNotifications, setShowNotifications] = useState(false);
    const [pendingCount, setPendingCount] = useState(0);

    const handleNotificationCountChange = useCallback((count) => {
        setPendingCount(count);
    }, []);

    const incomingTaskId = location.state?.taskId;
    const incomingDate = location.state?.selectedDate;
    const shouldOpenForm = location.state?.openForm;

    const [currentDate, setCurrentDate] = useState(
        incomingDate ? new Date(`${incomingDate}T00:00:00`) : new Date()
    );

    
    const [selectedDate, setSelectedDate] = useState(incomingDate || '');
    const [selectedTaskId, setSelectedTaskId] = useState(incomingTaskId || '');

    const [showForm, setShowForm] = useState(false);
    // Listen for the Add button from Home.jsx
        useEffect(() => {

            function openAssignmentForm() {
                setShowForm(true);
            }

            window.addEventListener(
                'openAddAssignment',
                openAssignmentForm
            );

            // Remove the event listener when the component closes
            return () => {
                window.removeEventListener(
                    'openAddAssignment',
                    openAssignmentForm
                );
            };

        }, []);

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [date, setDate] = useState('');
    const [priority, setPriority] = useState('Priority');

    useEffect(() => {
        let active = true;

        async function loadTasks() { //fetch assign sa backend
            const userId = localStorage.getItem('deadlineUserId');

            if (!userId) {
                setTasks([]);
                setTasksLoading(false); 
                setTaskError(
                    ['/add', '/addassignment'].includes(location.pathname.toLowerCase())
                        ? 'Please log in to view and manage assignments.'
                        : ''
                );
                return;
            }

            setTasksLoading(true);
            setTaskError('');

            try {
                const loadedTasks = await sendTaskRequest(
                    `/api/tasks?userId=${encodeURIComponent(userId)}`,
                    {},
                    'Unable to load assignments.'
                );
                if (active) setTasks(loadedTasks);
            } catch (error) {
                if (active) setTaskError(error.message || 'Unable to load assignments.');
            } finally {
                if (active) setTasksLoading(false);
            }
        }

        loadTasks();
        return () => {
            active = false;
        };
    }, [location.pathname]);

    async function addTask(task) { //add assign tas save sa backend
        const userId = localStorage.getItem('deadlineUserId');
        if (!userId) {
            setTaskError('Please log in to add assignments.');
            return false;
        }

        try {
            const savedTask = await sendTaskRequest('/api/tasks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...task, userId }),
            });
            setTasks((currentTasks) => [savedTask, ...currentTasks]);
            setTaskError('');
            window.dispatchEvent(new Event('assignmentsChanged'));
            window.dispatchEvent(new CustomEvent('assignmentAdded', {
                detail: savedTask,
            }));
            return true;
        } catch (error) {
            setTaskError(error.message || 'Unable to save assignment.');
            return false;
        }
    }

    async function deleteTask(id) { //delete assign sa backend
        const userId = localStorage.getItem('deadlineUserId');

        try {
            if (!userId) throw new Error('Please log in to delete assignments.');
            await sendTaskRequest(
                `/api/tasks/${encodeURIComponent(id)}?userId=${encodeURIComponent(userId)}`,
                { method: 'DELETE' }
            );
            setTasks((currentTasks) => currentTasks.filter(
                (task) => String(task.id) !== String(id)
            ));
            setTaskError('');
        } catch (error) {
            setTaskError(error.message || 'Unable to delete assignment.');
        }
    }

    async function toggleTaskCompletion(id) {
        const userId = localStorage.getItem('deadlineUserId');
        const task = tasks.find((item) => String(item.id) === String(id));

        try {
            if (!userId) throw new Error('Please log in to update assignments.');
            if (!task) throw new Error('Assignment not found.');

            const updatedTask = await sendTaskRequest(
                `/api/tasks/${encodeURIComponent(id)}`,
                {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ userId, completed: !task.completed }),
                }
            );
            setTasks((currentTasks) => currentTasks.map((item) => (
                String(item.id) === String(id) ? updatedTask : item
            )));
            setTaskError('');
        } catch (error) {
            setTaskError(error.message || 'Unable to update assignment.');
        }
    }

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const months = [
        'January', 'February', 'March', 'April',
        'May', 'June', 'July', 'August',
        'September', 'October', 'November', 'December'
    ];

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const calendarDays = [
        ...Array(firstDay).fill(null),
        ...Array.from({ length: daysInMonth }, (_, i) => i + 1)
    ];

    useEffect(() => {
        setSelectedTaskId(incomingTaskId || '');
        setShowForm(Boolean(shouldOpenForm));

        if (incomingDate) {
            setSelectedDate(incomingDate);
            setCurrentDate(new Date(`${incomingDate}T00:00:00`));
        }
    }, [location.key, incomingTaskId, incomingDate, shouldOpenForm]);

    
    function formatDate(day) {
        const formattedMonth = String(month + 1).padStart(2, '0');
        const formattedDay = String(day).padStart(2, '0');

        return `${year}-${formattedMonth}-${formattedDay}`;
    }

   
    function previousMonth() {
        setCurrentDate(new Date(year, month - 1, 1));
        setSelectedDate('');
    }

    
    function nextMonth() {
        setCurrentDate(new Date(year, month + 1, 1));
        setSelectedDate('');
    }

    function openDateCard(dayDate) {
        setSelectedDate(dayDate);
    }

    function closeForm() {
        setShowForm(false);
        setDate('');
    }

   
    async function handleAddAssignment(e) {
        e.preventDefault();

        if (title.trim() === '') {
            alert('Please enter an assignment title.');
            return;
        }

        
        let taskPriority = priority;

        if (date === '') {
            taskPriority = 'High Priority';
        }

        const saved = await addTask({
            title: title,
            description: description,
            date: date,
            priority: taskPriority
        });

        if (saved === false) return;
       
        setTitle('');
        setDescription('');
        setDate('');
        setPriority('Priority');
        setShowForm(false);
    }

   
    function getTasksForDate(selectedDay) {
        const taskDate = formatDate(selectedDay);

        return tasks.filter(task => task.date === taskDate);
    }

    const conflictDates = new Set();

    tasks.forEach(task => {
        if (!task.completed && task.date) {
            const taskDate = tasks.filter(
                item => !item.completed && item.date === task.date
            );

            if (taskDate.length > 1) {
                conflictDates.add(task.date);
            }
        }
    });

    const deadlineDates = new Set(
        tasks
            .filter(task => task.date)
            .map(task => task.date)
    );


    const noDeadlineTasks = tasks.filter(task => !task.date);

   
    const selectedTasks = tasks.filter(
        task => task.date === selectedDate
    );

    const pendingSelectedTasks = selectedTasks.filter(task => !task.completed);

    const today = new Date();

    const todayDate =
        today.getFullYear() + '-' +
        String(today.getMonth() + 1).padStart(2, '0') + '-' +
        String(today.getDate()).padStart(2, '0');

    function getDeadlineStatus(dayDate) {
        if (conflictDates.has(dayDate)) {
            return 'conflict';
        }

        if (!deadlineDates.has(dayDate)) {
            return '';
        }

        if (dayDate < todayDate) {
            return 'overdue';
        }

        const deadline = new Date(`${dayDate}T00:00:00`);
        const current = new Date(`${todayDate}T00:00:00`);
        const daysUntilDeadline = Math.round(
            (deadline.getTime() - current.getTime()) / 86400000
        );

        if (daysUntilDeadline <= 3) {
            return 'due-within-three-days';
        }

        return daysUntilDeadline <= 7 ? 'due-soon' : 'deadline';
    }

    const selectedDateStatus = getDeadlineStatus(selectedDate);

    function getSelectedDateStatusText() {
        if (selectedDateStatus === 'conflict') {
            return `${pendingSelectedTasks.length} assignments share this deadline.`;
        }

        if (selectedDateStatus === 'overdue') {
            return 'This deadline is overdue.';
        }

        if (selectedDateStatus === 'due-within-three-days') {
            return 'Upcoming deadline: due within 3 days.';
        }

        if (selectedDateStatus === 'due-soon') {
            return 'Upcoming deadline: due within 4 to 7 days.';
        }

        if (selectedDateStatus === 'deadline') {
            return 'A future deadline is scheduled.';
        }

        return 'No deadline status for this date.';
    }

    return (
        <div className="assignment-page">
            <header className="assignment-page__header">
                <div className="assignment-page__title">
                    <h1>My Assignments</h1>
                    <p>Keep track of your assignments and deadlines.</p>
                </div>
                <div className="assignment-page__actions">
                    <button
                        className="assignment-page__action assignment-page__notifications"
                        type="button"
                        aria-label="Toggle notifications"
                        aria-expanded={showNotifications}
                        onClick={() => setShowNotifications(current => !current)}
                    >
                        <span className="assignment-page__icon" aria-hidden="true">🕭</span>
                        {pendingCount > 0 && (
                            <span className="assignment-page__count">{pendingCount}</span>
                        )}
                    </button>
                    <button
                        className="assignment-page__action assignment-page__add"
                        type="button"
                        aria-label="Add assignment"
                        onClick={() => setShowForm(true)}
                    >
                        <span className="assignment-page__icon" aria-hidden="true">✙</span>
                    </button>
                </div>
            </header>

            <Notification
                tasks={tasks}
                isOpen={showNotifications}
                onCountChange={handleNotificationCountChange}
            />

            {taskError && (
                <p className="assignment-error-message" role="alert">
                    {taskError}
                </p>
            )}

            {/* add assignment yung form */}
            {showForm && (
                <div className="assignment-modal-backdrop">
                    <div className="assignment-modal">

                    <h3>Add New Assignment</h3>

                    <form onSubmit={handleAddAssignment}>

                        <p>Assignment Title</p>

                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Enter assignment title"
                        />

                        <p>Description</p>

                        <input
                            type="text"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Enter assignment description"
                        />

                        <p>Deadline</p>

                        <input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                        />

                        <p>Priority Level</p>

                        <select
                            value={priority}
                            onChange={(e) => setPriority(e.target.value)}
                            disabled={!date}
                        >
                            <option value="High Priority">
                                High Priority
                            </option>

                            <option value="Priority">
                                Priority
                            </option>

                            <option value="Low Priority">
                                Low Priority
                            </option>
                        </select>

                        {!date && (
                            <p className="assignment-warning">
                                No deadline selected. This assignment
                                will automatically be High Priority.
                            </p>
                        )}

                        <div className="assignment-modal-actions">
                            <button
                                className="assignment-save-button"
                                type="submit"
                            >
                                Save Assignment
                            </button>

                            <button
                                className="assignment-cancel-button"
                                type="button"
                                onClick={closeForm}
                            >
                                Cancel
                            </button>
                        </div>

                    </form>

                    {selectedDate && (
                        <div className="assignment-status-card">
                            <h3>Selected date: {selectedDate}</h3>

                            <p>
                                <b>Deadline:</b> {getSelectedDateStatusText()}
                            </p>

                            {selectedDateStatus === 'conflict' && (
                                <p className="assignment-conflict-text">
                                    <b>Conflict:</b> Multiple assignments have this deadline.
                                </p>
                            )}

                            {selectedTasks.length > 0 ? (
                                <>
                                    <h4>Assignments for this date</h4>
                                    {selectedTasks.map(task => (
                                        <div
                                            key={task.id}
                                            className="assignment-status-card__task"
                                        >
                                            <b>{task.title}</b>
                                            <p>{task.description}</p>
                                            <small>
                                                {task.completed ? 'Completed' : 'Pending'}
                                            </small>
                                        </div>
                                    ))}
                                </>
                            ) : (
                                <p>No assignments currently use this date.</p>
                            )}
                        </div>
                    )}
                    </div>
                </div>
            )}

            {/* CALENDAR */}
            <div className="assignment-calendar-card">

                

                {/* month navigate */}
                <div className="assignment-calendar-header">

                    <button onClick={previousMonth}>
                        Previous
                    </button>

                    <h2>
                        {months[month]} {year}
                    </h2>

                    <button onClick={nextMonth}>
                        Next
                    </button>

                </div>

                {/* days */}
                <div className="assignment-weekdays">

                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(
                        day => (
                            <div key={day}>
                                {day}
                            </div>
                        )
                    )}

                </div>

                {/* calendar dates */}
                <div className="assignment-calendar-grid">

                    {calendarDays.map((day, index) => {

                        if (day === null) {
                            return (
                                <div key={index}></div>
                            );
                        }

                        const dayDate = formatDate(day);

                        const dayTasks = getTasksForDate(day);

                        const isSelected = selectedDate === dayDate;

                        const isToday = todayDate === dayDate;
                        const deadlineStatus = getDeadlineStatus(dayDate);

                        return (
                            <button
                                key={index}
                                onClick={() => openDateCard(dayDate)}
                                className={[
                                    'assignment-calendar-day',
                                    deadlineStatus ? `status-${deadlineStatus}` : '',
                                    isSelected ? 'is-selected' : '',
                                    isToday ? 'is-today' : '',
                                ].filter(Boolean).join(' ')}
                            >

                                <div className="assignment-calendar-day__number">
                                    {day}
                                </div>

                                {dayTasks.length > 0 && (
                                    <div className="assignment-calendar-day__tasks">
                                        {dayTasks.length} task(s)
                                    </div>
                                )}

                                {deadlineStatus === 'conflict' && (
                                    <div className="assignment-calendar-day__status">
                                        Conflict
                                    </div>
                                )}

                                {deadlineStatus === 'overdue' && (
                                    <div className="assignment-calendar-day__status">
                                        Overdue
                                    </div>
                                )}

                                {deadlineStatus === 'due-soon' && (
                                    <div className="assignment-calendar-day__status">
                                        Due soon
                                    </div>
                                )}

                                {deadlineStatus === 'due-within-three-days' && (
                                    <div className="assignment-calendar-day__status">
                                        Due within 3 days
                                    </div>
                                )}

                                {deadlineStatus === 'deadline' && (
                                    <div className="assignment-calendar-day__status">
                                        Deadline
                                    </div>
                                )}

                            </button>
                        );
                    })}

                </div>

                <div className="assignment-calendar-legend">
                    <span><b className="assignment-legend-conflict">Red:</b> Conflict</span>
                    <span><b className="assignment-legend-overdue">Dark red:</b> Overdue deadline</span>
                    <span><b className="assignment-legend-due-within-three-days">Yellow:</b> Due within 3 days</span>
                    <span><b className="assignment-legend-soon">Orange:</b> Due in 4 to 7 days</span>
                    <span><b className="assignment-legend-deadline">Blue:</b> Future deadline</span>
                </div>

            </div>

            {/* dates na may task */}
            {selectedDate && (
                <div className="assignment-selected-card">

                    <h3>
                        Assignments for {selectedDate}
                    </h3>

                    {selectedTasks.length === 0 ? (
                        <p>{tasksLoading ? 'Loading assignments...' : 'No assignments for this date.'}</p>
                    ) : (
                        selectedTasks.map((task) => (
                            <AssignmentCard
                                key={task.id}
                                task={task}
                                selected={String(task.id) === String(selectedTaskId)}
                                showCompletedStyle
                                onToggle={toggleTaskCompletion}
                                onDelete={deleteTask}
                            />
                        ))
                    )}

                </div>
            )}

              {/*pag walang deadline*/}
            <div className="assignment-no-deadline-card">

                <h3>
                    Assignments Without Deadline
                </h3>

                {noDeadlineTasks.length === 0 ? (
                    <p>{tasksLoading ? 'Loading assignments...' : 'No assignments without deadlines.'}</p>
                ) : (
                    noDeadlineTasks.map((task) => (
                        <AssignmentCard
                            key={task.id}
                            task={task}
                            selected={String(task.id) === String(selectedTaskId)}
                            onToggle={toggleTaskCompletion}
                            onDelete={deleteTask}
                        />
                    ))
                )}

            </div>

        </div>
    );
}

export default AddAssignment;