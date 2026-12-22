const Navbar = () => {
    return(
        <header className="navbar">
            <div>
                <h2>Dashboard</h2>
                <p>Manage your daily tasks</p>
            </div>
            <div className="navbar-actions">
                <input
                type="seach"
                placeholder="Search Tasks ..."/>
                <button>Notification</button>
                <div className="user-avatar">
                    R
                </div>
            </div>
        </header>
    );
};
export default Navbar;