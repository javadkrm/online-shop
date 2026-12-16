
import { createAsyncThunk } from "@reduxjs/toolkit";
import type { RootState } from "../../app/store";

import type {
    User,
    LoginRequest,
    RegisterRequest
} from "./types/authTypes";

import {
    loginApi,
    registerApi,
    getCurrentUserApi,
} from "./services/authApi";

import {
    getAccessToken,
    removeAccessToken,
    removeAuthUser,
    saveAccessToken,
    saveAuthUser,
} from "./services/authStorage";
import { getApiErrorMessage, type ApiError } from "../../services/api/apiErrorHandler";

export const initializeAuth = createAsyncThunk<
    User | null,
    void,
    { state: RootState; rejectValue: ApiError }
>(
    "auth/initializeAuth",
    async (_, { rejectWithValue }) => {
        try {
            if (!getAccessToken()) {
                removeAccessToken();
                removeAuthUser();
                return null;
            }

            const user = await getCurrentUserApi();
            saveAuthUser(user);
            return user;
        } catch (error) {
            const apiError = getApiErrorMessage(error);

            if (apiError.status === 401) {
                return null;
            }

            return rejectWithValue(apiError);
        }
    },
    {
        condition: (_, { getState }) => {
            const { status } = getState().auth;
            return status !== "checking"
                && status !== "loading"
                && status !== "succeeded";
        },
    }
);

// Login thunk
export const loginUser = createAsyncThunk<
    User,
    LoginRequest,
    { rejectValue: ApiError }
>(
    "auth/loginUser",
    async (data, { rejectWithValue }) => {
        try {
            const response = await loginApi(data);

            saveAuthUser(response.user);
            saveAccessToken(response.accessToken);

            return response.user;
        } catch (error) {
            return rejectWithValue(getApiErrorMessage(error));
        }
    }
);

// Register thunk
export const registerUser = createAsyncThunk<
    User,
    RegisterRequest,
    { rejectValue: ApiError }
>(
    "auth/registerUser",
    async (data, { rejectWithValue }) => {
        try {
            const response = await registerApi(data);

            saveAuthUser(response.user);
            saveAccessToken(response.accessToken);

            return response.user;
        } catch (error) {
            return rejectWithValue(getApiErrorMessage(error));
        }
    }
);
