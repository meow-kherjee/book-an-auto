import express from "express";
import redisClient from "../redis/redis.js";
import cors from "cors";

const app = express();

app.use(express.json());
app.use(cors());

// Test Redis connection
app.get("/test-redis", async (req, res) => {
    try {
        await redisClient.set(
            "message",
            "Hello from Book an Auto!"
        );

        const value = await redisClient.get("message");

        res.json({
            success: true,
            message: value
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Driver goes online
app.post("/driver/online", async (req, res) => {
    try {
        const driverId = "driver_001";

        await redisClient.set(
            `driver:${driverId}:status`,
            "online"
        );

        res.json({
            success: true,
            driverId,
            status: "online"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Driver goes offline
app.post("/driver/offline", async (req, res) => {
    try {
        const driverId = "driver_001";

        await redisClient.set(
            `driver:${driverId}:status`,
            "offline"
        );

        res.json({
            success: true,
            driverId,
            status: "offline"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Start server
app.listen(4000, () => {
    console.log("Server running on port 4000");
});
