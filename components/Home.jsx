import AddAssignment from './AddAssignment';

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
