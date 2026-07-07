import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  app.use(express.json());
  const PORT = 3000;

  // Initialize Gemini client lazily/safely on demand
  const getGeminiClient = () => {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("GEMINI_API_KEY is not defined in the environment. Adaptive battery fallback simulation is active.");
      return null;
    }
    return new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  };

  // API Route for Intelligent Adaptive Drain Optimization
  app.post("/api/adaptive-drain/optimize", async (req, res) => {
    try {
      const { battery, logs = [], isEmergency, mode } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        // Safe high-quality fallback calculation if user hasn't added GEMINI_API_KEY to secrets
        const threatLevel = isEmergency ? 'HIGH' : 'LOW';
        const currentRate = isEmergency ? 11.2 : 1.4; // % per hour
        const remainingHoursNominal = (battery / currentRate).toFixed(1);
        
        let recommendedGps = 45;
        let radioThrottled = false;
        let strategyDescription = "";

        if (isEmergency) {
          recommendedGps = battery < 20 ? 120 : 60;
          radioThrottled = battery < 15;
          strategyDescription = `[LOCAL ENGINE] Threat is active. Simulated offline standby predicts ~${remainingHoursNominal}h of runtime. Throttling non-essential peripheral telemetry to sustain live signal line.`;
        } else {
          recommendedGps = battery < 20 ? 90 : 30;
          radioThrottled = battery < 20;
          strategyDescription = `[LOCAL ENGINE] Standby Normal. Simulated battery prediction calculates ~${remainingHoursNominal}h remaining. Adjusting GPS sweep frequency to ${recommendedGps}s safely.`;
        }

        return res.json({
          exhaustionTimeline: `${remainingHoursNominal} hrs remaining`,
          analysis: strategyDescription,
          recommendedGpsInterval: recommendedGps,
          throttleRadio: radioThrottled,
          isFallback: true
        });
      }

      // We have Gemini API, let's ask Gemini to intelligently adjust usages!
      const promptText = `
        You are the Intelligent Adaptive Battery Management brain of Nana SOS, a high-security personal safety suite.
        Evaluate current hardware diagnostics and return standard power saving configurations.

        Current hardware telemetry:
        - Battery level: ${battery}%
        - Active Emergency (SOS ENGAGED): ${isEmergency ? "YES" : "NO"}
        - Device simulation: ${mode || "WEB"}
        - Recent logs / behaviors:
        ${JSON.stringify(logs.slice(0, 10))}

        Formulate an intelligent adaptive power-saving configuration. Instructions:
        1. If user is in an active emergency, keeping them connected & broadcasting coordinates is paramount. Do not over-throttle GPS, but find a sweet-spot (e.g. 45-90s instead of 10s if the battery is critical (<25%)). If battery is healthy (>50%), GPS should run high frequency (20-30s) for precision rescue.
        2. If in standby mode (no active emergency), throttle background telemetry to extend standby life to maximum.
        3. Bluetooth, local Wifi scanners, and BLE beacons can be selectively throttled (throttleRadio: true) to prevent battery sag when battery is low or in duress.

        Return a JSON structure specifying the exact keys below. Make SURE "analysis" text is extremely descriptive but concise to fit neatly into the UI dashboard (under 160 characters).
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: promptText,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              exhaustionTimeline: {
                type: Type.STRING,
                description: "Predicted time of exhaustion. E.g. '8.4 hrs remaining' or '45 mins (Duress max pulse)'"
              },
              analysis: {
                type: Type.STRING,
                description: "Analysis of current battery consumption behaviors and customized Gemini power saving strategy summary (under 160 characters)."
              },
              recommendedGpsInterval: {
                type: Type.INTEGER,
                description: "Recommended active scanning interval in seconds (between 10s and 300s) based on threat levels and battery percentage."
              },
              throttleRadio: {
                type: Type.BOOLEAN,
                description: "True if non-essential radios should be disabled immediately to maximize standby hours."
              }
            },
            required: ["exhaustionTimeline", "analysis", "recommendedGpsInterval", "throttleRadio"]
          }
        }
      });

      const dataStr = response.text || "{}";
      const parsed = JSON.parse(dataStr);

      res.json({
        exhaustionTimeline: parsed.exhaustionTimeline,
        analysis: parsed.analysis,
        recommendedGpsInterval: parsed.recommendedGpsInterval,
        throttleRadio: parsed.throttleRadio,
        isFallback: false
      });

    } catch (err: any) {
      console.error("Gemini Adaptive battery prediction error:", err);
      res.status(500).json({ error: err.message || "Failed to predict timeline" });
    }
  });

  // Dynamic vCard download route for pre-composed emails
  app.get("/api/vcard/download", (req, res) => {
    try {
      const name = (req.query.name as string) || "Emergency_Contact";
      const phone = (req.query.phone as string) || "";
      const email = (req.query.email as string) || "";
      
      const vcardText = `BEGIN:VCARD\nVERSION:3.0\nFN:${name}\nTEL:${phone}\nEMAIL:${email}\nEND:VCARD`;
      
      const sanitizedFilename = name.replace(/[^a-zA-Z0-9_-]/g, "_") || "contact";
      
      res.setHeader("Content-Type", "text/vcard; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="${sanitizedFilename}.vcf"`);
      res.send(vcardText);
    } catch (error: any) {
      console.error("Error generating vCard dynamic file:", error);
      res.status(500).send("Internal Server Error generating vCard file");
    }
  });

  // Simulated DB Store for User Settings and Theme
  let serverThemeDB = "system";

  // API endpoint to retrieve persisted user theme
  app.get("/api/theme", (req, res) => {
    res.json({ theme: serverThemeDB });
  });

  // API endpoint to save user theme preference
  app.post("/api/theme", (req, res) => {
    const { theme } = req.body;
    if (theme === "light" || theme === "dark" || theme === "system") {
      serverThemeDB = theme;
      console.log(`[Express DB] Successfully persisted user theme setting: ${theme}`);
      res.json({ success: true, theme: serverThemeDB });
    } else {
      res.status(400).json({ error: "Invalid theme. Must be 'light', 'dark', or 'system'." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
