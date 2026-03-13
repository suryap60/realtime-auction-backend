const Auction = require("../models/Auction");

module.exports = (io) => {
  io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);

    // Join a specific auction room
    socket.on("joinAuction", (auctionId) => {
      socket.join(`auction:${auctionId}`);
      console.log(`User ${socket.id} joined auction ${auctionId}`);
    });

    // Leave auction room
    socket.on("leaveAuction", (auctionId) => {
      socket.leave(`auction:${auctionId}`);
      console.log(`User ${socket.id} left auction ${auctionId}`);
    });

    socket.on("placeBid", async ({ auctionId, bid }, acknowledgmentCallback) => {
      try {
        console.log(`Bid placed: ${bid} on auction ${auctionId}`);
        
        const auction = await Auction.findById(auctionId);

        if (!auction) {
          // Send error acknowledgment
          if (acknowledgmentCallback) {
            acknowledgmentCallback({ 
              success: false, 
              error: "Auction not found" 
            });
          }
          return;
        }

        if (bid > auction.currentBid) {
          auction.currentBid = bid;

          auction.bids.push({
            amount: bid,
            time: new Date(),
          });

          await auction.save();

          // Emit to all users in the room
          io.to(`auction:${auctionId}`).emit("bidUpdated", {
            auctionId,
            bid,
            timestamp: new Date().toISOString(),
          });

          // Send success acknowledgment with the updated bid
          if (acknowledgmentCallback) {
            acknowledgmentCallback({ 
              success: true, 
              bid: bid,
              message: "Bid placed successfully!" 
            });
          }
        } else {
          // Send error acknowledgment for low bid
          if (acknowledgmentCallback) {
            acknowledgmentCallback({ 
              success: false, 
              error: `Bid must be higher than current bid $${auction.currentBid}`,
              currentBid: auction.currentBid
            });
          }
          
          // Also emit error to just this socket
          socket.emit("bidError", { 
            message: `Bid must be higher than current bid $${auction.currentBid}`,
            currentBid: auction.currentBid
          });
        }
      } catch (err) {
        console.error("Error placing bid:", err);
        
        // Send error acknowledgment
        if (acknowledgmentCallback) {
          acknowledgmentCallback({ 
            success: false, 
            error: "Server error processing bid" 
          });
        }
        
        socket.emit("bidError", { 
          message: "Server error processing bid" 
        });
      }
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });
};