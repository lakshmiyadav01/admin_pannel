import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:5173",
  "https://frontend-hojaiic4e-lakshmiyadav01s-projects.vercel.app",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

// ─── DB Connection ────────────────────────────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected to:", mongoose.connection.db.databaseName))
  .catch((err) => console.error("❌ MongoDB connection error:", err.message));

// ─── Model: Map to EXACT existing collection "certificateapplications" ───────
const applicationSchema = new mongoose.Schema(
  {
    applicationId:     String,
    fullName:          String,
    phoneNumber:       String,
    email:             String,
    dateOfBirth:       Date,
    address:           String,
    course:            String,
    certificateType:   String,
    duration:          { type: String, default: "N/A" },
    status:            { type: String, default: "Pending" },
    certificateNumber: String,
    issueDate:         Date,
    remarks:           String,
  },
  {
    timestamps: true,
    collection: "certificateapplications",  // ← EXACT collection name
  }
);

const Application = mongoose.model("Application", applicationSchema);

// ─── Auto Duration Logic ──────────────────────────────────────────────────────
// Maps course names to default durations
function getDurationByCourse(course) {
  if (!course) return "1 Month";
  const c = course.toLowerCase().trim();

  if (c.includes("aws") || c.includes("cloud"))           return "3 Months";
  if (c.includes("full stack") || c.includes("fullstack")) return "6 Months";
  if (c.includes("data science"))                          return "6 Months";
  if (c.includes("mern"))                                  return "6 Months";
  if (c.includes("cyber security"))                        return "4 Months";
  if (c.includes("ethical hacking"))                       return "3 Months";
  if (c.includes("python"))                                return "3 Months";
  if (c.includes("java"))                                  return "3 Months";
  if (c.includes("workshop"))                              return "1 Month";
  return "1 Month"; // default fallback
}

// ─── Model: Certificate Records (issued certs — download API queries THIS) ───
const certRecordSchema = new mongoose.Schema(
  {
    certificateNumber: String,
    applicationId:     String,
    fullName:          String,
    dateOfBirth:       Date,
    course:            String,
    certificateType:   String,
    duration:          String,
    instituteName:     { type: String, default: "SSSAM Academy" },
    issueDate:         Date,
    status:            { type: String, default: "Verified" },
  },
  {
    timestamps: true,
    collection: "certificaterecords",
  }
);
const CertRecord = mongoose.model("CertRecord", certRecordSchema);

// ─── Model: Enquiries ────────────────────────────────────────────────────────
const enquirySchema = new mongoose.Schema({}, {
  strict: false,
  collection: "enquiries",
});
const Enquiry = mongoose.model("Enquiry", enquirySchema);

// ─── Auth Middleware ──────────────────────────────────────────────────────────
const auth = (req, res, next) => {
  const raw = req.headers.authorization;
  const token = raw?.startsWith("Bearer ") ? raw.slice(7) : raw;
  if (!token) return res.status(403).json({ error: "No token provided" });
  try {
    jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(403).json({ error: "Invalid or expired token" });
  }
};

// ─── Routes ───────────────────────────────────────────────────────────────────

// 🔐 LOGIN
app.post("/api/login", (req, res) => {
  const { password } = req.body;
  console.log("🔐 Login attempt");
  if (password === process.env.ADMIN_PASSWORD) {
    const token = jwt.sign({ role: "admin" }, process.env.JWT_SECRET, { expiresIn: "8h" });
    res.json({ token });
  } else {
    res.status(401).json({ error: "Wrong password" });
  }
});

// 📊 GET ALL APPLICATIONS with filter & search
app.get("/api/applications", auth, async (req, res) => {
  try {
    const { status, search } = req.query;
    let query = {};

    // Status filter — match exact casing in DB (Pending, Approved, Rejected)
    if (status && status !== "all") {
      // Accept lowercase from frontend, match DB casing
      const statusMap = {
        pending:  "Pending",
        approved: "Approved",
        rejected: "Rejected",
      };
      query.status = statusMap[status.toLowerCase()] || status;
    }

    if (search) {
      query.$or = [
        { fullName:      { $regex: search, $options: "i" } },
        { email:         { $regex: search, $options: "i" } },
        { course:        { $regex: search, $options: "i" } },
        { applicationId: { $regex: search, $options: "i" } },
        { phoneNumber:   { $regex: search, $options: "i" } },
      ];
    }

    let data = await Application.find(query).sort({ createdAt: -1 }).lean();

    // Auto-fill missing durations on the fly
    data = data.map((doc) => ({
      ...doc,
      duration: doc.duration || getDurationByCourse(doc.course),
    }));

    const stats = {
      total:    await Application.countDocuments(),
      pending:  await Application.countDocuments({ status: "Pending" }),
      approved: await Application.countDocuments({ status: "Approved" }),
      rejected: await Application.countDocuments({ status: "Rejected" }),
    };

    console.log(`📊 Fetched ${data.length} applications (filter: ${status || "all"}, search: "${search || ""}")`);
    res.json({ data, stats });
  } catch (err) {
    console.error("❌ GET /applications error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─── Helper: Create certificate record in certificaterecords collection ──────
// This mirrors what your main website does when manually approving
async function createCertificateRecord(doc) {
  // Check if record already exists to avoid duplicates
  const existing = await CertRecord.findOne({ certificateNumber: doc.certificateNumber });
  if (existing) return existing;

  const record = new CertRecord({
    certificateNumber: doc.certificateNumber,
    applicationId:     doc._id.toString(),
    fullName:          doc.fullName,
    dateOfBirth:       doc.dateOfBirth,
    course:            doc.course,
    certificateType:   doc.certificateType,
    duration:          doc.duration,
    instituteName:     "SSSAM Academy",
    issueDate:         doc.issueDate,
    status:            "Verified",
  });
  await record.save();
  console.log(`📜 Certificate record created: ${doc.certificateNumber} → ${doc.fullName}`);
  return record;
}

// ✅ APPROVE single — generates cert + creates downloadable record
app.put("/api/approve/:id", auth, async (req, res) => {
  try {
    const doc = await Application.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: "Application not found" });

    doc.status = "Approved";

    // Generate certificate details if not already issued
    if (!doc.certificateNumber) {
      const count = await Application.countDocuments({ certificateNumber: { $exists: true, $ne: null, $ne: "" } });
      doc.certificateNumber = `CERT${String(count + 1).padStart(6, "0")}`;
    }
    if (!doc.issueDate) {
      doc.issueDate = new Date();
    }
    if (!doc.duration) {
      doc.duration = getDurationByCourse(doc.course);
    }

    await doc.save();

    // 🔑 CREATE RECORD IN certificaterecords (this is what download API queries!)
    await createCertificateRecord(doc);

    console.log(`✅ Approved: ${doc.fullName} → ${doc.certificateNumber}`);
    res.json(doc);
  } catch (err) {
    console.error("❌ Approve error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ❌ REJECT single — also removes cert record if exists
app.put("/api/reject/:id", auth, async (req, res) => {
  try {
    const doc = await Application.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: "Application not found" });

    // Remove from certificaterecords if it was previously approved
    if (doc.certificateNumber) {
      await CertRecord.deleteOne({ certificateNumber: doc.certificateNumber });
      console.log(`🗑️ Removed cert record: ${doc.certificateNumber}`);
    }

    doc.status = "Rejected";
    await doc.save();
    console.log(`❌ Rejected: ${doc.fullName}`);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🔥 BULK APPROVE — generates cert + record for each
app.put("/api/bulk-approve", auth, async (req, res) => {
  try {
    const { ids } = req.body;
    let certCount = await Application.countDocuments({ certificateNumber: { $exists: true, $ne: null, $ne: "" } });

    for (const id of ids) {
      const doc = await Application.findById(id);
      if (!doc) continue;

      doc.status = "Approved";
      if (!doc.certificateNumber) {
        certCount++;
        doc.certificateNumber = `CERT${String(certCount).padStart(6, "0")}`;
      }
      if (!doc.issueDate) doc.issueDate = new Date();
      if (!doc.duration) doc.duration = getDurationByCourse(doc.course);
      await doc.save();
      await createCertificateRecord(doc);
    }

    console.log(`🔥 Bulk approved: ${ids.length} records with certificates`);
    res.json({ success: true, count: ids.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🔥 BULK REJECT
app.put("/api/bulk-reject", auth, async (req, res) => {
  try {
    const { ids } = req.body;
    for (const id of ids) {
      const doc = await Application.findById(id);
      if (!doc) continue;
      if (doc.certificateNumber) {
        await CertRecord.deleteOne({ certificateNumber: doc.certificateNumber });
      }
      doc.status = "Rejected";
      await doc.save();
    }
    console.log(`🔥 Bulk rejected: ${ids.length} records`);
    res.json({ success: true, count: ids.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ⚡ AUTO APPROVE (all pending) — generates cert + record for each
app.put("/api/auto-approve", auth, async (req, res) => {
  try {
    const pendingDocs = await Application.find({ status: "Pending" });
    let certCount = await Application.countDocuments({ certificateNumber: { $exists: true, $ne: null, $ne: "" } });
    let approved = 0;

    for (const doc of pendingDocs) {
      doc.status = "Approved";
      if (!doc.certificateNumber) {
        certCount++;
        doc.certificateNumber = `CERT${String(certCount).padStart(6, "0")}`;
      }
      if (!doc.issueDate) doc.issueDate = new Date();
      if (!doc.duration) doc.duration = getDurationByCourse(doc.course);
      await doc.save();
      await createCertificateRecord(doc);
      approved++;
    }

    console.log(`⚡ Auto-approved: ${approved} pending records with certificates`);
    res.json({ success: true, count: approved });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 📥 DOWNLOAD / VERIFY CERTIFICATE (public — your main website calls this)
app.get("/api/certificate/download/:certNo", async (req, res) => {
  try {
    // Check CertRecord first as it is the final source of truth for issued certs
    let cert = await CertRecord.findOne({
      certificateNumber: req.params.certNo,
      status: "Verified",
    }).lean();

    // Fallback if it's only in Application but approved
    if (!cert) {
      cert = await Application.findOne({
        certificateNumber: req.params.certNo,
        status: "Approved",
      }).lean();
    }

    if (!cert) {
      return res.status(404).json({ error: "Certificate not found or not approved" });
    }

    console.log(`📥 Certificate download: ${cert.certificateNumber} → ${cert.fullName}`);
    res.json({
      success: true,
      certificate: {
        certificateNumber: cert.certificateNumber,
        fullName:          cert.fullName,
        email:             cert.email,
        course:            cert.course,
        certificateType:   cert.certificateType,
        duration:          cert.duration,
        issueDate:         cert.issueDate,
        status:            "approved", // send 'approved' to match frontend expects
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🔍 VERIFY CERTIFICATE (alternative lookup by cert number — public)
app.get("/api/certificate/verify/:certNo", async (req, res) => {
  try {
    let cert = await CertRecord.findOne({
      certificateNumber: req.params.certNo,
    }).lean();

    if (!cert) {
      cert = await Application.findOne({
        certificateNumber: req.params.certNo,
      }).lean();
    }

    if (!cert) {
      return res.status(404).json({ valid: false, error: "Certificate not found" });
    }

    res.json({
      valid: true,
      certificate: {
        certificateNumber: cert.certificateNumber,
        fullName:          cert.fullName,
        course:            cert.course,
        certificateType:   cert.certificateType,
        issueDate:         cert.issueDate,
        status:            "approved",
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🗑️ DELETE single
app.delete("/api/applications/:id", auth, async (req, res) => {
  try {
    await Application.findByIdAndDelete(req.params.id);
    console.log(`🗑️ Deleted: ${req.params.id}`);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 📊 OVERVIEW STATS (certificates + enquiries)
app.get("/api/overview", auth, async (req, res) => {
  try {
    const certRecords = await CertRecord.countDocuments();
    const enquiries   = await Enquiry.countDocuments();
    res.json({ certRecords, enquiries });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🔄 MIGRATE: Backfill duration for ALL existing records (safe — won't overwrite)
app.put("/api/migrate-duration", auth, async (req, res) => {
  try {
    // Find records with missing or empty duration
    const docs = await Application.find({
      $or: [{ duration: { $exists: false } }, { duration: null }, { duration: "" }],
    });

    let updated = 0;
    for (const doc of docs) {
      const duration = getDurationByCourse(doc.course);
      await Application.findByIdAndUpdate(doc._id, { duration });
      updated++;
    }

    console.log(`🔄 Migration complete: ${updated} records updated with duration`);
    res.json({ success: true, updated, total: docs.length });
  } catch (err) {
    console.error("❌ Migration error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// 🏥 Health check
app.get("/api/health", async (_, res) => {
  const dbState = mongoose.connection.readyState;
  const states = { 0: "disconnected", 1: "connected", 2: "connecting", 3: "disconnecting" };
  res.json({
    status: "ok",
    db: states[dbState] || "unknown",
    dbName: mongoose.connection.db?.databaseName,
  });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Admin API running on port ${PORT}`));
