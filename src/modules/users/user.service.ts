import { ReadableStreamDefaultController } from "stream/web";
import { pool } from "../../db";
import { IUpdateUser, IUser } from "./user.interface";
import bcrypt from "bcrypt";

const createUserIntoDB = async (payload: IUser) => {
  const { name, email, password, age, role } = payload;

  const hashedPassword = await bcrypt.hash(password, 10);
  const result = await pool.query(
    `
    INSERT INTO users(name,email,password,age,role) 
    VALUES($1,$2,$3,$4,COALESCE($5,'user')) RETURNING *`,
    [name, email, hashedPassword, age, role],
  );
  delete result.rows[0].password;
  return result;
};

const getAllUsersFromDB = async () => {
  const result = await pool.query(`
        SELECT * FROM users`);
  return result;
};

const getSingleUserFromDB = async (id: string) => {
  const result = await pool.query(
    `
        SELECT * FROM users WHERE id = $1`,
    [id],
  );
  return result;
};

const updateUserFromDB = async (payload: IUpdateUser, id: string) => {
  const { name, password, age, is_Active } = payload;

  const result = await pool.query(
    `
        UPDATE users SET name = COALESCE($1,name),password = COALESCE($2,password),age = COALESCE($3,age),is_Active = COALESCE($4,is_Active), updated_at = NOW() WHERE id = $5 RETURNING *`,
    [name ?? null, password ?? null, age ?? null, is_Active ?? null, id],
  );
  return result;
};

const deleteUserFromDB = async (id: string) => {
  const result = await pool.query(
    `
        DELETE FROM users WHERE id = $1`,
    [id],
  );
  return result;
};

export const userService = {
  createUserIntoDB,
  getAllUsersFromDB,
  getSingleUserFromDB,
  updateUserFromDB,
  deleteUserFromDB,
};
