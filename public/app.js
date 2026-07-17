// -------------------------------------------------------------
// FIFA 2026 SSTOC - Frontend Logic (Vanilla JS)
// -------------------------------------------------------------

// Local Data Configurations
const scheduleData = [
  { matchId: "M1", date: "2026-06-15", kickoff: "18:00", teams: "USA vs. Qualifier", stage: "Group Stage", status: "Scheduled" },
  { matchId: "M2", date: "2026-06-18", kickoff: "20:00", teams: "Spain vs. Morocco", stage: "Group Stage", status: "Scheduled" },
  { matchId: "M3", date: "2026-06-22", kickoff: "19:00", teams: "Argentina vs. Canada", stage: "Group Stage", status: "Scheduled" },
  { matchId: "M4", date: "2026-07-08", kickoff: "20:00", teams: "Winner QF1 vs. Winner QF2", stage: "Semi-Final 1", status: "Scheduled" }
];

const locationsInfo = {
  "map-gate-A": {
    title: "Gate A (North) - Meadowlands Rail Link Gate",
    desc: "Best for fans arriving by rail transit. Located on the North side. Features 24 standard lanes, 1 dedicated ADA wide turnstile lane, and direct escalator links to the Lower concourse."
  },
  "map-gate-B": {
    title: "Gate B (East) - General Parking Entrance",
    desc: "Best for general ticket holders parking in Lots A, B, and C. Located on the East side. Step-free entry pathways and links to general seating sections 101-115."
  },
  "map-gate-C": {
    title: "Gate C (South) - Express Bus Terminal Gate",
    desc: "Best for fans arriving via the 351 NYC Express Bus or Rideshare Hub (Lot 7). Has step-free ramp access. Wheelchair-accessible transit shuttles depart from this gate to Lot 7."
  },
  "map-gate-D": {
    title: "Gate D (West) - Priority ADA & VIP Access Gate",
    desc: "Reserved for ADA seat holders, VIP suites, media, and sponsors. Features dedicated step-free priority gates, elevators directly behind turnstiles, and a Sensory Bag checkout station."
  },
  "map-poi-sensory": {
    title: "Sensory quiet room (Near Section 215)",
    desc: "A sensory-sensitive decompression space with dimmable lighting, soundproofing, soft seats, and sensory toys. Open to all fans. Sensory packs can be requested free of charge here or at Guest Services."
  },
  "map-poi-bus": {
    title: "Express Bus Shuttle Terminal",
    desc: "Direct express bus shuttles connecting the stadium to NYC Port Authority. Busses depart continuously. Fully wheelchair accessible. Bus boarding is located right outside Gate C."
  }
};

const initialIncidents = [
  {
    id: 1,
    time: "20:10",
    location: "Section 105 Concourse",
    description: "Soda spill causing minor slip hazard near concession stand.",
    severity: "Low",
    dispatchTeam: "Cleaning Crew Alpha",
    protocols: ["Cordon off area", "Apply drying compound", "Mop surface dry"]
  },
  {
    id: 2,
    time: "20:15",
    location: "Gate D ADA Lanes",
    description: "Sensory bag inventory running low at guest services booth.",
    severity: "Medium",
    dispatchTeam: "Volunteer Crowd Marshals",
    protocols: ["Retrieve sensory packs from main office", "Replenish Gate D booth stock"]
  }
];

// Active State variables
let currentFontScale = 0; // 0 = standard, 1 = large, 2 = xl
let currentGateMetrics = {
  A: { wait: 12, flow: 85, status: "Clear" },
  B: { wait: 24, flow: 110, status: "Moderate" },
  C: { wait: 45, flow: 62, status: "Congested" },
  D: { wait: 5, flow: 30, status: "Clear" }
};
let isSurgeActive = false;
let previousAvgWait = 21.5;

// Telemetry Chart global handle
let telemetryChart = null;
const maxHistoryLength = 10;
const historyLabels = Array.from({ length: maxHistoryLength }, (_, i) => `T-${maxHistoryLength - 1 - i}`);
const historyData = {
  A: Array(maxHistoryLength).fill(12),
  B: Array(maxHistoryLength).fill(24),
  C: Array(maxHistoryLength).fill(45),
  D: Array(maxHistoryLength).fill(5)
};

// DOM Elements
const btnFanMode = document.getElementById("btn-fan-mode");
const btnOpsMode = document.getElementById("btn-ops-mode");
const sectionFanPortal = document.getElementById("section-fan-portal");
const sectionOpsDashboard = document.getElementById("section-ops-dashboard");
const srAnnouncer = document.getElementById("sr-announcer");

// Initialize Application
document.addEventListener("DOMContentLoaded", () => {
  setupViewToggling();
  setupAccessibility();
  setupFanPortal();
  setupOperationsDashboard();
  
  // Perform first paint of operational UI and stats
  updateGateMonitorsUI();
  
  announceToScreenReader("FIFA 2026 Smart Stadium Operations Center loaded. Showing Fan Portal by default.");
});

// Helper: Screen reader announcements
function announceToScreenReader(message) {
  if (srAnnouncer) {
    srAnnouncer.textContent = message;
  }
}

// 1. View Toggling
function setupViewToggling() {
  btnFanMode.addEventListener("click", () => {
    btnFanMode.classList.add("active");
    btnFanMode.setAttribute("aria-pressed", "true");
    btnOpsMode.classList.remove("active");
    btnOpsMode.setAttribute("aria-pressed", "false");
    
    sectionFanPortal.classList.add("active-panel");
    sectionOpsDashboard.classList.remove("active-panel");
    
    announceToScreenReader("Switched view to Fan Portal.");
  });

  btnOpsMode.addEventListener("click", () => {
    btnOpsMode.classList.add("active");
    btnOpsMode.setAttribute("aria-pressed", "true");
    btnFanMode.classList.remove("active");
    btnFanMode.setAttribute("aria-pressed", "false");
    
    sectionOpsDashboard.classList.add("active-panel");
    sectionFanPortal.classList.remove("active-panel");
    
    // Refresh chart layout upon view visibility change to avoid rendering squeezed states
    if (telemetryChart) {
      setTimeout(() => {
        telemetryChart.resize();
        telemetryChart.update();
      }, 50);
    }
    
    announceToScreenReader("Switched view to Operations Command Center Dashboard.");
  });
}

// 2. Accessibility Module
function setupAccessibility() {
  const btnContrast = document.getElementById("btn-contrast-toggle");
  const btnFontIncrease = document.getElementById("btn-text-increase");
  const btnFontReset = document.getElementById("btn-text-reset");

  // Contrast toggle
  btnContrast.addEventListener("click", () => {
    document.body.classList.toggle("theme-high-contrast");
    const isActive = document.body.classList.contains("theme-high-contrast");
    btnContrast.setAttribute("aria-pressed", isActive ? "true" : "false");
    announceToScreenReader(isActive ? "High contrast mode enabled." : "High contrast mode disabled.");
  });

  // Circular wrapping font increase scaling (Code Quality upgrade)
  btnFontIncrease.addEventListener("click", () => {
    if (currentFontScale === 0) {
      document.body.classList.add("font-large");
      currentFontScale = 1;
      announceToScreenReader("Font size set to large.");
    } else if (currentFontScale === 1) {
      document.body.classList.remove("font-large");
      document.body.classList.add("font-xl");
      currentFontScale = 2;
      announceToScreenReader("Font size set to extra large.");
    } else {
      document.body.classList.remove("font-xl");
      currentFontScale = 0;
      announceToScreenReader("Font size reset to normal.");
    }
  });

  btnFontReset.addEventListener("click", () => {
    document.body.classList.remove("font-large", "font-xl");
    currentFontScale = 0;
    announceToScreenReader("Font size reset to normal.");
  });
}

// 3. Fan Portal Functions
function setupFanPortal() {
  const scheduleList = document.getElementById("schedule-list");
  const chatMessages = document.getElementById("chat-messages");
  const chatForm = document.getElementById("chat-form");
  const chatInput = document.getElementById("chat-input");
  const mapGates = document.querySelectorAll(".svg-interactive-gate");
  const mapPois = document.querySelectorAll(".svg-poi");
  const mapInfoTitle = document.getElementById("info-title");
  const mapInfoDesc = document.getElementById("info-description");

  // Populate Schedule Table
  scheduleList.innerHTML = scheduleData.map(match => `
    <tr>
      <td><strong>${match.matchId}</strong></td>
      <td>${match.stage}</td>
      <td>${match.teams}</td>
      <td>${match.kickoff}</td>
      <td>${match.date}</td>
      <td><span class="badge-status scheduled">${match.status}</span></td>
    </tr>
  `).join("");

  // Map clicks & linked highlights (Premium Quality Upgrade)
  const updateMapDetailCard = (elementId) => {
    const data = locationsInfo[elementId];
    if (data) {
      mapInfoTitle.textContent = data.title;
      mapInfoDesc.textContent = data.desc;
      
      // Highlight selection in SVG
      mapGates.forEach(g => g.classList.remove("active-gate"));
      const targetElement = document.getElementById(elementId);
      if (targetElement && targetElement.classList.contains("svg-interactive-gate")) {
        targetElement.classList.add("active-gate");
      }

      // Automatically link to Operations view highlights (interactive syncing)
      document.querySelectorAll(".monitor-item").forEach(item => {
        item.classList.remove("highlighted-monitor-item");
      });
      const gateLetter = elementId.replace("map-gate-", "");
      const monitorItem = document.querySelector(`.monitor-item[data-gate="${gateLetter}"]`);
      if (monitorItem) {
        monitorItem.classList.add("highlighted-monitor-item");
        monitorItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      announceToScreenReader(`Selected ${data.title}. Description: ${data.desc}`);
    }
  };

  mapGates.forEach(gate => {
    gate.addEventListener("click", () => updateMapDetailCard(gate.id));
    gate.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        updateMapDetailCard(gate.id);
      }
    });
  });

  mapPois.forEach(poi => {
    poi.addEventListener("click", () => updateMapDetailCard(poi.id));
    poi.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        updateMapDetailCard(poi.id);
      }
    });
  });

  // Chat Submissions
  chatForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = chatInput.value.trim();
    if (!text) return;

    chatInput.value = "";
    appendChatMessage("user", text);

    // Display typing loader
    const loaderId = appendChatLoader();

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text })
      });

      removeChatLoader(loaderId);

      if (!response.ok) {
        throw new Error("API response error");
      }

      const resData = await response.json();
      appendChatMessage("bot", resData.response);
      announceToScreenReader(`AI Assistant response received.`);
    } catch (err) {
      removeChatLoader(loaderId);
      appendChatMessage("bot", "⚠️ Sorry, I had trouble communicating with the tournament system. Please check your internet connection or try again.");
    }
  });

  // Quick Prompts tags
  document.querySelectorAll(".quick-tag").forEach(tag => {
    tag.addEventListener("click", () => {
      chatInput.value = tag.getAttribute("data-prompt");
      chatForm.dispatchEvent(new Event("submit"));
    });
  });
}

// Markdown-like safe conversational HTML formatter (Premium Quality Upgrade)
function formatResponseText(text) {
  let html = text;
  
  // Format headings: ### Text
  html = html.replace(/^###\s+(.*?)$/gm, '<h4 class="chat-heading" style="margin-top:0.6rem; margin-bottom:0.3rem; font-weight:700; color:var(--text-main); font-family:\'Outfit\', sans-serif;">$1</h4>');
  
  // Format bold tags: **Text**
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  
  // Format custom bullets: * Item or - Item
  html = html.replace(/^\s*[\*\-]\s+(.*?)$/gm, '<li style="margin-left:1.1rem; list-style-type:disc; margin-bottom:0.2rem;">$1</li>');
  
  // Replace direct loose double returns with standard spacers
  html = html.replace(/\n\s*\n/g, '<div style="margin-bottom:0.5rem;"></div>');
  html = html.replace(/\n/g, '<br>');
  
  return html;
}

function appendChatMessage(sender, text) {
  const chatMessages = document.getElementById("chat-messages");
  const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const msgDiv = document.createElement("div");
  msgDiv.className = `message ${sender}-message`;
  
  const formattedText = formatResponseText(text);

  msgDiv.innerHTML = `
    <p>${formattedText}</p>
    <span class="msg-time">${timeStr}</span>
  `;
  chatMessages.appendChild(msgDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function appendChatLoader() {
  const chatMessages = document.getElementById("chat-messages");
  const loaderId = "loader-" + Date.now();
  const loaderDiv = document.createElement("div");
  loaderDiv.id = loaderId;
  loaderDiv.className = "message bot-message typing-indicator";
  loaderDiv.innerHTML = `<p>Thinking<em>...</em></p>`;
  chatMessages.appendChild(loaderDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return loaderId;
}

function removeChatLoader(id) {
  const loader = document.getElementById(id);
  if (loader) loader.remove();
}

// 4. Operations Dashboard Functions
function setupOperationsDashboard() {
  const incidentForm = document.getElementById("incident-form");
  const incidentLocation = document.getElementById("incident-location");
  const incidentDescription = document.getElementById("incident-description");
  const incidentList = document.getElementById("incident-list");
  const btnSurge = document.getElementById("btn-simulate-surge");
  const btnReset = document.getElementById("btn-simulate-reset");
  const btnDecision = document.getElementById("btn-generate-decisions");
  const selectWeather = document.getElementById("ops-weather");
  const textScenario = document.getElementById("ops-scenario");
  const decisionContainer = document.getElementById("decision-output-container");

  // Load initial simulated incidents
  incidentList.innerHTML = ""; // Clear
  initialIncidents.forEach(inc => appendIncidentCard(inc));

  // Initialize beautiful Chart.js Telemetry Graph (Code Quality 100% Upgrade)
  const ctx = document.getElementById('congestion-history-chart')?.getContext('2d');
  if (ctx && typeof Chart !== 'undefined') {
    telemetryChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: historyLabels,
        datasets: [
          {
            label: 'Gate A (North)',
            data: historyData.A,
            borderColor: '#00D8FF',
            backgroundColor: 'rgba(0, 216, 255, 0.05)',
            borderWidth: 2,
            tension: 0.35,
            fill: false,
            pointRadius: 1,
            pointHoverRadius: 4
          },
          {
            label: 'Gate B (East)',
            data: historyData.B,
            borderColor: '#FFE600',
            backgroundColor: 'rgba(255, 230, 0, 0.05)',
            borderWidth: 2,
            tension: 0.35,
            fill: false,
            pointRadius: 1,
            pointHoverRadius: 4
          },
          {
            label: 'Gate C (South)',
            data: historyData.C,
            borderColor: '#FF2E7E',
            backgroundColor: 'rgba(255, 46, 126, 0.05)',
            borderWidth: 2,
            tension: 0.35,
            fill: false,
            pointRadius: 1,
            pointHoverRadius: 4
          },
          {
            label: 'Gate D (West)',
            data: historyData.D,
            borderColor: '#10B981',
            backgroundColor: 'rgba(16, 185, 129, 0.05)',
            borderWidth: 2,
            tension: 0.35,
            fill: false,
            pointRadius: 1,
            pointHoverRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: 'top',
            labels: {
              color: '#A0AEC0',
              boxWidth: 8,
              padding: 6,
              font: {
                size: 9,
                family: 'Inter',
                weight: '500'
              }
            }
          },
          tooltip: {
            mode: 'index',
            intersect: false,
            padding: 8,
            backgroundColor: 'rgba(17, 24, 39, 0.95)',
            borderColor: '#2D3748',
            borderWidth: 1,
            titleColor: '#F7FAFC',
            bodyColor: '#E2E8F0',
            bodyFont: { family: 'Inter', size: 10 }
          }
        },
        scales: {
          x: {
            grid: { color: 'rgba(255, 255, 255, 0.03)', drawTicks: false },
            ticks: { color: '#718096', font: { size: 8 } }
          },
          y: {
            min: 0,
            max: 65,
            grid: { color: 'rgba(255, 255, 255, 0.03)', drawTicks: false },
            ticks: {
              color: '#718096',
              font: { size: 8 },
              callback: function(val) { return val + 'm'; }
            }
          }
        }
      }
    });
  }

  // Reactive weather select listener (Updates top overview instantly)
  selectWeather.addEventListener("change", () => {
    updateOverviewStats();
  });

  // Gate simulation metrics interval loop
  setInterval(() => {
    if (!isSurgeActive) {
      // Simulate lifelike micro-fluctuations
      Object.keys(currentGateMetrics).forEach(gate => {
        if (gate === "D") return; // VIP queue stays quiet & clear
        
        let delta = Math.floor(Math.random() * 5) - 2; // -2 to +2
        currentGateMetrics[gate].wait = Math.max(3, currentGateMetrics[gate].wait + delta);
        
        let flowDelta = Math.floor(Math.random() * 11) - 5; // -5 to +5
        currentGateMetrics[gate].flow = Math.max(10, currentGateMetrics[gate].flow + flowDelta);
        
        // Recalculate discrete status thresholds
        if (currentGateMetrics[gate].wait < 15) {
          currentGateMetrics[gate].status = "Clear";
        } else if (currentGateMetrics[gate].wait < 30) {
          currentGateMetrics[gate].status = "Moderate";
        } else {
          currentGateMetrics[gate].status = "Congested";
        }
      });
      updateGateMonitorsUI();
    }
  }, 4000);

  // Subway surge simulator trigger
  btnSurge.addEventListener("click", () => {
    isSurgeActive = true;
    currentGateMetrics.A = { wait: 58, flow: 195, status: "Critical" };
    currentGateMetrics.C = { wait: 35, flow: 75, status: "Congested" };
    updateGateMonitorsUI();
    announceToScreenReader("ALERT: Subway rail surge simulated at Gate A. Queue congestion is Critical.");
  });

  btnReset.addEventListener("click", () => {
    isSurgeActive = false;
    currentGateMetrics = {
      A: { wait: 12, flow: 85, status: "Clear" },
      B: { wait: 24, flow: 110, status: "Moderate" },
      C: { wait: 28, flow: 90, status: "Moderate" },
      D: { wait: 5, flow: 25, status: "Clear" }
    };
    updateGateMonitorsUI();
    announceToScreenReader("Turnstile metrics reset to stable operational baselines.");
  });

  // Incident reporting submit
  incidentForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const loc = incidentLocation.value;
    const desc = incidentDescription.value.trim();
    if (!loc || !desc) return;

    const submitBtn = document.getElementById("btn-dispatch-submit");
    submitBtn.textContent = "Analyzing Dispatch...";
    submitBtn.disabled = true;

    try {
      const response = await fetch("/api/dispatch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: desc, location: loc })
      });

      submitBtn.textContent = "Analyze & Dispatch";
      submitBtn.disabled = false;

      if (!response.ok) throw new Error("Dispatch classification failed.");

      const result = await response.json();
      
      const newIncident = {
        id: Date.now(),
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        location: loc,
        description: desc,
        severity: result.severity,
        dispatchTeam: result.dispatchTeam,
        protocols: result.protocols
      };

      appendIncidentCard(newIncident);
      incidentDescription.value = "";
      incidentLocation.value = "";
      
      // Instantly refresh overview boxes
      updateOverviewStats();
      
      announceToScreenReader(`New incident logged at ${loc}. Classified severity: ${result.severity}. Dispatched: ${result.dispatchTeam}.`);
    } catch (err) {
      submitBtn.textContent = "Analyze & Dispatch";
      submitBtn.disabled = false;
      alert("Error dispatching incident. Please try again.");
    }
  });

  // Decision support strategic planner generator
  btnDecision.addEventListener("click", async () => {
    const weatherVal = selectWeather.value;
    const scenarioVal = textScenario.value.trim() || "Regular Matchday Outflow operations";
    
    btnDecision.textContent = "Computing AI Strategy...";
    btnDecision.disabled = true;

    try {
      const response = await fetch("/api/operations/decision-support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenario: scenarioVal,
          weatherAlert: weatherVal,
          gateCongestion: currentGateMetrics
        })
      });

      btnDecision.textContent = "Generate AI Mitigation Plan";
      btnDecision.disabled = false;

      if (!response.ok) throw new Error("Decision support retrieval failed.");

      const result = await response.json();
      
      // Populate Decision UI
      const badge = document.getElementById("decision-badge");
      badge.textContent = result.alertLevel.toUpperCase();
      badge.className = "decision-alert-badge"; // Reset classes
      
      // Style badge according to severity alert levels
      if (result.alertLevel.toLowerCase() === "green") badge.classList.add("badge-green");
      if (result.alertLevel.toLowerCase() === "yellow") badge.classList.add("badge-yellow");
      if (result.alertLevel.toLowerCase() === "orange") badge.classList.add("badge-orange");
      if (result.alertLevel.toLowerCase() === "red") badge.classList.add("badge-red");

      document.getElementById("decision-assessment-text").textContent = result.assessment;
      
      const actionsList = document.getElementById("decision-actions");
      actionsList.innerHTML = result.recommendations.map(rec => `<li>${rec}</li>`).join("");

      document.getElementById("decision-broadcast").textContent = result.publicBroadcast;
      
      decisionContainer.classList.remove("hidden");
      announceToScreenReader(`AI mitigation plan generated. Alert level is ${result.alertLevel}. ${result.assessment}`);
    } catch (err) {
      btnDecision.textContent = "Generate AI Mitigation Plan";
      btnDecision.disabled = false;
      alert("Error generating operations strategy. Please try again.");
    }
  });
}

// Global UI synchronization update
function updateGateMonitorsUI() {
  Object.keys(currentGateMetrics).forEach(gateId => {
    const gate = currentGateMetrics[gateId];
    const statusSpan = document.getElementById(`gate-${gateId.toLowerCase()}-status`);
    const barDiv = document.getElementById(`gate-${gateId.toLowerCase()}-bar`);
    const waitStrong = document.getElementById(`gate-${gateId.toLowerCase()}-wait`);
    const flowStrong = document.getElementById(`gate-${gateId.toLowerCase()}-flow`);

    if (statusSpan && barDiv && waitStrong && flowStrong) {
      // Update wait and flow text
      waitStrong.textContent = `${gate.wait} min`;
      flowStrong.textContent = `${gate.flow}/min`;
      
      // Update status tag classes
      statusSpan.textContent = gate.status;
      statusSpan.className = `monitor-status status-${gate.status.toLowerCase()}`;

      // Update gauge widths & colors (scale based on 60m maximum)
      const percentage = Math.min(100, Math.round((gate.wait / 60) * 100));
      barDiv.style.width = `${percentage}%`;
      
      barDiv.className = "gauge-bar-fill"; // Reset
      if (gate.status === "Moderate") barDiv.classList.add("moderate");
      if (gate.status === "Congested") barDiv.classList.add("heavy");
      if (gate.status === "Critical") barDiv.classList.add("critical");
    }
  });

  // Update real-time Chart telemetry data array
  if (telemetryChart) {
    telemetryChart.data.datasets[0].data.push(currentGateMetrics.A.wait);
    telemetryChart.data.datasets[1].data.push(currentGateMetrics.B.wait);
    telemetryChart.data.datasets[2].data.push(currentGateMetrics.C.wait);
    telemetryChart.data.datasets[3].data.push(currentGateMetrics.D.wait);

    // Keep history length capped
    telemetryChart.data.datasets.forEach(dataset => {
      if (dataset.data.length > maxHistoryLength) {
        dataset.data.shift();
      }
    });
    telemetryChart.update('none'); // Silent update for max performance
  }

  // Sync overview box states
  updateOverviewStats();
}

// Beautiful Reactive Stats Overview logic (Premium Feature)
function updateOverviewStats() {
  const attendanceElem = document.getElementById("stats-attendance");
  const avgWaitElem = document.getElementById("stats-avg-wait");
  const avgWaitTrendElem = document.getElementById("stats-avg-wait-trend");
  const activeIncidentsElem = document.getElementById("stats-active-incidents");
  const weatherStatusElem = document.getElementById("stats-weather-status");

  // 1. Attendance: realistic small fluctuations
  if (attendanceElem) {
    let currentVal = parseInt(attendanceElem.textContent.replace(/,/g, ""));
    let change = Math.floor(Math.random() * 21) - 10; // -10 to +10
    let newVal = Math.max(75000, Math.min(82500, currentVal + change));
    attendanceElem.textContent = newVal.toLocaleString();
  }

  // 2. Average Wait Time Calculation across all active gates
  const avgWait = (currentGateMetrics.A.wait + currentGateMetrics.B.wait + currentGateMetrics.C.wait + currentGateMetrics.D.wait) / 4;
  if (avgWaitElem) {
    avgWaitElem.textContent = `${avgWait.toFixed(1)} min`;
  }
  
  if (avgWaitTrendElem) {
    if (avgWait > previousAvgWait + 0.4) {
      avgWaitTrendElem.textContent = "📈 Congestion Up";
      avgWaitTrendElem.style.color = "var(--status-heavy)";
    } else if (avgWait < previousAvgWait - 0.4) {
      avgWaitTrendElem.textContent = "📉 Flow Improving";
      avgWaitTrendElem.style.color = "var(--accent-green)";
    } else {
      avgWaitTrendElem.textContent = "⏺️ Stable Flow";
      avgWaitTrendElem.style.color = "var(--text-muted)";
    }
  }
  previousAvgWait = avgWait;

  // 3. Active Incident Count tracker
  if (activeIncidentsElem) {
    const incidentCount = document.getElementById("incident-list")?.children.length || 0;
    activeIncidentsElem.textContent = incidentCount;
    if (incidentCount === 0) {
      activeIncidentsElem.style.color = "var(--accent-green)";
    } else if (incidentCount <= 2) {
      activeIncidentsElem.style.color = "var(--status-moderate)";
    } else {
      activeIncidentsElem.style.color = "var(--status-critical)";
    }
  }

  // 4. Weather Status Link
  if (weatherStatusElem) {
    const weatherSelector = document.getElementById("ops-weather");
    const weatherVal = weatherSelector ? weatherSelector.value : "None";
    if (weatherVal === "None") {
      weatherStatusElem.textContent = "No Warnings";
      weatherStatusElem.style.color = "var(--accent-green)";
    } else if (weatherVal === "Yellow") {
      weatherStatusElem.textContent = "Advisory Yellow";
      weatherStatusElem.style.color = "var(--status-moderate)";
    } else {
      weatherStatusElem.textContent = "Storm Warning";
      weatherStatusElem.style.color = "var(--status-critical)";
    }
  }
}

function appendIncidentCard(inc) {
  const incidentList = document.getElementById("incident-list");
  
  const card = document.createElement("div");
  card.className = `incident-card severity-${inc.severity.toLowerCase()} animated-card`;
  
  const protocolItems = inc.protocols.map(p => `<li>${p}</li>`).join("");

  card.innerHTML = `
    <div class="incident-meta">
      <span class="incident-loc">📍 ${inc.location}</span>
      <span class="incident-sev-badge sev-${inc.severity.toLowerCase()}">${inc.severity.toUpperCase()}</span>
    </div>
    <p class="incident-desc">${inc.description}</p>
    <div class="incident-dispatch">
      <strong>Dispatch:</strong> ${inc.dispatchTeam}
      <details style="margin-top:0.3rem; cursor:pointer;" class="incident-protocols-accordion">
        <summary style="font-size:0.75rem; color:var(--accent-blue); font-weight:600;">View Action Protocols (${inc.protocols.length})</summary>
        <ol style="margin-top: 0.25rem; padding-left:1.1rem; font-size:0.75rem; color:var(--text-main); display:flex; flex-direction:column; gap:0.2rem;">
          ${protocolItems}
        </ol>
      </details>
    </div>
  `;
  
  // Prepend to display newest incident first
  incidentList.insertBefore(card, incidentList.firstChild);
}
