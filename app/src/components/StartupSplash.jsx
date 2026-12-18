import React, { useEffect } from "react";
import "./StartupSplash.css";

import splashArtwork from "../assets/images/nidhiflow-splash.png";

const StartupSplash = ({ onComplete }) => {
  useEffect(() => {
    let active = true;
    let minimumTimer;
    let maximumTimer;

    const controller = new AbortController();
    const hostname = window.location.hostname;

    const isLocalNetwork =
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      /^192\.168\./.test(hostname) ||
      /^10\./.test(hostname) ||
      /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(hostname);

    const apiURL =
      process.env.REACT_APP_API_URL ||
      (isLocalNetwork
        ? `${window.location.protocol}//${hostname}:5000/api`
        : "https://nidhiflow-backend.onrender.com/api");

    const backendRoot = apiURL.replace(/\/api\/?$/, "");

    const minimumDisplay = new Promise((resolve) => {
      minimumTimer = setTimeout(resolve, 2200);
    });

    const backendWakeup = fetch(`${backendRoot}/`, {
      method: "GET",
      cache: "no-store",
      signal: controller.signal,
    }).catch(() => null);

    const maximumWait = new Promise((resolve) => {
      maximumTimer = setTimeout(resolve, 25000);
    });

    Promise.all([
      minimumDisplay,
      Promise.race([backendWakeup, maximumWait]),
    ]).then(() => {
      if (active) onComplete();
    });

    return () => {
      active = false;
      controller.abort();
      clearTimeout(minimumTimer);
      clearTimeout(maximumTimer);
    };
  }, [onComplete]);

  return (
    <main className="nf-image-splash">
      <img
        className="nf-image-splash-art"
        src={splashArtwork}
        alt="NidhiFlow â€” Your money. Your goals. Your flow."
        draggable="false"
      />

      <div className="nf-image-splash-glow" aria-hidden="true" />
      <div className="nf-image-splash-light" aria-hidden="true" />
      <div className="nf-loading-dots" aria-label="Loading">
        <span className="nf-loading-dot" />
        <span className="nf-loading-dot" />
        <span className="nf-loading-dot" />
        <span className="nf-loading-dot" />
        <span className="nf-loading-dot" />
      </div>
    </main>
  );
};

export default StartupSplash;
