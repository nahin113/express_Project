import express, { Application, Request, Response } from "express";
import config from "./config";
import { pool } from "./db";
import { userRoute } from "./modules/users/user.route";
import { profileRoute } from "./modules/profile/profile.router";
import { authRoute } from "./modules/auth/auth.route";
import logger from "./middleware/logger";
import globalErrorHandler from "./middleware/globalErrorHandler";
import cors from "cors";
import cookieParser from "cookie-parser"
const app: Application = express();
const port = config.port;

const corsOptions = {
  origin : ["http://localhost:3000"],
  optionsSuccessStatus : 200
}

app.use(cors)
app.use(cookieParser())
app.use(express.json());
app.use(logger)

app.use("/api/v1/users",userRoute)
app.use("/api/v1/profile",profileRoute)
app.use("/api/v1/auth",authRoute)

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "This is root route",
  });
});

app.use(globalErrorHandler);


export default app;