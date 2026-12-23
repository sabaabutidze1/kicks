/**
 * საბაზისო კლასი Product (მშობელი კლასი)
 */
class Product {
  constructor(id, name, price, image, description) {
    this.id = id;
    this.name = name;
    this.price = price;
    this.image = image;
    this.description = description;
  }

  getFormattedPrice() {
    return `$${this.price.toFixed(2)}`;
  }
}

/**
 * შვილობილი კლასი Sneaker (მემკვიდრეობა: extends Product)
 */
class Sneaker extends Product {
  constructor({ id, brand, name, price, color, category, description, image, stock }) {
    super(id, name, price, image, description);
    this.brand = brand;
    this.color = color;
    this.category = category;
    this.stock = stock;
  }

  getStockBySize(size) {
    return this.stock[size] ?? 0;
  }

  isSizeAvailable(size) {
    return this.getStockBySize(size) > 0;
  }

  getTotalStock() {
    return Object.values(this.stock).reduce((sum, qty) => sum + qty, 0);
  }
}

/**
 * Closure-ის მაგალითი: კალათის ჯამისა და ფასდაკლების მმართველი
 * შიდა ცვლადი `discountRate` დაცულია გარე წვდომისგან.
 */
function createCartManager(initialDiscount = 0) {
  let discountRate = initialDiscount;

  return {
    applyPromoCode(code) {
      const normalized = code.trim().toUpperCase();
      if (normalized === "P448SALE") {
        discountRate = 0.15;
        return { success: true, message: "15%-იანი ფასდაკლება გააქტიურდა!" };
      } else if (normalized === "SABA10") {
        discountRate = 0.10;
        return { success: true, message: "10%-იანი ფასდაკლება გააქტიურდა!" };
      }
      discountRate = 0;
      return { success: false, message: "პრომოკოდი არასწორია. სცადეთ P448SALE ან SABA10" };
    },
    getDiscountRate() {
      return discountRate;
    },
    calculateFinalTotal(cartItems) {
      const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const discountAmount = subtotal * discountRate;
      return {
        subtotal,
        discountAmount,
        finalTotal: subtotal - discountAmount
      };
    }
  };
}
