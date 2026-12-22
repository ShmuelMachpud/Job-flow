import { Router } from "express";
import { googleSignIn, logout } from "../controller/auth.controller.js";

export const authRouter = Router();

authRouter.post("/google", googleSignIn);
authRouter.post("/logout", logout);
