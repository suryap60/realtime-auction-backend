const Auction = require("../models/Auction");

exports.getAuctions = async (req, res) => {
  try {
    const auctions = await Auction.find();

    res.json(auctions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createAuction = async (req, res) => {
  try {
    const { title, description, image, startingPrice } = req.body;

    const auction = new Auction({
      title,
      description,
      image,
      startingPrice,
      currentBid: startingPrice,
    });

    await auction.save();

    res.status(201).json(auction);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};