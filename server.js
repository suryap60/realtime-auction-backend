const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const connectDB = require("./config/db");
const auctionRoutes = require("./routes/auctionRoutes");

const app = express();

connectDB();

app.use(cors());
app.use(express.json());

app.use("/api/auctions", auctionRoutes);

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

require("./socket/auctionSocket")(io);

server.listen(5000, () => {
  console.log("Server running on port 5000");
});