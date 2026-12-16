
import {
    createSlice,
    type PayloadAction
} from "@reduxjs/toolkit";

import type {
    AuthState,
    User
} from "./types/authTypes";

import { getAuthUser } from "./services/authStorage";

import {
    loginUser,
    registerUser,
    initializeAuth,
} from "./authThunks";

const savedUser = getAuthUser();

const initialState: AuthState = {
    user: savedUser,
    isAuthenticated: false,
    status: "idle",
    error: null
};

const authSlice = createSlice({
    name: "auth",
    initialState,

    reducers: {
        login: (state, action: PayloadAction<User>) => {
            state.user = action.payload;
            state.isAuthenticated = true;
            state.status = "succeeded";
            state.error = null;
        },

        logout: (state) => {
            state.user = null;
            state.isAuthenticated = false;
            state.status = "succeeded";
            state.error = null;
        },

        clearAuthError: (state) => {
            state.error = null;
            state.status = "idle";
        }
    },

    extraReducers: (builder) => {
        builder
            .addCase(initializeAuth.pending, (state) => {
                state.status = "checking";
                state.error = null;
            })
            .addCase(initializeAuth.fulfilled, (state, action) => {
                state.status = "succeeded";
                state.user = action.payload;
                state.isAuthenticated = action.payload !== null;
                state.error = null;
            })
            .addCase(initializeAuth.rejected, (state, action) => {
                state.status = "failed";
                state.error =
                    action.payload ?? {
                        message: action.error.message ?? "Session initialization failed."
                    };
            })
            // Login
            .addCase(loginUser.pending, (state) => {
                state.status = "loading";
                state.error = null;
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                state.status = "succeeded";
                state.user = action.payload;
                state.isAuthenticated = true;
                state.error = null;
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.status = "failed";
                state.error =
                    action.payload ?? { message: action.error.message ?? "Login failed." };
            })

            // Register
            .addCase(registerUser.pending, (state) => {
                state.status = "loading";
                state.error = null;
            })
            .addCase(registerUser.fulfilled, (state, action) => {
                state.status = "succeeded";
                state.user = action.payload;
                state.isAuthenticated = true;
                state.error = null;
            })
            .addCase(registerUser.rejected, (state, action) => {
                state.status = "failed";
                state.error =
                    action.payload ?? { message: action.error.message ?? "Registration failed." };
            });
    }
});

export const {
    login,
    logout,
    clearAuthError
} = authSlice.actions;

export const authReducer = authSlice.reducer;
