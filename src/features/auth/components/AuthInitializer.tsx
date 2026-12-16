import { useEffect } from "react";
import { useAppDispatch } from "../../../app/hooks";
import { logout } from "../authSlice";
import { initializeAuth } from "../authThunks";
import {
    removeAccessToken,
    removeAuthUser,
} from "../services/authStorage";
import { AUTH_SESSION_EXPIRED_EVENT } from "../../../services/api/authSessionEvents";

function AuthInitializer() {
    const dispatch = useAppDispatch();

    useEffect(() => {
        const handleSessionExpired = () => {
            removeAccessToken();
            removeAuthUser();
            dispatch(logout());
        };

        window.addEventListener(
            AUTH_SESSION_EXPIRED_EVENT,
            handleSessionExpired
        );
        void dispatch(initializeAuth());

        return () => {
            window.removeEventListener(
                AUTH_SESSION_EXPIRED_EVENT,
                handleSessionExpired
            );
        };
    }, [dispatch]);

    return null;
}

export default AuthInitializer;
