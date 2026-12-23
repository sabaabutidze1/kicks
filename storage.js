const CART_KEY = "sneaker_store_cart";

function getCartFromStorage() {
  try {
    const data = localStorage.getItem(CART_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("შეცდომა localStorage-დან წაკითხვისას:", error);
    return [];
  }
}

function saveCartToStorage(cartItems) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
  } catch (error) {
    console.error("შეცდომა localStorage-ში შენახვისას:", error);
  }
}

function clearCartStorage() {
  localStorage.removeItem(CART_KEY);
}
