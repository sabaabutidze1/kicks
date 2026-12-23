$(document).ready(function () {
  // 1. jQuery Plugin: Slick Carousel (Hero სლაიდერი)
  if ($(".hero-slider").length) {
    $(".hero-slider").slick({
      dots: true,
      infinite: true,
      speed: 600,
      slidesToShow: 1,
      autoplay: true,
      autoplaySpeed: 3500,
      arrows: false,
      fade: true
    });
  }

  // 2. jQuery ეფექტი #1: ფილტრების პანელის ჩამოშლა/აკეცვა (slideToggle)
  $("#toggle-filters-btn").on("click", function () {
    $("#filters-panel").slideToggle(300);
  });

  // 3. jQuery ეფექტი #2: მოდალური ფანჯრის დახურვა (fadeOut)
  $(document).on("click", ".modal-close, .modal-overlay", function (e) {
    if (e.target === this || $(this).hasClass("modal-close")) {
      $("#product-modal").fadeOut(250);
    }
  });
});

// დამხმარე ფუნქცია: მოდალის გახსნა (fadeIn)
function showModalWithEffect() {
  $("#product-modal").fadeIn(250);
}

// 4. jQuery ეფექტი #3: შეტყობინების (Toast) ანიმაცია
function showToast(message, isError = false) {
  const $toast = $("#toast-notification");
  $toast.text(message);
  $toast.css("background-color", isError ? "#c0392b" : "#111111");
  $toast.stop(true, true).fadeIn(250).delay(2200).fadeOut(400);
}
