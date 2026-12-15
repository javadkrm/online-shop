
import { createAsyncThunk } from "@reduxjs/toolkit";

import type {
    User,
    LoginRequest,
    RegisterRequest
} from "./types/authTypes";

import {
    loginApi,
    registerApi
} from "./services/authApi";

import { saveAuthUser } from "./services/authStorage";

// Login thunk
export const loginUser = createAsyncThunk<
    User,
    LoginRequest,
    { rejectValue: string }
>(
    "auth/loginUser",
    async (data, { rejectWithValue }) => {
        try {
            const response = await loginApi(data);

            saveAuthUser(response.user);

            return response.user;
        } catch (error) {
            return rejectWithValue(
                error instanceof Error
                    ? error.message
                    : "Login failed."
            );
        }
    }
);

// Register thunk
export const registerUser = createAsyncThunk<
    User,
    RegisterRequest,
    { rejectValue: string }
>(
    "auth/registerUser",
    async (data, { rejectWithValue }) => {
        try {
            const response = await registerApi(data);

            saveAuthUser(response.user);

            return response.user;
        } catch (error) {
            return rejectWithValue(
                error instanceof Error
                    ? error.message
                    : "Registration failed."
            );
        }
    }
);
