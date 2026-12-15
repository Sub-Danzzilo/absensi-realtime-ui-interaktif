import { create } from "zustand";
import mqtt, { type MqttClient } from "mqtt";
import type { Absensi, SesiAbsensi, TokenQR } from "@/types";
import { baca, tulis } from "./storage";

// Sinkronisasi lintas perangkat (laptop dosen <-> HP mahasiswa) tanpa backend sendiri:
// memakai broker MQTT publik lewat WebSocket (retained message = state terakhir).
// Bisa diganti lewat VITE_MQTT_URL, dan dipisah per room dengan ?room=nama di URL.
const URL_BROKER = import.meta.env.VITE_MQTT_URL || "wss://broker.emqx.io:8084/mqtt";
const ROOT = "absensi-adpl-unesa-kel4/v1";

type StatusCloud = "menghubungkan" | "terhubung" | "terputus";

function roomDariUrl(): string {
  const hash = window.location.hash;
  const q = hash.includes("?") ? hash.slice(hash.indexOf("?") + 1) : "";
  return new URLSearchParams(q).get("room") || "demo";
}

export const useCloud = create<{ status: StatusCloud; room: string }>(() => ({ status: "menghubungkan", room: "demo" }));

let client: MqttClient | null = null;
let dimulai = false;
let topikSesi = "";
let topikAbsensi = "";
let cacheSesi: string | null = null;
const antreanAbsensi: { topik: string; isi: string }[] = [];

export function publikasiSesi() {
  if (!topikSesi) return;
  const sesi = baca<SesiAbsensi | null>("sesi", null);
  const qr = baca<TokenQR | null>("qr", null);
  cacheSesi = JSON.stringify({ sesi, qr, ts: Date.now() });
  if (client?.connected) client.publish(topikSesi, cacheSesi, { qos: 1, retain: true });
}

export function publikasiAbsensi(a: Absensi) {
  if (!topikAbsensi) return;
  const topik = `${topikAbsensi}/${a.idSesi}/${a.nim}`;
  const isi = JSON.stringify(a);
  if (client?.connected) client.publish(topik, isi, { qos: 1, retain: true });
  else antreanAbsensi.push({ topik, isi });
}

export function mulaiSinkronCloud() {
  if (dimulai || typeof window === "undefined") return;
  dimulai = true;

  const room = roomDariUrl();
  useCloud.setState({ room });
  const base = `${ROOT}/${room}`;
  topikSesi = `${base}/sesi`;
  topikAbsensi = `${base}/absen`;

  client = mqtt.connect(URL_BROKER, {
    clientId: `absensi-${Math.random().toString(16).slice(2, 10)}`,
    keepalive: 30,
    reconnectPeriod: 4000,
    connectTimeout: 8000,
    clean: true,
  });

  client.on("connect", () => {
    useCloud.setState({ status: "terhubung" });
    client?.subscribe([topikSesi, `${topikAbsensi}/+/+`], { qos: 1 });
    if (cacheSesi) client?.publish(topikSesi, cacheSesi, { qos: 1, retain: true });
    while (antreanAbsensi.length) {
      const m = antreanAbsensi.shift();
      if (m) client?.publish(m.topik, m.isi, { qos: 1, retain: true });
    }
  });
  client.on("reconnect", () => useCloud.setState({ status: "menghubungkan" }));
  client.on("close", () => useCloud.setState({ status: "terputus" }));
  client.on("offline", () => useCloud.setState({ status: "terputus" }));
  client.on("error", () => useCloud.setState({ status: "terputus" }));

  client.on("message", (topik, payload) => {
    try {
      if (topik === topikSesi) {
        const data = JSON.parse(payload.toString()) as { sesi: SesiAbsensi | null; qr: TokenQR | null };
        const lokalSesi = baca<SesiAbsensi | null>("sesi", null);
        const lokalQr = baca<TokenQR | null>("qr", null);
        if (JSON.stringify(lokalSesi) !== JSON.stringify(data.sesi)) tulis("sesi", data.sesi);
        if (JSON.stringify(lokalQr) !== JSON.stringify(data.qr)) tulis("qr", data.qr);
      } else if (topik.startsWith(`${topikAbsensi}/`)) {
        const a = JSON.parse(payload.toString()) as Absensi;
        if (!a || typeof a.nim !== "string" || typeof a.idSesi !== "number") return;
        const daftar = baca<Absensi[]>("absensi", []);
        if (!daftar.some((x) => x.idSesi === a.idSesi && x.nim === a.nim)) {
          tulis("absensi", [...daftar, a]);
        }
      }
    } catch {
      // abaikan payload yang rusak
    }
  });
}
