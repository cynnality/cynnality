const TEAM_PROFILE_PATH = "team_popups/";

// references to the three HTML elements that the system interacts with

const teamPopupEl = document.getElementById("teamPopup");
const teamPopupContentEl = document.getElementById("teamPopupContent");
const closeTeamPopupBtn = document.getElementById("closeTeamPopup");

// getting the teampopup name
const teamPopupNameEl = document.getElementById("teamPopupName");


/* ============================================================
   loading the corresponding teams popup page/info

   Given a team code, retrieve the contents of the corresponding HTML file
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
   interaction for the popup
============================================================ */

let teamPopupRequestId = 0;

// getting the team code AND team name
async function openTeamProfile(teamCode, teamName) {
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

  } catch (error) {
    if (requestId !== teamPopupRequestId || !teamPopupEl.open) {
      return;
    }

    console.error(error);

    teamPopupContentEl.textContent =
      "A profile is not currently available for this team.";
  }
}

// close popup
function closeTeamProfile() {
  teamPopupEl.close();
}



/* ============================================================
   initialization
============================================================ */

function initTeamPopups() {
  closeTeamPopupBtn.addEventListener("click", closeTeamProfile);
}

document.addEventListener("DOMContentLoaded", initTeamPopups);