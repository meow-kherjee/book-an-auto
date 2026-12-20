import "dotenv/config"
import express from "express"
import cors from "cors"
import { createServer } from "http"
import { Server } from "socket.io"
import { redis } from "../redis/redis.js"
import { prisma } from "../db/db.js"

const app = express()
const server = createServer(app)
const io = new Server(server);
const PORT = process.env.SERVER_PORT

app.use(cors())

io.on("connection", (socket) => {
  console.log(`${socket.id} joined!`)
  console.log(`${socket.rooms} is the client's room!`) // shows every client is assigned a room by default when it first connects
  socket.on("coor", async (coor) => {
    console.log(coor)
    await redis.set("loc", JSON.stringify(coor))
  })
});

app.get("/", (req, res) => {
})

server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`)
});
