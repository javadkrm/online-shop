import { Navigate, Outlet, useLocation } from "react-router-dom"
import { useAppDispatch, useAppSelector } from "../../app/hooks"
import { initializeAuth } from "../../features/auth/authThunks"
import type { User } from "../../features/auth/types/authTypes"

interface ProtectedRouteProps {
    allowedRoles?: User['role'][]
}

function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
    const dispatch = useAppDispatch()
    const { isAuthenticated, user, status, error } = useAppSelector(
        state => state.auth
    )
    const location = useLocation()

    if (status === "idle" || status === "checking") {
        return (
            <div role="status" aria-live="polite">
                Checking your session...
            </div>
        )
    }

    if (status === "failed") {
        return (
            <div role="alert">
                <p>{error?.message ?? "Could not verify your session."}</p>
                <button
                    type="button"
                    onClick={() => void dispatch(initializeAuth())}
                >
                    Retry
                </button>
            </div>
        )
    }

    if (!isAuthenticated || !user) {
        return <Navigate to="/login" state={{ from: location }} replace />
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/unauthorized" replace />
    }

    return <Outlet />
}

export default ProtectedRoute