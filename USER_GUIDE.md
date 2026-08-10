# Nana SOS: Tactical Emergency Dispatch Beacon & Personal Safety Console
## Comprehensive User Guide & Operations Manual (v3.14 Standard Protocol)

---

## 📋 Executive Overview & Core Philosophy

**Nana SOS** is an advanced, double-armored tactical distress beacon and personal safety operating environment designed for web, mobile, and desktop. Built with React, Vite, Tailwind CSS, Google Cloud Storage, and Firebase Firestore telemetry, Nana SOS provides fail-safe multi-vector distress dispatches, covert alert activation, real-time GPS tracking, encrypted document streaming, and tactical silent operations for emergency situations.

---

## 🚀 Quick Start & System Initialization

### 1. First Boot & Hardware Device Pairing
When launched for the first time, Nana SOS automatically provisions a cryptographically unique 16-character hardware **Device ID** stored securely in local browser memory.
- **WhatsApp Scan:** Automatically checks for active WhatsApp installation on mobile runtimes and warns if unavailable.
- **SMS Gateway Failsafe:** Ensures carrier network SMS fallback is ready even when mobile data drops in rural or dead-zone environments.
- **Respondent Registration:** Enter your full legal name, primary mobile number, email address, and emergency contact list.

---

## 🚨 Emergency Trigger Vectors & Activation Modes

### 1. Covert Volume-Key Long Press Trigger
- **Activation:** Long press physical device volume buttons or tap the status header double-touch zone.
- **10-Second Failsafe Window:** A high-contrast countdown dialog allows canceling accidental triggers within 10 seconds.
- **Automatic Stealth Lockdown:** If untouched, system volume is muted/overridden, screen dims, and silent distress dispatches initiate immediately.

### 2. Accelerometer Crash & Sudden Impact Sensor
- **Velocity Monitoring:** Real-time G-force accelerometer monitoring detects sudden velocity drops or violent impacts (e.g., car crash or fall).
- **Auto-Dispatch:** Triggers an immediate 10-second warning countdown before broadcasting location coordinates to designated emergency contacts.

### 3. Dedicated Incident SOS Subpages
Navigate to specialized subpages for tailored emergency dispatch profiles:
1. **General Emergency:** Master distress panic button for all unpredictable threats.
2. **Assault & Violence:** Muted stealth trigger with silent background audio recording.
3. **Intruder & Break-In:** Direct police routing, perimeter strobe, and high-decibel siren controls.
4. **Medical Emergency:** Broadcasts blood type, allergies, medical conditions, and vCard dossiers to paramedics.
5. **Road & Traffic Incident:** Streams vehicle model, license plate, crash telemetry, and highway location.
6. **Fire Incident:** Direct fire department dispatch with immediate evacuation coordinates.
7. **Anxious Trip ("Follow Me"):** Timed check-in system that auto-triggers an SOS if you fail to check in.

---

## 📁 Cloud Transmitters Docket & Whistleblower Dossiers

For high-threat or whistleblower situations, the **Cloud Transmitters Docket** allows attaching critical evidence files:
- **Audio & Photo Evidence:** Captures background mic recordings and camera lens frames, uploading them directly to Google Cloud Storage.
- **Encrypted Dossiers & vCards:** Choose specific encrypted documents, ledgers, or medical records to attach to the dispatch stream.
- **Selective Recipient Routing:** Toggle which contacts receive specific attached files or general SMS alerts.

---

## 📡 Live Telemetry, Receiver Console & PDF Reports

### 1. Receiver Console ("Receive Emergencies")
- **Live Firestore Socket:** Receives incoming emergency streams from loved ones or dispatched beacons.
- **Haversine Velocity & Distance Engine:** Calculates precise real-time speed (km/h) and total path distance (meters) between responder and victim.
- **Interactive Google Map Breadcrumbs:** Visualizes live location pins updated every 4 seconds.

### 2. One-Click Forensic PDF Report Generation
- Compiles complete incident overview timelines, GPS breadcrumb histories, velocity logs, and contact rosters into a professional downloadable PDF report using `jsPDF`.

---

## 🔕 Cyber Shield & Tactical Silent Modes

- **Tactical Silent Vibrations:** Suppresses all incoming audio alarms during active distress, replacing them with subtle haptic heartbeat pulses to prevent revealing your hiding location.
- **Custom Stand-Down Timers:** Configurable 5s–120s delay timers ensure safety before any loud audio alarm or siren reactivates.
- **Permission Fence:** Restricts unnecessary background telemetry access and secures camera/microphone feeds.

---

## 🔲 Contact Cards & Multi-Page QR Batch Exporting

- **vCard QR Code Generator:** Generates standardized vCard QR codes for quick phone camera scanning and instant contact saving.
- **Custom Palette Themes:** Customize QR color schemes with high-contrast emergency palettes or dark mode presets.
- **Multi-Page Batch PDF Export:** Select multiple contacts or click **"Save Selected as PDF"** / **"Download All QRs"** to generate a multi-page A4 PDF document containing emergency responder cards ready for printing.

---

## 🌐 Multi-lingual Interactive Guide & Screen Recording Studio

- **20 Languages Supported:** Access user guides in English, Spanish, French, German, Mandarin, Cantonese, Wu, Japanese, Hindi, Arabic, Russian, Portuguese, Bengali, Swahili, Italian, Turkish, Vietnamese, Tagalog, Polish, and Korean.
- **Integrated Text-To-Speech (TTS):** Automated voiceover narration reads the guide out loud in your chosen language with Play, Pause, and Stop controls.
- **Screen Walkthrough Recording Studio:** Capture full video walkthroughs with synced TTS voiceover narration directly from your browser and download as `.webm` video files.

---

## 🔧 Troubleshooting & System Diagnostics

| Issue | Solution |
| :--- | :--- |
| **GPS Location Unavailable** | Ensure browser/device Location Permissions are set to "Allow". Check that GPS is enabled on your device. |
| **SMS Alert Not Sending** | Verify mobile carrier SIM has available SMS text units/balance for direct cellular dispatches. |
| **Audio Recording Blocked** | Grant microphone permissions in browser site settings when prompted. |
| **TTS Voice Language Fallback** | If a specific dialect (e.g. Wu) is unavailable on your OS, system automatically falls back to standard regional voice synthesis (e.g. Chinese Mandarin). |

---
*Nana SOS Core Operations Protocol &bull; Engineered for Absolute Reliability*
