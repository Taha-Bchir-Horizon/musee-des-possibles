import cors from "cors";
import express, {
  type ErrorRequestHandler,
  type Express,
  type RequestHandler,
} from "express";
import helmet from "helmet";
import mongoose from "mongoose";
import { ZodError } from "zod";
import { env } from "./config/env.js";
import { Exhibit } from "./models/exhibit.js";

const app: Express = express();
const allowedOrigins = env.ALLOWED_ORIGINS.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/v1/health", (_request, response) => {
  const databaseConnected = mongoose.connection.readyState === 1;
  response.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? "ok" : "unavailable",
    database: databaseConnected ? "connected" : "disconnected",
  });
});

app.get("/api/v1/exhibits", async (_request, response) => {
  const data = await Exhibit.find()
    .select({ _id: 0, __v: 0 })
    .sort({ sortOrder: 1 })
    .lean();
  response.json({ data });
});

app.get("/api/v1/exhibits/:id", async (request, response) => {
  const id = request.params.id;
  const data = await Exhibit.findOne({ id }).select({ _id: 0, __v: 0 }).lean();
  if (!data) {
    response
      .status(404)
      .json({ error: { code: "NOT_FOUND", message: "Exhibit not found" } });
    return;
  }
  response.json({ data });
});

const notFoundHandler: RequestHandler = (_request, response) => {
  response
    .status(404)
    .json({ error: { code: "NOT_FOUND", message: "Route not found" } });
};

const errorHandler: ErrorRequestHandler = (
  error,
  _request,
  response,
  _next,
) => {
  if (error instanceof ZodError) {
    response.status(400).json({
      error: { code: "VALIDATION_ERROR", message: "Request validation failed" },
    });
    return;
  }

  console.error("Unhandled API error", error);
  response.status(500).json({
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred",
    },
  });
};

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
