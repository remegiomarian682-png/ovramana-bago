import AddAssignment from '../components/AddAssignment';
import '../components/Reports.css';

function Home({ tasks, onAdd, onDelete, onComplete }) {
    return (
        <div className="home-page">

            <div className="home-header">
            </div>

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