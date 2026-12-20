const socket = io("http://localhost:4000");

let gpsIntervalId = null;
let isSending = false;

socket.on("connect", () => {
  console.log("Socket.IO connected!", socket.id);
});

socket.on("disconnect", () => {
  console.log("Socket.IO disconnected!");
  stopGPS();
});

socket.on("GPS_SAVED", (response) => {
  console.log("Redis storage response:", response);
});

let offset=0;
function sendCurrentGPS() {
  if (!("geolocation" in navigator) || isSending) return;
  isSending = true;

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const coor = {
        lat: pos.coords.latitude+offset,
        lng: pos.coords.longitude,
      };
      socket.emit("GPS_UPDATE", coor);
      isSending = false;
    },
    (err) => {
      console.error("GPS error:", err.message);
      isSending = false;
    },
    { enableHighAccuracy: true, maximumAge: 0, timeout: 2500 }
  );
  offset++;
}

function startGPS() {
  if (gpsIntervalId !== null) return; // already running
  sendCurrentGPS(); // send immediately on going online
  gpsIntervalId = setInterval(sendCurrentGPS, 3000);
}

function stopGPS() {
  if (gpsIntervalId !== null) {
    clearInterval(gpsIntervalId);
    gpsIntervalId = null;
  }
  isSending = false;
}

async function updateStatus(status) {
  try {
    const response = await fetch(`http://localhost:4000/driver/${status}`, {
      method: "POST",
    });
    const data = await response.json();

    document.getElementById("status").innerText = data.status;

    if (data.status === "online") {
      startGPS();
    } else {
      stopGPS();
    }
  } catch (error) {
    console.error(error);
    alert("Could not connect to server!");
  }
}


