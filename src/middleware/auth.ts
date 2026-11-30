import { NextFunction, Request, Response, Router } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import config from "../config";
import { pool } from "../db";
const auth = (...roles : any)=> {

    

    return async (req : Request,res : Response,next:NextFunction)=> {
    // CHeck if the token exists
    const token = req.headers.authorization;
    if(!token) {
        res.status(401).json({
            success: false,
            message: "Unauthorized Access"
        })
    }
    // verify token
    const decode = jwt.verify(token as string,config.auth_key as string) as JwtPayload
    // check user existance
    const user = await pool.query(`
      SELECT * FROM users WHERE email=$1
    `,[decode.email]);
    if(user.rowCount===0) {
        res.status(404).json({
            success: false,
            message: "User not found"
        })
    }
    // check user status
    if(!user.rows[0].is_active) {
        res.status(403).json({
            success: false,
            message: "Forbidden"
        })
    }

    req.user = decode;

    next();
}
}
export default auth;