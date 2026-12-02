import dotenv from "dotenv";
import path from "path";
dotenv.config({
  path: path.join(process.cwd(), ".env"),
});

const config = {
  port: process.env.PORT,
  connection_string: process.env.DATABASE_URL,
  auth_access_key: process.env.AUTH_ACCESS_KEY,
  auth_refresh_key: process.env.AUTH_REFRESH_KEY,
};

export default config;
