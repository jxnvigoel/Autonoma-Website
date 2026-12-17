// The loading screen stays until the app inside the page has drawn its first screen.
const load = document.getElementById("load"), toast = document.getElementById("toast");
const opened = Date.now();
try { sessionStorage.setItem("seen", "1"); } catch (e) { /* private window */ }

// The app is made for computers: on a phone, show a wider screen scaled down instead of a squashed one.
const app = document.getElementById("app"), WIDE = 720;
const fit = () => {
  const { clientWidth: w, clientHeight: h } = app.parentElement, k = Math.min(1, w / WIDE);
  app.style.cssText = k < 1 ? `width:${WIDE}px;height:${h / k}px;transform:scale(${k});transform-origin:0 0` : "";
};
addEventListener("resize", fit);
fit();
const show = () => setTimeout(() => load.classList.add("off"), Math.max(0, 1500 - (Date.now() - opened)));
setTimeout(show, 8000);

let timer;
addEventListener("message", (e) => {
  if (e.source !== app.contentWindow) return;
  if (e.data === "autonoma-ready") show();
  if (e.data === "autonoma-preview-only") {
    toast.textContent = "This is only a demo, so nothing happens here. It works in the real app.";
    toast.classList.add("up");
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove("up"), 4000);
  }
});
