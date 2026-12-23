# SABA KICKS — Sneaker Store (BNSEC29-1)

ავტორი: **საბა აბუთიძე**  
ტექნოლოგიები: **HTML5, CSS3, JavaScript (ES6+), jQuery, Slick Carousel**

## ფუნქციონალი
- **3 დამოუკიდებელი გვერდი:** `index.html` (კატალოგი), `cart.html` (კალათა და შეკვეთა), `about.html` (ჩვენ შესახებ).
- **16 მოდელი:** `data/sneakers.json` (ასინქრონული ჩატვირთვა `async/await` + `try/catch`).
- **ფილტრაცია და სორტირება:** ბრენდი, ფერი, ზომა (მარაგის მიხედვით), მაქს. ფასი და ფასით სორტირება.
- **OOP და Closure:** `Product` და `Sneaker extends Product` კლასები (`js/models.js`), ასევე `createCartManager()` Closure პრომოკოდებისთვის (`P448SALE`, `SABA10`).
- **jQuery ეფექტები და პლაგინი:** Slick Carousel (Hero სლაიდერი), `slideToggle` (ფილტრები), `fadeIn`/`fadeOut` (მოდალი და Toast).
- **localStorage:** კალათის შენახვა გვერდის განახლების შემდეგ (`js/storage.js`).
- **ფორმის ვალიდაცია:** შეკვეთის ფორმის შემოწმება შეცდომების ჩვენებით (`cart.html`).

## გაშვების ინსტრუქცია
რადგან პროექტი იყენებს `fetch('data/sneakers.json')`-ს, გაუშვით **VS Code Live Server**-ით (ან ნებისმიერი ლოკალური სერვერით).
