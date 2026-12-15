/* 短信历史随章节推进；第二章恢复动作只影响本页的两个入口。 */
(() => {
    "use strict";

    const dialogs = [...document.querySelectorAll("dialog.whys-sms")];
    if (!dialogs.length) return;

    let recovered = false;

    function update(dialog, view, scroll = true) {
        const restored = dialog.dataset.stage !== "2" || recovered;
        const trash = view === "trash";
        dialog.dataset.currentView = view;
        dialog.querySelector("[data-whys-title]").textContent = trash ? "回收站" : "未知号码";
        dialog.querySelector("[data-whys-inbox]").hidden = trash;
        dialog.querySelector("[data-whys-bin]").hidden = !trash;
        dialog.querySelector("[data-whys-recovered]").hidden = !restored;
        dialog.querySelector("[data-whys-deleted]").hidden = restored;
        dialog.querySelector("[data-whys-empty]").hidden = !restored;
        dialog.querySelector("[data-whys-composer]").hidden = trash;
        dialog.querySelector("[data-whys-restore]").hidden = !trash || restored;

        const toggle = dialog.querySelector("[data-whys-trash]");
        toggle.textContent = trash ? "短信" : "回收站 (" + (restored ? "0" : "1") + ")";

        if (scroll) {
            const pane = dialog.querySelector("[data-whys-scroll]");
            requestAnimationFrame(() => {
                pane.scrollTop = trash ? 0 : pane.scrollHeight;
            });
        }
    }

    dialogs.forEach(dialog => {
        const trigger = dialog.parentElement.querySelector("[data-whys-open]");

        trigger.addEventListener("click", () => {
            if (typeof dialog.showModal !== "function") {
                // Older browsers: show the same contents as an inline dialog.
                dialog.setAttribute("open", "");
            } else {
                dialog.showModal();
            }
            document.documentElement.classList.add("whys-sms-open");
            update(dialog, dialog.dataset.view);
        });

        const close = () => {
            if (typeof dialog.close === "function") dialog.close();
            else {
                dialog.removeAttribute("open");
                document.documentElement.classList.remove("whys-sms-open");
                trigger.focus({ preventScroll: true });
            }
        };

        dialog.querySelectorAll("[data-whys-close]").forEach(button => {
            button.addEventListener("click", close);
        });

        dialog.addEventListener("close", () => {
            document.documentElement.classList.remove("whys-sms-open");
            trigger.focus({ preventScroll: true });
        });

        dialog.addEventListener("click", event => {
            if (event.target !== dialog) return;
            const bounds = dialog.getBoundingClientRect();
            if (event.clientX < bounds.left || event.clientX > bounds.right ||
                event.clientY < bounds.top || event.clientY > bounds.bottom) close();
        });

        dialog.querySelector("[data-whys-trash]").addEventListener("click", () => {
            update(dialog, dialog.dataset.currentView === "trash" ? "inbox" : "trash");
        });

        dialog.querySelector("[data-whys-restore]").addEventListener("click", () => {
            recovered = true;
            dialogs.forEach(item => update(item, item === dialog ? "inbox" : item.dataset.currentView || item.dataset.view, item === dialog));
        });
    });
})();
