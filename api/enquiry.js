const { sendEnquiry } = require("../lib/enquiry");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Use POST" });
  }

  const declared = Number(req.headers["content-length"] || 0);
  if (declared > 16384) return res.status(413).json({ok:false,error:"Request too large."});
  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ ok: false, error: "Invalid JSON" });
    }
  }
  if (!body || typeof body !== "object") {
    return res.status(400).json({ ok: false, error: "Invalid JSON" });
  }

  if (Buffer.byteLength(JSON.stringify(body)) > 16384) return res.status(413).json({ok:false,error:"Request too large."});
  const result = await sendEnquiry(body);
  return res.status(result.status).json(result.body);
};
