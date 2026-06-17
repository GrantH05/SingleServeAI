const Customer = require("../models/Customer");
const MemoryProfile = require("../models/MemoryProfile");
const Interaction = require("../models/Interaction");

exports.get = async (req, res, next) => {
  try {
    const customer = await Customer.findOne({ customerId: req.params.id });
    if (!customer) return res.status(404).json({ error: "not found" });
    res.json(customer);
  } catch (e) { next(e); }
};

exports.getMemory = async (req, res, next) => {
  try {
    const profile = await MemoryProfile.findOne({ customerId: req.params.id });
    res.json(profile || {});
  } catch (e) { next(e); }
};

exports.getInteractions = async (req, res, next) => {
  try {
    const list = await Interaction.find({ customerId: req.params.id })
      .sort({ createdAt: -1 })
      .limit(50)
      .select("-embedding");
    res.json(list);
  } catch (e) { next(e); }
};

exports.upsert = async (req, res, next) => {
  try {
    const { customerId, ...rest } = req.body;
    if (!customerId) return res.status(400).json({ error: "customerId required" });
    const customer = await Customer.findOneAndUpdate(
      { customerId },
      { $set: rest, $setOnInsert: { customerId } },
      { upsert: true, new: true }
    );
    res.json(customer);
  } catch (e) { next(e); }
};
