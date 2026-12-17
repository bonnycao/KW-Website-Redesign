// Local feedback prototype. No personal data is sent or stored.
(() => {
  const host = document.getElementById("kw-feedback");
  const root = host.attachShadow({ mode: "open" });
  root.append(host.querySelector("template").content.cloneNode(true));

  const $ = (id) => root.getElementById(id);
  const [box, f, cat, msg, person, mail, reply, send, confirmBox] = [
    "box",
    "f",
    "cat",
    "msg",
    "person",
    "mail",
    "reply",
    "send",
    "confirmBox",
  ].map($);
  const touched = new Set();
  let attempted = false,
    busy = false;

  $("launch").onclick = () => {
    document.documentElement.classList.add("kw-dialog");
    box.showModal();
    $("titleText").focus();
  };
  function update() {
    let n = Array.from(msg.value).length;
    $("count").textContent = n.toLocaleString("en-US") + " / 800";
    $("count").className = n > 800 ? "error" : n >= 720 ? "warn" : "";
    let w =
      n > 800
        ? "Message too long."
        : n === 800
          ? "Character limit reached."
          : n >= 720
            ? "80 characters or fewer remaining."
            : "";
    if ($("warning").textContent !== w) $("warning").textContent = w;
    $("warning").className = $("count").className;
    mail.required = reply.checked;
    $("req").textContent = reply.checked ? "*" : "";
    let first,
      errors = 0;
    for (let [el, id, t] of [
      [cat, "ce", !cat.value ? "Select a feedback category." : ""],
      [
        msg,
        "me",
        n > 800
          ? "Remove " + (n - 800) + (n === 801 ? " character." : " characters.")
          : !msg.value.trim()
            ? "Enter your feedback."
            : "",
      ],
      [
        person,
        "pe",
        person.value.length > 100
          ? "Use 100 characters or fewer."
          : person.value && !/\p{L}/u.test(person.value)
            ? "Enter a name with at least one letter or leave this blank."
            : "",
      ],
      [
        mail,
        "ee",
        mail.value.length > 254
          ? "Use 254 characters or fewer."
          : mail.validity.valueMissing
            ? "Enter an email address for a response."
            : mail.validity.typeMismatch ||
                (mail.value &&
                  !/^[^@\s]+@[^@\s.]+(?:\.[^@\s.]+)+$/.test(mail.value))
              ? "Enter a valid email, such as name@example.org."
              : "",
      ],
    ]) {
      let show = !!t && (attempted || touched.has(el));
      if ($(id).textContent !== (show ? t : ""))
        $(id).textContent = show ? t : "";
      el.setAttribute("aria-invalid", String(show));
      if (t) {
        errors++;
        if (!first) first = el;
      }
    }
    const summary =
      attempted && errors
        ? "Please correct " +
          errors +
          (errors === 1 ? " field" : " fields") +
          " before submitting."
        : "";
    if ($("err").textContent !== summary) $("err").textContent = summary;
    return first;
  }
  f.oninput = (e) => {
    touched.add(e.target === reply ? mail : e.target);
    update();
  };
  f.addEventListener("focusout", (e) => {
    if (!busy && !f.hidden) {
      touched.add(e.target);
      update();
    }
  });
  f.onchange = f.oninput;
  f.addEventListener("keydown", (e) => {
    if (
      e.key === "Enter" &&
      !e.isComposing &&
      (e.target === mail || e.target === person)
    ) {
      e.preventDefault();
      send.click();
    }
  });
  function closeForm() {
    busy = true;
    box.close();
    document.documentElement.classList.remove("kw-dialog");
    busy = false;
    f.reset();
    touched.clear();
    attempted = false;
    update();
    $("success").hidden = true;
    f.hidden = false;
    $("titleText").textContent = "We’d love your feedback";
    $("err").textContent = "";
    $("launch").focus();
  }
  function leave() {
    if (busy) return;
    if (cat.value || msg.value || person.value || mail.value || reply.checked)
      confirmBox.showModal();
    else closeForm();
  }
  box.oncancel = (e) => {
    e.preventDefault();
    leave();
  };
  $("x").onclick = $("cancel").onclick = leave;
  $("keep").onclick = () => confirmBox.close();
  $("discard").onclick = () => {
    confirmBox.close();
    closeForm();
  };
  $("done").onclick = closeForm;
  send.onclick = f.onsubmit = (e) => {
    e.preventDefault();
    if (busy) return;
    attempted = true;
    let invalid = update();
    if (invalid) {
      invalid.focus({ preventScroll: true });
      invalid.scrollIntoView({ block: "center", behavior: "instant" });
      return;
    }
    function lock(v) {
      busy = v;
      for (let el of [...f.elements, $("x")]) el.disabled = v;
      send.textContent = v ? "Sending…" : "Submit Feedback";
    }
    $("err").textContent = "";
    lock(true);
    setTimeout(() => {
      lock(false);
      $("follow").hidden = !reply.checked;
      f.reset();
      f.hidden = true;
      $("success").hidden = false;
      $("titleText").textContent = "Thank you for your feedback!";
      $("titleText").focus();
    }, 650);
  };
})();
