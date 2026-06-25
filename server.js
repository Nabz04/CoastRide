const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

let orders = [];

app.get("/api/orders", (req, res) => {
  res.json(orders);
});

app.post("/api/orders", (req, res) => {
  const order = {
    id: Date.now(),
    ...req.body
  };

  orders.push(order);
  res.json(order);
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});