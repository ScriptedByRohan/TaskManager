const createTaskForm = document.getElementById("createTaskForm");

if (createTaskForm) {
    const message = document.getElementById("taskMessage");

    const dateInput = document.getElementById("dueDate");
    const timeInput = document.getElementById("dueTime");
        
    // Prevent selecting a past date.
    const today = new Date();
    const localToday = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    dateInput.min = localToday;

    createTaskForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const button = createTaskForm.querySelector('button[type="submit"]');
        const formData = new FormData(createTaskForm);

        const title = formData.get("title").trim();
        const description = formData.get("description").trim();
        const priority = formData.get("priority");
        const dueDate = formData.get("dueDate");
        const dueTime = formData.get("dueTime");

        if (!dueDate || !dueTime) {
            message.textContent = "Please select a deadline.";
            return;
        }

        // Convert the selected local date and time into ISO format.
        const dueAt = new Date(`${dueDate}T${dueTime}`);

        if (Number.isNaN(dueAt.getTime()) || dueAt <= new Date()) {
            message.textContent = "Please select a future deadline.";
            return;
        }

        button.disabled = true;
        button.textContent = "Creating...";
        message.textContent = "";

        try {
            const response = await fetch("/api/tasks", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "same-origin",
                body: JSON.stringify({
                    title,
                    description,
                    priority,
                    dueAt: dueAt.toISOString()
                })
            });

            const result = await response.json();

            if (!response.ok) {
                message.textContent = result.message || "Task creation failed.";
                return;
            }

            message.style.color = "green";
            message.textContent = "Task created successfully!";

            window.location.href = "/dashboard";

        } catch (error) {
            message.textContent = "Unable to connect to the server.";
        } finally {
            button.disabled = false;
            button.textContent = "Create Task";
        }
    });
}