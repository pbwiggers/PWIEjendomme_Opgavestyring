const tasks = [
  {
    id: 1,
    title: "Udskift vandhane i badeværelse",
    description: "Vandhanen drypper og skal udskiftes.",
    property: "Østerbrogade 42",
    category: "Vedligeholdelse",
    due: "16. dec",
    assignee: "ML",
    status: "todo",
  },
  {
    id: 2,
    title: "Kontrol af brandalarm",
    description: "Årlig kontrol af brandalarmer i stueetagen.",
    property: "Vesterbrogade 102",
    category: "Sikkerhed",
    due: "17. dec",
    assignee: "JN",
    status: "todo",
  },
  {
    id: 3,
    title: "Måling af indendørsklima",
    description: "Tag målinger i stue og 1. sal.",
    property: "Frederiksberg Allé 18",
    category: "Teknisk",
    due: "18. dec",
    assignee: "AK",
    status: "todo",
  },
  {
    id: 4,
    title: "Reparation af vindueslåse",
    description: "To låse i nordfløjen fungerer ikke.",
    property: "Østerbrogade 42",
    category: "Vedligeholdelse",
    due: "15. dec",
    assignee: "ML",
    status: "progress",
  },
  {
    id: 5,
    title: "Renovering af opgang",
    description: "Malning af trapper og vedligehold af gelænder.",
    property: "Frederiksberg Allé 18",
    category: "Renovering",
    due: "20. dec",
    assignee: "SH",
    status: "progress",
  },
  {
    id: 6,
    title: "Flytte parkeringsskilte",
    description: "Nye skilte skal monteres ved indkørslen.",
    property: "Nørrebrogade 88",
    category: "Udvendigt",
    due: "19. dec",
    assignee: "JN",
    status: "progress",
  },
  {
    id: 7,
    title: "Skade efter vandindtrængning",
    description: "Afventer tilbud fra forsikringens håndværker.",
    property: "Vesterbrogade 102",
    category: "Skade",
    due: "14. dec",
    assignee: "AK",
    status: "waiting",
  },
  {
    id: 8,
    title: "Godkendelse af glasreparation",
    description: "Ejerrepræsentationen mangler godkendelse.",
    property: "Amagerbrogade 211",
    category: "Vedligeholdelse",
    due: "I dag",
    assignee: "ML",
    status: "waiting",
  },
  {
    id: 9,
    title: "Udskiftning af loftlampe",
    description: "Ny LED-armatur installeret i entréen.",
    property: "Østerbrogade 42",
    category: "Teknisk",
    due: "12. dec",
    assignee: "JN",
    status: "done",
  },
  {
    id: 10,
    title: "Rengøring af tagrender",
    description: "Tagrender renset og kontrolleret.",
    property: "Frederiksberg Allé 18",
    category: "Rengøring",
    due: "11. dec",
    assignee: "SH",
    status: "done",
  },
  {
    id: 11,
    title: "Elinstallation i kælder",
    description: "Stikdåser installeret og sikret.",
    property: "Vesterbrogade 102",
    category: "Teknisk",
    due: "10. dec",
    assignee: "AK",
    status: "done",
  },
  {
    id: 12,
    title: "Udskift låse i postrum",
    description: "Nye låse monteret og nøgler registreret.",
    property: "Nørrebrogade 88",
    category: "Sikkerhed",
    due: "9. dec",
    assignee: "ML",
    status: "done",
  },
];

const board = document.querySelector("#board");
const dialog = document.querySelector("#taskDialog");
const form = document.querySelector("#taskForm");
const searchInput = document.querySelector("#searchInput");

function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = value;
  return element.innerHTML;
}

function renderTasks(filter = "") {
  document.querySelectorAll(".column").forEach((column) => {
    const status = column.dataset.status;
    const list = column.querySelector(".task-list");
    const normalized = filter.trim().toLowerCase();
    const visibleTasks = tasks.filter((task) => {
      return task.status === status &&
        (!normalized || `${task.title} ${task.description} ${task.property} ${task.category}`.toLowerCase().includes(normalized));
    });

    list.innerHTML = visibleTasks.map((task) => `
      <article class="task-card ${task.status}" data-id="${task.id}">
        <div class="task-card-top">
          <span class="category">${escapeHtml(task.category)}</span>
          ${task.status === "waiting" ? '<span class="priority" title="Prioritet">◆</span>' : '<span></span>'}
        </div>
        <h4>${escapeHtml(task.title)}</h4>
        <p>${escapeHtml(task.description)}</p>
        <div class="task-meta">
          <div>
            <div class="property">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3L2 10v11h7v-6h6v6h7V10L12 3Z"/></svg>
              ${escapeHtml(task.property)}
            </div>
          </div>
          <div class="assignee">
            <span class="due ${task.status === "waiting" ? "overdue" : ""}">${escapeHtml(task.due)}</span>
            <span class="mini-avatar">${escapeHtml(task.assignee)}</span>
          </div>
        </div>
      </article>
    `).join("");

    const count = visibleTasks.length;
    column.querySelector(".column-count").textContent = count;
  });

  document.querySelector("#openCount").textContent = tasks.filter((task) => task.status !== "done").length;
  document.querySelector("#pendingCount").textContent = tasks.filter((task) => task.status === "waiting").length;
  document.querySelector("#doneCount").textContent = tasks.filter((task) => task.status === "done").length + 24;
}

function openDialog(status = "todo") {
  form.reset();
  form.elements.status.value = status;
  form.elements.due.value = "2026-12-18";
  dialog.showModal();
  setTimeout(() => form.elements.title.focus(), 50);
}

document.querySelector("#newTaskButton").addEventListener("click", () => openDialog());
document.querySelectorAll(".add-task").forEach((button) => {
  button.addEventListener("click", () => openDialog(button.closest(".column").dataset.status));
});
document.querySelectorAll(".dialog-close").forEach((button) => {
  button.addEventListener("click", () => dialog.close());
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const data = new FormData(form);
  const dueDate = data.get("due");
  const due = dueDate
    ? new Intl.DateTimeFormat("da-DK", { day: "numeric", month: "short" }).format(new Date(`${dueDate}T12:00:00`))
    : "Ingen frist";

  tasks.unshift({
    id: Date.now(),
    title: data.get("title").trim(),
    description: data.get("description").trim() || "Ingen beskrivelse",
    property: data.get("property"),
    category: data.get("category"),
    due,
    assignee: "JN",
    status: data.get("status"),
  });

  renderTasks(searchInput.value);
  dialog.close();
});

searchInput.addEventListener("input", () => renderTasks(searchInput.value));
document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
});

document.querySelector(".menu-button").addEventListener("click", () => {
  document.querySelector(".sidebar").classList.toggle("open");
});

document.querySelector("#filterButton").addEventListener("click", () => {
  const count = document.querySelector("#filterCount");
  count.hidden = !count.hidden;
  board.classList.toggle("filtered");
});

document.querySelectorAll(".nav-item[data-view]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
  });
});

renderTasks();
