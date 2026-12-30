/* Visual theme only. Material's palette remains responsible for light/dark. */
(() => {
    const root = document.documentElement;
    const key = "lucynotebook:theme";
    const accentKey = "lucynotebook:accent";
    const accents = { purple: "紫色", green: "绿色", pink: "粉色", sakura: "樱花", blue: "蓝色", orange: "橙色", black: "黑白" };
    const currentAccent = () => Object.hasOwn(accents, root.dataset.notebookAccent) ? root.dataset.notebookAccent : "purple";
    const names = { mytheme: "MyTheme", flatpaper: "FlatPaper" };
    const current = () => root.dataset.notebookTheme === "flatpaper" ? "flatpaper" : "mytheme";

    function updateButton() {
        const button = document.querySelector("#notebook-theme-switcher");
        if (!button) return;
        const theme = current();
        const next = theme === "mytheme" ? "flatpaper" : "mytheme";
        button.querySelector(".notebook-theme-name").textContent = names[theme];
        button.title = `当前主题：${names[theme]}，切换至 ${names[next]}`;
        button.setAttribute("aria-label", button.title);
    }

    function updateAccent() {
        const select = document.querySelector("#notebook-accent-select");
        if (!select) return;
        select.value = currentAccent();
        select.parentElement.title = `切换配色：${accents[currentAccent()]}`;
    }

    function setAccent(accent, save = true) {
        root.dataset.notebookAccent = Object.hasOwn(accents, accent) ? accent : "purple";
        if (save) {
            try { localStorage.setItem(accentKey, currentAccent()); } catch (_) {}
        }
        updateAccent();
    }

    function setTheme(theme, save = true) {
        root.dataset.notebookTheme = theme === "flatpaper" ? "flatpaper" : "mytheme";
        if (save) {
            try { localStorage.setItem(key, current()); } catch (_) {}
        }
        updateButton();
        updateAccent();
    }

    function mount() {
        const header = document.querySelector(".md-header__inner");
        if (!header) return;
        if (!header.querySelector("#notebook-theme-switcher")) {
            const button = document.createElement("button");
            button.type = "button";
            button.id = "notebook-theme-switcher";
            button.className = "md-header__button notebook-theme-switcher";
            button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18h1.5a1.5 1.5 0 0 0 0-3 1.5 1.5 0 0 1 0-3H16a5 5 0 0 0 5-5c0-4-4-7-9-7Z"/><path d="M7.5 10h.01M10.5 6.5h.01M15 7h.01M17.5 10.5h.01" stroke-width="2.8"/></svg><span class="notebook-theme-name"></span>';
            button.addEventListener("click", () => setTheme(current() === "mytheme" ? "flatpaper" : "mytheme"));
            // Put the selector beside Material's existing light/dark control.
            const palette = header.querySelector('[data-md-component="palette"]');
            const title = header.querySelector(".md-header__title");
            const anchor = palette || title;
            if (anchor) anchor.after(button);
            else header.append(button);
        }
        if (!header.querySelector("#notebook-accent-select")) {
            const control = document.createElement("div");
            control.className = "notebook-accent-control";
            const select = document.createElement("select");
            select.id = "notebook-accent-select";
            select.setAttribute("aria-label", "FlatPaper 配色");
            for (const [value, label] of Object.entries(accents)) select.add(new Option(label, value));
            select.addEventListener("change", () => setAccent(select.value));
            control.append(select);
            header.querySelector("#notebook-theme-switcher").after(control);
        }
        updateButton();
        updateAccent();
    }

    mount();
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount, { once: true });
    // Material navigation.instant replaces page fragments without a full reload.
    if (typeof document$ !== "undefined" && document$.subscribe) document$.subscribe(mount);
    window.addEventListener("storage", event => {
        if (event.key === key || event.key === null) setTheme(event.newValue, false);
        if (event.key === accentKey || event.key === null) setAccent(event.newValue, false);
    });
})();
