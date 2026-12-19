import "dotenv/config"
import express from "express"
import { redis } from "../redis/redis.js"
import { prisma } from "../db/db.js"

const app = express()
const PORT = process.env.SERVER_PORT

app.get("/", async (req, res) => {
  await redis.set("1", "redissss")
  res.send("hi")
})

app.get("/redis", async (req, res) => {
  const val = await redis.get('1')
  res.send(val)
})

app.get("/db", async (req, res) => {
  const driver = await prisma.driver.create({
    data: {
      id: "Ravi",
    },
  });
  console.log(driver)
})

app.listen(PORT, () => {
  console.log(`App listening on port ${PORT}`)
})
