import { NextFunction, Request, Response, Router } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import config from "../config";
import { pool } from "../db";
import { Role } from "../types";

const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // CHeck if the token exists
      const token = req.headers.authorization;
      if (!token) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized Access",
        });
      }
      // verify token
      const decode = jwt.verify(
        token as string,
        config.auth_access_key as string,
      ) as JwtPayload;
      // check user existance
      const user = await pool.query(
        `
      SELECT * FROM users WHERE email=$1
    `,
        [decode.email],
      );
      if (user.rowCount === 0) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }
      // check user status
      if (!user.rows[0].is_active) {
        return res.status(403).json({
          success: false,
          message: "Forbidden",
        });
      }
      if (roles.length && !roles.includes(user.rows[0].role)) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized access",
        });
      }

      req.user = decode;

      next();
    } catch (error) {
      next(error);
    }
  };
};
export default auth;
