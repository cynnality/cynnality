console.log("WNBA team input tool loaded");

let TEAMS = {};
let selectedTeamCode = null;
let championshipYears = [];
let teamLogos = [];
let teamLinks = [];
let editingLogoIndex = null;
let editingTeamLinkIndex = null;
let teamsLoaded = false;
let savingTeam = false;

const DATA_PATH = "../../basketball_101_data_files/wnba_static_data_v2.json";
const LOGO_BASE_PATH = "/team_popups/logos/";
const LOGO_FILE_TYPES = [".jpg", ".jpeg", ".png", ".avif", ".svg", ".webp"];
const getElement = (id) => document.getElementById(id);

// Load existing team
const teamSelect = getElement("teamSelect");
const clearFormBtn = getElement("clearFormBtn");
// Identity
const teamCodeInput = getElement("teamCode");
const franchiseIdInput = getElement("franchiseId");
const nameFullInput = getElement("nameFull");
const nameShortInput = getElement("nameShort");
// Status
const statusActiveInput = getElement("statusActive");
const statusFoldedInput = getElement("statusFolded");
const statusRelocatedInput = getElement("statusRelocated");
const originalYesInput = getElement("originalYes");
const originalNoInput = getElement("originalNo");
const foundedInput = getElement("founded");
const endedInput = getElement("ended");
const endTypeInput = getElement("endType");
const endedFieldWrapper = getElement("endedFieldWrapper");
// League/location
const conferenceEastInput = getElement("conferenceEast");
const conferenceWestInput = getElement("conferenceWest");
const marketInput = getElement("market");
const cityStateInput = getElement("cityStateInput");
const arenaInput = getElement("arena");
// Existing branding
const slugInput = getElement("slug");
const logoSrcInput = getElement("logoSrc");
const color1Input = getElement("color1");
const color2Input = getElement("color2");
const color3Input = getElement("color3");
const color1Box = getElement("color1Box");
const color2Box = getElement("color2Box");
const color3Box = getElement("color3Box");
const courtMainInput = getElement("courtMain");
const courtLinesInput = getElement("courtLines");
const courtAccentInput = getElement("courtAccent");
// History
const formerTeamCodeInput = getElement("formerTeamCode");
const relocatedFromInput = getElement("relocatedFrom");
const relocatedToInput = getElement("relocatedTo");
const brandStatusInput = getElement("brandStatus");
const revivedByTeamCodeInput = getElement("revivedByTeamCode");
const revivesTeamCodeInput = getElement("revivesTeamCode");
// Championships/meta
const championshipYearInput = getElement("championshipYear");
const addChampionshipYearBtn = getElement("addChampionshipYearBtn");
const championshipYearsList = getElement("championshipYearsList");
const favoriteInput = getElement("favorite");
// New logo collection
const teamLogosPanel = getElement("teamLogosPanel");
const logoTitleInput = getElement("logoTitle");
const logoYearInput = getElement("logoYear");
const logoFileNameInput = getElement("logoFileName");
const logoAltInput = getElement("logoAlt");
const logoSourceLinkInput = getElement("logoSourceLink");
const addLogoBtn = getElement("addLogoBtn");
const saveLogoEditBtn = getElement("saveLogoEditBtn");
const cancelLogoEditBtn = getElement("cancelLogoEditBtn");
const teamLogosList = getElement("teamLogosList");
// New team notes and links
const teamMetaPanel = getElement("teamMetaPanel");
const teamNotesInput = getElement("teamNotes");
const teamLinkTitleInput = getElement("teamLinkTitle");
const teamLinkUrlInput = getElement("teamLinkUrl");
const addTeamLinkBtn = getElement("addTeamLinkBtn");
const saveTeamLinkEditBtn = getElement("saveTeamLinkEditBtn");
const cancelTeamLinkEditBtn = getElement("cancelTeamLinkEditBtn");
const teamLinksList = getElement("teamLinksList");
// Preview/save
const copyJsonBtn = getElement("copyJsonBtn");
const jsonPreview = getElement("jsonPreview");
const saveJsonBtn = getElement("saveJsonBtn");

// =======================================================
// Existing team loading and form population
// =======================================================
async function loadTeamsData() {
  teamsLoaded = false;
  saveJsonBtn.disabled = true;
  try {
    const res = await fetch(DATA_PATH, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!data.teams || typeof data.teams !== "object" || Array.isArray(data.teams)) {
      throw new Error("Missing teams collection");
    }
    TEAMS = data.teams;
    populateTeamSelect();
    teamsLoaded = true;
    saveJsonBtn.disabled = false;
  } catch (error) {
    console.error("Could not load WNBA teams:", error);
    alert("Could not load team data. Saving is disabled until the page loads successfully.");
  }
}

function populateTeamSelect() {
  teamSelect.innerHTML = `<option value="">-- Select team --</option>`;
  Object.entries(TEAMS)
    .sort((a, b) => a[1].name.full.localeCompare(b[1].name.full))
    .forEach(([teamCode, team]) => {
      const option = document.createElement("option");
      option.value = teamCode;
      option.textContent = `${team.name.full} (${teamCode})`;
      teamSelect.appendChild(option);
    });
}

function setInputValue(input, value) {
  input.value = value ?? "";
}

// JSON data contains plain objects; cloning prevents unsaved changes from
// modifying the cached team record.
function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

function fillFormFromTeam(team) {
  selectedTeamCode = team.teamCode;
  resetLogoInputs();
  resetLinkInputs();
  championshipYearInput.value = "";
  setInputValue(teamCodeInput, team.teamCode);
  setInputValue(franchiseIdInput, team.franchiseId);
  setInputValue(nameFullInput, team.name?.full);
  setInputValue(nameShortInput, team.name?.short);
  statusActiveInput.checked = Boolean(team.status?.isActive);
  statusRelocatedInput.checked = !statusActiveInput.checked && team.status?.endType === "relocated";
  statusFoldedInput.checked = !statusActiveInput.checked && !statusRelocatedInput.checked;
  originalYesInput.checked = Boolean(team.status?.isOriginalTeam);
  originalNoInput.checked = !originalYesInput.checked;
  setInputValue(foundedInput, team.status?.founded);
  setInputValue(endedInput, team.status?.ended);
  setInputValue(endTypeInput, team.status?.endType);
  conferenceEastInput.checked = team.league?.conference === "east";
  conferenceWestInput.checked = team.league?.conference === "west";
  setInputValue(marketInput, team.location?.market);
  setInputValue(cityStateInput, `${team.location?.city || ""}, ${team.location?.state || ""}`.replace(/^,\s*/, "").replace(/,\s*$/, ""));
  setInputValue(arenaInput, team.location?.arena);
  setInputValue(slugInput, team.branding?.slug);
  setInputValue(logoSrcInput, team.branding?.logo?.src);
  setInputValue(color1Input, team.branding?.colors?.color1);
  setInputValue(color2Input, team.branding?.colors?.color2);
  setInputValue(color3Input, team.branding?.colors?.color3);
  updateColorBoxes();
  setInputValue(courtMainInput, team.branding?.courtColors?.main);
  setInputValue(courtLinesInput, team.branding?.courtColors?.lines);
  setInputValue(courtAccentInput, team.branding?.courtColors?.accent);
  setInputValue(formerTeamCodeInput, team.history?.formerTeamCode);
  setInputValue(relocatedFromInput, team.history?.relocatedFrom);
  setInputValue(relocatedToInput, team.history?.relocatedTo);
  setInputValue(brandStatusInput, team.history?.brandStatus);
  setInputValue(revivedByTeamCodeInput, team.history?.revivedByTeamCode);
  setInputValue(revivesTeamCodeInput, team.history?.revivesTeamCode);
  championshipYears = Array.isArray(team.championshipYears) ? [...team.championshipYears] : [];
  favoriteInput.checked = Boolean(team.meta?.favorite);
  teamLogos = Array.isArray(team.branding?.logos) ? cloneData(team.branding.logos) : [];
  teamLinks = Array.isArray(team.meta?.links) ? cloneData(team.meta.links) : [];
  setInputValue(teamNotesInput, team.meta?.notes);
  renderChampionshipYearsList();
  renderTeamLogosList();
  renderTeamLinksList();
  // Restore conditional visibility without changing saved values on load.
  syncTeamStatusFields(false);
  updateJSONPreview();
}

// =======================================================
// Logo collection: reusable form and independent array
// =======================================================
function getRadioValue(name) {
  return document.querySelector(`input[name="${name}"]:checked`)?.value || "";
}

function setRadioValue(name, value) {
  document.querySelectorAll(`input[name="${name}"]`).forEach((radio) => {
    radio.checked = radio.value === value;
  });
}

function getSelectedLogoMarkType() { return getRadioValue("logoMarkType"); }
function getSelectedLogoFileType() { return getRadioValue("logoFileType"); }

function buildLogoSrc(fileName, fileType) {
  const cleanName = fileName.trim().replace(/\.(jpg|jpeg|png|avif|svg|webp)$/i, "");
  if (!cleanName || /[\\/]/.test(cleanName) || cleanName === "." || cleanName === ".." || /[?#]/.test(cleanName)) {
    throw new Error("Enter a filename only, without a directory, ? or #.");
  }
  return `${LOGO_BASE_PATH}${cleanName}${fileType}`;
}

function resetLogoInputs() {
  editingLogoIndex = null;
  setRadioValue("logoMarkType", "");
  setRadioValue("logoFileType", "");
  [logoTitleInput, logoYearInput, logoFileNameInput, logoAltInput, logoSourceLinkInput]
    .forEach((field) => { field.value = ""; });
  addLogoBtn.hidden = false;
  saveLogoEditBtn.hidden = true;
  cancelLogoEditBtn.hidden = true;
}

function readLogoEntry() {
  const markType = getSelectedLogoMarkType();
  const title = logoTitleInput.value.trim();
  const fileName = logoFileNameInput.value.trim();
  const fileType = getSelectedLogoFileType();
  const yearText = logoYearInput.value.trim();
  const sourceLink = logoSourceLinkInput.value.trim();
  if (!["main-mark", "alt-mark"].includes(markType)) throw new Error("Select a mark type.");
  if (!title) throw new Error("Enter a logo title.");
  if (!fileName || !LOGO_FILE_TYPES.includes(fileType)) throw new Error("Enter a filename and select its extension.");
  if (yearText && (!/^\d{4}$/.test(yearText) || Number(yearText) < 1000)) {
    throw new Error("Enter a four-digit year or leave the year blank.");
  }
  // Preserve additional properties on an existing entry, if any.
  const logo = editingLogoIndex === null ? {} : { ...teamLogos[editingLogoIndex] };
  logo.markType = markType;
  logo.title = title;
  if (yearText) logo.year = Number(yearText); else delete logo.year;
  const generatedSrc = buildLogoSrc(fileName, fileType);
  const oldSrc = editingLogoIndex === null ? "" : String(logo.src || "");
  const oldFileName = oldSrc.split("/").pop();
  // If only metadata changed, keep the original path and extension casing.
  logo.src = oldSrc && oldFileName.replace(/\.(jpg|jpeg|png|avif|svg|webp)$/i, "") === fileName.replace(/\.(jpg|jpeg|png|avif|svg|webp)$/i, "") &&
    oldFileName.toLowerCase().endsWith(fileType) ? oldSrc : generatedSrc;
  logo.alt = logoAltInput.value.trim();
  if (sourceLink) logo.sourceLink = sourceLink; else delete logo.sourceLink;
  return logo;
}

function beginLogoEdit(index) {
  if (teamLogosPanel.classList.contains("locked")) return;
  const logo = teamLogos[index];
  if (!logo) return;
  const src = String(logo.src || "");
  const fileName = src.split("/").pop();
  const match = fileName.match(/\.(jpg|jpeg|png|avif|svg|webp)$/i);
  editingLogoIndex = index;
  setRadioValue("logoMarkType", logo.markType);
  setInputValue(logoTitleInput, logo.title);
  setInputValue(logoYearInput, logo.year);
  setInputValue(logoFileNameInput, match ? fileName.slice(0, -match[0].length) : fileName);
  setRadioValue("logoFileType", match ? match[0].toLowerCase() : "");
  setInputValue(logoAltInput, logo.alt);
  setInputValue(logoSourceLinkInput, logo.sourceLink);
  addLogoBtn.hidden = true;
  saveLogoEditBtn.hidden = false;
  cancelLogoEditBtn.hidden = false;
  renderTeamLogosList();
  logoTitleInput.focus();
}

function commitLogoEntry(isEdit) {
  if (teamLogosPanel.classList.contains("locked")) return;
  if (isEdit !== (editingLogoIndex !== null)) return;
  try {
    const logo = readLogoEntry();
    if (isEdit) teamLogos[editingLogoIndex] = logo;
    else teamLogos.push(logo);
    resetLogoInputs();
    renderTeamLogosList();
    updateJSONPreview();
  } catch (error) { alert(error.message); }
}

function renderTeamLogosList() {
  renderCollectionList(teamLogosList, teamLogosPanel, teamLogos, editingLogoIndex,
    (logo) => [logo.title, logo.markType, logo.year, logo.src, logo.alt, logo.sourceLink]
      .filter((value) => value !== undefined && value !== null && value !== "").join(" — "),
    beginLogoEdit,
    (index) => {
      teamLogos.splice(index, 1);
      renderTeamLogosList();
      updateJSONPreview();
    });

  // Add image previews to the rendered logo entries.

  Array.from(teamLogosList.children).forEach((li, index) => {
    const logo = teamLogos[index];

    if (!logo?.src) return;

    const img = document.createElement("img");

    img.className = "logo-entry-preview";
    img.src = logo.src;
    img.alt = logo.alt || logo.title || "";

    li.prepend(img);
  });
} 

// =======================================================
// Reference links: same add/edit/remove pattern
// =======================================================
function resetLinkInputs() {
  editingTeamLinkIndex = null;
  teamLinkTitleInput.value = "";
  teamLinkUrlInput.value = "";
  addTeamLinkBtn.hidden = false;
  saveTeamLinkEditBtn.hidden = true;
  cancelTeamLinkEditBtn.hidden = true;
}

function beginTeamLinkEdit(index) {
  if (teamMetaPanel.classList.contains("locked")) return;
  const link = teamLinks[index];
  if (!link) return;
  editingTeamLinkIndex = index;
  setInputValue(teamLinkTitleInput, link.title);
  setInputValue(teamLinkUrlInput, link.url);
  addTeamLinkBtn.hidden = true;
  saveTeamLinkEditBtn.hidden = false;
  cancelTeamLinkEditBtn.hidden = false;
  renderTeamLinksList();
  teamLinkTitleInput.focus();
}

function commitTeamLink(isEdit) {
  if (teamMetaPanel.classList.contains("locked")) return;
  if (isEdit !== (editingTeamLinkIndex !== null)) return;
  const title = teamLinkTitleInput.value.trim();
  const url = teamLinkUrlInput.value.trim();
  if (!title || !url) { alert("Enter a reference title and URL."); return; }
  try {
    if (!["http:", "https:"].includes(new URL(url).protocol)) throw new Error();
  } catch {
    alert("Enter a complete http:// or https:// URL.");
    return;
  }
  const link = isEdit ? { ...teamLinks[editingTeamLinkIndex], title, url } : { title, url };
  if (isEdit) teamLinks[editingTeamLinkIndex] = link;
  else teamLinks.push(link);
  resetLinkInputs();
  renderTeamLinksList();
  updateJSONPreview();
}

function renderTeamLinksList() {
  renderCollectionList(teamLinksList, teamMetaPanel, teamLinks, editingTeamLinkIndex,
    (link) => `${link.title || ""} — ${link.url || ""}`,
    beginTeamLinkEdit,
    (index) => {
      teamLinks.splice(index, 1);
      renderTeamLinksList();
      updateJSONPreview();
    });
}

// Shared renderer. Use textContent rather than innerHTML for user-entered data.
// While editing an entry, disable all row actions in that collection so array
// indexes cannot shift or another edit accidentally replace the current draft.
function renderCollectionList(list, panel, entries, editingIndex, describe, onEdit, onRemove) {
  list.textContent = "";
  entries.forEach((entry, index) => {
    const li = document.createElement("li");
    const text = document.createElement("span");
    text.textContent = describe(entry) + (editingIndex === index ? " (editing)" : "");
    li.appendChild(text);
    const actions = document.createElement("div");
    actions.className = "collection-entry-actions";
    [["Edit", "collection-edit-btn", onEdit], ["Remove", "collection-remove-btn", onRemove]]
      .forEach(([label, className, handler]) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = className;
        button.textContent = label;
        button.disabled = panel.classList.contains("locked") || editingIndex !== null;
        button.addEventListener("click", () => {
          if (!button.disabled && !panel.classList.contains("locked")) handler(index);
        });
        actions.appendChild(button);
      });
    li.appendChild(actions);
    list.appendChild(li);
  });
}

// =======================================================
// Generate complete team object, preserving unrelated properties
// =======================================================
function getTeamObject() {
  const teamCode = teamCodeInput.value || "TEAM_CODE_HERE";
  const existing = selectedTeamCode ? TEAMS[selectedTeamCode] || {} : {};
  const history = {
    ...existing.history,
    formerTeamCode: formerTeamCodeInput.value || null,
    relocatedFrom: relocatedFromInput.value || null,
    relocatedTo: relocatedToInput.value || null
  };
  // Clear optional history properties if their corresponding fields are empty.
  [["brandStatus", brandStatusInput], ["revivedByTeamCode", revivedByTeamCodeInput], ["revivesTeamCode", revivesTeamCodeInput]]
    .forEach(([key, field]) => {
      if (field.value) history[key] = field.value;
      else delete history[key];
    });
  const parsedName = parseTeamName(nameFullInput.value);
  const parsedLocation = parseCityState(cityStateInput.value);
  const sameName = nameFullInput.value === existing.name?.full;
  const sameLocation = cityStateInput.value === `${existing.location?.city || ""}, ${existing.location?.state || ""}`.replace(/^,\s*/, "").replace(/,\s*$/, "");
  return {
    ...existing,
    teamCode,
    franchiseId: franchiseIdInput.value || null,
    name: {
      ...existing.name,
      full: nameFullInput.value,
      city: sameName ? existing.name.city ?? parsedName.city : parsedName.city,
      mascot: sameName ? existing.name.mascot ?? parsedName.mascot : parsedName.mascot,
      short: nameShortInput.value
    },
    status: {
      ...existing.status,
      isActive: statusActiveInput.checked,
      isOriginalTeam: originalYesInput.checked,
      founded: foundedInput.value ? Number(foundedInput.value) : null,
      ended: endedInput.value ? Number(endedInput.value) : null,
      endType: endTypeInput.value || null
    },
    league: {
      ...existing.league,
      conference: conferenceEastInput.checked ? "east" : conferenceWestInput.checked ? "west" : ""
    },
    location: {
      ...existing.location,
      market: marketInput.value,
      state: sameLocation ? existing.location?.state ?? parsedLocation.state : parsedLocation.state,
      city: sameLocation ? existing.location?.city ?? parsedLocation.city : parsedLocation.city,
      arena: arenaInput.value || null
    },
    branding: {
      ...existing.branding,
      slug: slugInput.value,
      logo: {
        ...existing.branding?.logo,
        src: logoSrcInput.value,
        alt: sameName && logoSrcInput.value === existing.branding?.logo?.src
          ? existing.branding.logo.alt ?? `${nameFullInput.value} Logo`
          : `${nameFullInput.value} Logo`
      },
      logos: cloneData(teamLogos),
      colors: {
        ...existing.branding?.colors,
        color1: color1Input.value,
        color2: color2Input.value,
        color3: color3Input.value
      },
      courtColors: {
        ...existing.branding?.courtColors,
        main: courtMainInput.value,
        lines: courtLinesInput.value,
        accent: courtAccentInput.value
      }
    },
    history,
    championshipYears: [...championshipYears],
    meta: {
      ...existing.meta,
      favorite: favoriteInput.checked,
      notes: teamNotesInput.value.trim(),
      links: cloneData(teamLinks)
    }
  };
}

function buildTeamObject() {
  const teamObject = getTeamObject();
  return { [teamObject.teamCode]: teamObject };
}


function updateJSONPreview() {
  const formattedJSON = JSON.stringify(buildTeamObject(), null, 2);

  jsonPreview.textContent = formattedJSON
    .slice(2, -2)
    .split("\n")
    .map(line => line.replace(/^  /, ""))
    .join("\n");
}

// =======================================================
// Panel locking: shared by static fields and generated controls
// =======================================================
function setPanelEditing(panel, isEditing) {
  panel.classList.toggle("locked", !isEditing);
  panel.classList.toggle("editing", isEditing);
  const toggle = panel.querySelector(".edit-panel-toggle");
  if (toggle) toggle.checked = isEditing;
  panel.querySelectorAll("input, button, textarea, select").forEach((field) => {
    if (field.classList.contains("edit-panel-toggle") || field.classList.contains("copy-color-btn")) return;
    field.disabled = !isEditing;
  });
  // Re-render after changing disabled states to respect active entry edits.
  if (panel === teamLogosPanel) renderTeamLogosList();
  if (panel === teamMetaPanel) renderTeamLinksList();
}

function lockEditPanels() {
  document.querySelectorAll(".panel.input").forEach((panel) => {
    if (!panel.querySelector("#teamSelect")) setPanelEditing(panel, false);
  });
}

function setupEditToggles() {
  document.querySelectorAll(".edit-panel-toggle").forEach((toggle) => {
    toggle.addEventListener("change", () => setPanelEditing(toggle.closest(".panel"), toggle.checked));
  });
}

// =======================================================
// Existing status, colors, championships, and parsing helpers
// =======================================================
function updateColorBoxes() {
  color1Box.style.backgroundColor = color1Input.value || "#eee";
  color2Box.style.backgroundColor = color2Input.value || "#eee";
  color3Box.style.backgroundColor = color3Input.value || "#eee";
}

function syncTeamStatusFields(applyDefaults = true) {
  endedFieldWrapper.style.display = statusFoldedInput.checked || statusRelocatedInput.checked ? "block" : "none";
  if (applyDefaults !== false) {
    if (statusActiveInput.checked) {
      endTypeInput.value = "";
      endedInput.value = "";
    } else if (statusFoldedInput.checked) endTypeInput.value = "folded";
    else if (statusRelocatedInput.checked) endTypeInput.value = "relocated";
  }
  updateJSONPreview();
}

function syncOriginalTeamFields() {
  if (originalYesInput.checked) foundedInput.value = "1997";
  if (originalNoInput.checked && foundedInput.value === "1997") foundedInput.value = "";
  updateJSONPreview();
}

function renderChampionshipYearsList() {
  championshipYearsList.innerHTML = "";
  championshipYears.forEach((year) => {
    const li = document.createElement("li");
    li.textContent = year;
    championshipYearsList.appendChild(li);
  });
}

function parseCityState(value) {
  const [cityRaw = "", stateRaw = ""] = value.split(",");
  return { city: cityRaw.trim(), state: stateRaw.trim() };
}

function parseTeamName(fullName) {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length <= 1) return { city: fullName.trim(), mascot: "" };
  return { city: parts.slice(0, -1).join(" "), mascot: parts.slice(-1).join("") };
}

// =======================================================
// Reset all team-specific state
// =======================================================
function clearForm() {
  selectedTeamCode = null;
  championshipYears = [];
  teamLogos = [];
  teamLinks = [];
  document.querySelectorAll("input, textarea, select").forEach((field) => {
    if (field.type === "checkbox" || field.type === "radio") field.checked = false;
    else field.value = "";
  });
  resetLogoInputs();
  resetLinkInputs();
  renderChampionshipYearsList();
  lockEditPanels();
  syncTeamStatusFields();
  syncOriginalTeamFields();
  updateColorBoxes();
  updateJSONPreview();
}

// =======================================================
// Event listeners
// =======================================================
teamSelect.addEventListener("change", () => {
  const teamCode = teamSelect.value;
  if (!teamCode) { clearForm(); return; }
  if (!TEAMS[teamCode]) return;
  fillFormFromTeam(TEAMS[teamCode]);
  lockEditPanels();
});

addChampionshipYearBtn.addEventListener("click", () => {
  const year = Number(championshipYearInput.value);
  if (!year) return;
  championshipYears.push(year);
  championshipYears.sort((a, b) => a - b);
  renderChampionshipYearsList();
  updateJSONPreview();
  championshipYearInput.value = "";
});

addLogoBtn.addEventListener("click", () => commitLogoEntry(false));
saveLogoEditBtn.addEventListener("click", () => commitLogoEntry(true));
cancelLogoEditBtn.addEventListener("click", () => {
  resetLogoInputs();
  renderTeamLogosList();
});
addTeamLinkBtn.addEventListener("click", () => commitTeamLink(false));
saveTeamLinkEditBtn.addEventListener("click", () => commitTeamLink(true));
cancelTeamLinkEditBtn.addEventListener("click", () => {
  resetLinkInputs();
  renderTeamLinksList();
});

// Include notes and other textareas in the live preview.
document.querySelectorAll("input, textarea, select").forEach((field) => {
  ["input", "change"].forEach((eventName) => {
    field.addEventListener(eventName, () => {
      updateJSONPreview();
      updateColorBoxes();
    });
  });
});
[statusActiveInput, statusFoldedInput, statusRelocatedInput].forEach((input) => {
  input.addEventListener("change", syncTeamStatusFields);
});
[originalYesInput, originalNoInput].forEach((input) => {
  input.addEventListener("change", syncOriginalTeamFields);
});

document.querySelectorAll(".copy-color-btn").forEach((button) => {
  button.addEventListener("click", async () => {
    const inputId = button.dataset.colorInput;
    const input = getElement(inputId);
    const hex = input.value;
    if (!hex) return;
    try {
      await navigator.clipboard.writeText(hex);
      button.textContent = "Copied!";
      setTimeout(() => { button.textContent = `Copy ${inputId}`; }, 1200);
    } catch (error) { console.error("Color copy failed:", error); }
  });
});

clearFormBtn.addEventListener("click", clearForm);
copyJsonBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(jsonPreview.textContent);
    copyJsonBtn.textContent = "Copied!";
    setTimeout(() => { copyJsonBtn.textContent = "Copy JSON"; }, 1500);
  } catch (error) {
    console.error("Copy failed:", error);
    alert("Copy failed. You can still manually select and copy the JSON.");
  }
});

// Do not silently discard entries that are still in the reusable input fields.
function hasUncommittedCollectionEntry() {
  return editingLogoIndex !== null || editingTeamLinkIndex !== null ||
    Boolean(getSelectedLogoMarkType() || getSelectedLogoFileType()) ||
    [logoTitleInput, logoYearInput, logoFileNameInput, logoAltInput, logoSourceLinkInput,
      teamLinkTitleInput, teamLinkUrlInput].some((field) => field.value.trim());
}

saveJsonBtn.addEventListener("click", async () => {
  if (!teamsLoaded || savingTeam) return;
  if (!teamCodeInput.value.trim() || !nameFullInput.value.trim()) {
    alert("Enter a team code and full team name before saving."); return;
  }
  if (selectedTeamCode && teamCodeInput.value !== selectedTeamCode) {
    alert("Changing an existing team code would create a separate record. Clear the form to create a new team instead."); return;
  }
  if (!selectedTeamCode && Object.prototype.hasOwnProperty.call(TEAMS, teamCodeInput.value)) {
    alert("That team code already exists. Load that team before editing it."); return;
  }
  if (hasUncommittedCollectionEntry()) {
    alert("Finish adding or editing your logo/link entry before saving the team. Use Cancel Edit to discard an edit, or clear the unused add-entry fields."); return;
  }
  const teamObject = getTeamObject();
  savingTeam = true;
  saveJsonBtn.disabled = true;
  teamSelect.disabled = true;
  clearFormBtn.disabled = true;
  try {
    const response = await fetch("http://127.0.0.1:8787/save-wnba-team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(teamObject)
    });
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error(result.error || "Save failed");
    // Refresh the cached record so selecting the team again uses saved data.
    TEAMS[teamObject.teamCode] = cloneData(teamObject);
    selectedTeamCode = teamObject.teamCode;
    populateTeamSelect();
    teamSelect.value = selectedTeamCode;
    updateJSONPreview();
    saveJsonBtn.textContent = "Saved!";
    setTimeout(() => { saveJsonBtn.textContent = "Save JSON File"; }, 1200);
  } catch (error) {
    console.error(error);
    alert(`Save failed. Make sure the local save server is running.\n${error.message}`);
  } finally {
    savingTeam = false;
    saveJsonBtn.disabled = false;
    teamSelect.disabled = false;
    clearFormBtn.disabled = false;
  }
});

document.querySelectorAll(".panel.input .panel-header h2").forEach((heading) => {
  heading.addEventListener("click", () => heading.closest(".panel").classList.toggle("collapsed"));
});

window.addEventListener("load", () => {
  setupEditToggles();
  clearForm();
  loadTeamsData();
});
