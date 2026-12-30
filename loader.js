// loader.js —— 先加载功能控制文件，再加载 console.js

(function () {
    const release = 1798636980000;
    const releaseNotes = ["礼包购买补充订单号和回执校验，扭蛋补购显示失败原因，海底寻宝未确认到账时暂停。"];
    const base = 'https://raw.githubusercontent.com/15279676722/mytool-dist/265f762b43bf41d0cea940603211ce7af6aa1491';
    const runtimeCommit = base.split('/').pop();
    const cloudRoot = 'https://106.52.20.145:8443/dist/';
    const versionBases = [
        cloudRoot + runtimeCommit,
        'https://cdn.jsdelivr.net/gh/15279676722/mytool-dist@' + runtimeCommit,
        'https://gh-proxy.com/' + base,
        base
    ];
    const controlUrls = [
        cloudRoot + 'feature_control.js',
        'https://gh-proxy.com/https://raw.githubusercontent.com/15279676722/mytool-dist/refs/heads/master/feature_control.js',
        'https://raw.githubusercontent.com/15279676722/mytool-dist/refs/heads/master/feature_control.js',
        'https://raw.githack.com/15279676722/mytool-dist/master/feature_control.js',
        'https://cdn.jsdelivr.net/gh/15279676722/mytool-dist@master/feature_control.js'
    ];
    const commitFeedUrl =
        'https://gh-proxy.com/https://github.com/15279676722/mytool-dist/commits/master.atom';
    const stamp = '?t=' + Date.now();
    const runtimeToken = 'yd-20261204-7f1c9e3b6a2d4f50-b1e7a934';
    function loadFromVersion(path) {
        let idx = 0;
        function next() {
            if (idx >= versionBases.length) return Promise.reject(new Error(path + ' 所有线路均加载失败'));
            const url = versionBases[idx++] + '/' + path + stamp;
            const ctrl = new AbortController();
            const tm = setTimeout(() => ctrl.abort(), 8000);
            return fetch(url, { cache: 'no-store', signal: ctrl.signal }).then((response) => {
                if (!response.ok) throw new Error(path + ' HTTP ' + response.status);
                return response.text();
            }).finally(() => clearTimeout(tm)).catch(() => next());
        }
        return next();
    }
    function closePreviousConsole() {
        for (const id of ['yd_stop','sk_stop','soc_stop','er_stop','ec_stop','ac_stop','ms_stop','gp_close','yd_secret_648_close','yd_pt_stop']) document.getElementById(id)?.click();
        try { window.YDArenaPvP && typeof window.YDArenaPvP.dispose === 'function' && window.YDArenaPvP.dispose(); } catch (_) {}
        try { window.YDDragonTD && typeof window.YDDragonTD.dispose === 'function' && window.YDDragonTD.dispose(); } catch (_) {}
        try { window.YDBulwark && typeof window.YDBulwark.dispose === 'function' && window.YDBulwark.dispose(); } catch (_) {}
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
            'yd_partner_panel',
            'yd_arena_pvp_panel',
            'yd_dragontd_panel',
            'yd_bulwark_automation',
            'yd_artifact_retain_panel'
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
                '检测到切换区服（' + (oldServerId / 1000) + '区 → ' +
                (newServerId > 0 ? (newServerId / 1000) + '区' : '未读取') +
                '），所有任务已停止，请重新打开辅助。';
        }
        console.warn('[YD] 区服发生变化，任务已停止', {
            from: oldServerId,
            to: newServerId
        });
    }
    function monitorServerIdentity(box) {
        let observedServerId = 0;
        const timer = setInterval(() => {
            if (!box.isConnected) {clearInterval(timer);return;}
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
        let idx = 0;
        function next() {
            if (idx >= controlUrls.length) {
                return loadLatestControlFromCommit().catch(() => {
                    throw new Error('所有开关文件地址均读取失败');
                });
            }
            const i = idx++;
            return loadControlUrl(controlUrls[i], i).catch(() => next());
        }
        return next();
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
            if (!match) throw new Error('最新 commit SHA 解析失败');
            const url =
                'https://gh-proxy.com/https://raw.githubusercontent.com/' +
                '15279676722/mytool-dist/' + match[1] +
                '/feature_control.js';
            return loadControlUrl(url, -1);
        }).finally(() => clearTimeout(timer));
    }
    function watchUpdates(box) {
        async function newestLoader(signal) {
            const t=Date.now();
            const urls=[
                cloudRoot+'loader.js?t='+t,
                'https://gh-proxy.com/https://raw.githubusercontent.com/15279676722/mytool-dist/refs/heads/master/loader.js?t='+t,
                'https://raw.githubusercontent.com/15279676722/mytool-dist/master/loader.js?t='+t,
                'https://raw.githubusercontent.com/15279676722/mytool-dist/refs/heads/master/loader.js?t='+t
            ];
            const results=await Promise.allSettled(urls.map(async (url,i)=>{
                const headers={};
                const r=await fetch(url,{headers,cache:'no-store',signal,redirect:'error'});
                if(!r.ok)throw Error('HTTP '+r.status);
                const code=await r.text();
                const version=Number(/const release = ([0-9]+);/.exec(code)?.[1]);
                if(!Number.isSafeInteger(version)||version<=0||!code.includes('const releaseNotes = ')||
                   !/const base = 'https:\/\/raw\.githubusercontent\.com\/15279676722\/mytool-dist\/[a-f0-9]{40}';/.test(code)||
                   !code.includes('watchUpdates(box)'))throw Error('加载器内容不完整');
                return {code,version};
            }));
            const valid=results.filter(r=>r.status==='fulfilled').map(r=>r.value);
            if(!valid.length)throw Error('所有更新地址均不可用');
            return valid.sort((a,b)=>b.version-a.version)[0];
        }
        async function approveUpdate(code) {
            const pref='yd_skip_update_confirm';
            try {if(localStorage.getItem(pref)==='1')return true;} catch {}
            const notes=JSON.parse(/const releaseNotes = (\[.*?\]);/.exec(code)?.[1]||'[]');
            const dialog=document.createElement('dialog');
            dialog.id='yd_update_dialog';
            dialog.style.cssText='margin:auto;padding:20px;width:min(370px,85vw);border:1px solid #b99e60;border-radius:14px;background:#15231d;color:#edf2dc;font:14px/1.6 sans-serif;box-shadow:0 0 0 100vmax #0008';
            dialog.innerHTML='<strong style="font-size:18px;color:#ffdf99">跃动控制台 · 本次更新</strong><ul style="padding-left:20px"></ul><p style="color:#efbf87">更新会停止当前任务，完成后请手动启动。</p><label style="display:block;cursor:pointer;padding:8px 0"><input type="checkbox"> 以后跳过确认，点击更新直接加载</label><div style="text-align:right"><button style="padding:8px 15px;border-radius:6px">暂不更新</button> <button style="padding:8px 15px;background:#246a51;color:white;border-radius:6px">确认更新</button></div>';
            for(const note of notes.length?notes:['发现新版控制台']){
                const li=document.createElement('li');li.textContent=note;dialog.querySelector('ul').append(li);
            }
            document.body.append(dialog);
            return new Promise(resolve=>{
                const [cancel,ok]=dialog.querySelectorAll('button');
                cancel.onclick=()=>finish('cancel');
                ok.onclick=()=>finish('ok');
                dialog.onclose=()=>finish(dialog.returnValue);
                function finish(value){
                    dialog.onclose=null;
                    if(dialog.open)dialog.close(value);
                    const accepted=value==='ok'&&box.isConnected;
                    if(accepted&&dialog.querySelector('input').checked)try{localStorage.setItem(pref,'1')}catch{}
                    dialog.remove();resolve(accepted);
                };
                dialog.showModal();
            });
        }
        const button = document.createElement('button');
        button.id = 'yd_update';
        button.type = 'button';
        button.hidden = true;
        button.textContent = '更新';
        button.style.cssText = 'padding:6px 9px;background:#126451;border:1px solid #70ddae;border-radius:7px;color:white;cursor:pointer';
        for (const ev of ['mousedown','touchstart']) button.addEventListener(ev, e=>e.stopPropagation());
        box.querySelector('#yd_console_min').before(button);
        let checking=false, updating=false, latest=release;
        async function check(apply=false) {
            if (!box.isConnected) {clearInterval(timer);return;}
            if (updating || (!apply && checking)) return;
            checking=true;
            if (apply) {updating=true;button.disabled=true;button.textContent='更新中';}
            const abort=new AbortController(), timeout=setTimeout(()=>abort.abort(),12000);
            try {
                const {code,version}=await newestLoader(abort.signal);
                if (!box.isConnected) return;
                if (!(version>release && version>=latest)) {
                    if (apply) throw Error('未取得最新版，请稍后重试');
                    return;
                }
                latest=version;
                button.hidden=false;
                button.title='更新控制台，运行中的任务会停止';
                if (!apply) return;

                if(!await approveUpdate(code))return;
                await (0,eval)(code);
                if (box.isConnected) throw Error('新版未加载，请重试');
            } catch(e) {
                console.warn('[YD] 版本检查或更新失败',e);
                if (apply) {button.title='更新失败，'+e.message; const status=box.querySelector('#yd_st'); if(status)status.textContent=button.title;}
            } finally {
                clearTimeout(timeout);checking=false;
                if (apply) {updating=false;button.disabled=false;button.textContent='更新';}
            }
        }
        button.onclick=()=>check(true);
        const timer=setInterval(()=>check(),180000);
        check();
    }
    return Promise.all([loadControl(), loadFromVersion('console.protected.js')])
        .then(([controlResult, code]) => {
            new Function(code);
            eval(controlResult.code);
            window.__YD_CONTROL_SOURCE__ = controlResult.url;
            window.__YD_CONTROL_VERSION__ = controlResult.version;
            return closePreviousConsole().then(() => {
                window.__YD_PROTECTED_RUNTIME__ = {
                    token: runtimeToken,
                    issuedAt: Date.now()
                };
                try {
                    // Only route version-pinned module reads inside this runtime.
                    const fetch = async (input, options) => {
                        const match = typeof input === 'string' && input.match(/mytool-dist[@/]([a-f0-9]{40})\/(arena_pvp|dragontd|bulwark)\.protected\.js(?:\?|$)/);
                        if (match && (!options?.method || options.method === 'GET')) {
                            try {
                                const reply = await window.fetch(cloudRoot+match[1]+'/'+match[2]+'.protected.js',{cache:'no-store',signal:AbortSignal.timeout(8000)});
                                if(reply.ok)return reply;
                            } catch (_) {}
                        }
                        return window.fetch(input,options);
                    };
                    eval(code);
                } finally {
                    delete window.__YD_PROTECTED_RUNTIME__;
                }
                const versionInfo = {
                    runtimeBuild: window.__YD_RUNTIME_BUILD__ || '未知',
                    controlVersion:
                        window.YDFeatureControl &&
                        window.YDFeatureControl.controlVersion || '旧缓存',
                    controlSource: controlResult.url,
                    serverId: Number(
                        window.UserInfo && window.UserInfo.ServerID || 0
                    ) || '未读取',
                    compareServerId: Number(
                        window.UserInfo && window.UserInfo.ServerID || 0
                    ) / 1000 || '未读取'
                };
                window.__YD_LOADER_VERSION_INFO__ = versionInfo;
                console.log('[YD] 已加载版本', versionInfo);
                const box=document.getElementById('yd_console_box');
                if (box) {monitorServerIdentity(box);watchUpdates(box);}
            });
        })
        .catch((e) => console.error('[loader] 加载失败:', e));
})();
