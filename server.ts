import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Mock Dataset Simulation
  let alerts = [
    { id: "AL-001", source: "Firewall", type: "Port Scan", severity: "Medium", timestamp: "2024-03-06 08:15:00", description: "Multiple connection attempts from 192.168.1.50 to various ports.", status: "New", affectedSystem: "Internal Web Server" },
    { id: "AL-002", source: "IDS", type: "SQL Injection", severity: "High", timestamp: "2024-03-06 09:30:22", description: "Suspicious SQL syntax detected in HTTP request to /api/login.", status: "New", affectedSystem: "Customer Database" },
    { id: "AL-003", source: "Antivirus", type: "Malware Detected", severity: "Critical", timestamp: "2024-03-06 10:05:15", description: "Trojan.Generic detected on user workstation WK-992.", status: "New", affectedSystem: "WK-992 (User: J. Doe)" },
    { id: "AL-004", source: "SIEM", type: "Brute Force", severity: "High", timestamp: "2024-03-06 11:45:00", description: "15 failed login attempts for user 'admin' within 60 seconds.", status: "New", affectedSystem: "Active Directory" },
    { id: "AL-005", source: "Firewall", type: "Outbound Connection", severity: "Low", timestamp: "2024-03-06 12:20:10", description: "Unusual outbound traffic to known malicious IP 45.33.22.11.", status: "New", affectedSystem: "Finance Server" },
    { id: "AL-006", source: "IDS", type: "XSS Attempt", severity: "Medium", timestamp: "2024-03-06 13:10:45", description: "Cross-site scripting payload detected in search query parameter.", status: "New", affectedSystem: "Public Website" },
    { id: "AL-007", source: "Antivirus", type: "PUP Detected", severity: "Low", timestamp: "2024-03-06 14:00:00", description: "Potentially Unwanted Program (Adware) detected on WK-105.", status: "New", affectedSystem: "WK-105 (User: S. Smith)" },
    { id: "AL-008", source: "SIEM", type: "Privilege Escalation", severity: "Critical", timestamp: "2024-03-06 15:30:00", description: "User 'guest' successfully executed sudo command.", status: "New", affectedSystem: "Linux App Server" },
  ];

  let phishingEmails = [
    {
      id: "PH-001",
      subject: "Urgent: Your Account Password Has Expired",
      sender: "security@micros0ft-support.com",
      recipient: "ceo@company.com",
      timestamp: "2024-03-06 07:45:00",
      headers: "Return-Path: <security@micros0ft-support.com>\nReceived: from mail.micros0ft-support.com (45.12.33.44)\nAuthentication-Results: spf=fail smtp.mailfrom=micros0ft-support.com",
      body: "Dear User,\n\nYour password expires in 2 hours. Please click the link below to verify your identity and keep your current password.\n\nhttp://verify-microsoft-login.cc/update\n\nRegards,\nIT Security Team",
      indicators: ["Spoofed Domain (micros0ft)", "Malicious URL", "SPF Failure"]
    },
    {
      id: "PH-002",
      subject: "Invoice #INV-99283 - Action Required",
      sender: "billing@global-logistics.net",
      recipient: "accounts.payable@company.com",
      timestamp: "2024-03-06 10:12:00",
      headers: "Return-Path: <billing@global-logistics.net>\nReceived: from smtp.attacker-server.xyz (185.22.11.5)\nSubject: Invoice #INV-99283",
      body: "Please find the attached invoice for last month's shipping services. Payment is due within 24 hours to avoid service interruption.\n\nAttachment: Invoice_99283.zip",
      indicators: ["Suspicious Attachment (.zip)", "Urgent Language", "Unknown Sender"]
    },
    {
      id: "PH-003",
      subject: "New Message from HR: Employee Benefits Update",
      sender: "hr-portal@company-benefits.org",
      recipient: "all-employees@company.com",
      timestamp: "2024-03-06 13:45:00",
      headers: "Return-Path: <hr-portal@company-benefits.org>\nReceived: from relay.benefits-provider.com (99.88.77.66)",
      body: "Hello Team,\n\nWe have updated the employee benefits package for 2024. Please review the changes on our portal:\n\nhttps://portal-company-hr.net/login\n\nThank you,\nHR Department",
      indicators: ["Look-alike Domain", "Credential Harvesting Link"]
    },
    {
      id: "PH-004",
      subject: "System Alert: Unauthorized Login Detected",
      sender: "no-reply@it-alerts.com",
      recipient: "admin@company.com",
      timestamp: "2024-03-06 16:20:00",
      headers: "Return-Path: <no-reply@it-alerts.com>\nReceived: from mail.it-alerts.com (103.44.55.66)",
      body: "An unauthorized login was detected from IP 190.22.33.44 (Russia). If this was not you, please secure your account immediately.\n\nhttps://it-alerts.com/secure-account",
      indicators: ["Suspicious IP", "External Link"]
    }
  ];

  let tickets = [];

  // API Routes
  app.get("/api/alerts", (req, res) => {
    res.json(alerts);
  });

  app.post("/api/alerts/classify", (req, res) => {
    const { alertId, classification, notes } = req.body;
    const alert = alerts.find(a => a.id === alertId);
    if (alert) {
      alert.status = "Classified";
      // In a real app, we'd save the classification and notes
      res.json({ success: true, alert });
    } else {
      res.status(404).json({ error: "Alert not found" });
    }
  });

  app.get("/api/phishing", (req, res) => {
    res.json(phishingEmails);
  });

  app.post("/api/tickets", (req, res) => {
    const ticket = {
      ...req.body,
      id: `TIC-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: "Open"
    };
    tickets.push(ticket);
    res.json(ticket);
  });

  app.get("/api/tickets", (req, res) => {
    res.json(tickets);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
