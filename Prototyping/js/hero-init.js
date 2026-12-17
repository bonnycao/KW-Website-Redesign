document.documentElement.classList.add("kw-wait");
try {
  if (sessionStorage.getItem("kwLighthouseIntroPlayed") === "1")
    document.documentElement.classList.add("kw-seen");
} catch {}
