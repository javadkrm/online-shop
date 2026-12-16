import { useEffect, useState } from "react";
import { getUsers } from "../services/usersService";
import { type User } from "../types/User";
import { getApiErrorMessage } from "../../../services/api/apiErrorHandler";

export function useUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const data = await getUsers();
        setUsers(data);
      } catch (error) {
        setError(getApiErrorMessage(error).message);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  return { users, loading, error };
}