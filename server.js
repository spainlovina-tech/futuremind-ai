const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const IS_PRODUCTION = process.env.NODE_ENV === "production";

if (process.env.TRUST_PROXY === "true") app.set("trust proxy", 1);
app.disable("x-powered-by");

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      baseUri: ["'self'"],
      fontSrc: ["'self'", "data:"],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
      imgSrc: ["'self'", "data:", "https:"],
      objectSrc: ["'none'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      connectSrc: ["'self'", "https://*.supabase.co"],
      upgradeInsecureRequests: IS_PRODUCTION ? [] : null
    }
  },
  crossOriginEmbedderPolicy: false,
  referrerPolicy: { policy: "strict-origin-when-cross-origin" }
}));
app.use(express.json({ limit: "12kb", strict: true, type: "application/json" }));

const analysisLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many analysis requests. Please wait a minute and try again." }
});

app.use(express.static(path.join(__dirname, "public"), {
  dotfiles: "deny",
  index: "index.html",
  maxAge: IS_PRODUCTION ? "1h" : 0,
  etag: true
}));

app.get("/api/health", (_req, res) => {
  res.set("Cache-Control", "no-store");
  res.json({
    ok: true,
    app: "FUTUREMIND AI",
    stage: API_KEY ? "ai-engine-configured" : "ai-engine-awaiting-api-key",
    aiConfigured: Boolean(API_KEY)
  });
});

function cleanText(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}
function validAnalysis(data) {
  return data && typeof data.summary === "string" &&
    Array.isArray(data.scenarios) && data.scenarios.length === 3 &&
    ["risks", "opportunities", "assumptions", "unknowns", "nextSteps"].every(k => Array.isArray(data[k])) &&
    typeof data.caution === "string";
}

app.post("/api/analyze", analysisLimiter, async (req, res) => {
  res.set("Cache-Control", "no-store");
  if (!req.is("application/json")) {
    return res.status(415).json({ error: "Send this request as application/json." });
  }
  const decision = cleanText(req.body?.decision, 1200);
  const timeframe = cleanText(req.body?.timeframe, 40);
  const priority = cleanText(req.body?.priority, 60);
  if (decision.length < 12) {
    return res.status(400).json({ error: "Please describe your decision in at least 12 characters." });
  }
  if (!API_KEY) {
    return res.status(503).json({
      error: "The AI engine is prepared, but it is not connected yet. The site owner must add a private GEMINI_API_KEY to the server environment.",
      code: "AI_NOT_CONFIGURED"
    });
  }

  const prompt = `You are FUTUREMIND AI, a decision-exploration assistant. You do not predict the future with certainty. Explore plausible possibilities, make uncertainty explicit, and help the user think rather than decide for them. Do not give professional medical, legal, or financial advice. If the decision involves immediate danger or serious harm, encourage the user to seek appropriate trusted human or professional support.

Return ONLY valid JSON with exactly these keys:
{
  "summary": "A concise neutral summary of the decision",
  "scenarios": [
    {"type":"Optimistic possibility","outlook":"...","drivers":["...","..."],"watchFor":["..."]},
    {"type":"Realistic possibility","outlook":"...","drivers":["...","..."],"watchFor":["..."]},
    {"type":"Challenging possibility","outlook":"...","drivers":["...","..."],"watchFor":["..."]}
  ],
  "risks": ["..."],
  "opportunities": ["..."],
  "assumptions": ["..."],
  "unknowns": ["..."],
  "nextSteps": ["...","...","..."],
  "caution": "A short reminder that these are possibilities, not guarantees"
}
Keep each item clear, specific to the information provided, balanced, and concise. Do not invent facts about the user. If context is missing, say what is unknown. Use the requested priority only as a lens, not as proof of what will happen.

Decision: ${decision}
Time horizon: ${timeframe || "Not specified"}
User priority: ${priority || "Balanced outcome"}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent?key=${encodeURIComponent(API_KEY)}`, {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.35, maxOutputTokens: 1800 }
      })
    });
    const payload = await response.json();
    if (!response.ok) {
      console.error("AI provider returned status:", response.status);
      return res.status(502).json({ error: "The AI provider could not complete the analysis. Please try again later." });
    }
    const raw = payload?.candidates?.[0]?.content?.parts?.map(part => part.text || "").join("");
    if (!raw) return res.status(502).json({ error: "The AI provider returned an empty response. Please try again." });
    let analysis;
    try { analysis = JSON.parse(raw); }
    catch { return res.status(502).json({ error: "The AI response could not be read. Please try again." }); }
    if (!validAnalysis(analysis)) {
      return res.status(502).json({ error: "The AI response did not contain the expected analysis structure. Please try again." });
    }
    return res.json({ analysis, source: "ai", model: MODEL });
  } catch (error) {
    if (error.name === "AbortError") return res.status(504).json({ error: "The analysis took too long. Please try again." });
    console.error("Analysis service request failed.");
    return res.status(502).json({ error: "Unable to reach the AI service right now. Please try again later." });
  } finally {
    clearTimeout(timeout);
  }
});

app.use((err, _req, res, _next) => {
  if (err && err.type === "entity.too.large") return res.status(413).json({ error: "The request is too large." });
  if (err instanceof SyntaxError && "body" in err) return res.status(400).json({ error: "The request body must be valid JSON." });
  console.error("Request processing error.");
  return res.status(500).json({ error: "Something went wrong. Please try again." });
});

app.listen(PORT, () => console.log(`FUTUREMIND AI running on port ${PORT}`));
