import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./App";
import "./index.css";
import { mulaiSinkronCloud } from "@/lib/cloud";

// Sinkronisasi lintas perangkat (laptop dosen <-> HP mahasiswa) lewat broker MQTT publik.
mulaiSinkronCloud();

// HashRouter agar aplikasi bisa di-deploy sebagai situs statis di GitHub Pages.
createRoot(document.getElementById("root")!).render(
  <StrictMode><HashRouter><App /></HashRouter></StrictMode>
);
