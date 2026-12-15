/* 《绿洲》：根据纸张位置控制页眉淡入，不截断或接管滚动。 */
(() => {
    "use strict";

    const body = document.querySelector(".oasis-reader");
    const book = body?.querySelector(".book");
    const paper = book?.querySelector(".oasis-paper");
    if (!book || !paper) return;

    const mobile = matchMedia("(max-width: 760px)");
    let pending = false;

    function update() {
        pending = false;
        const edge = mobile.matches ? 0 : 28;
        const arrived = paper.getBoundingClientRect().top <= edge + 1;
        body.classList.toggle("oasis-on-paper", arrived);
    }

    function schedule() {
        if (pending) return;
        pending = true;
        requestAnimationFrame(update);
    }

    book.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("pageshow", schedule);
    mobile.addEventListener("change", schedule);
    update();
})();
