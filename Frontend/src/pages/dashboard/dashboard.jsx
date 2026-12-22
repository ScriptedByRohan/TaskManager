import Sidebar from "../../components/layout/Sidebar";
import Navbar from "../../components/layout/Navbar";

const Dashboard = () => {
    return(
        <div className="dashboard-layout">
            <Sidebar/>
            <main className="dashboard-main">
                <Navbar />
                <section className="dashboard-content">
                    <h1>Welcome Back</h1>

                    <div className="stats-container">
                        <div className="stat-card">
                            <h3>Total Tasks</h3>
                            <h1>24</h1>
                        </div>
                        <div className="start-card">
                            <h3>Pending</h3>
                            <h1>8</h1>
                        </div>
                        <div className="stat-card">
                            <h3>In progression</h3>
                            <h1>6</h1>
                        </div>
                        <div className="stat-card">
                            <h3>Completed</h3>
                            <h1>10</h1>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    )
}
export default Dashboard;