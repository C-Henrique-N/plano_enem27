/* =========================================================
   STUDYCORE — CENTRAL DE ESTUDOS ENEM 2027
   Funcionalidades principais
========================================================= */
if (!window.__studycoreLoaded) {
  window.__studycoreLoaded = true;

  const $ = (id) => document.getElementById(id);

  function setMobileDrawer(open) {
    const backdrop = $("mobileDrawerBackdrop");
    const openBtn = $("openMobileDrawer");

    document.body.classList.toggle("mobile-drawer-open", open);
    if (openBtn) openBtn.setAttribute("aria-expanded", String(open));
    if (backdrop) {
      backdrop.hidden = !open;
      backdrop.classList.toggle("open", open);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    $("openMobileDrawer")?.addEventListener("click", (e) => {
      e.preventDefault();
      setMobileDrawer(true);
    });
    $("closeMobileDrawer")?.addEventListener("click", (e) => {
      e.preventDefault();
      setMobileDrawer(false);
    });
    $("mobileDrawerBackdrop")?.addEventListener("click", () => setMobileDrawer(false));

    document.querySelectorAll(".sidebar [data-view]").forEach((btn) => {
      btn.addEventListener("click", () => setMobileDrawer(false));
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMobileDrawer(false);
  });

  function openPosterManager() {
    const backdrop = $("posterManagerBackdrop");
    if (!backdrop) return;
    backdrop.hidden = false;
    backdrop.style.display = "flex";
    renderPosters();
  }

  function closePosterManager() {
    const backdrop = $("posterManagerBackdrop");
    if (!backdrop) return;
    backdrop.hidden = true;
    backdrop.style.display = "none";
  }

  $("togglePosterManagerBtn")?.addEventListener("click", openPosterManager);
  $("closePosterManagerBtn")?.addEventListener("click", closePosterManager);
  $("posterManagerBackdrop")?.addEventListener("click", event => {
    if (event.target === $("posterManagerBackdrop")) closePosterManager();
  });

  $("posterImageInput")?.addEventListener("change", event => {
    const file = event.target.files?.[0];
    if ($("posterImageName")) {
      $("posterImageName").textContent = file ? file.name : "Nenhum arquivo";
    }
  });

  $("posterAudioInput")?.addEventListener("change", event => {
    const file = event.target.files?.[0];
    if ($("posterAudioName")) {
      $("posterAudioName").textContent = file ? file.name : "Nenhum arquivo";
    }
  });

// Fundo geral do site (separado do banner)
$("siteBgUpload")?.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file || !file.type.startsWith("image/")) return;
  try {
    const bg = await fileToCompressedDataUrl(file, 1600, 0.75);
    data.customization = { ...(data.customization || {}), siteBg: bg };
    saveData();
    applyProfileCustomization();
    showToast("Fundo do layout atualizado!");
  } catch {
    showToast("Imagem grande demais para o armazenamento local.");
  }
  e.target.value = "";
});

$("clearSiteBgBtn")?.addEventListener("click", () => {
  data.customization = { ...(data.customization || {}), siteBg: "" };
  saveData();
  applyProfileCustomization();
  showToast("Fundo do site removido.");
});

$("clearBannerCoverBtn")?.addEventListener("click", () => {
  data.customization = { ...(data.customization || {}), cover: "" };
  saveData();
  applyProfileCustomization();
  showToast("Banner removido.");
});

const STORAGE_KEY = "studycore_enem_2027";

const today = () => new Date().toISOString().slice(0, 10);

const defaultData = {
  records: [],
  tasks: {},
  profile: {
    name: "Cauã Henrique",
    goal: "Cibersegurança",
    institution: "Fatec",
    bio: "",
    avatar: ""
  },
  customization: {
    bannerColor: "#d96b27",
    cover: "",
    frame: "none",
    nameStyle: "clean"
  },
  posters: [],
  music: {
    title: "",
    artist: "",
    audio: ""
  },
  dates: {
    exam: "2027-11-07",
    fatec: "2027-05-01",
    fiap: "2027-12-01"
  },
  admissions: {
    fatec: "",
    fiap: ""
  },
  weekly: {},
  currentWeek: 1,
  selectedWeek: 1
};

let data = loadData();

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved ? {
      ...defaultData,
      ...saved,
      profile: { ...defaultData.profile, ...saved.profile },
      customization: { ...defaultData.customization, ...saved.customization },
      music: { ...defaultData.music, ...saved.music },
      posters: Array.isArray(saved.posters) ? saved.posters : [],
      dates: { ...defaultData.dates, ...saved.dates },
      admissions: { ...defaultData.admissions, ...saved.admissions }
    } : structuredClone(defaultData);
  } catch (error) {
    console.error("Erro ao carregar os dados:", error);
    return structuredClone(defaultData);
  }
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    updateDashboard();
  } catch (error) {
    console.error("Erro ao salvar:", error);
    showToast("Não foi possível salvar. Verifique o espaço disponível.");
  }
}

/* =========================================================
   NOTIFICAÇÕES
========================================================= */

let toastTimeout;

function showToast(message) {
  const toast = $("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove("show");
  }, 2800);
}

/* =========================================================
   NAVEGAÇÃO ENTRE ABAS
========================================================= */

const pageNames = {
  dashboard: "Visão geral",
  schedule: "Cronograma",
  records: "Registros",
  performance: "Desempenho",
  profile: "Meu perfil",
  settings: "Configurações"
};

function openView(viewName) {
  if (!pageNames[viewName]) return;

  document.querySelectorAll(".view").forEach(view => {
    view.classList.toggle("active", view.id === viewName);
  });

  document.querySelectorAll("[data-view]").forEach(button => {
    const isActive = button.dataset.view === viewName;
    button.classList.toggle("active", isActive);
    if (isActive) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });

  const pageTitle = $("pageTitle");
  if (pageTitle) pageTitle.textContent = pageNames[viewName];

  switch (viewName) {
    case "dashboard": updateDashboard(); break;
    case "schedule": renderSchedule(); break;
    case "records": renderRecords(); break;
    case "performance": updatePerformance(); break;
    case "profile": renderProfile(); break;
    case "settings": renderDates(); break;
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-view]").forEach(button => {
  button.addEventListener("click", event => {
    event.preventDefault();
    openView(button.dataset.view);
  });
});

/* =========================================================
   CRONOGRAMA E TROCA DE SEMANAS
========================================================= */

const weekPlans = {
  1: {
    title: "Semana 1 — Exatas e Natureza",
    description: "Foco em matemática, física e biologia.",
    days: [
      ["SEG", "Matemática", "Conteúdo e exercícios"],
      ["TER", "Física", "Teoria e aplicação"],
      ["QUA", "Biologia", "Estudo dos conteúdos"],
      ["QUI", "Matemática", "Resolução de questões"],
      ["SEX", "Revisão de Exatas", "Revisar conteúdos da semana"],
      ["SÁB", "Revisão de Natureza", "Consolidar os assuntos"],
      ["DOM", "Simulado de Exatas", "Avaliação semanal"]
    ]
  },
  2: {
    title: "Semana 2 — Humanas e Linguagens",
    description: "Foco em história, geografia e interpretação.",
    days: [
      ["SEG", "História", "Conteúdo e exercícios"],
      ["TER", "Geografia", "Teoria e aplicação"],
      ["QUA", "Português", "Interpretação de texto"],
      ["QUI", "Filosofia e Sociologia", "Estudo dos conteúdos"],
      ["SEX", "Revisão de Humanas", "Revisar conteúdos da semana"],
      ["SÁB", "Revisão de Linguagens", "Leitura e interpretação"],
      ["DOM", "Redação", "Produção e avaliação textual"]
    ]
  },
  3: {
    title: "Semana 3 — Exatas e Natureza",
    description: "Aprofundamento e prática de questões.",
    days: [
      ["SEG", "Matemática", "Aprofundamento dos conteúdos"],
      ["TER", "Física", "Questões e aplicações"],
      ["QUA", "Biologia", "Aprofundamento dos conteúdos"],
      ["QUI", "Matemática", "Lista de exercícios"],
      ["SEX", "Revisão de Exatas", "Revisar pontos difíceis"],
      ["SÁB", "Revisão de Natureza", "Consolidar os assuntos"],
      ["DOM", "Simulado de Exatas", "Avaliação semanal"]
    ]
  },
  4: {
    title: "Semana 4 — Humanas e Linguagens",
    description: "Consolidação dos conteúdos e avaliação.",
    days: [
      ["SEG", "História", "Aprofundamento dos conteúdos"],
      ["TER", "Geografia", "Questões e aplicações"],
      ["QUA", "Português", "Interpretação e gramática"],
      ["QUI", "Filosofia e Sociologia", "Revisão dos conteúdos"],
      ["SEX", "Revisão de Humanas", "Revisar pontos difíceis"],
      ["SÁB", "Revisão de Linguagens", "Leitura e interpretação"],
      ["DOM", "Simulado de Humanas e Linguagens", "Avaliação do ciclo"]
    ]
  }
};

function getTaskKey(week, day) {
  return `${week}-${day}`;
}

function setSelectedWeek(week) {
  const clamped = Math.min(4, Math.max(1, Number(week) || 1));
  data.selectedWeek = clamped;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error("Erro ao salvar semana:", e);
  }
  renderSchedule();
  updateDashboard();
}

document.addEventListener("click", event => {
  const weekBtn = event.target.closest("#weekTabs [data-week], [data-week]");
  if (weekBtn && weekBtn.closest("#schedule")) {
    event.preventDefault();
    setSelectedWeek(weekBtn.dataset.week);
    return;
  }
  if (event.target.closest("#prevWeek")) {
    event.preventDefault();
    const current = Number(data.selectedWeek) || 1;
    setSelectedWeek(current === 1 ? 4 : current - 1);
    return;
  }
  if (event.target.closest("#nextWeek")) {
    event.preventDefault();
    const current = Number(data.selectedWeek) || 1;
    setSelectedWeek(current === 4 ? 1 : current + 1);
    return;
  }
  if (event.target.closest("#resetCycle")) {
    event.preventDefault();
    setSelectedWeek(data.currentWeek || 1);
    showToast("Voltou para a semana atual do ciclo.");
  }
});

function renderSchedule() {
  const week = Number(data.selectedWeek) || 1;
  const plan = weekPlans[week];
  if (!plan) return;

  if ($("scheduleWeekTitle")) $("scheduleWeekTitle").textContent = plan.title;
  if ($("scheduleWeekDesc")) $("scheduleWeekDesc").textContent = plan.description;
  if ($("weekNumber")) $("weekNumber").textContent = `0${week} / 04`;

  document.querySelectorAll("[data-week]").forEach(button => {
    button.classList.toggle("selected", Number(button.dataset.week) === week);
  });

  const list = $("scheduleList");
  if (!list) return;
  list.innerHTML = "";

  const statuses = [
    { value: "pending", label: "Pendente", icon: "◷" },
    { value: "done", label: "Concluída", icon: "✓" },
    { value: "notdone", label: "Não realizada", icon: "×" }
  ];

  plan.days.forEach((day, index) => {
    const key = getTaskKey(week, index);
    const currentStatus = data.tasks[key] || "pending";

    const article = document.createElement("article");
    article.className = "schedule-day";

    const dayLabel = document.createElement("div");
    dayLabel.className = "schedule-day-label";
    dayLabel.textContent = day[0];

    const content = document.createElement("div");
    content.className = "schedule-day-content";

    const subject = document.createElement("strong");
    subject.textContent = day[1];

    const detail = document.createElement("small");
    detail.textContent = day[2];
    content.append(subject, detail);

    const actions = document.createElement("div");
    actions.className = "schedule-day-actions";

    const group = document.createElement("div");
    group.className = "task-status-group";
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", `Status de ${day[1]}`);

    statuses.forEach(status => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "task-status-btn";
      button.dataset.status = status.value;
      button.textContent = `${status.icon} ${status.label}`;
      button.setAttribute("aria-pressed", String(currentStatus === status.value));
      if (currentStatus === status.value) button.classList.add("selected");

      button.addEventListener("click", () => {
        data.tasks[key] = status.value;
        saveData();
        renderSchedule();
        showToast(`Status atualizado: ${status.label}.`);
      });

      group.appendChild(button);
    });

    actions.appendChild(group);
    article.append(dayLabel, content, actions);
    list.appendChild(article);
  });

  updateDashboard();
}

/* =========================================================
   REGISTROS
========================================================= */

const recordTypes = {
  study: "Horas estudadas",
  questions: "Questões resolvidas",
  lesson: "Aulas assistidas",
  flashcards: "Flashcards",
  review: "Revisões",
  mock: "Simulado",
  essay: "Redação"
};

function openRecordModal(record = null) {
  const backdrop = $("modalBackdrop");
  if (!backdrop) return;

  $("recordForm").reset();
  $("recordId").value = record?.id || "";
  $("recordType").value = record?.type || "study";
  $("recordAmount").value = record?.amount ?? "";
  $("recordDate").value = record?.date || today();
  $("recordSubject").value = record?.subject || "";
  $("recordScore").value = record?.score ?? "";
  $("recordNote").value = record?.note || "";

  $("modalTitle").textContent = record ? "Editar atividade" : "Adicionar atividade";
  $("modalEyebrow").textContent = record ? "EDITAR REGISTRO" : "NOVO REGISTRO";
  updateScoreField();

  backdrop.hidden = false;
  backdrop.style.display = "flex";
}

function closeRecordModal() {
  $("modalBackdrop").hidden = true;
  $("modalBackdrop").style.display = "none";
}

function updateScoreField() {
  const type = $("recordType").value;
  const show = type === "mock" || type === "essay";
  $("scoreField").hidden = !show;
  $("recordScore").required = false;
  $("recordScore").placeholder =
    type === "mock" ? "Percentual de acertos" : "Nota da redação";
}

$("recordType")?.addEventListener("change", updateScoreField);
$("newRecord")?.addEventListener("click", () => openRecordModal());
$("quickAdd")?.addEventListener("click", () => {
  openRecordModal();
  openView("records");
});
$("closeModal")?.addEventListener("click", closeRecordModal);
$("cancelRecord")?.addEventListener("click", closeRecordModal);
$("modalBackdrop")?.addEventListener("click", event => {
  if (event.target === $("modalBackdrop")) closeRecordModal();
});

$("recordForm")?.addEventListener("submit", event => {
  event.preventDefault();
  const id = $("recordId").value;

  const record = {
    id: id || `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    type: $("recordType").value,
    amount: Number($("recordAmount").value),
    date: $("recordDate").value,
    subject: $("recordSubject").value.trim(),
    score: $("recordScore").value === "" ? null : Number($("recordScore").value),
    note: $("recordNote").value.trim()
  };

  if (!record.date || record.amount < 0 || !Number.isFinite(record.amount)) {
    showToast("Confira os dados do registro.");
    return;
  }

  if (id) {
    const index = data.records.findIndex(item => item.id === id);
    if (index !== -1) data.records[index] = record;
  } else {
    data.records.push(record);
  }

  saveData();
  renderRecords();
  closeRecordModal();
  showToast(id ? "Registro atualizado!" : "Registro salvo!");
});

function renderRecords() {
  const table = $("recordsTable");
  if (!table) return;

  const records = [...data.records].sort((a, b) => b.date.localeCompare(a.date));
  $("recordCount").textContent = `${records.length} ${records.length === 1 ? "registro" : "registros"}`;
  table.innerHTML = "";

  if (!records.length) {
    table.innerHTML = `<tr><td colspan="5" class="empty-state">Nenhum registro por enquanto. Adicione sua primeira atividade.</td></tr>`;
    return;
  }

  records.forEach(record => {
    const tr = document.createElement("tr");
    const quantity = record.type === "study" ? `${record.amount}h` : record.amount;
    tr.innerHTML = `
      <td><strong>${escapeHTML(record.subject || recordTypes[record.type])}</strong></td>
      <td>${recordTypes[record.type] || "Atividade"}</td>
      <td>${formatDate(record.date)}</td>
      <td>${quantity}</td>
      <td>
        <button class="text-button edit-record" data-id="${record.id}">Editar</button>
        <button class="text-button delete-record" data-id="${record.id}">Excluir</button>
      </td>
    `;
    table.appendChild(tr);
  });

  table.querySelectorAll(".edit-record").forEach(button => {
    button.addEventListener("click", () => {
      const record = data.records.find(item => item.id === button.dataset.id);
      if (record) openRecordModal(record);
    });
  });

  table.querySelectorAll(".delete-record").forEach(button => {
    button.addEventListener("click", () => {
      if (!confirm("Deseja excluir este registro?")) return;
      data.records = data.records.filter(item => item.id !== button.dataset.id);
      saveData();
      renderRecords();
      showToast("Registro excluído.");
    });
  });
}

/* =========================================================
   FECHAMENTO SEMANAL
========================================================= */

function openWeeklyModal() {
  $("weeklyForm").reset();
  $("weeklyBackdrop").hidden = false;
  $("weeklyBackdrop").style.display = "flex";
}

function closeWeeklyModal() {
  $("weeklyBackdrop").hidden = true;
  $("weeklyBackdrop").style.display = "none";
  if ($("profileEditBackdrop")) { $("profileEditBackdrop").hidden = true; $("profileEditBackdrop").style.display = "none"; }
}

$("openWeekly")?.addEventListener("click", openWeeklyModal);
$("closeWeekly")?.addEventListener("click", closeWeeklyModal);
$("cancelWeekly")?.addEventListener("click", closeWeeklyModal);
$("weeklyBackdrop")?.addEventListener("click", event => {
  if (event.target === $("weeklyBackdrop")) closeWeeklyModal();
});

$("weeklyForm")?.addEventListener("submit", event => {
  event.preventDefault();
  const week = Number(data.selectedWeek);
  const fields = [
    ["weeklyHours", "study"],
    ["weeklyQuestions", "questions"],
    ["weeklyLessons", "lesson"],
    ["weeklyFlashcards", "flashcards"],
    ["weeklyReviews", "review"],
    ["weeklyMocks", "mock"],
    ["weeklyEssays", "essay"]
  ];

  const summary = { date: today(), note: $("weeklyNote").value.trim() };
  fields.forEach(([field, type]) => {
    const amount = Number($(field).value || 0);
    summary[type] = amount;
    if (amount > 0) {
      data.records.push({
        id: `${Date.now()}-${type}`,
        type,
        amount,
        date: today(),
        subject: `Fechamento da semana ${week}`,
        score: null,
        note: summary.note
      });
    }
  });

  const mockScore = $("weeklyMockScore").value;
  const essayScore = $("weeklyEssayScore").value;
  if (mockScore !== "") summary.mockScore = Number(mockScore);
  if (essayScore !== "") summary.essayScore = Number(essayScore);

  data.weekly[week] = summary;
  data.currentWeek = week < 4 ? week + 1 : 1;

  saveData();
  renderRecords();
  closeWeeklyModal();
  showToast("Fechamento semanal registrado!");
});

/* =========================================================
   PERFIL, PERSONALIZAÇÃO, CONQUISTAS, MÚSICA E PÔSTERES
========================================================= */

function fileToCompressedDataUrl(file, maxWidth = 1280, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function renderAchievements() {
  const wrap = $("achievementsGrid");
  if (!wrap) return;
  const totals = getTotals();
  const doneTasks = Object.values(data.tasks).filter(v => v === "done").length;

  const badges = [
    { title: "Primeiro Passo", desc: "Conclua 1 tarefa no cronograma", icon: "📘", tone: "purple", unlocked: doneTasks >= 1 },
    { title: "Foco Contínuo", desc: "Acumule 10h de estudo", icon: "🔥", tone: "ember", unlocked: totals.hours >= 10 },
    { title: "Banco de Questões", desc: "Resolva 100 questões", icon: "★", tone: "gold", unlocked: totals.questions >= 100 },
    { title: "Simulado em Dia", desc: "Faça seu 1º simulado", icon: "♛", tone: "crown", unlocked: totals.mocks >= 1 }
  ];

  wrap.innerHTML = badges.map(b => `
    <div class="pf-badge-card ${b.unlocked ? "unlocked" : ""}">
      <span class="pf-badge-medal pf-badge-medal--${b.tone}">${b.icon}</span>
      <b>${b.title}</b>
      <small>${b.desc}</small>
    </div>
  `).join("");
}

function renderPosters() {
  const showcaseCard = $("postersShowcaseCard");
  const grid = $("postersGrid");
  const settingsGrid = $("postersSettingsGrid");
  const posters = data.posters || [];

  if (grid) {
    grid.innerHTML = posters.map(p => `
      <article class="poster-card poster-showcase-card" data-poster-id="${p.id}">
        <div class="poster-media" style="background-image:url('${p.image || ""}')">
          <span class="poster-tag">${p.isAudio ? "♫ ÁUDIO" : "FOTO"}</span>
        </div>
        <div class="poster-body">
          <strong>${escapeHTML(p.title || "Sem título")}</strong>
          ${p.caption ? `<small>${escapeHTML(p.caption)}</small>` : ""}
          ${p.audio ? `<audio controls preload="none" src="${p.audio}"></audio>` : ""}
        </div>
      </article>
    `).join("");
  }

  if (!settingsGrid) return;

  if (!posters.length) {
    settingsGrid.innerHTML = `<p class="empty-state">Nenhum pôster adicionado ainda. Use os botões acima para criar.</p>`;
    return;
  }

  settingsGrid.innerHTML = posters.map(p => `
    <article class="poster-card" data-poster-id="${p.id}">
      <div class="poster-media" style="background-image:url('${p.image || ""}')">
        <span class="poster-tag">${p.isAudio ? "♫ ÁUDIO" : "FOTO"}</span>
        <button type="button" class="poster-remove" data-remove-poster="${p.id}" title="Remover">×</button>
      </div>
      <div class="poster-body">
        <input type="text" class="poster-inline-input poster-title-input" data-poster-title="${p.id}" value="${escapeHTML(p.title || "")}" placeholder="Título">
        <input type="text" class="poster-inline-input poster-caption-input" data-poster-caption="${p.id}" value="${escapeHTML(p.caption || "")}" placeholder="Legenda">
        <label class="poster-action-btn">🖼 Escolher foto<input type="file" accept="image/*" hidden data-poster-photo="${p.id}"></label>
        <label class="poster-action-btn">🔊 Escolher áudio<input type="file" accept="audio/*" hidden data-poster-audio="${p.id}"></label>
        ${p.audio ? `<small class="poster-audio-name">${escapeHTML(p.audioName || "audio.mp3")}</small><audio controls preload="none" src="${p.audio}"></audio>` : ""}
      </div>
    </article>
  `).join("");

  settingsGrid.querySelectorAll("[data-poster-title]").forEach(input => {
    input.addEventListener("change", () => {
      const target = (data.posters || []).find(item => item.id === input.dataset.posterTitle);
      if (target) { target.title = input.value.trim(); saveData(); renderPosters(); }
    });
  });

  settingsGrid.querySelectorAll("[data-poster-caption]").forEach(input => {
    input.addEventListener("change", () => {
      const target = (data.posters || []).find(item => item.id === input.dataset.posterCaption);
      if (target) { target.caption = input.value.trim(); saveData(); renderPosters(); }
    });
  });

  settingsGrid.querySelectorAll("[data-poster-photo]").forEach(input => {
    input.addEventListener("change", async () => {
      const file = input.files?.[0];
      if (!file || !file.type.startsWith("image/")) return;
      const target = (data.posters || []).find(item => item.id === input.dataset.posterPhoto);
      if (!target) return;
      target.image = await fileToCompressedDataUrl(file, 900, 0.82);
      saveData();
      renderPosters();
      showToast("Foto do pôster atualizada!");
    });
  });

  settingsGrid.querySelectorAll("[data-poster-audio]").forEach(input => {
    input.addEventListener("change", async () => {
      const file = input.files?.[0];
      if (!file || !file.type.startsWith("audio/")) return;
      const target = (data.posters || []).find(item => item.id === input.dataset.posterAudio);
      if (!target) return;
      target.audio = await fileToDataUrl(file);
      target.audioName = file.name;
      target.isAudio = true;
      saveData();
      renderPosters();
      showToast("Áudio do pôster atualizado!");
    });
  });

  settingsGrid.querySelectorAll("[data-remove-poster]").forEach(btn => {
    btn.addEventListener("click", () => {
      data.posters = (data.posters || []).filter(item => item.id !== btn.dataset.removePoster);
      saveData();
      renderPosters();
      showToast("Pôster removido.");
    });
  });
}

function applyProfileCustomization() {
  const cust = data.customization || {};
  const banner = $("profileShowcaseBanner");
  const nameEl = $("profileDisplayName");
  const avatarEl = $("profileAvatar");

  if (banner) {
    banner.style.setProperty("--banner-accent", cust.bannerColor || "#d96b27");
    banner.style.setProperty("--banner-cover", cust.cover ? `url("${cust.cover}")` : "none");
    banner.classList.toggle("has-cover", Boolean(cust.cover));
  }
  if ($("bannerColorInput")) $("bannerColorInput").value = cust.bannerColor || "#d96b27";
  if ($("frameSelect")) $("frameSelect").value = cust.frame || "none";
  if ($("nameStyleSelect")) $("nameStyleSelect").value = cust.nameStyle || "clean";

  if (avatarEl) avatarEl.dataset.frame = cust.frame || "none";
  if (nameEl) nameEl.dataset.nameStyle = cust.nameStyle || "clean";

  const audioEl = $("studyMusicPlayer");
  if (audioEl && data.music?.audio) audioEl.src = data.music.audio;
  if ($("musicTrackTitle")) $("musicTrackTitle").textContent = data.music?.title || "Nenhuma música selecionada";

  renderAchievements();
  renderPosters();

  document.documentElement.style.setProperty(
  "--site-bg-cover",
  cust.siteBg ? `url("${cust.siteBg}")` : "none"
);
document.body.classList.toggle("has-site-bg", Boolean(cust.siteBg));
}

function renderProfileProgressChart() {
  const canvas = $("profileProgressChart");
  if (!canvas || !canvas.getContext) return;

  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(280, Math.floor(rect.width || canvas.parentElement?.clientWidth || 600));
  const h = 190;

  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const now = new Date();
  const days = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const sum = (data.records || [])
      .filter(r => r.date === iso && r.type === "study")
      .reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
    days.push({ iso, sum });
  }

  const maxVal = Math.max(...days.map(d => d.sum), 1);
  const padL = 34;
  const padR = 14;
  const padT = 16;
  const padB = 26;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = 1;
  for (let g = 0; g <= 3; g++) {
    const y = padT + (plotH / 3) * g;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
  }

  const barW = Math.max(4, (plotW / days.length) * 0.62);
  days.forEach((d, idx) => {
    const x = padL + (idx / days.length) * plotW + ((plotW / days.length) - barW) / 2;
    const bh = (d.sum / maxVal) * plotH;
    const y = padT + plotH - bh;
    const accentColor = getComputedStyle(document.documentElement).getPropertyValue("--accent-bright").trim() || "#86b84e";
    ctx.fillStyle = d.sum > 0 ? accentColor : "rgba(255,255,255,0.12)";
    ctx.beginPath();
    ctx.roundRect(x, y, barW, Math.max(2, bh), [3, 3, 0, 0]);
    ctx.fill();
  });

  ctx.fillStyle = "#96818a";
  ctx.font = "10px Manrope, sans-serif";
  ctx.fillText(`${maxVal}h`, 4, padT + 8);
  ctx.fillText("0h", 8, padT + plotH);
  ctx.fillText("30d atrás", padL, h - 6);
  ctx.fillText("Hoje", w - padR - 24, h - 6);
}

function renderProfile() {
  const profile = data.profile || {};
  if ($("profileName")) $("profileName").value = profile.name || "";
  if ($("profileGoal")) $("profileGoal").value = profile.goal || "";
  if ($("profileInstitution")) $("profileInstitution").value = profile.institution || "";
  if ($("profileBio")) $("profileBio").value = profile.bio || "";

  if ($("profileDisplayName")) $("profileDisplayName").textContent = profile.name || "Estudante";
  if ($("sideName")) $("sideName").textContent = profile.name || "Estudante";
  if ($("bannerUserName")) $("bannerUserName").textContent = profile.name || "Estudante";
  if ($("bannerInstitution")) {
    $("bannerInstitution").textContent = `${profile.institution || "Instituição"} · ${profile.goal || "Objetivo"}`;
  }

  const initials = (profile.name || "CH")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join("") || "CH";

  ["profileAvatar", "sideAvatar", "topAvatar", "bannerAvatar"].forEach(id => {
    const element = $(id);
    if (!element) return;
    if (profile.avatar) {
      element.style.backgroundImage = `url("${profile.avatar}")`;
      element.style.backgroundSize = "cover";
      element.style.backgroundPosition = "center";
      element.textContent = "";
    } else {
      element.style.backgroundImage = "";
      element.textContent = initials;
    }
  });

  if ($("infoName")) $("infoName").textContent = profile.name || "Estudante";
  if ($("infoGoal")) {
    $("infoGoal").textContent = `${profile.institution || "Instituição"} · ${profile.goal || "Objetivo"}`;
  }
  if ($("infoDate")) {
    const yr = data.dates?.exam ? new Date(`${data.dates.exam}T12:00:00`).getFullYear() : 2027;
    $("infoDate").textContent = `ENEM ${yr}`;
  }
  if ($("profileSubtitle")) {
    $("profileSubtitle").textContent = "Sonhe. Planeje. Conquiste.";
  }
  if ($("profileBioView")) {
    $("profileBioView").textContent = profile.bio
      ? profile.bio
      : 'Sem descrição adicionada ainda. Clique em "Editar perfil" para escrever sobre seus objetivos.';
  }

  applyProfileCustomization();
  renderProfileProgressChart();
}


function setProfileEditorOpen(open) {
  const drawer = $("profileEditorDrawer");
  const btn = $("toggleEditProfileBtn");
  if (!drawer) return;
  drawer.hidden = !open;
  if (btn) btn.textContent = open ? "✕ Fechar edição" : "✎ Editar perfil";
}

function openProfileEditModal(tab = "info") {
  const backdrop = $("profileEditBackdrop");
  if (!backdrop) return;
  document.querySelectorAll(".pm-tab").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.pmTab === tab);
  });
  document.querySelectorAll(".pm-panel").forEach(panel => {
    panel.hidden = panel.dataset.pmPanel !== tab;
  });
  backdrop.hidden = false;
  backdrop.style.display = "flex";
}

function closeProfileEditModal() {
  const backdrop = $("profileEditBackdrop");
  if (!backdrop) return;
  backdrop.hidden = true;
  backdrop.style.display = "none";
}

$("toggleEditProfileBtn")?.addEventListener("click", () => openProfileEditModal("info"));
$("toggleEditBioBtn")?.addEventListener("click", () => openProfileEditModal("info"));
$("toggleEditPrefsBtn")?.addEventListener("click", () => openProfileEditModal("style"));
document.querySelectorAll('[data-view="profile-settings"]').forEach(btn => {
  btn.addEventListener("click", e => {
    e.preventDefault();
    openProfileEditModal("posters");
  });
});

document.querySelectorAll(".pm-tab").forEach(btn => {
  btn.addEventListener("click", () => openProfileEditModal(btn.dataset.pmTab));
});

$("closeProfileEditModal")?.addEventListener("click", closeProfileEditModal);
$("cancelProfileEditModal")?.addEventListener("click", closeProfileEditModal);
$("profileEditBackdrop")?.addEventListener("click", e => {
  if (e.target === $("profileEditBackdrop")) closeProfileEditModal();
});

$("saveProfile")?.addEventListener("click", () => {
  data.profile.name = $("profileName").value.trim() || "Estudante";
  data.profile.goal = $("profileGoal").value.trim();
  data.profile.institution = $("profileInstitution").value.trim();
  data.profile.bio = $("profileBio").value.trim();
  saveData();
  renderProfile();
  closeProfileEditModal();
  showToast("Perfil atualizado!");
});

$("avatarUpload")?.addEventListener("change", async event => {
  const file = event.target.files?.[0];
  if (!file || !file.type.startsWith("image/")) {
    showToast("Selecione uma imagem válida.");
    event.target.value = "";
    return;
  }
  try {
    let compressed = "";
    try {
      compressed = await fileToCompressedDataUrl(file, 512, 0.85);
    } catch {
      compressed = await fileToDataUrl(file);
    }
    data.profile.avatar = compressed;
    saveData();
    renderProfile();
    showToast("Foto de perfil atualizada!");
  } catch {
    showToast("Não foi possível carregar a foto de perfil.");
  }
  event.target.value = "";
});

$("bannerColorInput")?.addEventListener("input", e => {
  data.customization = { ...(data.customization || {}), bannerColor: e.target.value };
  saveData();
  applyProfileCustomization();
});

$("frameSelect")?.addEventListener("change", e => {
  data.customization = { ...(data.customization || {}), frame: e.target.value };
  saveData();
  applyProfileCustomization();
});

$("nameStyleSelect")?.addEventListener("change", e => {
  data.customization = { ...(data.customization || {}), nameStyle: e.target.value };
  saveData();
  applyProfileCustomization();
});

$("profileCoverUpload")?.addEventListener("change", async e => {
  const file = e.target.files?.[0];
  if (!file || !file.type.startsWith("image/")) return;
  try {
    const cover = await fileToCompressedDataUrl(file, 1600, 0.82);
    data.customization = { ...(data.customization || {}), cover };
    saveData();
    applyProfileCustomization();
    showToast("Capa do perfil atualizada!");
  } catch {
    showToast("Erro ao carregar capa.");
  }
  e.target.value = "";
});

$("musicFileUpload")?.addEventListener("change", async e => {
  const file = e.target.files?.[0];
  if (!file || !file.type.startsWith("audio/")) return;
  try {
    const audio = await fileToDataUrl(file);
    data.music = { title: file.name.replace(/\.[^.]+$/, ""), artist: "Áudio local", audio };
    saveData();
    applyProfileCustomization();
    showToast("Música de estudo carregada!");
  } catch {
    showToast("Erro ao carregar áudio.");
  }
  e.target.value = "";
});

async function addPosterItem({ isAudio }) {
  const title = ($("posterTitle")?.value || "").trim() || (isAudio ? "Pôster de Música" : "Pôster");
  const caption = ($("posterCaption")?.value || "").trim();
  const imgFile = $("posterImageInput")?.files?.[0];
  const audioFile = isAudio ? $("posterAudioInput")?.files?.[0] : null;

  if (!imgFile) {
    showToast("Escolha uma foto para o pôster.");
    return;
  }

  try {
    const image = await fileToCompressedDataUrl(imgFile, 900, 0.82);
    const audio = audioFile ? await fileToDataUrl(audioFile) : "";
    data.posters = [
      ...(data.posters || []),
      { id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`, title, caption, image, audio, audioName: audioFile ? audioFile.name : "", isAudio }
    ];
    saveData();
    renderPosters();
    $("posterTitle").value = "";
    $("posterCaption").value = "";
    $("posterImageInput").value = "";
    if ($("posterImageName")) $("posterImageName").textContent = "Nenhum arquivo";
    if ($("posterAudioInput")) $("posterAudioInput").value = "";
    if ($("posterAudioName")) $("posterAudioName").textContent = "Nenhum arquivo";
    showToast(isAudio ? "Pôster com áudio adicionado!" : "Pôster de foto adicionado!");
  } catch {
    showToast("Não foi possível salvar o pôster.");
  }
}

$("addPhotoPosterBtn")?.addEventListener("click", () => addPosterItem({ isAudio: false }));
$("addAudioPosterBtn")?.addEventListener("click", () => addPosterItem({ isAudio: true }));

/* =========================================================
   DATAS E OBJETIVOS DE INGRESSO
========================================================= */

$("saveDates")?.addEventListener("click", () => {
  data.dates.exam = $("examDate").value;
  data.dates.fatec = $("fatecDate").value;
  data.dates.fiap = $("fiapDate").value;
  saveData();
  updateDashboard();
  showToast("Datas salvas!");
});

function renderDates() {
  $("examDate").value = data.dates.exam;
  $("fatecDate").value = data.dates.fatec;
  $("fiapDate").value = data.dates.fiap;
}

document.querySelectorAll("[data-admission]").forEach(button => {
  button.addEventListener("click", () => {
    const institution = button.dataset.admission;
    const result = button.dataset.result;
    const message = result === "approved"
      ? "Confirmar que você passou nesta instituição?"
      : "Registrar que você não passou nesta etapa?";
    if (!confirm(message)) return;
    data.admissions[institution] = result;
    saveData();
    renderAdmissions();
    showToast("Resultado atualizado.");
  });
});

function renderAdmissions() {
  ["fatec", "fiap"].forEach(institution => {
    const result = data.admissions[institution];
    const card = $(`${institution}Card`);
    const lock = $(`${institution}Lock`);
    const feedback = $(`${institution}Feedback`);
    if (!card || !lock || !feedback) return;

    card.classList.toggle("approved", result === "approved");
    lock.textContent = result === "approved"
      ? "✓ CONCLUÍDO"
      : result === "not-approved" ? "↻ NOVA TENTATIVA" : "▣ BLOQUEADO";
    feedback.textContent = result === "approved"
      ? "Parabéns! Resultado registrado."
      : result === "not-approved" ? "Etapa registrada. Você pode planejar uma nova tentativa." : "";
  });
}

/* =========================================================
   DASHBOARD E INDICADORES
========================================================= */

function getTotals() {
  const totals = { hours: 0, questions: 0, lessons: 0, flashcards: 0, reviews: 0, mocks: 0, essays: 0 };
  data.records.forEach(record => {
    if (record.type === "study") totals.hours += record.amount;
    if (record.type === "questions") totals.questions += record.amount;
    if (record.type === "lesson") totals.lessons += record.amount;
    if (record.type === "flashcards") totals.flashcards += record.amount;
    if (record.type === "review") totals.reviews += record.amount;
    if (record.type === "mock") totals.mocks += record.amount;
    if (record.type === "essay") totals.essays += record.amount;
  });
  return totals;
}

function updateDashboard() {
  const totals = getTotals();
  $("totalHours").textContent = `${totals.hours}h`;
  $("totalQuestions").textContent = totals.questions;
  $("totalMocks").innerHTML = `${totals.mocks} <small>/ 22</small>`;
  $("totalEssays").innerHTML = `${totals.essays} <small>/ 22</small>`;

  $("recordHours").textContent = `${totals.hours}h`;
  $("recordLessons").textContent = totals.lessons;
  $("recordCards").textContent = totals.flashcards;
  $("recordReviews").textContent = totals.reviews;
  $("questionsBig").textContent = totals.questions;

  $("mockProgressText").textContent = `${Math.min(100, Math.round(totals.mocks / 22 * 100))}% da meta`;
  $("essayProgressText").textContent = `${Math.min(100, Math.round(totals.essays / 22 * 100))}% da meta`;

  const taskValues = Object.values(data.tasks);
  const done = taskValues.filter(value => value === "done").length;
  const notDone = taskValues.filter(value => value === "notdone").length;
  const pending = taskValues.length - done - notDone;
  const percentage = taskValues.length ? Math.round(done / taskValues.length * 100) : 0;

  $("doneTasks").textContent = done;
  $("pendingTasks").textContent = pending;
  $("notDoneTasks").textContent = notDone;

  $("overallPercent").textContent = `${percentage}%`;
  $("overallBar").style.width = `${percentage}%`;
  $("sideProgress").textContent = `${percentage}%`;
  $("sideProgressBar").style.width = `${percentage}%`;
  $("taskFraction").textContent = `${done} / ${taskValues.length}`;
  $("completionPercent").textContent = `${percentage}%`;
  $("completionLabel").textContent = `${done} de ${taskValues.length} tarefas`;

  const ring = $("overallRing");
  if (ring) {
    const circumference = 2 * Math.PI * 58;
    ring.style.strokeDasharray = circumference;
    ring.style.strokeDashoffset = circumference - (percentage / 100) * circumference;
  }

  const completionRing = $("completionRing");
  if (completionRing) {
    completionRing.style.background = `conic-gradient(var(--accent-bright) ${percentage}%, #27211f ${percentage}%)`;
  }

  $("todayLabel").textContent = new Date().toLocaleDateString("pt-BR", {
    weekday: "short", day: "2-digit", month: "short"
  });

  updateCountdown();
  updateWeekFocus();
  renderAdmissions();
  renderAchievements();

  const examLabel = $("examDateLabel");
  if (examLabel && data.dates.exam) {
    examLabel.textContent = new Date(`${data.dates.exam}T12:00:00`).toLocaleDateString("pt-BR", {
      month: "long", year: "numeric"
    });
  }

  $("fatecDateLabel").textContent = formatDate(data.dates.fatec);
  $("fiapDateLabel").textContent = formatDate(data.dates.fiap);
  $("profileHours").textContent = `${totals.hours}h`;
  $("profileQuestions").textContent = totals.questions;
  $("profileMocks").textContent = totals.mocks;
  if ($("profileDoneTasks")) $("profileDoneTasks").textContent = done;

  const weekHours = data.records
    .filter(record => {
      const diff = (new Date() - new Date(`${record.date}T12:00:00`)) / 86400000;
      return diff >= 0 && diff < 7 && record.type === "study";
    })
    .reduce((sum, record) => sum + record.amount, 0);
  $("weekHours").textContent = `${weekHours}h nesta semana`;
}

function updateCountdown() {
  if (!data.dates.exam) return;
  const exam = new Date(`${data.dates.exam}T12:00:00`);
  const days = Math.max(0, Math.ceil((exam - new Date()) / 86400000));
  $("countdownDays").textContent = days;
}

function updateWeekFocus() {
  const week = data.currentWeek || 1;
  const plan = weekPlans[week];
  if (!plan) return;

  const day = new Date().getDay();
  const index = day === 0 ? 6 : day - 1;
  const task = plan.days[index];

  $("currentWeekBadge").textContent = `SEMANA ${week}`;
  $("focusDay").textContent = task[0];
  $("focusSubject").textContent = task[1];
  $("focusDescription").textContent = task[2];
  $("focusDate").textContent = `Ciclo de estudos · Semana ${week}`;

  const status = data.tasks[getTaskKey(week, index)] || "pending";
  $("focusStatus").textContent = status === "done" ? "Concluída" : status === "notdone" ? "Não realizada" : "Pendente";
  $("nextEvaluation").textContent = plan.days[6][1];
}

/* =========================================================
   DESEMPENHO E GRÁFICOS
========================================================= */

function updatePerformance() {
  const totals = getTotals();
  $("questionsBig").textContent = totals.questions;

  const mocks = data.records.filter(r => r.type === "mock" && r.score !== null);
  const essays = data.records.filter(r => r.type === "essay" && r.score !== null);
  const mockAverage = mocks.length ? mocks.reduce((s, r) => s + r.score, 0) / mocks.length : null;
  const essayAverage = essays.length ? essays.reduce((s, r) => s + r.score, 0) / essays.length : null;

  $("averageMock").textContent = mockAverage === null ? "—" : `${mockAverage.toFixed(1)}%`;
  $("averageEssay").textContent = essayAverage === null ? "—" : essayAverage.toFixed(0);

  renderSimpleChart("hoursChart", "study");
  renderSimpleChart("questionsChart", "questions");
  renderSimpleChart("mockChart", "mock");
  renderSimpleChart("essayChart", "essay");

  const resultsTable = $("resultsTable");
  resultsTable.innerHTML = "";
  const results = data.records
    .filter(record => ["mock", "essay"].includes(record.type))
    .sort((a, b) => b.date.localeCompare(a.date));

  if (!results.length) {
    resultsTable.innerHTML = '<tr><td colspan="4" class="empty-state">Seus resultados aparecerão aqui.</td></tr>';
    return;
  }

  results.forEach(record => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${recordTypes[record.type]}</td>
      <td>${formatDate(record.date)}</td>
      <td>${record.score ?? "Não informada"}</td>
      <td>${escapeHTML(record.note || record.subject || "—")}</td>
    `;
    resultsTable.appendChild(tr);
  });
}

function renderSimpleChart(elementId, type) {
  const container = $(elementId);
  if (!container) return;

  const last = data.records.filter(r => r.type === type).slice(-7);
  if (!last.length) {
    container.innerHTML = '<p class="empty-state">Adicione registros para visualizar seu gráfico.</p>';
    return;
  }

  const values = last.map(r => type === "mock" || type === "essay" ? Number(r.score || 0) : Number(r.amount || 0));
  const max = Math.max(...values, 1);

  container.innerHTML = `
    <div style="display:flex;align-items:end;gap:10px;height:100%;min-height:110px;padding:12px 4px">
      ${last.map((r, i) => {
        const value = values[i];
        const height = Math.max(5, value / max * 100);
        return `
          <div style="flex:1;display:flex;flex-direction:column;justify-content:end;align-items:center;height:100%;gap:6px">
            <small style="font-size:10px">${value}</small>
            <div style="width:100%;height:${height}%;min-height:4px;background:var(--accent-bright);border-radius:5px 5px 0 0"></div>
            <small style="font-size:9px">${formatDate(r.date).slice(0, 5)}</small>
          </div>
        `;
      }).join("")}
    </div>
  `;
}

$("performanceRange")?.addEventListener("change", updatePerformance);

/* =========================================================
   BACKUP E RESTAURAÇÃO
========================================================= */

$("exportData")?.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `studycore-backup-${today()}.json`;
  link.click();
  URL.revokeObjectURL(url);
  showToast("Backup exportado!");
});

$("importData")?.addEventListener("change", event => {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const imported = JSON.parse(reader.result);
      if (!imported || !Array.isArray(imported.records)) throw new Error("Arquivo incompatível.");
      if (!confirm("Importar este backup? Os dados atuais serão substituídos.")) {
        event.target.value = "";
        return;
      }
      data = {
        ...defaultData,
        ...imported,
        profile: { ...defaultData.profile, ...imported.profile },
        customization: { ...defaultData.customization, ...imported.customization },
        music: { ...defaultData.music, ...imported.music },
        posters: Array.isArray(imported.posters) ? imported.posters : [],
        dates: { ...defaultData.dates, ...imported.dates },
        admissions: { ...defaultData.admissions, ...imported.admissions }
      };
      saveData();
      initializeApp();
      showToast("Backup importado com sucesso!");
    } catch {
      showToast("Não foi possível importar esse arquivo.");
    }
    event.target.value = "";
  };
  reader.readAsText(file);
});

$("clearData")?.addEventListener("click", () => {
  if (!confirm("Tem certeza? Todos os registros, tarefas e configurações serão apagados.")) return;
  if (!confirm("Essa ação não poderá ser desfeita. Deseja continuar?")) return;
  localStorage.removeItem(STORAGE_KEY);
  data = structuredClone(defaultData);
  initializeApp();
  openView("dashboard");
  showToast("Dados apagados.");
});

/* =========================================================
   FUNÇÕES AUXILIARES
========================================================= */

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("pt-BR");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

/* =========================================================
   BANNER DA VISÃO GERAL
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const banner = document.getElementById("profileBanner");
  const upload = document.getElementById("coverUpload");
  if (!banner || !upload) return;

  const savedCover = localStorage.getItem("studycore_profile_cover");
  if (savedCover) {
    banner.style.setProperty("--profile-cover", `url("${savedCover}")`);
    banner.classList.add("has-cover");
  }

  upload.addEventListener("change", async event => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) {
      showToast("Selecione um arquivo de imagem válido.");
      return;
    }
    try {
      const compressed = await fileToCompressedDataUrl(file, 1600, 0.82);
      localStorage.setItem("studycore_profile_cover", compressed);
      banner.style.setProperty("--profile-cover", `url("${compressed}")`);
      banner.classList.add("has-cover");
      showToast("Capa atualizada com sucesso!");
    } catch {
      showToast("Não foi possível salvar essa imagem.");
    }
    upload.value = "";
  });
});

/* =========================================================
   INICIALIZAÇÃO
========================================================= */

function initializeApp() {
  renderProfile();
  renderDates();
  renderAdmissions();
  renderSchedule();
  renderRecords();
  updateDashboard();
  updatePerformance();

  const modalBackdrop = $("modalBackdrop");
  if (modalBackdrop) {
    modalBackdrop.hidden = true;
    modalBackdrop.style.display = "none";
  }

  const weeklyBackdrop = $("weeklyBackdrop");
  if (weeklyBackdrop) {
    weeklyBackdrop.hidden = true;
    weeklyBackdrop.style.display = "none";
  }

  const profileEditBackdrop = $("profileEditBackdrop");
  if (profileEditBackdrop) {
    profileEditBackdrop.hidden = true;
    profileEditBackdrop.style.display = "none";
  }

  openView("dashboard");
}

document.addEventListener("DOMContentLoaded", () => {
  initializeApp();
});

$("openAchievementsModal")?.addEventListener("click", () => {
  const grid = $("achievementsGrid");
  if (!grid) return;
  grid.scrollIntoView({ behavior: "smooth", block: "nearest" });
  showToast("Conquistas calculadas automaticamente pelos seus registros.");
});

$("managePostersBtn")?.addEventListener("click", () => openProfileEditModal("posters"));
} 

document.addEventListener("DOMContentLoaded", () => {
  const avatarInput = document.getElementById("avatarUpload");
  if (!avatarInput || avatarInput.dataset.bound === "1") return;
  avatarInput.dataset.bound = "1";

  avatarInput.addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) {
      showToast("Selecione uma imagem válida.");
      event.target.value = "";
      return;
    }

    try {
      let compressed = "";
      try {
        compressed = await fileToCompressedDataUrl(file, 512, 0.85);
      } catch {
        compressed = await fileToDataUrl(file);
      }

      data.profile.avatar = compressed;
      saveData();
      renderProfile();
      showToast("Foto de perfil atualizada!");
    } catch {
      showToast("Não foi possível carregar a foto de perfil.");
    } finally {
      event.target.value = "";
    }
  });
});