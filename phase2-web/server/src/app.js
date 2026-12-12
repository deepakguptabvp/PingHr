import cors from "cors";
import express from "express";
import { errorHandler } from "./middleware/error.middleware.js";
import applicationRoutes from "./routes/application.routes.js";
import bootstrapRoutes from "./routes/bootstrap.routes.js";
import settingsRoutes from "./routes/settings.routes.js";

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: "2mb" }));

  app.use("/api", bootstrapRoutes);
  app.use("/api/applications", applicationRoutes);
  app.use("/api/settings", settingsRoutes);

  app.use(errorHandler);
  return app;
}
