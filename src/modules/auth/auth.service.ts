import { pool } from "../../db";
import bcrypt from "bcrypt";
import jwt, { JwtPayload } from "jsonwebtoken";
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

  const accessToken = jwt.sign(jwtPayload, config.auth_access_key as string, {
    expiresIn: "1h",
  });
  const refreshToken = jwt.sign(jwtPayload, config.auth_refresh_key as string, {
    expiresIn: "10d",
  });
  const userData = user.rows[0];
  delete userData.password;
  return { accessToken, refreshToken, user: userData };
};

const generateAccessToken = async (token: string) => {
  if (!token) {
    throw new Error("Unauthorized Access");
  }
  // verify token
  const decode = jwt.verify(
    token as string,
    config.auth_refresh_key as string,
  ) as JwtPayload;
  // check user existance
  const user = await pool.query(
    `
      SELECT * FROM users WHERE email=$1
    `,
    [decode.email],
  );
  if (user.rowCount === 0) {
    throw new Error("User not found");
  }
  // check user status
  if (!user.rows[0].is_active) {
    throw new Error("Forbidden");
  }

  const jwtPayload = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
    role: user.rows[0].role,
  };

  const accessToken = jwt.sign(jwtPayload, config.auth_access_key as string, {
    expiresIn: "1h",
  });

  return {accessToken};
};

export const authService = {
  loginUserIntoDB,
  generateAccessToken,
};
