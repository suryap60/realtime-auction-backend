const mongoose = require("mongoose");

const bidSchema = new mongoose.Schema({
  amount: Number,
  time: Date,
});

const auctionSchema = new mongoose.Schema({
  title: String,
  description: String,
  image: String,

  startingPrice: Number,
  currentBid: Number,

  bids: [bidSchema],

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Auction", auctionSchema);