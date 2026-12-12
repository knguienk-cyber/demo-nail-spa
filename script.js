const tabs = document.querySelectorAll(".tab");
const items = document.querySelectorAll(".price-item");
const demoButtons = document.querySelectorAll("[data-demo-action]");
const demoNotice = document.getElementById("demoNotice");
const selectedCountEl = document.getElementById("selectedCount");
const selectedSummaryEl = document.getElementById("selectedSummary");
const copyOrderBtn = document.getElementById("copyOrderBtn");
const clearOrderBtn = document.getElementById("clearOrderBtn");
const copyFeedbackEl = document.getElementById("copyFeedback");

const selectedServices = new Map();

function formatVnd(amount) {
  return `${amount.toLocaleString("vi-VN")}đ`;
}

function renderEstimator() {
  const count = selectedServices.size;
  selectedCountEl.textContent = String(count);

  if (count === 0) {
    selectedSummaryEl.textContent = 'Chưa chọn dịch vụ nào — bấm "+ Chọn" ở trên để ước tính';
    copyOrderBtn.disabled = true;
    clearOrderBtn.disabled = true;
    return;
  }

  let totalPrice = 0;
  let totalMins = 0;
  selectedServices.forEach(({ price, mins }) => {
    totalPrice += price;
    totalMins += mins;
  });

  selectedSummaryEl.textContent = `Tổng dự kiến: ${formatVnd(totalPrice)} • Khoảng ${totalMins} phút`;
  copyOrderBtn.disabled = false;
  clearOrderBtn.disabled = false;
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const selected = tab.dataset.category;

    tabs.forEach((btn) => {
      const isCurrent = btn === tab;
      btn.classList.toggle("active", isCurrent);
      btn.setAttribute("aria-selected", String(isCurrent));
    });

    items.forEach((item) => {
      item.classList.toggle("hidden", item.dataset.category !== selected);
    });
  });
});

items.forEach((item) => {
  const btn = item.querySelector(".pick-btn");
  if (!btn) return;

  btn.addEventListener("click", () => {
    const name = item.dataset.name;
    const price = Number(item.dataset.price || 0);
    const mins = Number(item.dataset.mins || 0);

    if (selectedServices.has(name)) {
      selectedServices.delete(name);
      item.classList.remove("selected");
      btn.classList.remove("picked");
      btn.textContent = "+ Chọn";
      btn.setAttribute("aria-pressed", "false");
    } else {
      selectedServices.set(name, { price, mins });
      item.classList.add("selected");
      btn.classList.add("picked");
      btn.textContent = "Đã chọn";
      btn.setAttribute("aria-pressed", "true");
    }

    copyFeedbackEl.textContent = "";
    renderEstimator();
  });
});

copyOrderBtn?.addEventListener("click", async () => {
  if (selectedServices.size === 0) return;

  let totalPrice = 0;
  const names = [];
  selectedServices.forEach((info, name) => {
    totalPrice += info.price;
    names.push(name);
  });

  const message = `Chào tiệm, mình muốn đặt lịch các dịch vụ: ${names.join(", ")} (dự kiến ${formatVnd(totalPrice)}). Không biết hôm nay còn khung giờ nào trống ạ?`;

  try {
    await navigator.clipboard.writeText(message);
    copyFeedbackEl.textContent = "Đã copy tin nhắn mẫu! Bạn có thể dán thẳng vào Zalo hoặc Messenger.";
  } catch {
    copyFeedbackEl.textContent = `Tin nhắn gợi ý: "${message}"`;
  }
});

clearOrderBtn?.addEventListener("click", () => {
  selectedServices.clear();
  items.forEach((item) => {
    item.classList.remove("selected");
    const btn = item.querySelector(".pick-btn");
    if (btn) {
      btn.classList.remove("picked");
      btn.textContent = "+ Chọn";
      btn.setAttribute("aria-pressed", "false");
    }
  });
  copyFeedbackEl.textContent = "";
  renderEstimator();
});

demoButtons.forEach((btn) => {
  btn.addEventListener("click", (event) => {
    event.preventDefault();
    const channel = btn.dataset.demoAction;
    if (demoNotice) {
      demoNotice.textContent = `Nút mẫu (${channel}): khi làm cho khách thật, nút này sẽ mở thẳng link ${channel} của tiệm.`;
    }
  });
});
