import express from "express";
import { authRoutes, requireSession, sameOrigin } from "./routes/auth.js";
import path from "node:path";
import { fileURLToPath } from "node:url";
import hrRoutes from "./routes/hr.js";
import { errorHandler } from "./middleware/errors.js";
import fs from "node:fs";

const root = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../",
);
export function createApp() {
    const app = express();
    app.use(sameOrigin);
    app.use(express.json({ limit: "2mb" }));
    app.get("/health", (req, res) => res.status(200).json({ status: "ok" }));
    app.use(
        "/uploads",
        requireSession,
        express.static(
            path.resolve(process.env.UPLOAD_DIR || path.join(root, "uploads")),
        ),
    );
    app.use("/hr/auth", authRoutes());
    app.use("/hr", requireSession, hrRoutes);
    const frontendDist = path.resolve(root, "frontend/dist");
    if (fs.existsSync(frontendDist)) {
        app.use(express.static(frontendDist));
        app.get("*", (req, res, next) =>
            req.path.startsWith("/hr") || req.path.startsWith("/uploads")
                ? next()
                : res.sendFile(path.join(frontendDist, "index.html")),
        );
    }
    app.use((req, res) => res.status(404).json({ error: "المسار غير موجود" }));
    app.use(errorHandler);
    return app;
}
