(() => {
  if (new URLSearchParams(location.search).get("campaign") === "none") return;
  const host = document.querySelector("#gift");
  const root = host.attachShadow({mode:"open"});
  root.append(host.querySelector("template").content.cloneNode(true));
  const popup = root.querySelector("dialog");
  const launch = document.querySelector("#kw-feedback").shadowRoot.querySelector("#launch");
  launch.title = "Make a Gift";
  launch.setAttribute("aria-label", launch.title);
  launch.innerHTML = '<span aria-hidden="true">❤️</span><span>Make a Gift</span>';
  launch.classList.add("gift-launch");
  const key = "kw-funding-shown-v1";
  let pending = true;
  function show() {
    pending = false;
    try {sessionStorage.setItem(key,"1")} catch {}
    launch.hidden = true;
    popup.showModal();
    document.documentElement.classList.add("kw-dialog");
  }
  launch.onclick = show;
  popup.onclose = () => {
    document.documentElement.classList.remove("kw-dialog");
    launch.hidden = false;
    launch.focus({preventScroll:true});
  };
  root.querySelectorAll("button,a").forEach(el => el.onclick = () => popup.close());
  try {if (sessionStorage.getItem(key)) return} catch {}
  const consent = document.querySelector("#consent");
  function schedule() {
    setTimeout(() => {
      if (pending && !document.hidden && !document.querySelector("dialog[open]")) show();
    }, 3000);
  }
  if (consent?.open) consent.addEventListener("close",schedule,{once:true});
  else schedule();
})();
