export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
}

export interface DummyJsonUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  image: string;
  role: "admin" | "moderator" | "user";
}

export interface UsersResponse {
  users: DummyJsonUser[];
  total: number;
  skip: number;
  limit: number;
}