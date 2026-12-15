import express, {
  type Express,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();

// Don't advertise the framework.
app.disable("x-powered-by");

// Browsers only need to call the API from the site itself. Extra origins
// (e.g. a preview domain) can be added with a comma-separated CORS_ORIGINS.
const allowedOrigins = [
  "https://www.turtledovelabs.com",
  ...(process.env["CORS_ORIGINS"] ?? "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean),
];

app.use((_req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
    "Cache-Control": "no-store",
  });
  next();
});

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "HEAD", "POST"],
    maxAge: 600,
  }),
);
// Small bodies only: nothing the API accepts needs more.
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: false, limit: "16kb" }));

app.use("/api", router);

// JSON for unknown routes instead of Express's HTML page.
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: "Not found" });
});

// Never leak stack traces or internals; log them instead.
app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  const status =
    typeof err === "object" && err !== null && "status" in err && typeof err.status === "number"
      ? err.status
      : 500;
  if (status >= 500) req.log.error({ err }, "Unhandled error");
  res.status(status).json({ error: status >= 500 ? "Internal server error" : "Bad request" });
});

export default app;
