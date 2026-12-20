import { io } from "socket.io-client"

const socket = io("http://localhost:8000")

socket.on("connect", () => {
  console.log(`${socket.id} joined!`)
})

let offset = 0

setInterval(() => { // just simulating the gps thingy
  const coor = {lat: 10 + offset, lng: 20}
  socket.emit("coor", coor)
  offset++
}, 3000)
