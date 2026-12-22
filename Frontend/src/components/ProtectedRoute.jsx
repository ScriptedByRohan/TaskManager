import { Navigate, Outlet } from "react-router-dom";    
import { useAuth } from "../context/AuthContext";

export default function PotectedRoute(){
    const{user,loading} = useAuth();
    if(loading) return <p>loading ...</p>;
    return user ? <Outlet /> : <Navigate to = "/login" replace/>;
}