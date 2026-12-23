import "dotenv/config"
import Redis from "ioredis"

const redis = new Redis({
  port: process.env.REDIS_PORT,
  host: "127.0.0.1"
})

redis.on("connect", () => {
  console.log('Redis client connected to redis!')
})

redis.on("error", (err) => {
  console.log("Redis error : ", err)
})

export { redis }
