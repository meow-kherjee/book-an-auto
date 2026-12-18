import express from "express"
import { redis } from "../redis/redis.js"

const app = express()
const PORT = "8000"

app.get("/", async (req, res) => {
  await redis.set("1", "redissss")
  res.send("hi")
})

app.get("/redis", async (req, res) => {
  const val = await redis.get('1')
  res.send(val)
})

app.listen(PORT, () => {
  console.log(`App listening on port ${PORT}`)
})
