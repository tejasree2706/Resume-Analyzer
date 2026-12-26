const WEBHOOK_URL =
  "https://siri2709.app.n8n.cloud/webhook/560aaf02-65d7-4a1e-94b4-59993606bcbe";

const form = document.getElementById("analyzerForm");
const button = document.getElementById("analyzeBtn");
const statusText = document.getElementById("status");
const resultSection = document.getElementById("result");

function renderList(id, items, tagClass = "") {
  const container = document.getElementById(id);
  container.replaceChildren();

  const values = Array.isArray(items) ? items : [];

  if (values.length === 0) {
    const empty = document.createElement(
      tagClass ? "span" : "li"
    );
    empty.textContent = "None identified";
    container.appendChild(empty);
    return;
  }

  values.forEach(item => {
    const element = document.createElement(
      tagClass ? "span" : "li"
    );

    element.textContent = item;

    if (tagClass) {
      element.className = `tag ${tagClass}`;
    }

    container.appendChild(element);
  });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const resume =
    document.getElementById("resume").value.trim();

  const jobDescription =
    document.getElementById("jobDescription").value.trim();

  if (!resume || !jobDescription) {
    statusText.textContent = "Enter both fields.";
    return;
  }

  button.disabled = true;
  button.textContent = "Analyzing...";
  statusText.textContent = "Processing your resume...";
  resultSection.hidden = true;

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        resume,
        jobDescription
      })
    });

    if (!response.ok) {
      throw new Error("Webhook request failed.");
    }

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || "Analysis failed.");
    }

    const score = Math.max(
      0, Math.min(100, Number(data.matchScore) || 0)
    );

    document.getElementById("score").textContent =
      `${score}%`;

    document.getElementById("progressFill").style.width =
      `${score}%`;

    renderList("matchingSkills", data.matchingSkills, "match");
    renderList("missingSkills", data.missingSkills, "missing");
    renderList("strengths", data.strengths);
    renderList("improvements", data.improvements);

    document.getElementById("summary").textContent =
      data.summary;

    resultSection.hidden = false;
    statusText.textContent = "Analysis completed.";
  } catch (error) {
    console.error(error);
    statusText.textContent =
      "Unable to analyze the resume. Check the webhook and try again.";
  } finally {
    button.disabled = false;
    button.textContent = "Analyze Resume";
  }
});