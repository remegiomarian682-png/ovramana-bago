import { useState } from 'react';


function AddAssignment({ tasks, onAdd, onDelete, onComplete }) {

    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState('');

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

   
    function handleAddAssignment(e) {
        e.preventDefault();

        if (title.trim() === '') {
            alert('Please enter an assignment title.');
            return;
        }

        
        let taskPriority = priority;

        if (date === '') {
            taskPriority = 'High Priority';
        }

        onAdd({
            title: title,
            description: description,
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


    const noDeadlineTasks = tasks.filter(task => !task.date);

   
    const selectedTasks = tasks.filter(
        task => task.date === selectedDate
    );

    const today = new Date();

    const todayDate =
        today.getFullYear() + '-' +
        String(today.getMonth() + 1).padStart(2, '0') + '-' +
        String(today.getDate()).padStart(2, '0');

    return (
        <div style={{ padding: '20px' }}>

            {/* add assignment yung button */}
            <button
                onClick={() => setShowForm(!showForm)}
                style={{
                    padding: '12px 20px',
                    backgroundColor: '#2563eb',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    marginBottom: '20px'
                }}
            >
                 Add Assignment
            </button>

            {/* add assignment yung form */}
            {showForm && (
                <div style={{
                    padding: '20px',
                    border: '1px solid #ddd',
                    borderRadius: '10px',
                    marginBottom: '20px'
                }}>

                    <h3>Add New Assignment</h3>

                    <form onSubmit={handleAddAssignment}>

                        <p>Assignment Title</p>

                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Enter assignment title"
                            style={{
                                width: '100%',
                                padding: '10px',
                                marginBottom: '10px',
                                boxSizing: 'border-box'
                            }}
                        />

                        <p>Description</p>

                        <input
                            type="text"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Enter assignment description"
                            style={{
                                width: '100%',
                                padding: '10px',
                                marginBottom: '10px',
                                boxSizing: 'border-box'
                            }}
                        />

                        <p>Deadline</p>

                        <input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '10px',
                                marginBottom: '10px',
                                boxSizing: 'border-box'
                            }}
                        />

                        <p>Priority Level</p>

                        <select
                            value={priority}
                            onChange={(e) => setPriority(e.target.value)}
                            disabled={!date}
                            style={{
                                width: '100%',
                                padding: '10px',
                                marginBottom: '15px'
                            }}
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
                            <p style={{ color: 'red' }}>
                                No deadline selected. This assignment
                                will automatically be High Priority.
                            </p>
                        )}

                        <button
                            type="submit"
                            style={{
                                padding: '10px 20px',
                                backgroundColor: '#16a34a',
                                color: 'white',
                                border: 'none',
                                borderRadius: '5px',
                                cursor: 'pointer',
                                marginRight: '10px'
                            }}
                        >
                            Save Assignment
                        </button>

                        <button
                            type="button"
                            onClick={() => setShowForm(false)}
                            style={{
                                padding: '10px 20px',
                                cursor: 'pointer'
                            }}
                        >
                            Cancel
                        </button>

                    </form>
                </div>
            )}

            {/* CALENDAR */}
            <div style={{
                border: '1px solid #084d17',
                borderRadius: '10px',
                padding: '15px'
            }}>

                {/* month navigate */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '20px'
                }}>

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
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(7, 1fr)',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    marginBottom: '10px'
                }}>

                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(
                        day => (
                            <div key={day}>
                                {day}
                            </div>
                        )
                    )}

                </div>

                {/* calendar dates */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
                    gap: '10px'
                }}>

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

                        return (
                            <button
                                key={index}
                                onClick={() => setSelectedDate(dayDate)}
                                style={{
                                    minHeight: '75px',
                                    padding: '10px',
                                    border: isSelected
                                        ? '2px solid #2563eb'
                                        : isToday
                                            ? '2px solid #16a34a'
                                            : '1px solid #d1d5db',
                                    borderRadius: '8px',
                                    backgroundColor: isSelected
                                        ? '#2269c5'
                                        : isToday
                                            ? '#36d866'
                                            : 'white',
                                    
                                    color: isSelected ? 'white' : '#1f2937',

                                    cursor: 'pointer',
                                    textAlign: 'center',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'flex-start',
                                    gap: '8px',
                                }}
                            >

                                <div style={{
                                    fontWeight: 'bold',
                                    fontSize: '15px'
                                }}>
                                    {day}
                                </div>

                                {dayTasks.length > 0 && (
                                    <div style={{
                                        fontSize: '11px',
                                        color: isSelected ? 'white' : '#2563eb',
                                        fontWeight: 'bold'
                                    }}>
                                        {dayTasks.length} task(s)
                                    </div>
                                )}

                            </button>
                        );
                    })}

                </div>

            </div>

            {/* dates na may task */}
            {selectedDate && (
                <div style={{
                    marginTop: '20px',
                    padding: '15px',
                    border: '1px solid #3633cc',
                    borderRadius: '10px'
                }}>

                    <h3>
                        Assignments for {selectedDate}
                    </h3>

                    {selectedTasks.length === 0 ? (
                        <p>No assignments for this date.</p>
                    ) : (

                        selectedTasks.map(task => (

                            <div
                                key={task.id}
                                style={{
                                    padding: '12px',
                                    marginBottom: '10px',
                                    border: '1px solid #ddd',
                                    borderRadius: '8px',
                                    backgroundColor: task.completed
                                        ? '#f0fdf4'
                                        : 'white'
                                }}
                            >

                                <h4>
                                    {task.title}
                                </h4>

                                <p>
                                    {task.description}
                                </p>

                                <p>
                                    Priority: {task.priority}
                                </p>

                                <p>
                                    Status: {task.completed
                                        ? 'Completed'
                                        : 'Pending'}
                                </p>

                                <button
                                    onClick={() => onComplete(task.id)}
                                >
                                    {task.completed
                                        ? 'Mark as Pending'
                                        : 'Mark as Completed'}
                                </button>

                                <button
                                    onClick={() => onDelete(task.id)}
                                    style={{
                                        marginLeft: '10px',
                                        color: 'red'
                                    }}
                                >
                                    Delete
                                </button>

                            </div>

                        ))

                    )}

                </div>
            )}

              {/*pag walang deadline*/}
            <div style={{
                marginTop: '20px',
                padding: '15px',
                border: '1px solid #ddd',
                borderRadius: '10px'
            }}>

                <h3>
                    Assignments Without Deadline
                </h3>

                {noDeadlineTasks.length === 0 ? (
                    <p>No assignments without deadlines.</p>
                ) : (

                    noDeadlineTasks.map(task => (

                        <div
                            key={task.id}
                            style={{
                                padding: '12px',
                                marginBottom: '10px',
                                border: '1px solid #ddd',
                                borderRadius: '8px'
                            }}
                        >

                            <h4>
                                {task.title}
                            </h4>

                            <p>
                                {task.description}
                            </p>

                            <p style={{ color: 'red' }}>
                                High Priority
                            </p>

                            <p>
                                Status: {task.completed
                                    ? 'Completed'
                                    : 'Pending'}
                            </p>

                            <button
                                onClick={() => onComplete(task.id)}
                            >
                                {task.completed
                                    ? 'Mark as Pending'
                                    : 'Mark as Completed'}
                            </button>

                            <button
                                onClick={() => onDelete(task.id)}
                                style={{
                                    marginLeft: '10px',
                                    color: 'red'
                                }}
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