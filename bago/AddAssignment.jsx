
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import './AddAssignment.css';

function AddAssignment({ tasks = [], onAdd, onDelete, onComplete }) {

    const location = useLocation();

    const incomingTaskId = location.state?.taskId;
    const incomingDate = location.state?.selectedDate;
    const shouldOpenForm = location.state?.openForm;

    const [currentDate, setCurrentDate] = useState(
        incomingDate
            ? new Date(`${incomingDate}T00:00:00`)
            : new Date()
    );

    const [selectedDate, setSelectedDate] = useState(incomingDate || '');
    const [selectedTaskId, setSelectedTaskId] = useState(incomingTaskId || '');

    const [showForm, setShowForm] = useState(false);

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [date, setDate] = useState('');
    const [priority, setPriority] = useState('Priority');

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

    // Handle assignments opened through navigation
    useEffect(() => {

        setSelectedTaskId(incomingTaskId || '');
        setShowForm(Boolean(shouldOpenForm));

        if (incomingDate) {
            setSelectedDate(incomingDate);
            setCurrentDate(new Date(`${incomingDate}T00:00:00`));
        }

    }, [location.key, incomingTaskId, incomingDate, shouldOpenForm]);

    // Listen to the Add Assignment button in Home
    useEffect(() => {

        function handleOpenAssignment() {
            setDate('');
            setTitle('');
            setDescription('');
            setPriority('Priority');
            setShowForm(true);
        }

        window.addEventListener(
            'openAddAssignment',
            handleOpenAssignment
        );

        return () => {
            window.removeEventListener(
                'openAddAssignment',
                handleOpenAssignment
            );
        };

    }, []);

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
        setTitle('');
        setDescription('');
        setDate('');
        setPriority('Priority');
    }

    // Add a new assignment
    function handleAddAssignment(e) {
        e.preventDefault();

        if (title.trim() === '') {
            alert('Please enter an assignment title.');
            return;
        }

        let taskPriority = priority;

        // No deadline automatically means High Priority
        if (date === '') {
            taskPriority = 'High Priority';
        }

        onAdd({
            title: title.trim(),
            description: description.trim(),
            date: date,
            priority: taskPriority
        });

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

    // Find dates with multiple pending assignments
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

    const pendingSelectedTasks = selectedTasks.filter(
        task => !task.completed
    );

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

        if (selectedDateStatus === 'due-soon') {
            return 'Upcoming deadline: due within 7 days.';
        }

        if (selectedDateStatus === 'deadline') {
            return 'A future deadline is scheduled.';
        }

        return 'No deadline status for this date.';
    }

    return (
        <div className="assignment-page">

            {/* Add Assignment Form */}
            {showForm && (

                <div className="assignment-modal-backdrop">

                    <div className="assignment-modal">

                        <h3>Add New Assignment</h3>

                        <form onSubmit={handleAddAssignment}>

                            <p>Assignment Title</p>

                            <input
                                type="text"
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                                placeholder="Enter assignment title"
                                required
                            />

                            <p>Description</p>

                            <input
                                type="text"
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                placeholder="Enter assignment description"
                            />

                            <p>Deadline</p>

                            <input
                                type="date"
                                value={date}
                                onChange={e => setDate(e.target.value)}
                            />

                            <p>Priority Level</p>

                            <select
                                value={date === '' ? 'High Priority' : priority}
                                onChange={e => setPriority(e.target.value)}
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

                    </div>

                </div>
            )}

            {/* CALENDAR */}
            <div className="assignment-calendar-card">

                {/* Month navigation */}
                <div className="assignment-calendar-header">

                    <button
                        type="button"
                        onClick={previousMonth}
                    >
                        Previous
                    </button>

                    <h2>
                        {months[month]} {year}
                    </h2>

                    <button
                        type="button"
                        onClick={nextMonth}
                    >
                        Next
                    </button>

                </div>

                {/* Weekdays */}
                <div className="assignment-weekdays">

                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(
                        day => (
                            <div key={day}>
                                {day}
                            </div>
                        )
                    )}

                </div>

                {/* Calendar dates */}
                <div className="assignment-calendar-grid">

                    {calendarDays.map((day, index) => {

                        if (day === null) {
                            return <div key={index}></div>;
                        }

                        const dayDate = formatDate(day);
                        const dayTasks = getTasksForDate(day);

                        const isSelected = selectedDate === dayDate;
                        const isToday = todayDate === dayDate;
                        const deadlineStatus = getDeadlineStatus(dayDate);

                        return (

                            <button
                                type="button"
                                key={index}
                                onClick={() => openDateCard(dayDate)}
                                className={[
                                    'assignment-calendar-day',
                                    deadlineStatus
                                        ? `status-${deadlineStatus}`
                                        : '',
                                    isSelected ? 'is-selected' : '',
                                    isToday ? 'is-today' : ''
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

                                {deadlineStatus === 'deadline' && (
                                    <div className="assignment-calendar-day__status">
                                        Deadline
                                    </div>
                                )}

                            </button>
                        );
                    })}

                </div>

                {/* Calendar legend */}
                <div className="assignment-calendar-legend">

                    <span>
                        <b className="assignment-legend-conflict">Red:</b>
                        {' '}Conflict
                    </span>

                    <span>
                        <b className="assignment-legend-overdue">Dark red:</b>
                        {' '}Overdue deadline
                    </span>

                    <span>
                        <b className="assignment-legend-soon">Orange:</b>
                        {' '}Due within 7 days
                    </span>

                    <span>
                        <b className="assignment-legend-deadline">Blue:</b>
                        {' '}Future deadline
                    </span>

                </div>

            </div>

            {/* Selected date assignments */}
            {selectedDate && (

                <div className="assignment-selected-card">

                    <h3>
                        Assignments for {selectedDate}
                    </h3>

                    {selectedTasks.length === 0 ? (

                        <p>No assignments for this date.</p>

                    ) : (

                        selectedTasks.map(task => (

                            <div
                                key={task.id}
                                className={[
                                    'assignment-task-card',
                                    String(task.id) === String(selectedTaskId)
                                        ? 'is-selected'
                                        : '',
                                    task.completed ? 'is-completed' : ''
                                ].filter(Boolean).join(' ')}
                            >

                                <h4>{task.title}</h4>

                                <p>{task.description}</p>

                                <p>
                                    Priority: {task.priority}
                                </p>

                                <p>
                                    Status: {task.completed
                                        ? 'Completed'
                                        : 'Pending'}
                                </p>

                                <button
                                    type="button"
                                    onClick={() => onComplete(task.id)}
                                >
                                    {task.completed
                                        ? 'Mark as Pending'
                                        : 'Mark as Completed'}
                                </button>

                                <button
                                    type="button"
                                    className="assignment-delete-button"
                                    onClick={() => onDelete(task.id)}
                                >
                                    Delete
                                </button>

                            </div>

                        ))

                    )}

                </div>
            )}

            {/* Assignments without deadline */}
            <div className="assignment-no-deadline-card">

                <h3>
                    Assignments Without Deadline
                </h3>

                {noDeadlineTasks.length === 0 ? (

                    <p>No assignments without deadlines.</p>

                ) : (

                    noDeadlineTasks.map(task => (

                        <div
                            key={task.id}
                            className={[
                                'assignment-task-card',
                                String(task.id) === String(selectedTaskId)
                                    ? 'is-selected'
                                    : '',
                                task.completed ? 'is-completed' : ''
                            ].filter(Boolean).join(' ')}
                        >

                            <h4>{task.title}</h4>

                            <p>{task.description}</p>

                            <p className="assignment-warning">
                                High Priority
                            </p>

                            <p>
                                Status: {task.completed
                                    ? 'Completed'
                                    : 'Pending'}
                            </p>

                            <button
                                type="button"
                                onClick={() => onComplete(task.id)}
                            >
                                {task.completed
                                    ? 'Mark as Pending'
                                    : 'Mark as Completed'}
                            </button>

                            <button
                                type="button"
                                className="assignment-delete-button"
                                onClick={() => onDelete(task.id)}
                            >
                                Delete
                            </button>

                        </div>

                    ))

                )}

            </div>

        </div>
    );
}

export default AddAssignment;
