
const Navbar = () => {
  return (
    <header className="navbar">
      <div className="navbar-heading">
        <h2>Dashboard</h2>
        <p>Manage your daily tasks</p>
      </div>

      <div className="navbar-actions">
        <input
          type="search"
          placeholder="Search tasks..."
        />

        <button type="button" className="navbar-notification">
          Notification
        </button>

        <div className="user-avatar">R</div>
      </div>
    </header>
  );
};

export default Navbar;
