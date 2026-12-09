export function bindInquiryForm(form) {
  const fields = form.querySelector("fieldset");
  const submit = form.querySelector('[type="submit"]');
  const status = form.querySelector('[role="status"]');
  const preview = location.protocol === "file:";
  let attempt;
  if (preview) form.querySelector(".inquiry-help").textContent = "Preview only. This form won’t send or save your message.";

  form.addEventListener("input", event => event.target.setCustomValidity?.(""));
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (fields.disabled) return;

    const values = {};
    for (const key of ["name", "email", "message"]) {
      const field = form.elements[key];
      values[key] = field.value.trim();
      if (!values[key]) {
        field.setCustomValidity("Please complete this field.");
        field.reportValidity();
        return;
      }
    }

    fields.disabled = true;
    form.setAttribute("aria-busy", "true");
    const originalLabel = submit.innerHTML;
    submit.textContent = "Sending…";
    status.textContent = "";
    delete status.dataset.error;
    try {
      if (!preview) {
        const signature = JSON.stringify(values);
        if (attempt?.signature !== signature) attempt = { signature, id: crypto.randomUUID() };
        const response = await fetch(new URL("./api/inquiries", document.baseURI), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...values, id: attempt.id }),
          signal: AbortSignal.timeout(15000),
        });
        if (!response.ok || (await response.json()).reference !== attempt.id) {
          throw new Error("Inquiry could not be saved.");
        }
      }

      form.reset();
      attempt = undefined;
      status.textContent = preview
        ? "Your test inquiry is complete. No message was sent."
        : "Thanks for reaching out. We received your inquiry and will reply by email.";
    } catch {
      status.dataset.error = "";
      status.textContent = "We couldn’t send your inquiry. Your message is still here. Please try again.";
    } finally {
      form.removeAttribute("aria-busy");
      fields.disabled = false;
      submit.innerHTML = originalLabel;
    }
  });
}
