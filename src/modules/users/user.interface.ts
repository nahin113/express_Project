export interface IUser {
  name: string;
  email: string;
  age ? : number | null;
  password: string;
  role ?: string
}

export interface IUpdateUser {
  name?: string;
  email?: string;
  age?: number;
  password?: string;
  is_Active?:boolean;
}