import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/auth/Login";
import Dashboard from "./pages/dashboard/dashboard";
import AppLayout from "./components/layout/AppLayout";
import Tasks from "./pages/tasks/Task";
import TaskForm from "./pages/tasks/TaskForm";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
       <Route element = {<AppLayout/>}>
       <Route path="/dashboard" element = {<Dashboard/>}/>
       <Route path="/tasks" element = {<Tasks/>}/>
       <Route path="/tasks/new" element={<TaskForm key="new" />} />
        <Route path="/tasks/:id/edit" element={<TaskForm key="edit" />} />
       </Route>
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}