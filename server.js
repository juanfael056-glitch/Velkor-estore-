import express from "express";
import crypto from "crypto";
const app = express();
app.use(express.json());
app.use(express.static("public"));
const API = "https://portal.centraloneglobal.com/api/v1";
const KEY = process.env.CENTRAL_ONE_KEY;
const headers = { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" };
let pedidos = [];
app.get("/api/catalogo", async (req, res) => {
  const r = await fetch(`${API}/catalog`, { headers });
  res.json(await r.json());
});
app.post("/api/validar", async (req, res) => {
  const r = await fetch(`${API}/player/validate`, { method: "POST", headers,
    body: JSON.stringify({ product_id: req.body.productoId, player_id: req.body.idJugador }) });
  res.json(await r.json());
});
app.post("/api/pedido", (req, res) => {
  const p = { id: crypto.randomUUID(), ...req.body, estado: "pendiente_yape" };
  pedidos.push(p); res.json(p);
});
app.post("/api/confirmar/:id", async (req, res) => {
  const p = pedidos.find(x => x.id === req.params.id);
  if (!p || p.estado !== "pendiente_yape") return res.status(400).json({ error: "Pedido no válido" });
  const r = await fetch(`${API}/orders`, { method: "POST",
    headers: { ...headers, "Idempotency-Key": p.id },
    body: JSON.stringify({ product_id: p.productoId, player_id: p.idJugador }) });
  p.estado = r.ok ? "recargando" : "fallo";
  p.orden = await r.json(); res.json(p);
});
app.get("/api/pedidos", (req, res) => res.json(pedidos));
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Velkor eStore lista"));
