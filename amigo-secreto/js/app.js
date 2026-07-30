const participants = [];

const form = document.querySelector("#participant-form");
const input = document.querySelector("#nome-amigo");
const list = document.querySelector("#lista-amigos");
const count = document.querySelector("#participant-count");
const emptyState = document.querySelector("#empty-state");
const message = document.querySelector("#form-message");
const drawButton = document.querySelector("#draw-button");
const resetButton = document.querySelector("#reset-button");
const newDrawButton = document.querySelector("#new-draw-button");
const resultsSection = document.querySelector("#results-section");
const resultsList = document.querySelector("#lista-sorteio");
const toast = document.querySelector("#toast");

function normalizeName(name) {
  return name.trim().replace(/\s+/g, " ");
}

function initials(name) {
  return name.split(" ").slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

function showMessage(text = "") {
  message.textContent = text;
}

function showToast(text) {
  toast.textContent = text;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

function renderParticipants() {
  list.replaceChildren();

  participants.forEach((name, index) => {
    const item = document.createElement("li");
    item.className = "participant";

    const avatar = document.createElement("span");
    avatar.className = "avatar";
    avatar.textContent = initials(name);

    const label = document.createElement("span");
    label.className = "participant__name";
    label.textContent = name;

    const remove = document.createElement("button");
    remove.className = "remove-button";
    remove.type = "button";
    remove.setAttribute("aria-label", `Remover ${name}`);
    remove.textContent = "×";
    remove.addEventListener("click", () => {
      participants.splice(index, 1);
      resultsSection.hidden = true;
      renderParticipants();
      showToast(`${name} foi removido(a).`);
    });

    item.append(avatar, label, remove);
    list.appendChild(item);
  });

  count.textContent = participants.length;
  emptyState.hidden = participants.length > 0;
  drawButton.disabled = participants.length < 4;
}

function addParticipant() {
  const name = normalizeName(input.value);
  if (!name) {
    showMessage("Digite um nome para continuar.");
    input.focus();
    return;
  }

  const isDuplicate = participants.some((person) =>
    person.localeCompare(name, "pt-BR", { sensitivity: "base" }) === 0
  );
  if (isDuplicate) {
    showMessage("Este nome já está na lista.");
    input.select();
    return;
  }

  participants.push(name);
  input.value = "";
  resultsSection.hidden = true;
  showMessage();
  renderParticipants();
  input.focus();
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function drawNames() {
  if (participants.length < 4) {
    showMessage("Adicione pelo menos 4 participantes.");
    input.focus();
    return;
  }

  const shuffled = shuffle(participants);
  resultsList.replaceChildren();

  shuffled.forEach((giver, index) => {
    const receiver = shuffled[(index + 1) % shuffled.length];
    const pair = document.createElement("article");
    pair.className = "pair";

    const giverEl = document.createElement("span");
    giverEl.className = "pair__person";
    giverEl.textContent = giver;

    const arrow = document.createElement("span");
    arrow.className = "pair__arrow";
    arrow.textContent = "→";
    arrow.setAttribute("aria-label", "tirou");

    const receiverEl = document.createElement("span");
    receiverEl.className = "pair__person";
    receiverEl.textContent = receiver;

    pair.append(giverEl, arrow, receiverEl);
    resultsList.appendChild(pair);
  });

  resultsSection.hidden = false;
  resultsSection.scrollIntoView({ behavior: "smooth", block: "center" });
}

function resetAll() {
  participants.length = 0;
  resultsList.replaceChildren();
  resultsSection.hidden = true;
  showMessage();
  renderParticipants();
  input.focus();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  addParticipant();
});
input.addEventListener("input", () => showMessage());
drawButton.addEventListener("click", drawNames);
newDrawButton.addEventListener("click", drawNames);
resetButton.addEventListener("click", resetAll);

renderParticipants();
