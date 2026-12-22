import { Children, useEffect, useState } from "react";
import api from "../api/axios";
import { AuthContext } from "./AuthContext";

export default function AuthProvider({children}){
    const[user,setUser] = useState(null);
    const[loading , setLoading] = useState(true);

    useEffect(() => {
        api.get("/auth/me")
        .then(({data}) => setUser(data.user))
        .catch(() => setUser(null))
        .finally(() => setLoading(false));
    },[]);

    const login = async(credentials) => {
        const {data} = await api.post("/auth/login", credentials);
        setUser(data.user);
    };

    const logout = async () => {
        await api.post("/auth/logout");
        setUser(null);
    };

    return(
        <AuthContext.Provider value={{user,loading,login,logout}}>
            {children}
        </AuthContext.Provider>
    )
}