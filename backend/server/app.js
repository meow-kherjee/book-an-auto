import "dotenv/config";
import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import { redis } from "../redis/redis.js";
import { prisma } from "../db/db.js";

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", //default react url
  },
});

const PORT = process.env.SERVER_PORT;

app.use(cors());
app.use(express.json());

io.on("connection", (socket) => {
  console.log(`${socket.id} joined!`);
  console.log(`${socket.rooms} is the client's room!`)

    socket.on("GPS_PING", async (coor) => {
      try {
        console.log(socket.id);
        console.log(coor);

        await redis.set(
          'driver_001',
          JSON.stringify({
            status: "online", // dw, we'll handle for other status-values too
            lat: coor.lat,
            lng: coor.lng
          }),
          "EX", // this sets a ttl atomically to our key
          12,   // 12 sec ttl
        );

        const savedData = JSON.parse(await redis.get("driver_001"));
        const ttl = await redis.ttl("driver_001");
        console.log("savedData:", savedData, "TTL:", ttl);

        socket.emit("GPS_PING_RESPONSE", {
          success: true,
          message: "Location stored successfully!",
        });
      } catch (error) {
        console.error("Redis error:", error);

        socket.emit("GPS_PING_RESPONSE", {
          success: false,
          message: "Could not store location!",
        });
      }
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  }
);

server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
