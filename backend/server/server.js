import express from "express";
import redisClient from "../redis/redis.js";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";

const app = express();

app.use(express.json());
app.use(cors());

// Test Redis connection
app.get("/test-redis", async (req, res) => {
  try {
    await redisClient.set("message", "Hello from Book an Auto!");

    const value = await redisClient.get("message");

    res.json({
      success: true,
      message: value,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Driver goes online
app.post("/driver/online", async (req, res) => {
  try {
    const driverId = "driver_001";

    await redisClient.set(`driver:${driverId}:status`, "online");

    res.json({
      success: true,
      driverId,
      status: "online",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Driver goes offline
app.post("/driver/offline", async (req, res) => {
  try {
    const driverId = "driver_001";

    await redisClient.set(`driver:${driverId}:status`, "offline");

    res.json({
      success: true,
      driverId,
      status: "offline",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

//create a http sevrer
const server = http.createServer(app);
//attach socket.io server
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  // Receive GPS updates from driver
  socket.on("GPS_UPDATE", async (data) => {
    try {
      console.log(socket.id);
      console.log(data);
 
      // hardcode the driverID
      await redisClient.hset('driver_001',{
        lat:data.lat,
        lng:data.lng
      });
      await redisClient.expire("driver_001", 12);
      // Store latest location with 12-second TTL
  
      console.log("Location saved to Redis");
      const savedData=await redisClient.hgetall("driver_001");
      const ttl = await redisClient.ttl("driver_001");
      console.log("savedData:", savedData, "TTL:", ttl);
      // Acknowledge successful storage
      socket.emit("GPS_SAVED", {
        success: true,
        message: "Location stored successfully",
      });
    } catch (error) {
      console.error("GPS storage error:", error);

      socket.emit("GPS_SAVED", {
        success: false,
        message: "Could not store location",
      });
    }
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

// Start server
server.listen(4000, () => {
  console.log("Server running on port 4000");
});
