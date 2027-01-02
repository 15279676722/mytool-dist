// starter_loader.js —— 单独加载注册登录与起号脚本

(function () {
  const runtimeToken =
    "yd-starter-20261204-b63f2d1e9a7c4f68-03a5e17c";
  const loaderVersion = "202701022351";
  const commit = "b3f62f1f06e3129130c6c867f209c454167e47b8";
  const stamp = "?t=" + Date.now();
  const urls = [
    "https://106.52.20.145:8443/dist/" + commit + "/starter.protected.js" + stamp,
    "https://cdn.jsdelivr.net/gh/15279676722/mytool-dist@" +
      commit + "/starter.protected.js" + stamp,
    "https://gh-proxy.com/https://raw.githubusercontent.com/" +
      "15279676722/mytool-dist/" + commit + "/starter.protected.js" + stamp
  ];

  function removePreviousVersion() {
    const stopButton = document.getElementById("ys_start");
    if (stopButton && stopButton.textContent.includes("停止")) {
      stopButton.click();
    }
    const stopDaily = document.getElementById("ys_daily_run");
    if (stopDaily && stopDaily.textContent.includes("停止")) {
      stopDaily.click();
    }
    ["yd_starter_panel", "yd_starter_toggle", "yd_daily_tasks_panel", "yd_daily_sub_modal"].forEach((id) => {
      document.getElementById(id)?.remove();
    });
    try {
      delete window.__YD_STARTER_LOADED__;
    } catch (error) {
      window.__YD_STARTER_LOADED__ = false;
    }
  }

  async function download(index) {
    const url = urls[index];
    console.log(
      "[YDStarter] 加载器 " + loaderVersion +
      " 开始下载运行包 " + (index + 1) + "/" + urls.length
    );
    const response = await fetch(url, {
      cache: "no-store",
      mode: "cors",
      ...(typeof AbortSignal !== "undefined" && AbortSignal.timeout ? {signal:AbortSignal.timeout(15000)} : {})
    });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const code = await response.text();
    console.log(
      "[YDStarter] 运行包下载成功，大小 " + code.length + " 字节"
    );
    return code;
  }

  async function loadWithFallback() {
    let lastError = null;
    for (let index = 0; index < urls.length; index++) {
      try {
        return await download(index);
      } catch (error) {
        lastError = error;
        console.warn("[YDStarter] 地址失败，尝试备用地址", error);
      }
    }
    throw lastError || new Error("所有运行包地址均不可用");
  }

  console.log(
    "[YDStarter] 加载器 " + loaderVersion + " 开始执行，准备加载起号控制台"
  );
  loadWithFallback()
    .then((code) => {
      removePreviousVersion();
      window.__YD_STARTER_LOADER_VERSION__ = loaderVersion;
      window.__YD_PROTECTED_RUNTIME__ = {
        token: runtimeToken,
        issuedAt: Date.now()
      };
      try {
        eval(code);
        console.log(
          "[YDStarter] 加载成功｜加载器 " + loaderVersion +
          "｜运行包 " + commit.slice(0, 7)
        );
      } finally {
        delete window.__YD_PROTECTED_RUNTIME__;
      }
    })
    .catch((error) => {
      console.error("[YDStarter] 加载失败：", error);
    });
})();
