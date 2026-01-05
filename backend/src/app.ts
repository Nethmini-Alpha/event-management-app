import express, { Express } from "express";
import cors from "cors";
import eventRoutes from "./routes/eventRoutes";

const app: Express = express();

app.use(cors());
app.use(express.json());
app.use("/api", eventRoutes);

// Error handling middleware
app.use(
  (
    err: any,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    console.error(err.stack);
    res.status(500).json({ error: "Internal server error" });
  }
);

export default app;
