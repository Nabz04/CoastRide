const form = document.querySelector("#deliveryForm");
const pickupInput = document.querySelector("#pickup");
const dropoffInput = document.querySelector("#dropoff");
const itemTypeInput = document.querySelector("#itemType");
const distanceInput = document.querySelector("#distance");
const priceOutput = document.querySelector("#price");
const etaOutput = document.querySelector("#eta");
const summaryItem = document.querySelector("#summaryItem");
const summaryRoute = document.querySelector("#summaryRoute");
const summarySpeed = document.querySelector("#summarySpeed");
const confirmationMessage = document.querySelector("#confirmationMessage");
const ordersList = document.querySelector("#ordersList");
const orderCount = document.querySelector("#orderCount");
const clearOrdersButton = document.querySelector("#clearOrders");
const apiBase = window.location.protocol === "file:" ? "http://localhost:3000/api" : "/api";

const itemLabels = {
  food: "Food",
  groceries: "Groceries",
  parcel: "Parcel",
  documents: "Documents",
};

const distanceQuotes = {
  short: { price: 180, eta: "25-35 minutes" },
  medium: { price: 280, eta: "35-45 minutes" },
  long: { price: 420, eta: "45-60 minutes" },
};

const itemFees = {
  food: 0,
  groceries: 50,
  parcel: 70,
  documents: 20,
};

function selectedSpeed() {
  return form.querySelector("input[name='speed']:checked").value;
}

function formatCurrency(amount) {
  return `KES ${amount.toLocaleString("en-KE")}`;
}

function currentQuote() {
  const itemType = itemTypeInput.value;
  const distance = distanceInput.value;
  const speed = selectedSpeed();

  let price = distanceQuotes[distance].price + itemFees[itemType];
  let eta = distanceQuotes[distance].eta;

  if (speed === "express") {
    price += 120;
    eta = eta.replace(/\d+/g, (minutes) => Math.max(15, Number(minutes) - 10));
  }

  return { itemType, distance, speed, price, eta };
}

function createOrderCard(order) {
  const card = document.createElement("article");
  card.className = "order-card";

  const details = document.createElement("div");
  const title = document.createElement("h3");
  const meta = document.createElement("p");
  const saved = document.createElement("p");
  const price = document.createElement("strong");

  title.textContent = `${order.pickup_location} to ${order.dropoff_location}`;
  meta.textContent = `${order.item_type} - ${order.delivery_speed} - ${order.eta}`;
  saved.textContent = `Saved on ${new Date(order.created_at).toLocaleString("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
  })}`;
  price.textContent = formatCurrency(Number(order.price));

  details.append(title, meta, saved);
  card.append(details, price);
  return card;
}

function renderOrders(orders) {
  orderCount.textContent = `${orders.length} ${orders.length === 1 ? "order" : "orders"}`;
  ordersList.innerHTML = "";

  if (orders.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "empty-orders";
    emptyMessage.textContent = "No saved delivery requests yet.";
    ordersList.append(emptyMessage);
    return;
  }

  orders.forEach((order) => {
    ordersList.append(createOrderCard(order));
  });
}

function renderDatabaseError() {
  orderCount.textContent = "Database offline";
  ordersList.innerHTML = "";
  const message = document.createElement("p");
  message.className = "empty-orders";
  message.textContent = "Start the CoastRide server, then refresh this page to load MySQL orders.";
  ordersList.append(message);
}

async function loadOrders() {
  try {
    const response = await fetch(`${apiBase}/orders`);
    if (!response.ok) {
      throw new Error("Could not load orders");
    }
    const orders = await response.json();
    renderOrders(orders);
  } catch (error) {
    renderDatabaseError();
  }
}

function updateQuote() {
  const quote = currentQuote();
  const route = pickupInput.value && dropoffInput.value
    ? `${pickupInput.value} to ${dropoffInput.value}`
    : "Add pickup and drop-off";

  priceOutput.textContent = formatCurrency(quote.price);
  etaOutput.textContent = quote.eta;
  summaryItem.textContent = itemLabels[quote.itemType];
  summaryRoute.textContent = route;
  summarySpeed.textContent = quote.speed === "express" ? "Express" : "Standard";
  confirmationMessage.textContent = "";
}

form.addEventListener("input", updateQuote);
form.addEventListener("change", updateQuote);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  updateQuote();
  const quote = currentQuote();
  const order = {
    pickupLocation: pickupInput.value.trim(),
    dropoffLocation: dropoffInput.value.trim(),
    itemType: itemLabels[quote.itemType],
    distance: distanceInput.options[distanceInput.selectedIndex].text,
    deliverySpeed: quote.speed === "express" ? "Express" : "Standard",
    price: quote.price,
    eta: quote.eta,
  };

  try {
    const response = await fetch(`${apiBase}/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(order),
    });

    if (!response.ok) {
      throw new Error("Could not save order");
    }

    form.reset();
    updateQuote();
    confirmationMessage.textContent = "Request saved to the MySQL database.";
    await loadOrders();
  } catch (error) {
    confirmationMessage.textContent = "Could not save. Start the server and check MySQL.";
  }
});

clearOrdersButton.addEventListener("click", async () => {
  try {
    const response = await fetch(`${apiBase}/orders`, { method: "DELETE" });
    if (!response.ok) {
      throw new Error("Could not clear orders");
    }
    await loadOrders();
  } catch (error) {
    renderDatabaseError();
  }
});

updateQuote();
loadOrders();
