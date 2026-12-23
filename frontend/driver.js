// we do need react for the imports to work properlyyy :(
const online = document.getElementById("online");
const offline = document.getElementById("offline");

const socket = io("http://localhost:8000", {
  autoConnect: false,
});

socket.on("connect", () => {
  console.log(`Driver: ${socket.id} is online!`);
});

socket.on("disconnect", () => {
  console.log("Driver is offline!");
});

socket.on("GPS_PING_RESPONSE", (response) => {
  console.log("Redis storage response:", response);
});

let offset = 0;

function getCurrentLoc() {
  if ("geolocation" in navigator) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coor = {
          lat: pos.coords.latitude + offset,
          lng: pos.coords.longitude,
        };
        socket.emit("GPS_PING", coor);
      },
      (err) => {
        console.error("GPS error:", err);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 2500,
      }
    );
  }
  offset++;
}

let gpsPingInterval = null;

function startGpsPing() {
  if (gpsPingInterval !== null) return;
  socket.connect();
  gpsPingInterval = setInterval(getCurrentLoc, 3000);
}

function stopGpsPing() {
  socket.disconnect();
  clearInterval(gpsPingInterval);
  gpsPingInterval = null;
}

online.addEventListener("click", startGpsPing);
offline.addEventListener("click", stopGpsPing);
