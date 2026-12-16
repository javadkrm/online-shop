import axiosInstance from "../../../services/api/axiosInstance";
import { type User } from "../types/User";

export const getUsers = async (): Promise<User[]> => {
    const response = await axiosInstance.get<User[]>(
        "https://jsonplaceholder.typicode.com/users"
    );

    return response.data;
};