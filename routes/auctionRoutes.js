const express = require("express");
const router = express.Router();

const {
  getAuctions,
  createAuction,
} = require("../controllers/auctionController");

router.get("/", getAuctions);
router.post("/", createAuction);

module.exports = router;