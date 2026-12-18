const statusRegion = document.querySelector(".copy-status");
let statusTimer;

function showStatus(message) {
  if (!statusRegion) return;
  window.clearTimeout(statusTimer);
  statusRegion.textContent = message;
  statusRegion.classList.add("is-visible");
  statusTimer = window.setTimeout(() => {
    statusRegion.classList.remove("is-visible");
  }, 1800);
}

async function copyText(value) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return;
    } catch {
      // Browser permissions can reject the modern API; use the local fallback.
    }
  }

  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.append(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  textarea.remove();
  if (!copied) throw new Error("copy command was rejected");
}

document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    const value = button.dataset.copy;
    if (!value) return;

    const previousLabel = button.textContent;
    button.disabled = true;
    try {
      await copyText(value);
      button.textContent = "已复制";
      showStatus("安装命令已复制");
    } catch {
      button.textContent = "复制失败";
      showStatus("无法自动复制，请手动选择命令");
    } finally {
      window.setTimeout(() => {
        button.textContent = previousLabel;
        button.disabled = false;
      }, 1600);
    }
  });
});

// 滚动揭示：reduced-motion 或无 IntersectionObserver 时保持全部可见。
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealTargets = document.querySelectorAll(
  ".section-intro, .baseline-map, .contract-list, .runtime-layout, .table-scroll, .quick-start-heading, .start-steps, .terminal",
);
if (!reduceMotion && "IntersectionObserver" in window) {
  document.body.classList.add("reveal-ready");
  revealTargets.forEach((el) => el.classList.add("reveal"));
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 },
  );
  revealTargets.forEach((el) => observer.observe(el));
}

// 语言分段切换器：点击与 ←/→/Home/End 键盘循环。
document.querySelectorAll(".lang-switch").forEach((group) => {
  const pills = Array.from(group.querySelectorAll(".lang-pill"));
  const commands = document.querySelectorAll(".gen-command");

  function activate(pill) {
    pills.forEach((p) => p.setAttribute("aria-pressed", String(p === pill)));
    commands.forEach((cmd) =>
      cmd.classList.toggle("is-active", cmd.dataset.lang === pill.dataset.lang),
    );
  }

  pills.forEach((pill, index) => {
    pill.addEventListener("click", () => activate(pill));
    pill.addEventListener("keydown", (event) => {
      const last = pills.length - 1;
      let next = null;
      if (event.key === "ArrowRight") next = index === last ? 0 : index + 1;
      else if (event.key === "ArrowLeft") next = index === 0 ? last : index - 1;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = last;
      if (next === null) return;
      event.preventDefault();
      pills[next].focus();
      activate(pills[next]);
    });
  });
});
