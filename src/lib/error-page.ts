export function renderErrorPage(): string {
  return `<!doctype html>
<html lang="hy">
  <head>
    <meta charset="utf-8" />
    <title data-i18n="title">Էջը չհաջողվեց բեռնել</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { font: 15px/1.5 system-ui, -apple-system, sans-serif; background: #fafafa; color: #111; display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1.5rem; }
      .card { max-width: 28rem; width: 100%; text-align: center; padding: 2rem; }
      h1 { font-size: 1.25rem; margin: 0 0 0.5rem; }
      p { color: #4b5563; margin: 0 0 1.5rem; }
      .actions { display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap; }
      a, button { padding: 0.5rem 1rem; border-radius: 0.375rem; font: inherit; cursor: pointer; text-decoration: none; border: 1px solid transparent; }
      .primary { background: #111; color: #fff; }
      .secondary { background: #fff; color: #111; border-color: #d1d5db; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1 data-i18n="title">Էջը չհաջողվեց բեռնել</h1>
      <p data-i18n="message">Տեղի է ունեցել սխալ։ Փորձիր կրկին կամ վերադարձիր գլխավոր էջ։</p>
      <div class="actions">
        <button class="primary" onclick="location.reload()" data-i18n="retry">Կրկին փորձել</button>
        <a class="secondary" href="/" data-i18n="home">Գլխավոր էջ</a>
      </div>
    </div>
    <script>
      (function () {
        var text = {
          hy: { title: "Էջը չհաջողվեց բեռնել", message: "Տեղի է ունեցել սխալ։ Փորձիր կրկին կամ վերադարձիր գլխավոր էջ։", retry: "Կրկին փորձել", home: "Գլխավոր էջ" },
          en: { title: "This page didn't load", message: "Something went wrong on our end. You can try refreshing or head back home.", retry: "Try again", home: "Go home" },
          ru: { title: "Не удалось загрузить страницу", message: "Произошла ошибка. Попробуйте снова или вернитесь на главную.", retry: "Повторить", home: "На главную" }
        };
        var lang = "hy";
        try {
          var saved = localStorage.getItem("shtemarm-lang");
          if (saved === "hy" || saved === "en" || saved === "ru") lang = saved;
          else if ((navigator.language || "").slice(0, 2) === "ru") lang = "ru";
          else if ((navigator.language || "").slice(0, 2) === "en") lang = "en";
        } catch (e) {}
        document.documentElement.lang = lang;
        var t = text[lang];
        document.title = t.title;
        document.querySelectorAll("[data-i18n]").forEach(function (el) {
          var key = el.getAttribute("data-i18n");
          if (t[key]) el.textContent = t[key];
        });
      })();
    </script>
  </body>
</html>`;
}
