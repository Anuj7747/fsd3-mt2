const { Item } = require("../models/Item");

async function getDashboard(req, res, next) {
  try {
    const [total, lost, found, open, claimed, returned] = await Promise.all([
      Item.countDocuments(),
      Item.countDocuments({ reportType: "Lost" }),
      Item.countDocuments({ reportType: "Found" }),
      Item.countDocuments({ status: "Open" }),
      Item.countDocuments({ status: "Claimed" }),
      Item.countDocuments({ status: "Returned" }),
    ]);

    res.json({ total, lost, found, open, claimed, returned });
  } catch (error) {
    next(error);
  }
}

module.exports = { getDashboard };
