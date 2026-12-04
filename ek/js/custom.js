/*!
* Start Bootstrap - Bare v4.3.0 (https://startbootstrap.com/template/bare)
* Copyright 2013-2021 Start Bootstrap
* Licensed under MIT (https://github.com/StartBootstrap/startbootstrap-bare/blob/master/LICENSE)
*/
// This file is intentionally blank
// Use this file to add JavaScript to your project

   
    /* Carousel Scroll by Mouse */
    document.addEventListener("DOMContentLoaded", function () {
      var carousels = document.querySelectorAll(".page-carousel");

      carousels.forEach(function (carouselEl) {
        let isScrolling = false;
        let delay = 1000; // 節流時間 (毫秒)
        let threshold = 10; // 滾輪觸發門檻，避免太靈敏

        carouselEl.addEventListener("wheel", function (e) {
          e.preventDefault();

          if (isScrolling) return; // 節流中

          if (Math.abs(e.deltaY) < threshold) return; // 過小的滾動忽略

          if (e.deltaY > 0) {
            $(carouselEl).carousel("next");
          } else {
            $(carouselEl).carousel("prev");
          }

          // 啟動節流
          isScrolling = true;
          setTimeout(function () {
            isScrolling = false;
          }, delay);
        });
      });
    });