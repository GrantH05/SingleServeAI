const Analytics = require("../models/Analytics");
const Customer = require("../models/Customer");
const Interaction = require("../models/Interaction");

exports.dashboard = async (_req, res, next) => {
  try {
    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const rows = await Analytics.find({ date: { $gte: since } }).sort({ date: 1 });

    const latest = rows[rows.length - 1] || {};
    const totals = await Interaction.aggregate([
      { $match: { createdAt: { $gte: since } } },
      {
        $group: {
          _id: "$channel",
          count: { $sum: 1 },
          resolved: { $sum: { $cond: [{ $eq: ["$status", "resolved"] }, 1, 0] } },
          escalated: { $sum: { $cond: [{ $eq: ["$status", "escalated"] }, 1, 0] } },
        },
      },
    ]);

    res.json({
      kpis: {
        FCR: latest.FCR ?? null,
        AHT: latest.AHT ?? null,
        CSAT: latest.CSAT ?? null,
        NPS: latest.NPS ?? null,
        channelSwitchRate: latest.channelSwitchRate ?? null,
        customerEffortScore: latest.customerEffortScore ?? null,
        totalInteractions: latest.totalInteractions ?? null,
      },
      trend: rows,
      byChannel: totals,
    });
  } catch (e) { next(e); }
};

exports.churnRisk = async (_req, res, next) => {
  try {
    const customers = await Customer.find({ churnRisk: { $gte: 60 } })
      .sort({ churnRisk: -1 })
      .limit(100);
    res.json(customers);
  } catch (e) { next(e); }
};

exports.channelPatterns = async (_req, res, next) => {
  try {
    // Cross-channel customers: a single customerId has >1 channel
    const cross = await Customer.aggregate([
      { $project: { customerId: 1, channelTypes: { $setUnion: ["$channels.type", []] } } },
      { $match: { $expr: { $gt: [{ $size: "$channelTypes" }, 1] } } },
      { $count: "crossChannelCustomers" },
    ]);

    const matrix = await Interaction.aggregate([
      { $group: { _id: { customerId: "$customerId", channel: "$channel" }, n: { $sum: 1 } } },
      { $group: { _id: "$_id.channel", customers: { $sum: 1 }, interactions: { $sum: "$n" } } },
    ]);

    res.json({ crossChannelCustomers: cross[0]?.crossChannelCustomers || 0, matrix });
  } catch (e) { next(e); }
};
