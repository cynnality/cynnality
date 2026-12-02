/* ============================================================
   CONFIGURATION & DOM REFERENCES
============================================================ */

const TEAM_PROFILE_PATH = "team_popups/";

const teamPopupEl = document.getElementById("teamPopup");
const teamPopupNameEl = document.getElementById("teamPopupName");
const teamPopupContentEl = document.getElementById("teamPopupContent");
const closeTeamPopupBtn = document.getElementById("closeTeamPopup");

let teamPopupRequestId = 0;


/* ============================================================
   PROFILE LOADING
============================================================ */

async function loadTeamProfile(teamCode) {
  const filePath = `${TEAM_PROFILE_PATH}${teamCode}.html`;

  const res = await fetch(filePath);

  if (!res.ok) {
    throw new Error(`Could not load team profile: ${teamCode}`);
  }

  return await res.text();
}


/* ============================================================
   DATA HELPERS
============================================================ */

function getTeamFieldValue(teamData, path) {
  return path.split(".").reduce((value, key) => {
    return value?.[key];
  }, teamData);
}


/* ============================================================
   DYNAMIC CONTENT RENDERERS
============================================================ */


/* ---------------- MAIN LOGO ---------------- */

function renderTeamMainLogo(container, teamData) {
  const logo = teamData?.branding?.logo;

  container.replaceChildren();

  if (!logo?.src) return;

  const image = document.createElement("img");

  image.className = "team-main-logo";
  image.src = logo.src;
  image.alt = logo.alt || "";

  container.appendChild(image);
}


/* ---------------- LOGO HISTORY ---------------- */

function renderTeamLogos(container, teamData) {
  const logos = teamData?.branding?.logos;

  container.replaceChildren();

  if (!Array.isArray(logos)) return;

  logos.forEach(logo => {
    if (!logo?.src) return;

    const entry = document.createElement("div");
    entry.className = "team-logo-entry";

    const image = document.createElement("img");
    image.className = "team-logo";
    image.src = logo.src;
    image.alt = logo.alt || "";

    entry.appendChild(image);

    if (logo.title) {
      const title = document.createElement("p");
      title.className = "team-logo-title";
      title.textContent = logo.title;

      entry.appendChild(title);
    }

    if (logo.year != null) {
      const year = document.createElement("p");
      year.className = "team-logo-year";
      year.textContent = logo.year;

      entry.appendChild(year);
    }

    if (logo.markType) {
      const markType = document.createElement("p");
      markType.className = "team-logo-type";
      markType.textContent = logo.markType;

      entry.appendChild(markType);
    }

    container.appendChild(entry);
  });
}


/* ---------------- COLOR PALETTE BUILDER ---------------- */

function renderColorPalette(container, colors) {
  container.replaceChildren();

  if (!colors || typeof colors !== "object") return;

  Object.entries(colors).forEach(([colorName, colorValue]) => {
    if (!colorValue) return;

    const entry = document.createElement("div");
    entry.className = "team-color-entry";

    const swatch = document.createElement("div");
    swatch.className = "team-color-swatch";
    swatch.style.backgroundColor = colorValue;

    const name = document.createElement("p");
    name.className = "team-color-name";
    name.textContent = colorName;

    const hex = document.createElement("p");
    hex.className = "team-color-hex";
    hex.textContent = colorValue;

    entry.append(swatch, name, hex);

    container.appendChild(entry);
  });
}


/* ---------------- TEAM COLORS ---------------- */

function renderTeamColors(container, teamData) {
  renderColorPalette(
    container,
    teamData?.branding?.colors
  );
}


/* ---------------- COURT COLORS ---------------- */

function renderTeamCourtColors(container, teamData) {
  renderColorPalette(
    container,
    teamData?.branding?.courtColors
  );
}


/* ---------------- CHAMPIONSHIPS ---------------- */

function renderTeamChampionships(container, teamData) {
  const years = teamData?.championshipYears;

  container.replaceChildren();

  if (!Array.isArray(years)) return;

  years.forEach(year => {
    if (year == null) return;

    const yearEl = document.createElement("span");

    yearEl.className = "team-championship-year";
    yearEl.textContent = year;

    container.appendChild(yearEl);
  });
}


/* ---------------- LINKS ---------------- */

function renderTeamLinks(container, teamData) {
  const links = teamData?.meta?.links;

  container.replaceChildren();

  if (!Array.isArray(links)) return;

  const list = document.createElement("ul");
  list.className = "team-links-list";

  links.forEach(link => {
    if (!link?.url) return;

    let url;

    try {
      url = new URL(link.url, document.baseURI);
    } catch {
      return;
    }

    if (!["http:", "https:"].includes(url.protocol)) return;

    const item = document.createElement("li");
    item.className = "team-link-item";

    const anchor = document.createElement("a");

    anchor.className = "team-link";
    anchor.href = url.href;
    anchor.textContent = link.title || link.url;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";

    item.appendChild(anchor);
    list.appendChild(item);
  });

  if (list.childElementCount > 0) {
    container.appendChild(list);
  }
}


/* ============================================================
   RENDERER REGISTRY
============================================================ */

const TEAM_RENDERERS = {
  mainLogo: renderTeamMainLogo,
  logos: renderTeamLogos,
  colors: renderTeamColors,
  courtColors: renderTeamCourtColors,
  championshipYears: renderTeamChampionships,
  links: renderTeamLinks
};


/* ============================================================
   PROFILE POPULATION
============================================================ */


/* ---------------- INDIVIDUAL FIELDS ---------------- */

function populateTeamFields(teamData) {
  teamPopupContentEl
    .querySelectorAll("[data-team-field]")
    .forEach(element => {

      const path = element.dataset.teamField;
      const value = getTeamFieldValue(teamData, path);

      if (value == null || typeof value === "object") {
        element.textContent = "";
        return;
      }

      element.textContent = String(value);

    });
}


/* ---------------- DYNAMIC COLLECTIONS ---------------- */

function populateTeamCollections(teamData) {
  teamPopupContentEl
    .querySelectorAll("[data-team-render]")
    .forEach(container => {

      const renderType = container.dataset.teamRender;

      if (!Object.hasOwn(TEAM_RENDERERS, renderType)) {
        console.warn(`Unknown team renderer: ${renderType}`);
        return;
      }

      const renderer = TEAM_RENDERERS[renderType];

      renderer(container, teamData);

    });
}


/* ---------------- FULL PROFILE POPULATION ---------------- */

function populateTeamProfile(teamData) {
  if (!teamData) {
    console.warn("No team data supplied to popup.");
    return;
  }

  populateTeamFields(teamData);
  populateTeamCollections(teamData);
}


/* ============================================================
   POPUP INTERACTION
============================================================ */

async function openTeamProfile(teamCode, teamName, teamData) {
  const requestId = ++teamPopupRequestId;

  teamPopupNameEl.textContent = teamName || teamCode;

  teamPopupContentEl.textContent = "Loading...";

  if (!teamPopupEl.open) {
    teamPopupEl.showModal();
  }

  try {
    const profileHTML = await loadTeamProfile(teamCode);

    if (requestId !== teamPopupRequestId || !teamPopupEl.open) {
      return;
    }

    teamPopupContentEl.innerHTML = profileHTML;

    populateTeamProfile(teamData);

    teamPopupEl.scrollTop = 0;

  } catch (error) {
    if (requestId !== teamPopupRequestId || !teamPopupEl.open) {
      return;
    }

    console.error(error);

    teamPopupContentEl.textContent =
      "A profile is not currently available for this team.";
  }
}


function closeTeamProfile() {
  teamPopupEl.close();
}


/* ============================================================
   INIT
============================================================ */

function initTeamPopups() {
  closeTeamPopupBtn.addEventListener("click", closeTeamProfile);
}

document.addEventListener("DOMContentLoaded", initTeamPopups);