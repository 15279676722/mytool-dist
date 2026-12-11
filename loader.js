// loader.js 鈥斺€?鍏堝姞杞藉姛鑳芥帶鍒舵枃浠讹紝鍐嶅姞杞?console.js

(function () {
    const base = 'https://raw.githubusercontent.com/15279676722/mytool-dist/4aec679a4b47e2ff25c876f27a398d279daccb43';
    const controlUrls = [
        'https://gh-proxy.com/https://raw.githubusercontent.com/15279676722/mytool-dist/refs/heads/master/feature_control.js',
        'https://ghfast.top/https://raw.githubusercontent.com/15279676722/mytool-dist/refs/heads/master/feature_control.js',
        'https://raw.githubusercontent.com/15279676722/mytool-dist/refs/heads/master/feature_control.js',
        'https://raw.githack.com/15279676722/mytool-dist/master/feature_control.js',
        'https://cdn.jsdelivr.net/gh/15279676722/mytool-dist@master/feature_control.js'
    ];
    const commitFeedUrl =
        'https://gh-proxy.com/https://github.com/15279676722/mytool-dist/commits/master.atom';
    const stamp = '?t=' + Date.now();
    const runtimeToken = 'yd-20261204-7f1c9e3b6a2d4f50-b1e7a934';
    function loadFromVersion(path) {
        return fetch(base + '/' + path + stamp).then((response) => {
            if (!response.ok) throw new Error(path + ' HTTP ' + response.status);
            return response.text();
        });
    }
    function closePreviousConsole() {
        const closeButton = document.getElementById('yd_close');
        if (closeButton) closeButton.click();
        [
            'yd_console_box',
            'yd_gem_panel',
            'yd_soul_panel',
            'yd_soul_evolve_panel',
            'yd_einherjar_refine_panel',
            'yd_einherjar_color_panel',
            'yd_artifact_compose_panel',
            'yd_merit_shop_panel',
            'yd_gift_panel',
            'yd_secret_648_panel',
            'yd_secret_purchase_panel',
            'yd_partner_panel'
        ].forEach((id) => document.getElementById(id)?.remove());
        return new Promise((resolve) => setTimeout(resolve, 80));
    }
    function stopAllForServerChange(oldServerId, newServerId) {
        [
            'yd_stop', 'sk_stop', 'se_stop', 'er_stop', 'ec_stop',
            'ac_stop', 'ms_stop', 'gp_close', 'yd_secret_648_close', 'yd_pt_stop'
        ].forEach((id) => {
            const button = document.getElementById(id);
            if (button) button.click();
        });
        const status = document.getElementById('yd_st');
        if (status) {
            status.textContent =
                '妫€娴嬪埌鍒囨崲鍖烘湇锛? + (oldServerId / 1000) + '鍖?鈫?' +
                (newServerId > 0 ? (newServerId / 1000) + '鍖? : '鏈鍙?) +
                '锛夛紝鎵€鏈変换鍔″凡鍋滄锛岃閲嶆柊鎵撳紑杈呭姪銆?;
        }
        console.warn('[YD] 鍖烘湇鍙戠敓鍙樺寲锛屼换鍔″凡鍋滄', {
            from: oldServerId,
            to: newServerId
        });
    }
    function monitorServerIdentity() {
        let observedServerId = 0;
        setInterval(() => {
            const current = Number(
                window.UserInfo && window.UserInfo.ServerID || 0
            );
            if (!observedServerId) {
                if (current > 0) observedServerId = current;
                return;
            }
            if (current !== observedServerId) {
                const previous = observedServerId;
                observedServerId = current;
                stopAllForServerChange(previous, current);
            }
        }, 1000);
    }
    function parseControlVersion(code) {
        const match = /controlVersion\s*:\s*(\d+)/.exec(code);
        return match ? Number(match[1]) : 0;
    }
    function loadControlUrl(url, index) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 8000);
        return fetch(url + stamp, {
            cache: 'no-store',
            mode: 'cors',
            signal: controller.signal
        }).then((response) => {
            if (!response.ok) {
                throw new Error('feature_control.js HTTP ' + response.status);
            }
            return response.text().then((code) => ({
                code,
                url,
                index,
                version: parseControlVersion(code)
            }));
        }).finally(() => clearTimeout(timer));
    }
    function loadControl() {
        return Promise.all(
            controlUrls.map((url, index) =>
                loadControlUrl(url, index).catch((error) => {
                    console.warn('[loader] 寮€鍏虫枃浠跺湴鍧€澶辫触:', url, error);
                    return null;
                })
            ).concat([
                loadLatestControlFromCommit().catch((error) => {
                    console.warn('[loader] 鏈€鏂版彁浜ゅ紑鍏宠鍙栧け璐?', error);
                    return null;
                })
            ])
        ).then((items) => {
            const valid = items.filter(Boolean);
            if (!valid.length) throw new Error('鎵€鏈夊紑鍏虫枃浠跺湴鍧€鍧囪鍙栧け璐?);
            valid.sort((a, b) =>
                (b.version - a.version) || (a.index - b.index)
            );
            return valid[0];
        });
    }
    function loadLatestControlFromCommit() {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 8000);
        return fetch(commitFeedUrl + stamp, {
            cache: 'no-store',
            mode: 'cors',
            signal: controller.signal
        }).then((response) => {
            if (!response.ok) {
                throw new Error('commit feed HTTP ' + response.status);
            }
            return response.text();
        }).then((feed) => {
            const match = /Commit\/([0-9a-f]{40})/.exec(feed);
            if (!match) throw new Error('鏈€鏂?commit SHA 瑙ｆ瀽澶辫触');
            const url =
                'https://gh-proxy.com/https://raw.githubusercontent.com/' +
                '15279676722/mytool-dist/' + match[1] +
                '/feature_control.js';
            return loadControlUrl(url, -1);
        }).finally(() => clearTimeout(timer));
    }
    Promise.all([loadControl(), loadFromVersion('console.protected.js')])
        .then(([controlResult, code]) => {
            eval(controlResult.code);
            window.__YD_CONTROL_SOURCE__ = controlResult.url;
            window.__YD_CONTROL_VERSION__ = controlResult.version;
            return closePreviousConsole().then(() => {
                window.__YD_PROTECTED_RUNTIME__ = {
                    token: runtimeToken,
                    issuedAt: Date.now()
                };
                try {
                    eval(code);
                } finally {
                    delete window.__YD_PROTECTED_RUNTIME__;
                }
                const versionInfo = {
                    runtimeBuild: window.__YD_RUNTIME_BUILD__ || '鏈煡',
                    controlVersion:
                        window.YDFeatureControl &&
                        window.YDFeatureControl.controlVersion || '鏃х紦瀛?,
                    controlSource: controlResult.url,
                    serverId: Number(
                        window.UserInfo && window.UserInfo.ServerID || 0
                    ) || '鏈鍙?,
                    compareServerId: Number(
                        window.UserInfo && window.UserInfo.ServerID || 0
                    ) / 1000 || '鏈鍙?
                };
                window.__YD_LOADER_VERSION_INFO__ = versionInfo;
                console.log('[YD] 宸插姞杞界増鏈?, versionInfo);
                monitorServerIdentity();
            });
        })
        .catch((e) => console.error('[loader] 鍔犺浇澶辫触:', e));
})();
