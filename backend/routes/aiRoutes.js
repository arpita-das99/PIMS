const express = require("express");
const router = express.Router();
const axios = require("axios");

const AI_BASE = "http://localhost:5002";

const proxyToAI = (aiPath) => async (req, res) => {
  try {
    const response = await axios.post(`${AI_BASE}${aiPath}`, req.body);
    return res.status(response.status).json(response.data);
  } catch (err) {
    if (!err.response) {
      return res.status(503).json({ error: "AI server unavailable" });
    }
    return res.status(err.response.status).json(err.response.data);
  }
};

router.post("/business-growth", proxyToAI("/ai/business-growth"));
router.post("/demand-forecast", proxyToAI("/ai/demand-forecast"));
router.post("/financial-analysis", proxyToAI("/ai/financial-analysis"));

router.get("/demo", async (req, res) => {
  try {
    const response = await axios.get(`${AI_BASE}/ai/demo`);
    return res.status(response.status).json(response.data);
  } catch (err) {
    if (!err.response) {
      return res.status(503).json({ error: "AI server unavailable" });
    }
    return res.status(err.response.status).json(err.response.data);
  }
});

module.exports = router;
