export const dashboardMarkup = `
<section class="studio section-wrap" id="dashboard" aria-labelledby="studio-title" hidden>
  <header class="studio-heading">
    <div>
      <p class="eyebrow">Customer Studio · Demo</p>
      <h1 id="studio-title" tabindex="-1">Salt Glow <em>Dashboard.</em></h1>
      <p>Explore common requests, campaign drafts, and what’s next at Salt Glow.</p>
    </div>
    <button class="button button-brown" type="button" id="studio-add">Add a sample request <span aria-hidden="true">+</span></button>
  </header>
  <div class="studio-nav" role="group" aria-label="Dashboard views">
    <button type="button" aria-pressed="true" data-studio-view="overview">Overview</button>
    <button type="button" aria-pressed="false" data-studio-view="requests">Customer requests</button>
    <button type="button" aria-pressed="false" data-studio-view="campaigns">Campaigns</button>
    <button type="button" aria-pressed="false" data-studio-view="followups">Follow-ups</button>
  </div>
  <p id="studio-status" class="sr-only" role="status"></p>
  <div id="studio-panel"></div>
  <p class="studio-note">Fictional sample data. Changes last until you reload. To plan a real visit, use <a href="#contact">Contact</a>.</p>
  <dialog class="booking-dialog studio-dialog" id="studio-request-dialog" aria-labelledby="studio-request-title">
    <div class="studio-dialog-body">
      <button class="dialog-close" type="button" aria-label="Close sample request">×</button>
      <h2 id="studio-request-title">Add a <em>sample request.</em></h2>
      <p class="dialog-intro">Use fictional details to try the dashboard.</p>
      <form class="studio-form" id="studio-form">
        <label>Display name<input name="name" required maxlength="40" placeholder="e.g. Jamie T."></label>
        <label>Request<textarea name="request" required maxlength="180" rows="3" placeholder="e.g. What should I bring on my first visit?"></textarea></label>
        <div class="studio-form-row">
          <label>Topic<select name="topic"><option>First-visit information</option><option>Products &amp; gifts</option><option>Visiting with friends</option><option>Opening updates</option></select></label>
          <label>Source<select name="source"><option>Website</option><option>Instagram</option><option>Referral</option></select></label>
        </div>
        <button class="button button-brown" type="submit">Save sample request</button>
      </form>
    </div>
  </dialog>
</section>
`;

export function initDashboard(showDialog) {
  const studio = document.getElementById("dashboard");
  const spa = document.getElementById("spa-content");
  const panel = document.getElementById("studio-panel");
  const status = document.getElementById("studio-status");
  const tabs = [...studio.querySelectorAll("[data-studio-view]")];
  const dialog = document.getElementById("studio-request-dialog");
  const addButton = document.getElementById("studio-add");
  const form = document.getElementById("studio-form");

  const topics = ["First-visit information", "Products & gifts", "Visiting with friends", "Opening updates"];
  const requests = [
    ["Alex M.", "What happens on a first visit?", "Instagram", "Needs reply", 0],
    ["Jordan R.", "What gift options are available?", "Website", "Follow-up", 1],
    ["Taylor S.", "Can I visit with a friend?", "Instagram", "New", 2],
    ["Casey L.", "Are there any opening updates?", "Referral", "Follow-up", 3],
    ["Robin C.", "How early should I arrive?", "Website", "Needs reply", 0],
    ["Morgan T.", "What should I wear?", "Instagram", "Answered", 0],
    ["Drew K.", "How long is a first visit?", "Website", "Answered", 0],
    ["Riley P.", "Do I need to bring anything?", "Referral", "Follow-up", 0],
    ["Sam W.", "Can I buy a gift for someone else?", "Instagram", "Follow-up", 1],
    ["Quinn J.", "Where can I learn about the products?", "Website", "Needs reply", 1],
    ["Avery B.", "Can a small group visit together?", "Referral", "Follow-up", 2],
    ["Jamie V.", "Where can I see updated hours?", "Instagram", "Needs reply", 3],
  ];
  const tasks = [
    "Confirm service availability",
    "Reply to new inquiries",
    "Review campaign drafts",
    "Follow up on gift questions",
    "Share opening updates",
  ].map((label) => ({ label, done: false }));
  const campaigns = [
    { title: "Make room for a little calm.", copy: "Step away from the everyday and discover a quieter moment at Salt Glow." },
    { title: "Let’s hear from you.", copy: "What would you like to see from Salt Glow? Share your questions and ideas." },
    { title: "A closer look at Salt Glow.", copy: "Get to know the services and thoughtful details behind a visit." },
  ];
  const escape = (value) => String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);

  let view = "overview";
  let activeCampaign = null;

  function requestTable(rows) {
    return '<table class="studio-table"><thead><tr><th scope="col">Customer</th><th scope="col">Request</th><th scope="col">Source</th><th scope="col">Status</th></tr></thead><tbody>' +
      rows.map(([name, request, source, state]) =>
        '<tr><th scope="row">' + escape(name) + '</th><td>' + escape(request) +
        '</td><td>' + escape(source) + '</td><td><span class="studio-state' +
        (state === "Needs reply" ? ' studio-state-reply' : '') + '">' + escape(state) +
        '</span></td></tr>').join("") + '</tbody></table>';
  }

  function taskList(items) {
    return '<ul class="studio-tasks">' + items.map((task, index) =>
      '<li><label><input type="checkbox" data-studio-task="' + index + '"' +
      (task.done ? ' checked' : '') + '><span>' + escape(task.label) + '</span></label></li>').join("") + '</ul>';
  }

  function overview() {
    const counts = topics.map((_, index) => requests.filter((row) => row[4] === index).length);
    const maximum = Math.max(...counts, 1);
    const stats = [
      ["Customer requests", requests.length, "requests"],
      ["Awaiting a reply", requests.filter((row) => row[3] === "Needs reply").length, "requests"],
      ["Campaign drafts", campaigns.length, "campaigns"],
      ["Follow-ups due", tasks.filter((task) => !task.done).length, "followups"],
    ];
    return '<div class="studio-metrics">' + stats.map(([label, number, target]) =>
      '<button type="button" class="studio-metric" data-open-view="' + target + '"><span>' + label + '</span><strong>' + number + '</strong></button>').join("") +
      '</div><div class="studio-grid"><article class="studio-card"><h2>What customers are asking for</h2><ul class="studio-topics">' +
      topics.map((topic, index) => '<li><span>' + escape(topic) + '</span><span class="studio-bar" aria-hidden="true"><span style="width:' +
      (counts[index] / maximum * 100) + '%"></span></span><strong>' + counts[index] + '</strong></li>').join("") +
      '</ul></article><article class="studio-card"><h2>Next steps</h2>' + taskList(tasks.slice(0, 3)) +
      '<button class="text-link" type="button" data-open-view="followups">View all follow-ups <span aria-hidden="true">→</span></button></article>' +
      '<article class="studio-card studio-recent"><h2>Recent requests</h2>' + requestTable(requests.slice(0, 4)) +
      '<button class="text-link" type="button" data-open-view="requests">View all requests <span aria-hidden="true">→</span></button></article>' +
      '<article class="studio-card studio-feature"><p class="eyebrow">Campaign draft</p><h2>Make room for <em>a little calm.</em></h2>' +
      '<button class="button button-brown" type="button" data-studio-campaign="0">Review draft <span aria-hidden="true">→</span></button></article></div>';
  }

  function render() {
    tabs.forEach((tab) => tab.setAttribute("aria-pressed", String(tab.dataset.studioView === view)));
    if (view === "overview") {
      panel.innerHTML = overview();
    } else if (view === "requests") {
      panel.innerHTML = '<article class="studio-card"><h2>Customer requests</h2>' + requestTable(requests) + '</article>';
    } else if (view === "campaigns") {
      panel.innerHTML = '<div class="studio-campaigns">' + campaigns.map((campaign, index) =>
        '<article class="studio-card"><p class="eyebrow">Instagram draft</p><h2>' + escape(campaign.title) + '</h2>' +
        '<button type="button" class="text-link" data-studio-campaign="' + index + '" aria-expanded="' + (activeCampaign === index) +
        '" aria-controls="studio-draft-' + index + '">' + (activeCampaign === index ? "Hide draft" : "Review draft") +
        '</button><p class="studio-draft" id="studio-draft-' + index + '"' + (activeCampaign === index ? '' : ' hidden') +
        '>' + escape(campaign.copy) + '</p></article>').join("") + '</div>';
    } else {
      panel.innerHTML = '<article class="studio-card"><h2>Follow-ups</h2>' + taskList(tasks) + '</article>';
    }
  }

  function selectView(next, focusTab = false) {
    view = next;
    if (next !== "campaigns") activeCampaign = null;
    render();
    if (focusTab) tabs.find((tab) => tab.dataset.studioView === next).focus();
  }

  function showPage() {
    const onDashboard = location.hash === "#dashboard";
    spa.hidden = onDashboard;
    studio.hidden = !onDashboard;
    document.title = onDashboard ? "Salt Glow Dashboard · Customer Studio" : "Salt Glow — Spa & Wellness";
    document.querySelectorAll(".desktop-nav a, .mobile-nav a").forEach((link) => {
      if (link.hash === "#dashboard") {
        link.classList.toggle("active", onDashboard);
        if (onDashboard) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      } else if (onDashboard) {
        link.classList.remove("active");
      }
    });
    if (onDashboard) {
      window.scrollTo(0, 0);
      document.getElementById("studio-title").focus({ preventScroll: true });
    } else if (location.hash) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
  }

  document.querySelectorAll(".desktop-nav a, .mobile-nav a, .studio-link").forEach((link) => {
    if (link.hash === "#dashboard") link.addEventListener("click", () => {
      if (location.hash === "#dashboard") showPage();
    });
  });
  window.addEventListener("hashchange", showPage);

  studio.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.studioView) selectView(button.dataset.studioView);
    if (button.dataset.openView) selectView(button.dataset.openView, true);
    if (button.dataset.studioCampaign !== undefined) {
      const index = Number(button.dataset.studioCampaign);
      activeCampaign = view === "campaigns" && activeCampaign === index ? null : index;
      selectView("campaigns");
      panel.querySelector('[data-studio-campaign="' + index + '"]').focus();
    }
  });

  studio.addEventListener("change", (event) => {
    const input = event.target;
    if (!input.matches("[data-studio-task]")) return;
    const task = tasks[Number(input.dataset.studioTask)];
    task.done = input.checked;
    const count = panel.querySelector('[data-open-view="followups"] strong');
    if (count) count.textContent = tasks.filter((item) => !item.done).length;
    status.textContent = task.done ? task.label + " completed." : task.label + " reopened.";
  });

  addButton.addEventListener("click", () => showDialog(dialog, addButton));
  dialog.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    document.body.classList.remove("dialog-open");
    addButton.focus();
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const { name, request, source, topic } = Object.fromEntries(new FormData(form));
    const firstBlank = ["name", "request"].find((key) => !({ name, request })[key].trim());
    if (firstBlank) {
      const field = form.elements.namedItem(firstBlank);
      field.setCustomValidity("Enter a fictional value to continue.");
      field.reportValidity();
      field.addEventListener("input", () => field.setCustomValidity(""), { once: true });
      return;
    }
    requests.unshift([name.trim(), request.trim(), source, "New", topics.indexOf(topic)]);
    form.reset();
    dialog.close();
    selectView("requests");
    status.textContent = "Sample request added.";
  });

  render();
  if (location.hash === "#dashboard") showPage();
}
