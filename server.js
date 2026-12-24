const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");

const root = __dirname;
const dataDir = path.join(root, "data");
const ordersFile = path.join(dataDir, "orders.json");
const port = Number(process.env.PORT) || 3000;
const mimeTypes = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml" };

function sendJson(response, status, data) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(data));
}

async function readOrders() {
  try { return JSON.parse(await fs.readFile(ordersFile, "utf8")); }
  catch (error) { if (error.code === "ENOENT") return []; throw error; }
}

async function readBody(request) {
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 100_000) throw new Error("Request is too large.");
  }
  return JSON.parse(body || "{}");
}

async function handleOrder(request, response) {
  try {
    const payload = await readBody(request);
    const items = Array.isArray(payload.items) ? payload.items : [];
    if (!items.length || items.length > 100) return sendJson(response, 400, { error: "Your cart must contain between 1 and 100 items." });
    const cleanItems = items.map((item) => {
      const title = String(item.title || "").trim().slice(0, 120);
      const price = Number(String(item.priceText || "").replace(/[^0-9]/g, ""));
      const quantity = Number(item.quantity);
      if (!title || !Number.isSafeInteger(price) || price < 1 || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 99) throw new Error("One or more cart items are invalid.");
      return { title, price, quantity };
    });
    const address = payload.address || {};
    const customer = {
      fullName: String(address.fullName || "Guest customer").trim().slice(0, 100),
      phoneNumber: String(address.phoneNumber || "").trim().slice(0, 30),
      streetAddress: String(address.streetAddress || "").trim().slice(0, 200),
      cityName: String(address.cityName || "").trim().slice(0, 80),
      stateName: String(address.stateName || "").trim().slice(0, 80),
      pinCode: String(address.pinCode || "").trim().slice(0, 12),
    };
    const subtotal = cleanItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), customer, items: cleanItems, subtotal, delivery: 99, total: subtotal + 99, status: "received" };
    await fs.mkdir(dataDir, { recursive: true });
    const orders = await readOrders();
    orders.push(order);
    await fs.writeFile(ordersFile, JSON.stringify(orders, null, 2), "utf8");
    return sendJson(response, 201, { orderId: order.id, total: order.total, status: order.status });
  } catch (error) {
    return sendJson(response, 400, { error: error instanceof SyntaxError ? "Invalid JSON request." : error.message });
  }
}

async function serveStatic(pathname, response) {
  let requestedPath;
  try { requestedPath = decodeURIComponent(pathname === "/" ? "/index.html" : pathname); }
  catch { response.writeHead(400).end("Invalid URL"); return; }
  const filePath = path.resolve(root, `.${requestedPath}`);
  if (!filePath.startsWith(`${root}${path.sep}`)) { response.writeHead(403).end("Forbidden"); return; }
  try {
    const content = await fs.readFile(filePath);
    response.writeHead(200, { "Content-Type": mimeTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream" });
    response.end(content);
  } catch { response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Page not found"); }
}

http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);
  if (request.method === "GET" && url.pathname === "/api/health") return sendJson(response, 200, { status: "ok", service: "XYZ Store API" });
  if (request.method === "GET" && url.pathname === "/api/orders") {
    const orders = await readOrders();
    return sendJson(response, 200, orders.map(({ id, createdAt, total, status }) => ({ id, createdAt, total, status })));
  }
  if (request.method === "POST" && url.pathname === "/api/orders") return handleOrder(request, response);
  if (request.method !== "GET" && request.method !== "HEAD") return sendJson(response, 405, { error: "Method not allowed." });
  return serveStatic(url.pathname, response);
}).listen(port, () => console.log(`XYZ Store is running at http://localhost:${port}`));
