import express from "express";
import { validateRequest } from "zod-express-middleware";
import {
  loginUser,
  registerUser,
  verifyEmail,
} from "../controllers/auth.controller.js";
import {
  loginSchema,
  registerSchema,
  verifyEmailSchema,
} from "../libs/validate.schema.js";

const router = express.Router();

router.post(
  "/register",
  validateRequest({
    body: registerSchema,
  }),
  registerUser
);
router.post(
  "/verify-email",
  validateRequest({
    body: verifyEmailSchema,
  }),
  verifyEmail
);
router.post(
  "/login",
  validateRequest({
    body: loginSchema,
  }),
  loginUser
);

export default router;
