const Distributor = require("../models/Distributor");
const User = require("../models/User");
const Notification = require("../models/Notification");
const PharmacyLinkRequest = require("../models/PharmacyLinkRequest");
const Invoice = require("../models/Invoice");
const getAdminId = require("../utils/getAdminId");

// ─── CREATE DISTRIBUTOR PROFILE (admin creates a distributor record) ───────────
exports.createDistributor = async (req, res) => {
  try {
    const adminId = getAdminId(req.user);
    if (!adminId) {
      return res.status(403).json({ message: "Not authorized" });
    }
    const distributor = await Distributor.create({ ...req.body, adminId });
    res.status(201).json(distributor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─── GET ALL DISTRIBUTOR PROFILES for the current admin ───────────────────────
// Only returns distributors explicitly owned by this admin (adminId match).
// Distributors linked via another admin's request are never visible here.
exports.getDistributors = async (req, res) => {
  try {
    const adminId = getAdminId(req.user);
    if (!adminId) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const { search, status } = req.query;
    const filter = { adminId };

    if (search) {
      filter.$or = [
        { company: { $regex: search, $options: "i" } },
        { contact: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    if (status && status !== "All") {
      filter.status = status;
    }

    const distributors = await Distributor.find(filter).sort({ createdAt: -1 });
    res.json(distributors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─── GET REGISTERED DISTRIBUTOR USERS (for admin link dropdown) ───────────────
// isLinked reflects whether THIS admin specifically has an accepted link —
// not whether the distributor is linked with any other admin.
exports.getRegisteredDistributorUsers = async (req, res) => {
  try {
    const adminId = getAdminId(req.user);
    if (!adminId) return res.status(403).json({ message: "Not authorized" });

    const users = await User.find({ role: "distributor" })
      .select("-password")
      .lean();

    // Find which distributor users this admin has already accepted links with
    const acceptedRequests = await PharmacyLinkRequest.find({
      adminId,
      status: "Accepted",
    }).lean();
    const linkedUserIds = new Set(
      acceptedRequests.map((r) => r.distributorUserId.toString())
    );

    const result = users.map((u) => ({
      _id: u._id,
      name: u.name,
      phone: u.phone,
      email: u.email || "",
      status: u.status,
      isLinked: linkedUserIds.has(u._id.toString()),
    }));

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─── SEND LINK REQUEST from admin to a registered distributor user ─────────────
exports.sendLinkRequest = async (req, res) => {
  try {
    const { distributorUserId, pharmacyName } = req.body;
    const adminId = req.user._id;

    const distUser = await User.findById(distributorUserId);
    if (!distUser || distUser.role !== "distributor") {
      return res.status(404).json({ message: "Distributor user not found" });
    }

    const existing = await PharmacyLinkRequest.findOne({
      adminId,
      distributorUserId,
      status: "Pending",
    });
    if (existing) {
      return res.status(400).json({ message: "A pending request already exists for this distributor" });
    }

    const linkRequest = await PharmacyLinkRequest.create({
      adminId,
      pharmacyName: pharmacyName || req.user.name || "Pharmacy",
      distributorUserId,
      status: "Pending",
    });

    await Notification.create({
      pharmacyId: adminId,
      message: `${pharmacyName || req.user.name || "A pharmacy"} wants to link with you as their distributor. Please review and accept or reject the request.`,
      type: "pharmacy_request",
      senderName: pharmacyName || req.user.name || "Pharmacy",
      targetRole: "distributor",
      senderRole: "admin",
      read: false,
      relatedId: linkRequest._id,
      recipientId: distributorUserId,
    });

    res.status(201).json({ message: "Link request sent", linkRequest });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─── GET LINK REQUESTS for the logged-in distributor user ─────────────────────
exports.getLinkRequests = async (req, res) => {
  try {
    const distributorUserId = req.user._id;

    const requests = await PharmacyLinkRequest.find({ distributorUserId })
      .populate("adminId", "name phone")
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─── RESPOND TO LINK REQUEST (accept/reject) ──────────────────────────────────
exports.respondToLinkRequest = async (req, res) => {
  try {
    const { action } = req.body;
    const distributorUser = req.user;

    const linkRequest = await PharmacyLinkRequest.findById(req.params.id);
    if (!linkRequest) {
      return res.status(404).json({ message: "Link request not found" });
    }

    if (linkRequest.distributorUserId.toString() !== distributorUser._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    if (linkRequest.status !== "Pending") {
      return res.status(400).json({ message: "Request already processed" });
    }

    if (action === "accept") {
      linkRequest.status = "Accepted";

      // Always create a dedicated Distributor profile scoped to the requesting admin.
      // Two admins linking with the same distributor user get separate profiles so
      // neither can see the other's distributor.
      const normalizedUserPhone = distributorUser.phone
        ? distributorUser.phone.replace(/\D/g, "").slice(-10)
        : null;
      const phoneQuery = normalizedUserPhone && normalizedUserPhone.length >= 7
        ? { adminId: linkRequest.adminId, phone: { $regex: `${normalizedUserPhone}$` } }
        : { adminId: linkRequest.adminId, phone: distributorUser.phone };
      let distProfile = await Distributor.findOne(phoneQuery);

      if (!distProfile) {
        distProfile = await Distributor.create({
          company: distributorUser.name,
          contact: distributorUser.name,
          email: distributorUser.email || "N/A",
          phone: distributorUser.phone,
          status: "Active",
          adminId: linkRequest.adminId,
          linkedUserId: distributorUser._id,
        });
      } else if (!distProfile.linkedUserId) {
        distProfile.linkedUserId = distributorUser._id;
        await distProfile.save();
      }

      linkRequest.distributorProfileId = distProfile._id;



      // Durably link any other profile this admin already has for the same
      // distributor (matched by phone) so orders placed against those are visible too.
      try {
        const ids = new Set([distProfile._id.toString()]);
        if (normalizedUserPhone && normalizedUserPhone.length >= 7) {
          const matches = await Distributor.find({
            adminId: linkRequest.adminId,
            phone: { $regex: `${normalizedUserPhone}$` },
          }).select("_id").lean();
          for (const m of matches) ids.add(m._id.toString());
        }
        const profileIds = [...ids];

        await Distributor.updateMany(
          { _id: { $in: profileIds }, linkedUserId: null },
          { $set: { linkedUserId: distributorUser._id } }
        );

        // Backfill distributorUserId on existing invoices for ALL of those profiles
        // so the distributor can see invoices created before the link was established.
        await Invoice.updateMany(
          { distributor: { $in: profileIds }, distributorUserId: null },
          { $set: { distributorUserId: distributorUser._id } }
        );
      } catch (e) {
        console.error("Link-accept backfill failed:", e.message);
      }

      await Notification.create({
        pharmacyId: linkRequest.adminId,
        message: `${distributorUser.name} has accepted your distributor link request. You can now place orders with them.`,
        type: "order_request",
        senderName: distributorUser.name,
        targetRole: "admin",
        senderRole: "distributor",
        read: false,
      });
    } else {
      linkRequest.status = "Rejected";

      await Notification.create({
        pharmacyId: linkRequest.adminId,
        message: `${distributorUser.name} has declined your distributor link request.`,
        type: "general",
        senderName: distributorUser.name,
        targetRole: "admin",
        senderRole: "distributor",
        read: false,
      });
    }

    await linkRequest.save();
    res.json({ message: `Request ${action}ed`, linkRequest });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─── UPDATE DISTRIBUTOR PROFILE ────────────────────────────────────────────────
exports.updateDistributor = async (req, res) => {
  try {
    const adminId = getAdminId(req.user);
    if (!adminId) return res.status(403).json({ message: "Not authorized" });
    const distributor = await Distributor.findOneAndUpdate(
      { _id: req.params.id, adminId },
      req.body,
      { returnDocument: "after" }
    );
    if (!distributor) return res.status(404).json({ message: "Distributor not found" });
    res.json(distributor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─── DELETE DISTRIBUTOR PROFILE ────────────────────────────────────────────────
exports.deleteDistributor = async (req, res) => {
  try {
    const adminId = getAdminId(req.user);
    if (!adminId) return res.status(403).json({ message: "Not authorized" });
    const distributor = await Distributor.findOneAndDelete({ _id: req.params.id, adminId });
    if (!distributor) return res.status(404).json({ message: "Distributor not found" });
    res.json({ message: "Distributor Deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};