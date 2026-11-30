import { pool } from "../../db";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import config from "../../config";

const loginUserIntoDB = async (payload: {
  email: string;
  password: string;
}) => {
  // Check if the user exits
  // Check if the password match
  // Check the user status
  // If pass all then generate jwt token

  const { email, password } = payload;

  const user = await pool.query(
    `
      SELECT * FROM users WHERE email = $1  
    `,
    [email],
  );
  console.log(user);

  if (user.rowCount === 0) {
    throw new Error("Invalid Credentials");
  }
  const matchedPassword = await bcrypt.compare(password, user.rows[0].password);
  console.log(password, user.rows[0].password);
  if (!matchedPassword) {
    throw new Error("Invalid Credentials");
  }
  if (!user.rows[0].is_active) {
    throw new Error("Access Denied");
  }

  const jwtPayload = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
    role: user.rows[0].role,
  };

  const accessToken = jwt.sign(jwtPayload, config.auth_key as string, {
    expiresIn: "7d",
  });
  const userData = user.rows[0];
  delete userData.password;
  return { accessToken, user: userData };
};

export const authService = {
  loginUserIntoDB,
};
