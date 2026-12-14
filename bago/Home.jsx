import { useState } from 'react';
import AddAssignment from '../components/AddAssignment';
import Notification from '../components/Notification';
import './Home.css';

function Home({ tasks, onAdd, onDelete, onComplete }) {

    const [showNotifications, setShowNotifications] = useState(false);

    function openAddAssignment() {
        window.dispatchEvent(new Event('openAddAssignment'));
    }

    const pendingCount = tasks.filter(
        task => !task.completed
    ).length;

    return (
        <div className="home-page">

            <div className="home-header">

                <div className="home-title">
                    <h2>ovramana</h2>
                    <p>Manage your assignments and deadlines.</p>
                </div>

                <div className="home-buttons">

                    <button
                        className="notification-button"
                        type="button"
                        onClick={() => setShowNotifications(!showNotifications)}
                    >
                        <span className="button-icon">🕭</span>

                        {pendingCount > 0 && (
                            <span className="notification-count">
                                {pendingCount}
                            </span>
                        )}
                    </button>

                    <button
                        className="add-assignment-button"
                        type="button"
                        onClick={openAddAssignment}
                    >
                        <span className="button-icon">✙</span>
                    </button>

                </div>

            </div>

            {/* Notifications */}
            <Notification
                tasks={tasks}
                isOpen={showNotifications}
            />

            {/* Calendar and Assignments */}
            <AddAssignment
                tasks={tasks}
                onAdd={onAdd}
                onDelete={onDelete}
                onComplete={onComplete}
            />

        </div>
    );
}

export default Home;
