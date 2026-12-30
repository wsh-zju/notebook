/* Separate font preferences from the visual theme. Load optional webfonts on demand. */
(() => {
    if (window.notebookFonts) return;
    const root = document.documentElement;
    const fontDirectory = new URL("../fonts/", document.currentScript.src);
    const groups = {
        zh: {
            title: "中文字体", variable: "--nb-zh-font", options: {
                default: ["跟随主题", ""],
                wenkai: ["霞鹜文楷屏幕阅读版", '"LXGW WenKai Screen", "Kaiti SC", KaiTi, serif'],
                // OFL-1.1; https://github.com/maoken-fonts/MaokenYingBiKaiShuJ
                maoken: ["猫啃硬笔楷书", '"MaokenYingBiKaiShuJ", "LXGW WenKai Screen", "Kaiti SC", KaiTi, serif'],
                xiaowei: ["站酷小薇体", '"ZCOOL XiaoWei", "Noto Sans SC", "PingFang SC", serif'],
                song: ["思源宋体", '"Noto Serif SC", "Songti SC", SimSun, serif', "Noto+Serif+SC:wght@400;600;700"],
                sans: ["思源黑体", '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif', "Noto+Sans+SC:wght@400;600;700"],
                mashan: ["马善政毛笔楷书", '"Ma Shan Zheng", "Kaiti SC", KaiTi, serif', "Ma+Shan+Zheng"],
                kai: ["系统楷体", '"Kaiti SC", KaiTi, "LXGW WenKai Screen", serif']
            }
        },
        en: {
            title: "英文字体", variable: "--nb-en-prefix", options: {
                default: ["跟随中文 / 主题", ""],
                edu_nsw: ["Edu NSW ACT Foundation", '"Edu NSW ACT Foundation", '],
                edu_vic: ["Edu VIC WA NT Beginner", '"Edu VIC WA NT Beginner", '],
                andika: ["Andika", '"Andika", '],
                lora: ["Lora", '"Lora", ', "Lora:wght@400;600;700"],
                garamond: ["EB Garamond", '"EB Garamond", ', "EB+Garamond:wght@400;600;700"],
                literata: ["Literata", '"Literata", ', "Literata:wght@400;600;700"],
                inter: ["Inter", '"Inter", ', "Inter:wght@400;600;700"],
                georgia: ["Georgia", '"Georgia", ']
            }
        },
        code: {
            title: "代码字体", variable: "--nb-code-font", options: {
                default: ["跟随主题（JetBrains Mono）", ""],
                jetbrains: ["JetBrains Mono", '"JetBrains Mono", Consolas, monospace'],
                fira: ["Fira Code", '"Fira Code", Consolas, monospace', "Fira+Code:wght@400;600;700"],
                plex: ["IBM Plex Mono", '"IBM Plex Mono", Consolas, monospace', "IBM+Plex+Mono:wght@400;600;700"],
                source: ["Source Code Pro", '"Source Code Pro", Consolas, monospace', "Source+Code+Pro:wght@400;600;700"],
                system: ["系统等宽（Menlo / Consolas）", 'Menlo, Consolas, monospace']
            }
        }
    };
    const storageKey = group => "lucynotebook:font:" + group;
    const selected = {};
    const loaded = new Set();
    // Prefer bundled fonts. A checkout without downloaded assets keeps the
    // existing online behavior until tools/localize_fonts.py is run.
    const localFontsReady = new Promise(resolve => {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = new URL("local-fonts.css", fontDirectory).href;
        link.onload = () => resolve(true);
        link.onerror = () => { link.remove(); resolve(false); };
        document.head.append(link);
    });
    function loadRemoteStylesheet(url) {
        if (loaded.has(url)) return;
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = url;
        link.addEventListener("error", () => {
            loaded.delete(url);
            link.remove();
        }, { once: true });
        loaded.add(url);
        document.head.append(link);
    }
    localFontsReady.then(available => {
        if (available) return;
        loadRemoteStylesheet("https://npm.elemecdn.com/lxgw-wenkai-screen-webfont@1.1.0/style.css");
        loadRemoteStylesheet("https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&display=swap");
        loadRemoteStylesheet("https://fonts.googleapis.com/css2?family=ZCOOL+XiaoWei&display=swap");
    });
    let maokenState = "idle";

    function updateMaokenStatus() {
        const status = document.getElementById("notebook-font-status");
        if (!status) return;
        status.hidden = selected.zh !== "maoken";
        status.textContent = {
            idle: "",
            loading: "正在加载猫啃硬笔楷书…",
            ready: "猫啃硬笔楷书已加载",
            failed: "猫啃硬笔楷书加载失败，暂时显示后备字体。可重选重试。"
        }[maokenState];
        status.dataset.state = maokenState;
    }

    async function loadMaoken() {
        if (maokenState === "loading" || maokenState === "ready") return;
        maokenState = "loading";
        updateMaokenStatus();
        // Prefer installed or same-origin font files. The pinned upstream TTF
        // on jsDelivr is a fallback when the local font has not been added.
        const local = new URL("MaokenYingBiKaiShuJ.ttf", fontDirectory).href;
        const cdn = "https://cdn.jsdelivr.net/gh/maoken-fonts/MaokenYingBiKaiShuJ@0.09/MaokenYingBiKaiShuJ_0.09.ttf";
        const available = await localFontsReady;
        const sources = `local("MaokenYingBiKaiShuJ"), local("猫啃硬笔楷书"), url("${local}") format("truetype")`;
        const face = new FontFace("MaokenYingBiKaiShuJ",
            available ? sources : sources + `, url("${cdn}") format("truetype")`,
            { style: "normal", weight: "400", display: "swap" });
        document.fonts.add(face);
        face.load().then(() => {
            maokenState = "ready";
            updateMaokenStatus();
        }).catch(() => {
            document.fonts.delete(face);
            maokenState = "failed";
            updateMaokenStatus();
        });
    }

    function setFont(group, value, save = true) {
        const config = groups[group];
        if (!Object.hasOwn(config.options, value)) value = "default";
        selected[group] = value;
        const [, stack, webfont] = config.options[value];
        if (group === "zh" && value === "maoken") loadMaoken();
        if (group === "zh") updateMaokenStatus();
        if (webfont) localFontsReady.then(available => {
            if (available) return;
            loadRemoteStylesheet(webfont.startsWith("https://")
                ? webfont
                : "https://fonts.googleapis.com/css2?family=" + webfont + "&display=swap");
        });
        if (stack) root.style.setProperty(config.variable, stack);
        else root.style.removeProperty(config.variable);
        if (save) {
            try {
                if (value === "default") localStorage.removeItem(storageKey(group));
                else localStorage.setItem(storageKey(group), value);
            } catch (_) {}
        }
        const select = document.getElementById("notebook-font-" + group);
        if (select) select.value = value;
    }

    for (const group of Object.keys(groups)) {
        let value = "default";
        try { value = localStorage.getItem(storageKey(group)) || "default"; } catch (_) {}
        setFont(group, value, false);
    }

    function getDialog() {
        let dialog = document.getElementById("notebook-font-dialog");
        if (dialog) return dialog;
        dialog = document.createElement("dialog");
        dialog.id = "notebook-font-dialog";
        dialog.className = "notebook-font-dialog";
        dialog.setAttribute("aria-labelledby", "notebook-font-title");
        dialog.innerHTML = `
            <div class="notebook-font-heading">
                <h2 id="notebook-font-title">字体设置</h2>
                <button type="button" class="notebook-font-close" aria-label="关闭字体设置">×</button>
            </div>
            <div class="notebook-font-fields"></div>
            <div class="notebook-font-preview">
                <div>计算机网络 · Lucy's Notebook</div>
                <code>const hello = "Hello, world!";</code>
            </div>
            <p id="notebook-font-status" class="notebook-font-status" role="status" hidden></p>
            <div class="notebook-font-actions">
                <button type="button" class="notebook-font-reset">恢复默认</button>
                <button type="button" class="notebook-font-done">完成</button>
            </div>`;
        const fields = dialog.querySelector(".notebook-font-fields");
        for (const [group, config] of Object.entries(groups)) {
            const label = document.createElement("label");
            label.htmlFor = "notebook-font-" + group;
            label.textContent = config.title;
            const select = document.createElement("select");
            select.id = label.htmlFor;
            for (const [value, [name]] of Object.entries(config.options)) {
                select.add(new Option(name, value));
            }
            select.value = selected[group];
            select.addEventListener("change", () => setFont(group, select.value));
            label.append(select);
            fields.append(label);
        }
        dialog.querySelector(".notebook-font-close").addEventListener("click", () => dialog.close());
        dialog.querySelector(".notebook-font-done").addEventListener("click", () => dialog.close());
        dialog.querySelector(".notebook-font-reset").addEventListener("click", () => {
            for (const group of Object.keys(groups)) setFont(group, "default");
        });
        dialog.addEventListener("click", event => {
            const rect = dialog.getBoundingClientRect();
            if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right ||
                event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
        });
        document.body.append(dialog);
        updateMaokenStatus();
        return dialog;
    }

    function mount(header) {
        if (header.querySelector("#notebook-font-switcher")) return;
        const button = document.createElement("button");
        button.type = "button";
        button.id = "notebook-font-switcher";
        button.className = "md-header__button notebook-font-switcher";
        button.setAttribute("aria-label", "字体设置");
        button.setAttribute("aria-haspopup", "dialog");
        button.setAttribute("aria-controls", "notebook-font-dialog");
        button.title = "字体设置";
        button.textContent = "Aa";
        button.addEventListener("click", () => {
            const dialog = getDialog();
            if (!dialog.open) dialog.showModal();
        });
        const anchor = header.querySelector(".notebook-accent-control") || header.querySelector("#notebook-theme-switcher");
        if (anchor) anchor.after(button);
        else header.append(button);
    }
    window.notebookFonts = { mount };
    window.addEventListener("storage", event => {
        for (const group of Object.keys(groups)) {
            if (event.key === storageKey(group) || event.key === null) setFont(group, event.newValue, false);
        }
    });
})();
