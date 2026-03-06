export interface SecurityAlert {
  id: string;
  source: string;
  type: string;
  severity: "Low" | "Medium" | "High" | "Critical";
  timestamp: string;
  description: string;
  status: string;
  affectedSystem: string;
}

export interface PhishingEmail {
  id: string;
  subject: string;
  sender: string;
  recipient: string;
  timestamp: string;
  headers: string;
  body: string;
  indicators: string[];
}

export interface IncidentTicket {
  id: string;
  alertId?: string;
  title: string;
  description: string;
  severity: string;
  affectedUserSystem: string;
  analystNotes: string;
  status: "Open" | "In Progress" | "Resolved" | "Escalated";
  createdAt: string;
}

export type Classification = "True Positive" | "False Positive" | "Benign / Informational";
