// starter_loader.js —— 单独加载注册登录与起号脚本

(function () {
  const runtimeToken =
    "yd-starter-20261204-b63f2d1e9a7c4f68-03a5e17c";
  const loaderVersion = "202612050002";
  const url =
    "https://cdn.jsdelivr.net/gh/15279676722/mytool-dist@" +
    "d67517541e87a2df81877b039b54843e29256bf4" +
    "/starter.protected.js?t=" + Date.now();

  function removePreviousVersion() {
    const stopButton = document.getElementById("ys_start");
    if (stopButton && stopButton.textContent.includes("停止")) {
      stopButton.click();
    }
    ["yd_starter_panel", "yd_starter_toggle"].forEach((id) => {
      document.getElementById(id)?.remove();
    });
    try {
      delete window.__YD_STARTER_LOADED__;
    } catch (error) {
      window.__YD_STARTER_LOADED__ = false;
    }
  }

  fetch(url)
    .then((response) => {
      if (!response.ok) throw new Error("HTTP " + response.status);
      return response.text();
    })
    .then((code) => {
      removePreviousVersion();
      window.__YD_STARTER_LOADER_VERSION__ = loaderVersion;
      window.__YD_PROTECTED_RUNTIME__ = {
        token: runtimeToken,
        issuedAt: Date.now()
      };
      try {
        eval(code);
      } finally {
        delete window.__YD_PROTECTED_RUNTIME__;
      }
    })
    .catch((error) =>
      console.error("[starter_loader] 加载失败:", error)
    );
})();
