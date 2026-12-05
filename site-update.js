const updateNotice = document.querySelector("[data-site-update]");
const isPdfViewer = document.body.dataset.pdfViewer === "true";
let currentVersion = null;
let reloadWhenVisible = false;
let hasLoggedFailure = false;

async function checkForSiteUpdate() {
  if (window.location.protocol === "file:") return;

  try {
    const versionUrl = new URL("version.json", document.baseURI);
    versionUrl.searchParams.set("check", String(Date.now()));
    const response = await fetch(versionUrl, { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const { version } = await response.json();
    if (typeof version !== "string" || version.length === 0) {
      throw new Error("ملف version.json لا يحتوي على رقم إصدار صالح.");
    }

    hasLoggedFailure = false;
    if (currentVersion === null) {
      currentVersion = version;
      return;
    }
    if (version === currentVersion) return;

    currentVersion = version;
    if (isPdfViewer) {
      if (updateNotice) {
        updateNotice.hidden = false;
        updateNotice.textContent = "يتوفر تحديث للموقع. سيُطبّق عند العودة إلى المكتبة.";
      }
      return;
    }

    if (document.visibilityState === "visible") window.location.reload();
    else reloadWhenVisible = true;
  } catch (error) {
    if (!hasLoggedFailure) {
      console.warn("تعذر التحقق من تحديث الموقع.", error);
      hasLoggedFailure = true;
    }
  }
}

document.addEventListener("visibilitychange", () => {
  if (reloadWhenVisible && document.visibilityState === "visible") {
    window.location.reload();
  }
});

void checkForSiteUpdate();
window.setInterval(checkForSiteUpdate, 60_000);
