require("dotenv").config();

const express = require("express");
const app = express();

const mongoose = require("mongoose");
// const cookies = require("cookie-parser");
const { apiLimiter } = require("./middlewares/limiter");

const helmet = require("helmet");
const cors = require("cors");
const responseService = require("./utils/responseService");
const { logger } = require("./utils/logger");
const fieldSelector = require("./utils/fieldSelector");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// app.use(cookies())

// Enhanced security headers specifically for auth
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            /* styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"], */
            scriptSrc: ["'self'", "'unsafe-inline'"],
            imgSrc: ["'self'", "data:", "https:"],
            /* connectSrc: ["'self'", "https://api.yourdomain.com"],
            fontSrc: ["'self'", "https://fonts.gstatic.com"], */
            frameAncestors: ["'none'"], // Prevent clickjacking
            formAction: ["'self'"] // Restrict form submissions
        },
    },
    crossOriginEmbedderPolicy: false,
    hsts: {
        maxAge: 31536000, // 1 year
        includeSubDomains: true,
        preload: true
    },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
}));

// CORS
app.use(cors({ origin: ["*"] }));

// Rate Limiter
app.use(apiLimiter); 

// Field Selection
app.use(fieldSelector.fieldSelectionMiddleware);

// Health Api
app.get("/api/health", (req, res) => res.status(200).json(responseService.collection(req, true, "Server is healthy", null)));

app.use("/api/v1/auth", require("./routes/auth.routes")); 
app.use("/api/v1/admin", require("./routes/admin.routes"));
app.use("/api/v1/subscribers", require("./routes/subscriber.routes"));
app.use("/api/v1/freesubscribers", require("./routes/freesubscriber.routes"));
app.use("/api/v1/settings", require("./routes/settings.routes"));
app.use("/api/v1/search", require("./routes/search.routes"));
app.use("/api/v1/agents", require("./routes/agent.routes"));
app.use("/api/v1/accountants", require("./routes/accountant.routes"));
app.use("/api/v1/exports", require("./routes/export.routes"));
app.use("/api/v1/query", require("./routes/query.routes"));
app.use("/api/v1/dev", require("./routes/dev.routes"));

// Error Middlewares
app.use(require("./middlewares/error"));

// Not Found
app.use(require("./middlewares/notFound"))

// Jobs
require("./jobs/reminderJob");

const PORT = process.env.PORT;
const MONGO_URL = process.env.MONGO_URL;

mongoose.connect(MONGO_URL)
    .then(_ => {
        logger.info("Connected to database done")
        app.listen(PORT, () => {
            logger.info(`Server is running on: http://localhost:${PORT}`)
        })
    })
    .catch(err => {
        logger.error(`Mongoose Error: ${err.message}`)
    })
