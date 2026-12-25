import express from "express";
import crypto from "crypto";
const app = express();
app.use(express.json());"><title>Velkor eStore</title><style>body{font-family:sans-serif;background:#111;color:#fff;padding:20px}input,select,button{width:100%;padding:14px;margin:8px 0;border-radius:10px;border:0;font-size:16px;box-sizing:border-box}button{background:#7c3aed;color:#fff;font-weight:bold}</style></head><body><h1>Velkor eStore</h1><p>Recargas Free Fire</p><select id="paquete"><option>Membresia Lite</option><option>Membresia Semanal</option><option>Membresia Mensual</option></select><input id="idJugador" placeholder="Tu ID de Free Fire"><input id="nombreYape" placeholder="Nombre con el que yapeaste"><button onclick="comprar()">Ya pague por Yape</button><p id="msg"></p><script>async function comprar(){const r=await fetch('/api/pedido',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({paquete:paquete.value,idJugador:idJugador.value,nombreYape:nombreYape.value})});msg.textContent=r.ok?'Pedido recibido. Te recargamos al confirmar tu Yape.':'Error, intenta de nuevo.'}</script></body></html>`));
app.get("/", (req, res) => res.send(`<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Velkor eStore</title><style>body{font-family:sans-serif;background:#111;color:#fff;padding:20px}input,select,button{width:100%;padding:14px;margin:8px 0;border-radius:10px;border:0;font-size:16px;box-sizing:border-box}button{background:#7c3aed;color:#fff;font-weight:bold}</style></head><body><h1>Velkor eStore</h1><p>Recargas Free Fire</p><select id="paquete"><option>Membresia Lite</option><option>Membresia Semanal</option><option>Membresia Mensual</option></select><input id="idJugador" placeholder="Tu ID de Free Fire"><input id="nombreYape" placeholder="Nombre con el que yapeaste"><button onclick="comprar()">Ya pague por Yape</button><p id="msg"></p><script>async function comprar(){const r=await fetch("/api/pedido",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({paquete:paquete.value,idJugador:idJugador.value,nombreYape:nombreYape.value})});msg.textContent=r.ok?"Pedido recibido. Te recargamos al confirmar tu Yape.":"Error, intenta de nuevo."}</script></body></html>`));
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
