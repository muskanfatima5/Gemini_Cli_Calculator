(() => {
  const display = document.getElementById("display");
  const resultLine = document.getElementById("resultLine");
  const resultText = document.getElementById("resultText");
  let current = "";

  function updateDisplay() { display.textContent = current || "0"; }
  function append(value) { current += value; updateDisplay(); }
  function backspace() { current = current.slice(0, -1); updateDisplay(); }
  function clearAll() { current = ""; updateDisplay(); hideResult(); }
  function showResult(r) { resultLine.hidden = false; resultText.textContent = r; }
  function hideResult() { resultLine.hidden = true; resultText.textContent = ""; }

  async function compute() {
    if (!current.trim()) return;
    try {
      const resp = await fetch("/api/calc", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({expr: current})
      });
      const j = await resp.json();
      if (!resp.ok) throw new Error(j.error || "Calculation error");
      showResult(j.result);
      current = String(j.result);
      updateDisplay();
    } catch (err) {
      showResult("Error: " + err.message);
    }
  }

  document.querySelectorAll(".keys button").forEach(btn => {
    btn.addEventListener("click", () => {
      const val = btn.getAttribute("data-value");
      const action = btn.getAttribute("data-action");
      if (val) { append(val); }
      else if (action) {
        if (action === "clear") clearAll();
        else if (action === "back") backspace();
        else if (action === "equals") compute();
        else if (action === "percent") append("/100");
      }
    });
  });

  window.addEventListener("keydown", (e) => {
    if ((e.key >= "0" && e.key <= "9") || "+-*/().".includes(e.key)) append(e.key);
    else if (e.key === "Enter") { e.preventDefault(); compute(); }
    else if (e.key === "Backspace") backspace();
    else if (e.key === "Escape") clearAll();
  });

  updateDisplay();
})();
