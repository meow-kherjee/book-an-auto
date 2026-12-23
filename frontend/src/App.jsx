import { useEffect, useRef, useState } from "react";
import { socket } from "./socket";
import './App.css';

export default function App() {
  const [isOnline, setIsOnline] = useState(false);
  const gpsInterval = useRef(null);
  const offset = useRef(0);

  useEffect(() => {
    const onConnect = () => {
      console.log(`Driver: ${socket.id} is online!`);
      setIsOnline(true);
    };

    const onDisconnect = () => {
      console.log("Driver is offline!");
      setIsOnline(false);
    };

    const onGpsResponse = (response) => {
      console.log("Redis storage response:", response);
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("GPS_PING_RESPONSE", onGpsResponse);

    // Cleanup listeners and timer on unmount
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("GPS_PING_RESPONSE", onGpsResponse);
      clearInterval(gpsInterval.current);
    };
  }, []);

  //avoid actual GPS
  const sendLoc = () => {
    const coor = {
      lat: 0 + offset.current,
      lng: 1,
    };
    socket.emit("GPS_PING", coor);
    offset.current += 1;
  };

  const startGpsPing = () => {
    if (gpsInterval.current) {
      clearInterval(gpsInterval.current);
    }
    socket.connect();
    gpsInterval.current = setInterval(sendLoc, 3000);
  };

  const stopGpsPing = () => {
    clearInterval(gpsInterval.current);
    gpsInterval.current = null;
    socket.disconnect();
  };

  return (
    <div>
      <h1>Driver Dashboard</h1>
      <p>Status: {isOnline ? "Online" : "Offline"}</p>
      
      <button onClick={startGpsPing} >
        Go Online
      </button>
      <button onClick={stopGpsPing} >
        Go Offline
      </button>
    </div>
  );
}