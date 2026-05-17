import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";
import os from "os";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const DB_PATH = path.join(process.cwd(), "db.json");

// Ensure db.json exists with initial structure
if (!fs.existsSync(DB_PATH)) {
  fs.writeFileSync(DB_PATH, JSON.stringify({ 
    targets: [], 
    reports: [],
    users: [{
      id: "admin-1",
      username: "admin",
      password: "123",
      fullName: "المسؤول الافتراضي",
      role: "مدير نظام (Admin)",
      permissions: "Full Access",
      status: "active",
      createdAt: new Date().toISOString()
    }], 
    logs: [], 
    config: {} 
  }, null, 2));
}

function readDB() {
  try {
    const data = fs.readFileSync(DB_PATH, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading DB:", err);
    return { records: [], users: [], logs: [], config: {} };
  }
}

function writeDB(data: any) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Error writing DB:", err);
  }
}

app.use(express.json());

// API Routes for Targets
app.get("/api/targets", (req, res) => {
  const data = readDB();
  res.json(data.targets || []);
});

app.post("/api/targets", (req, res) => {
  const data = readDB();
  const { user: doneBy, ...targetData } = req.body;
  const newTarget = {
    ...targetData,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  };
  if (!data.targets) data.targets = [];
  data.targets.push(newTarget);
  
  // Log Activity
  const log = {
    id: Date.now().toString(),
    action: "CREATE_TARGET",
    details: `إضافة هدف جديد: ${newTarget.firstName} ${newTarget.lastName}`,
    user: doneBy || "Unknown",
    timestamp: new Date().toISOString(),
  };
  if (!data.logs) data.logs = [];
  data.logs.push(log);

  writeDB(data);
  res.status(201).json(newTarget);
});

app.put("/api/targets/:id", (req, res) => {
  const data = readDB();
  const { user: doneBy, ...updatePayload } = req.body;
  const index = data.targets.findIndex((r: any) => r.id === req.params.id);
  if (index !== -1) {
    data.targets[index] = { ...data.targets[index], ...updatePayload };
    
    // Log Activity
    const log = {
      id: Date.now().toString(),
      action: "UPDATE_TARGET",
      details: `تعديل هدف: ${data.targets[index].firstName} ${data.targets[index].lastName}`,
      user: doneBy || "Unknown",
      timestamp: new Date().toISOString(),
    };
    if (!data.logs) data.logs = [];
    data.logs.push(log);

    writeDB(data);
    res.json(data.targets[index]);
  } else {
    res.status(404).send("Target not found");
  }
});

app.delete("/api/targets/:id", (req, res) => {
  const data = readDB();
  const { user: doneBy } = req.body || {};
  const target = data.targets.find((r: any) => r.id === req.params.id);
  data.targets = data.targets.filter((r: any) => r.id !== req.params.id);
  
  // Log Activity
  if (target) {
    const log = {
      id: Date.now().toString(),
      action: "DELETE_TARGET",
      details: `حذف هدف: ${target.firstName} ${target.lastName}`,
      user: doneBy || "Unknown",
      timestamp: new Date().toISOString(),
    };
    if (!data.logs) data.logs = [];
    data.logs.push(log);
  }

  writeDB(data);
  res.status(204).send();
});

// API Routes for Reports
app.get("/api/reports", (req, res) => {
  const data = readDB();
  res.json(data.reports || []);
});

app.post("/api/reports", (req, res) => {
  const data = readDB();
  const newReport = {
    ...req.body,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  };
  if (!data.reports) data.reports = [];
  data.reports.push(newReport);
  writeDB(data);
  res.status(201).json(newReport);
});

app.delete("/api/reports/:id", (req, res) => {
  const data = readDB();
  data.reports = data.reports.filter((r: any) => r.id !== req.params.id);
  writeDB(data);
  res.status(204).send();
});

// User Management API
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;
  const data = readDB();
  const user = data.users.find((u: any) => u.username === username && u.password === password);
  
  if (user) {
    const { password, ...userWithoutPassword } = user;
    
    // Log Activity
    const log = {
      id: Date.now().toString(),
      action: "LOGIN",
      details: `تسجيل دخول المستخدم: ${user.fullName}`,
      user: user.username,
      timestamp: new Date().toISOString(),
    };
    if (!data.logs) data.logs = [];
    data.logs.push(log);
    writeDB(data);

    res.json({ success: true, user: userWithoutPassword });
  } else {
    res.status(401).json({ success: false, message: "بيانات الدخول غير صحيحة" });
  }
});

app.get("/api/users", (req, res) => {
  try {
    const data = readDB();
    res.json(data.users || []);
  } catch (error) {
    res.status(500).json({ error: "Server Error" });
  }
});

app.post("/api/users", (req, res) => {
  const data = readDB();
  const newUser = {
    ...req.body,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  };
  if (!data.users) data.users = [];
  data.users.push(newUser);
  
  // Log Activity
  const log = {
    id: Date.now().toString(),
    action: "CREATE_USER",
    details: `إنشاء مستخدم جديد: ${newUser.fullName} (${newUser.role})`,
    timestamp: new Date().toISOString(),
  };
  if (!data.logs) data.logs = [];
  data.logs.push(log);

  writeDB(data);
  res.status(201).json(newUser);
});

app.put("/api/users/:id", (req, res) => {
  const data = readDB();
  const index = data.users.findIndex((u: any) => u.id === req.params.id);
  if (index !== -1) {
    const oldUser = data.users[index];
    data.users[index] = { ...data.users[index], ...req.body };
    
    // Log Activity
    const log = {
      id: Date.now().toString(),
      action: "UPDATE_USER",
      details: `تحديث بيانات المستخدم: ${oldUser.fullName}`,
      timestamp: new Date().toISOString(),
    };
    if (!data.logs) data.logs = [];
    data.logs.push(log);

    writeDB(data);
    res.json(data.users[index]);
  } else {
    res.status(404).send("User not found");
  }
});

app.delete("/api/users/:id", (req, res) => {
  const data = readDB();
  const user = data.users.find((u: any) => u.id === req.params.id);
  data.users = data.users.filter((u: any) => u.id !== req.params.id);
  
  // Log Activity
  if (user) {
    const log = {
      id: Date.now().toString(),
      action: "DELETE_USER",
      details: `حذف المستخدم: ${user.fullName}`,
      timestamp: new Date().toISOString(),
    };
    if (!data.logs) data.logs = [];
    data.logs.push(log);
  }

  writeDB(data);
  res.status(204).send();
});

// Settings API
app.get("/api/config", (req, res) => {
  const data = readDB();
  res.json(data.config || {});
});

app.post("/api/config", (req, res) => {
  const data = readDB();
  data.config = { ...data.config, ...req.body };
  writeDB(data);
  res.json(data.config);
});

// Logs API
app.get("/api/logs", (req, res) => {
  const data = readDB();
  res.json(data.logs || []);
});

app.post("/api/logs", (req, res) => {
  const data = readDB();
  const newLog = {
    ...req.body,
    id: Date.now().toString(),
    timestamp: new Date().toISOString(),
  };
  if (!data.logs) data.logs = [];
  data.logs.push(newLog);
  writeDB(data);
  res.status(201).json(newLog);
});

async function startServer() {
  const appInstance = express();
  appInstance.use(express.json());
  appInstance.use(app); // Use the routes defined on 'app'

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    appInstance.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    appInstance.use(express.static(distPath));
    appInstance.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  appInstance.listen(PORT, "0.0.0.0", () => {
    console.log(`\n=================================================`);
    console.log(`   نظام تتبع قضايا المخدرات - السجل المركزي   `);
    console.log(`=================================================\n`);
    console.log(`تم تشغيل السيرفر بنجاح.`);
    console.log(`للدخول من هذا الجهاز: http://localhost:${PORT}`);
    
    // Get network interfaces
    const nets = os.networkInterfaces();
    console.log(`\nللدخول من أجهزة أخرى على الشبكة المحلية:`);
    for (const name of Object.keys(nets)) {
      for (const net of nets[name]!) {
        // Skip over non-IPv4 and internal (i.e. 127.0.0.1) addresses
        if (net.family === 'IPv4' && !net.internal) {
          console.log(` - http://${net.address}:${PORT}`);
        }
      }
    }
    console.log(`\n=================================================\n`);
  });
}

startServer();
