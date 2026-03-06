import React, { useState, useEffect } from "react";
import { 
  Shield, 
  AlertTriangle, 
  Mail, 
  Ticket, 
  FileText, 
  LayoutDashboard, 
  Search, 
  Filter, 
  ChevronRight, 
  ExternalLink, 
  CheckCircle, 
  XCircle, 
  Info,
  ArrowUpRight,
  Activity,
  Lock,
  Eye,
  Image as ImageIcon
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { SecurityAlert, PhishingEmail, IncidentTicket, Classification } from "./types";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function App() {
  const [activeTab, setActiveTab] = useState<"overview" | "alerts" | "phishing" | "tickets" | "reports">("overview");
  const [alerts, setAlerts] = useState<SecurityAlert[]>([]);
  const [phishingEmails, setPhishingEmails] = useState<PhishingEmail[]>([]);
  const [tickets, setTickets] = useState<IncidentTicket[]>([]);
  const [selectedAlert, setSelectedAlert] = useState<SecurityAlert | null>(null);
  const [selectedEmail, setSelectedEmail] = useState<PhishingEmail | null>(null);
  const [isClassifying, setIsClassifying] = useState(false);
  const [classificationNotes, setClassificationNotes] = useState("");
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

  useEffect(() => {
    fetchAlerts();
    fetchPhishing();
    fetchTickets();
  }, []);

  const fetchAlerts = async () => {
    const res = await fetch("/api/alerts");
    const data = await res.json();
    setAlerts(data);
  };

  const fetchPhishing = async () => {
    const res = await fetch("/api/phishing");
    const data = await res.json();
    setPhishingEmails(data);
  };

  const fetchTickets = async () => {
    const res = await fetch("/api/tickets");
    const data = await res.json();
    setTickets(data);
  };

  const handleClassify = async (classification: Classification) => {
    if (!selectedAlert) return;
    
    setIsClassifying(true);
    await fetch("/api/alerts/classify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ alertId: selectedAlert.id, classification, notes: classificationNotes })
    });

    if (classification === "True Positive") {
      await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          alertId: selectedAlert.id,
          title: `Incident: ${selectedAlert.type} on ${selectedAlert.affectedSystem}`,
          description: selectedAlert.description,
          severity: selectedAlert.severity,
          affectedUserSystem: selectedAlert.affectedSystem,
          analystNotes: classificationNotes,
          status: "Open"
        })
      });
      fetchTickets();
    }

    setIsClassifying(false);
    setSelectedAlert(null);
    setClassificationNotes("");
    fetchAlerts();
  };

  const generateSocImage = async () => {
    setIsGeneratingImage(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-image",
        contents: [{ parts: [{ text: "A futuristic high-tech Security Operations Center (SOC) dashboard with glowing maps, data visualizations, and cybersecurity threat alerts on large screens in a dark room." }] }],
      });
      
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          setGeneratedImageUrl(`data:image/png;base64,${part.inlineData.data}`);
          break;
        }
      }
    } catch (error) {
      console.error("Image generation failed", error);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "Critical": return "text-red-500 bg-red-500/10 border-red-500/20";
      case "High": return "text-orange-500 bg-orange-500/10 border-orange-500/20";
      case "Medium": return "text-yellow-500 bg-yellow-500/10 border-yellow-500/20";
      case "Low": return "text-blue-500 bg-blue-500/10 border-blue-500/20";
      default: return "text-gray-500 bg-gray-500/10 border-gray-500/20";
    }
  };

  return (
    <div className="flex h-screen bg-[#0A0A0B] text-gray-300 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/5 bg-[#0F0F12] flex flex-col">
        <div className="p-6 flex items-center gap-3 border-b border-white/5">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
            <Shield className="text-black w-5 h-5" />
          </div>
          <span className="font-bold text-white tracking-tight">SOC Sentinel</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <SidebarItem 
            icon={<LayoutDashboard size={18} />} 
            label="Overview" 
            active={activeTab === "overview"} 
            onClick={() => setActiveTab("overview")} 
          />
          <SidebarItem 
            icon={<AlertTriangle size={18} />} 
            label="Alert Monitoring" 
            active={activeTab === "alerts"} 
            onClick={() => setActiveTab("alerts")} 
          />
          <SidebarItem 
            icon={<Mail size={18} />} 
            label="Phishing Lab" 
            active={activeTab === "phishing"} 
            onClick={() => setActiveTab("phishing")} 
          />
          <SidebarItem 
            icon={<Ticket size={18} />} 
            label="Incident Tickets" 
            active={activeTab === "tickets"} 
            onClick={() => setActiveTab("tickets")} 
          />
          <SidebarItem 
            icon={<FileText size={18} />} 
            label="Escalation Reports" 
            active={activeTab === "reports"} 
            onClick={() => setActiveTab("reports")} 
          />
        </nav>

        <div className="p-4 border-t border-white/5">
          <div className="bg-white/5 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Activity size={14} className="text-emerald-500" />
              <span className="text-xs font-medium text-white">System Status</span>
            </div>
            <div className="h-1 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 w-3/4"></div>
            </div>
            <p className="text-[10px] mt-2 text-gray-500 uppercase tracking-widest">Analyst: Tier 1 Intern</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 border-b border-white/5 bg-[#0F0F12]/50 backdrop-blur-md flex items-center justify-between px-8">
          <h2 className="text-lg font-semibold text-white capitalize">{activeTab.replace("-", " ")}</h2>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
              <input 
                type="text" 
                placeholder="Search logs, IPs, hashes..." 
                className="bg-white/5 border border-white/10 rounded-full py-1.5 pl-10 pr-4 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors w-64"
              />
            </div>
            <button className="p-2 hover:bg-white/5 rounded-full transition-colors">
              <Filter size={18} />
            </button>
          </div>
        </header>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <AnimatePresence mode="wait">
            {activeTab === "overview" && (
              <motion.div 
                key="overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <StatCard title="Total Alerts" value={alerts.length} trend="+12%" icon={<AlertTriangle className="text-orange-500" />} />
                  <StatCard title="Open Tickets" value={tickets.filter(t => t.status === "Open").length} trend="-5%" icon={<Ticket className="text-blue-500" />} />
                  <StatCard title="Phishing Detected" value={phishingEmails.length} trend="+2%" icon={<Mail className="text-purple-500" />} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="bg-[#0F0F12] border border-white/5 rounded-2xl p-6">
                    <h3 className="text-white font-medium mb-4 flex items-center gap-2">
                      <Lock size={18} className="text-emerald-500" />
                      Project Overview
                    </h3>
                    <div className="prose prose-invert prose-sm max-w-none text-gray-400 space-y-4">
                      <p>
                        This system simulates a <strong>Tier 1 Security Operations Center (SOC)</strong> environment. 
                        As a Tier 1 Analyst, your primary responsibility is to monitor incoming security alerts, 
                        triage them to identify real threats vs. false positives, and investigate suspicious emails.
                      </p>
                      <ul className="list-disc pl-4 space-y-2">
                        <li><strong>Triage:</strong> Reviewing logs from Firewall, IDS, and Antivirus.</li>
                        <li><strong>Analysis:</strong> Investigating phishing headers and malicious indicators.</li>
                        <li><strong>Ticketing:</strong> Documenting findings and escalating critical incidents.</li>
                      </ul>
                    </div>
                  </div>

                  <div className="bg-[#0F0F12] border border-white/5 rounded-2xl p-6 flex flex-col">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-white font-medium flex items-center gap-2">
                        <ImageIcon size={18} className="text-emerald-500" />
                        SOC Visualization
                      </h3>
                      <button 
                        onClick={generateSocImage}
                        disabled={isGeneratingImage}
                        className="text-xs bg-emerald-500 hover:bg-emerald-600 text-black px-3 py-1.5 rounded-lg font-bold transition-colors flex items-center gap-2 disabled:opacity-50"
                      >
                        {isGeneratingImage ? "Generating..." : "Generate SOC View"}
                      </button>
                    </div>
                    <div className="flex-1 bg-white/5 rounded-xl border border-dashed border-white/10 flex items-center justify-center overflow-hidden relative min-h-[200px]">
                      {generatedImageUrl ? (
                        <img src={generatedImageUrl} alt="SOC Dashboard" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="text-center p-6">
                          <ImageIcon size={48} className="mx-auto mb-4 text-white/10" />
                          <p className="text-sm text-gray-500">Click generate to see a visual representation of a modern SOC dashboard.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-[#0F0F12] border border-white/5 rounded-2xl p-6">
                  <h3 className="text-white font-medium mb-6">System Architecture</h3>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <ArchNode title="Log Sources" items={["Firewall", "IDS", "AV", "Email"]} color="bg-blue-500" />
                    <div className="flex items-center justify-center"><ChevronRight className="text-gray-700" /></div>
                    <ArchNode title="SIEM Processing" items={["Normalization", "Correlation", "Alerting"]} color="bg-emerald-500" />
                    <div className="flex items-center justify-center"><ChevronRight className="text-gray-700" /></div>
                    <ArchNode title="Analyst Triage" items={["Classification", "Investigation"]} color="bg-orange-500" />
                    <div className="flex items-center justify-center"><ChevronRight className="text-gray-700" /></div>
                    <ArchNode title="Incident Response" items={["Ticketing", "Escalation"]} color="bg-red-500" />
                  </div>
                </div>

                <div className="bg-[#0F0F12] border border-white/5 rounded-2xl p-6">
                  <h3 className="text-white font-medium mb-6">Future Improvements</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <h4 className="text-emerald-500 text-xs font-bold uppercase">AI & Automation</h4>
                      <ul className="text-xs text-gray-500 space-y-1 list-disc pl-4">
                        <li>Machine learning for automated alert classification.</li>
                        <li>Automated phishing detection using NLP on email bodies.</li>
                        <li>Integration with threat intelligence feeds (e.g., VirusTotal).</li>
                      </ul>
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-blue-500 text-xs font-bold uppercase">System Integration</h4>
                      <ul className="text-xs text-gray-500 space-y-1 list-disc pl-4">
                        <li>Full SIEM integration (Elasticsearch/Splunk).</li>
                        <li>Real-time SOAR (Security Orchestration, Automation, and Response) playbooks.</li>
                        <li>Interactive SOC dashboard with live network mapping.</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "alerts" && (
              <motion.div 
                key="alerts"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full"
              >
                <div className="lg:col-span-2 space-y-4">
                  <div className="bg-[#0F0F12] border border-white/5 rounded-2xl overflow-hidden">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-white/5 text-gray-400 uppercase text-[10px] tracking-widest">
                        <tr>
                          <th className="px-6 py-4 font-medium">ID</th>
                          <th className="px-6 py-4 font-medium">Type</th>
                          <th className="px-6 py-4 font-medium">Severity</th>
                          <th className="px-6 py-4 font-medium">Source</th>
                          <th className="px-6 py-4 font-medium">Status</th>
                          <th className="px-6 py-4 font-medium"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {alerts.map((alert) => (
                          <tr 
                            key={alert.id} 
                            className={`hover:bg-white/5 transition-colors cursor-pointer ${selectedAlert?.id === alert.id ? 'bg-emerald-500/5' : ''}`}
                            onClick={() => setSelectedAlert(alert)}
                          >
                            <td className="px-6 py-4 font-mono text-xs text-gray-500">{alert.id}</td>
                            <td className="px-6 py-4 font-medium text-white">{alert.type}</td>
                            <td className="px-6 py-4">
                              <span className={`px-2 py-1 rounded-md text-[10px] font-bold border ${getSeverityColor(alert.severity)}`}>
                                {alert.severity}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-gray-400">{alert.source}</td>
                            <td className="px-6 py-4">
                              <span className={`flex items-center gap-1.5 ${alert.status === 'New' ? 'text-emerald-500' : 'text-gray-500'}`}>
                                <div className={`w-1.5 h-1.5 rounded-full ${alert.status === 'New' ? 'bg-emerald-500 animate-pulse' : 'bg-gray-500'}`}></div>
                                {alert.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <ChevronRight size={16} className="text-gray-700" />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="space-y-6">
                  {selectedAlert ? (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-[#0F0F12] border border-white/5 rounded-2xl p-6 sticky top-0"
                    >
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-white font-semibold">Alert Details</h3>
                        <button onClick={() => setSelectedAlert(null)} className="text-gray-500 hover:text-white">
                          <XCircle size={20} />
                        </button>
                      </div>

                      <div className="space-y-6">
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-gray-500 block mb-1">Description</label>
                          <p className="text-sm text-gray-300 leading-relaxed">{selectedAlert.description}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-[10px] uppercase tracking-widest text-gray-500 block mb-1">Affected System</label>
                            <p className="text-sm text-white font-medium">{selectedAlert.affectedSystem}</p>
                          </div>
                          <div>
                            <label className="text-[10px] uppercase tracking-widest text-gray-500 block mb-1">Timestamp</label>
                            <p className="text-sm text-white font-medium">{selectedAlert.timestamp}</p>
                          </div>
                        </div>

                        <div className="pt-6 border-t border-white/5">
                          <label className="text-[10px] uppercase tracking-widest text-gray-500 block mb-3">Analyst Triage</label>
                          <textarea 
                            value={classificationNotes}
                            onChange={(e) => setClassificationNotes(e.target.value)}
                            placeholder="Enter investigation notes..."
                            className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm focus:outline-none focus:border-emerald-500/50 min-h-[100px] mb-4"
                          />
                          <div className="grid grid-cols-1 gap-2">
                            <button 
                              onClick={() => handleClassify("True Positive")}
                              className="w-full py-2 bg-red-500/10 text-red-500 border border-red-500/20 rounded-lg text-xs font-bold hover:bg-red-500 hover:text-white transition-all flex items-center justify-center gap-2"
                            >
                              <CheckCircle size={14} /> True Positive (Escalate)
                            </button>
                            <button 
                              onClick={() => handleClassify("False Positive")}
                              className="w-full py-2 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded-lg text-xs font-bold hover:bg-emerald-500 hover:text-white transition-all flex items-center justify-center gap-2"
                            >
                              <XCircle size={14} /> False Positive (Close)
                            </button>
                            <button 
                              onClick={() => handleClassify("Benign / Informational")}
                              className="w-full py-2 bg-blue-500/10 text-blue-500 border border-blue-500/20 rounded-lg text-xs font-bold hover:bg-blue-500 hover:text-white transition-all flex items-center justify-center gap-2"
                            >
                              <Info size={14} /> Benign / Informational
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="bg-[#0F0F12] border border-white/5 border-dashed rounded-2xl p-12 text-center flex flex-col items-center justify-center h-full">
                      <Eye size={48} className="text-white/5 mb-4" />
                      <p className="text-gray-500 text-sm">Select an alert from the list to begin triage and investigation.</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === "phishing" && (
              <motion.div 
                key="phishing"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full"
              >
                <div className="lg:col-span-1 space-y-4">
                  <h3 className="text-white font-medium mb-4">Suspicious Emails</h3>
                  {phishingEmails.map(email => (
                    <div 
                      key={email.id}
                      onClick={() => setSelectedEmail(email)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all ${selectedEmail?.id === email.id ? 'bg-emerald-500/5 border-emerald-500/30' : 'bg-[#0F0F12] border-white/5 hover:border-white/20'}`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-mono text-gray-500">{email.id}</span>
                        <span className="text-[10px] text-gray-500">{email.timestamp}</span>
                      </div>
                      <h4 className="text-white font-medium text-sm truncate mb-1">{email.subject}</h4>
                      <p className="text-xs text-gray-500 truncate">From: {email.sender}</p>
                    </div>
                  ))}
                </div>

                <div className="lg:col-span-2">
                  {selectedEmail ? (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-[#0F0F12] border border-white/5 rounded-2xl overflow-hidden flex flex-col h-full"
                    >
                      <div className="p-6 border-b border-white/5 bg-white/5">
                        <h3 className="text-white font-semibold text-lg mb-2">{selectedEmail.subject}</h3>
                        <div className="flex flex-wrap gap-4 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="text-gray-500">From:</span>
                            <span className="text-emerald-400 font-mono">{selectedEmail.sender}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-gray-500">To:</span>
                            <span className="text-white">{selectedEmail.recipient}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex-1 overflow-y-auto p-6 space-y-8">
                        <div>
                          <h4 className="text-[10px] uppercase tracking-widest text-gray-500 mb-3 flex items-center gap-2">
                            <FileText size={12} /> Email Headers
                          </h4>
                          <pre className="bg-black/50 p-4 rounded-xl text-[11px] font-mono text-gray-400 overflow-x-auto border border-white/5">
                            {selectedEmail.headers}
                          </pre>
                        </div>

                        <div>
                          <h4 className="text-[10px] uppercase tracking-widest text-gray-500 mb-3 flex items-center gap-2">
                            <Mail size={12} /> Email Body
                          </h4>
                          <div className="bg-white/5 p-6 rounded-xl text-sm text-gray-300 leading-relaxed whitespace-pre-wrap border border-white/5">
                            {selectedEmail.body}
                          </div>
                        </div>

                        <div>
                          <h4 className="text-[10px] uppercase tracking-widest text-gray-500 mb-3 flex items-center gap-2">
                            <AlertTriangle size={12} className="text-orange-500" /> Malicious Indicators (IOCs)
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {selectedEmail.indicators.map((indicator, idx) => (
                              <span key={idx} className="px-3 py-1.5 bg-orange-500/10 border border-orange-500/20 text-orange-500 rounded-lg text-xs font-medium">
                                {indicator}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="p-6 border-t border-white/5 bg-white/5 flex justify-end gap-3">
                        <button className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl text-sm font-medium transition-colors">
                          Mark as Safe
                        </button>
                        <button className="px-4 py-2 bg-red-500 hover:bg-red-600 text-black rounded-xl text-sm font-bold transition-colors flex items-center gap-2">
                          <Shield size={16} /> Block & Report Phishing
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="bg-[#0F0F12] border border-white/5 border-dashed rounded-2xl p-12 text-center flex flex-col items-center justify-center h-full">
                      <Mail size={48} className="text-white/5 mb-4" />
                      <p className="text-gray-500 text-sm">Select an email to perform header analysis and indicator extraction.</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === "tickets" && (
              <motion.div 
                key="tickets"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex gap-2">
                    <button className="px-4 py-2 bg-emerald-500 text-black rounded-xl text-sm font-bold">All Tickets</button>
                    <button className="px-4 py-2 bg-white/5 text-gray-400 hover:text-white rounded-xl text-sm font-medium">Open</button>
                    <button className="px-4 py-2 bg-white/5 text-gray-400 hover:text-white rounded-xl text-sm font-medium">Escalated</button>
                  </div>
                  <button className="px-4 py-2 bg-white/5 border border-white/10 text-white rounded-xl text-sm font-medium flex items-center gap-2">
                    <ArrowUpRight size={16} /> Export CSV
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {tickets.length > 0 ? tickets.map(ticket => (
                    <div key={ticket.id} className="bg-[#0F0F12] border border-white/5 rounded-2xl p-6 hover:border-emerald-500/30 transition-all group">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-[10px] font-mono text-gray-500">{ticket.id}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${ticket.status === 'Open' ? 'bg-blue-500/10 text-blue-500' : 'bg-orange-500/10 text-orange-500'}`}>
                          {ticket.status}
                        </span>
                      </div>
                      <h4 className="text-white font-semibold mb-2 group-hover:text-emerald-400 transition-colors">{ticket.title}</h4>
                      <p className="text-xs text-gray-500 line-clamp-2 mb-4">{ticket.description}</p>
                      
                      <div className="flex items-center justify-between pt-4 border-t border-white/5">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center text-[10px] text-emerald-500 font-bold">T1</div>
                          <span className="text-[10px] text-gray-400">Analyst: Intern</span>
                        </div>
                        <span className="text-[10px] text-gray-500">{new Date(ticket.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  )) : (
                    <div className="col-span-full py-20 text-center">
                      <Ticket size={48} className="mx-auto mb-4 text-white/5" />
                      <p className="text-gray-500">No incident tickets generated yet. Triage alerts to create tickets.</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === "reports" && (
              <motion.div 
                key="reports"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-4xl mx-auto space-y-8"
              >
                <div className="bg-[#0F0F12] border border-white/5 rounded-2xl p-8">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h3 className="text-xl font-bold text-white mb-1">Escalation Report Template</h3>
                      <p className="text-sm text-gray-500">Standard format for Tier 1 to Tier 2 handovers.</p>
                    </div>
                    <button className="px-6 py-2 bg-emerald-500 text-black rounded-xl font-bold text-sm">Download PDF</button>
                  </div>

                  <div className="space-y-8">
                    <ReportSection title="1. Incident Summary" content="Brief description of the detected threat, affected systems, and initial impact assessment." />
                    <ReportSection title="2. Evidence & Logs" content="Raw log snippets from SIEM/Firewall/IDS that confirm the malicious activity." />
                    <ReportSection title="3. Indicators of Compromise (IOCs)" content="List of IPs, domains, file hashes, or email addresses associated with the threat." />
                    <ReportSection title="4. Risk Level & Recommended Actions" content="Analyst's assessment of risk (Low/Med/High) and suggested next steps for Tier 2." />
                  </div>
                </div>

                <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-6">
                  <h4 className="text-emerald-500 font-bold text-sm mb-2 flex items-center gap-2">
                    <Info size={16} /> Analyst Tip
                  </h4>
                  <p className="text-xs text-emerald-500/80 leading-relaxed">
                    When escalating to Tier 2, always include the "Why". Why do you believe this is a True Positive? 
                    What specific indicator made you rule out a False Positive? Clear documentation reduces MTTR (Mean Time To Resolution).
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function SidebarItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${active ? 'bg-emerald-500 text-black' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
    >
      {icon}
      {label}
    </button>
  );
}

function StatCard({ title, value, trend, icon }: { title: string, value: number | string, trend: string, icon: React.ReactNode }) {
  return (
    <div className="bg-[#0F0F12] border border-white/5 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="p-2 bg-white/5 rounded-lg">{icon}</div>
        <span className={`text-[10px] font-bold ${trend.startsWith('+') ? 'text-emerald-500' : 'text-red-500'}`}>{trend}</span>
      </div>
      <h4 className="text-gray-500 text-xs font-medium uppercase tracking-widest mb-1">{title}</h4>
      <p className="text-2xl font-bold text-white">{value}</p>
    </div>
  );
}

function ArchNode({ title, items, color }: { title: string, items: string[], color: string }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex-1">
      <div className={`w-2 h-2 rounded-full ${color} mb-3`}></div>
      <h4 className="text-white text-xs font-bold mb-2">{title}</h4>
      <ul className="space-y-1">
        {items.map((item, i) => (
          <li key={i} className="text-[10px] text-gray-500 flex items-center gap-1.5">
            <div className="w-1 h-1 rounded-full bg-gray-700"></div>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ReportSection({ title, content }: { title: string, content: string }) {
  return (
    <div className="space-y-2">
      <h4 className="text-white font-medium text-sm">{title}</h4>
      <div className="p-4 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-500 italic">
        {content}
      </div>
    </div>
  );
}
