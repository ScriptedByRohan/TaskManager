const Sidebar = () =>{
    return(
        <aside className = "sidebar">
            <div className="sidebar-logo">
                <h2>Task Flow</h2>
            </div>

            <nav ckassName = "sidebar-nav">
                <a href = "/dashboard" className="active">
                Dashboard</a>

                <a href = "/tasks">
                My Tasks
                </a>

                <a href = "/profile">
                Profile
                </a>
            </nav>
            <div className="sidebar-footer">
                <button>Logout</button>
            </div>
        </aside>
    );
};
export default Sidebar;