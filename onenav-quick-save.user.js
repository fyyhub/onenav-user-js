// ==UserScript==
// @name         OneNav Quick Save
// @namespace    http://tampermonkey.net/
// @version      1.1.0
// @description  快速保存当前页面到 OneNav 书签管理器
// @author       Your Name
// @match        *://*/*
// @grant        GM_xmlhttpRequest
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM.xmlHttpRequest
// @grant        GM.setValue
// @grant        GM.getValue
// @connect      *
// @run-at       document-idle
// @noframes
// @compatible   chrome 兼容 Tampermonkey 和 Violentmonkey
// @compatible   firefox 兼容 Tampermonkey 和 Violentmonkey
// @compatible   edge 兼容 Tampermonkey 和 Violentmonkey
// ==/UserScript==

(function() {
    'use strict';

    // 仅在顶层页面显示，避免每个 iframe 都创建一套悬浮按钮。
    if (window.self !== window.top) {
        return;
    }

    // ============ GM API 兼容层 ============
    // 兼容 Tampermonkey 和 Violentmonkey
    const GM_API = {
        getValue: typeof GM_getValue !== 'undefined' ? GM_getValue :
                  (typeof GM !== 'undefined' && GM.getValue) ? GM.getValue : null,
        setValue: typeof GM_setValue !== 'undefined' ? GM_setValue :
                  (typeof GM !== 'undefined' && GM.setValue) ? GM.setValue : null,
        xmlHttpRequest: typeof GM_xmlhttpRequest !== 'undefined' ? GM_xmlhttpRequest :
                        (typeof GM !== 'undefined' && GM.xmlHttpRequest) ? GM.xmlHttpRequest : null
    };

    // ============ 配置项 ============
    const CONFIG = {
        oneNavUrl: GM_API.getValue('oneNavUrl', ''),
        token: GM_API.getValue('token', '')
    };

    // ============ 样式定义 ============
    const STYLES = `
        #onenav-float-btn {
            position: fixed;
            right: 0;
            bottom: 100px;
            width: 56px;
            height: 56px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-radius: 50%;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            cursor: move;
            z-index: 999999;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: transform 0.25s ease, box-shadow 0.25s ease;
            user-select: none;
            touch-action: none;
            outline: none;
        }

        #onenav-float-btn[data-side="left"] {
            left: 0;
            right: auto;
        }

        #onenav-float-btn.is-hidden[data-side="right"] {
            transform: translateX(46px);
        }

        #onenav-float-btn.is-hidden[data-side="left"] {
            transform: translateX(-46px);
        }

        #onenav-float-btn:not(.is-hidden):hover,
        #onenav-float-btn:not(.is-hidden):focus-visible {
            transform: scale(1.06);
            box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
        }

        #onenav-float-btn.is-dragging {
            transition: none;
            transform: none;
            cursor: grabbing;
        }

        #onenav-float-btn svg {
            width: 28px;
            height: 28px;
            fill: white;
        }

        #onenav-modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            backdrop-filter: blur(4px);
            z-index: 1000000;
            display: none;
            align-items: center;
            justify-content: center;
            animation: fadeIn 0.3s ease;
        }

        #onenav-modal-overlay.show {
            display: flex;
        }

        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }

        @keyframes slideUp {
            from {
                opacity: 0;
                transform: translateY(30px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        .onenav-modal {
            background: white;
            border-radius: 12px;
            padding: 32px;
            width: 90%;
            max-width: 500px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            animation: slideUp 0.3s ease;
            position: relative;
        }

        .onenav-modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 24px;
        }

        .onenav-modal-header h2 {
            margin: 0;
            font-size: 24px;
            font-weight: 600;
            color: #333;
        }

        .onenav-close-btn {
            background: none;
            border: none;
            font-size: 28px;
            color: #999;
            cursor: pointer;
            padding: 0;
            width: 32px;
            height: 32px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            transition: all 0.2s ease;
        }

        .onenav-close-btn:hover {
            background: #f5f5f5;
            color: #333;
        }

        .onenav-form-group {
            margin-bottom: 20px;
        }

        .onenav-form-group label {
            display: block;
            margin-bottom: 8px;
            font-weight: 500;
            color: #555;
            font-size: 14px;
        }

        .onenav-form-group label .required {
            color: #ff4757;
            margin-left: 2px;
        }

        .onenav-form-group input,
        .onenav-form-group select,
        .onenav-form-group textarea {
            width: 100%;
            padding: 12px 16px;
            border: 1px solid #ddd;
            border-radius: 8px;
            font-size: 14px;
            transition: all 0.2s ease;
            box-sizing: border-box;
            font-family: inherit;
        }

        .onenav-form-group input:focus,
        .onenav-form-group select:focus,
        .onenav-form-group textarea:focus {
            outline: none;
            border-color: #667eea;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }

        .onenav-form-group textarea {
            resize: vertical;
            min-height: 80px;
        }

        .onenav-checkbox-group {
            display: flex;
            align-items: center;
            margin-bottom: 20px;
        }

        .onenav-checkbox-group input[type="checkbox"] {
            width: 18px;
            height: 18px;
            margin-right: 8px;
            cursor: pointer;
        }

        .onenav-checkbox-group label {
            margin: 0;
            cursor: pointer;
            user-select: none;
        }

        .onenav-submit-btn {
            width: 100%;
            padding: 14px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            border-radius: 8px;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
        }

        .onenav-submit-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
        }

        .onenav-submit-btn:active {
            transform: translateY(0);
        }

        .onenav-submit-btn:disabled {
            background: #ccc;
            cursor: not-allowed;
            transform: none;
        }

        .onenav-message {
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            padding: 12px 24px;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 1000001;
            display: none;
            animation: slideDown 0.3s ease;
        }

        @keyframes slideDown {
            from {
                opacity: 0;
                transform: translate(-50%, -20px);
            }
            to {
                opacity: 1;
                transform: translate(-50%, 0);
            }
        }

        .onenav-message.success {
            background: #2ecc71;
        }

        .onenav-message.error {
            background: #e74c3c;
        }

        .onenav-settings-link {
            display: block;
            text-align: center;
            margin-top: 16px;
            color: #667eea;
            font-size: 13px;
            text-decoration: none;
            cursor: pointer;
        }

        .onenav-settings-link:hover {
            text-decoration: underline;
        }

        .onenav-loading-overlay {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(255, 255, 255, 0.95);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            border-radius: 12px;
            z-index: 10;
        }

        .onenav-loading-overlay.hidden {
            display: none;
        }

        .onenav-spinner {
            width: 48px;
            height: 48px;
            border: 4px solid #f3f3f3;
            border-top: 4px solid #667eea;
            border-radius: 50%;
            animation: spin 1s linear infinite;
        }

        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }

        .onenav-loading-text {
            margin-top: 16px;
            color: #667eea;
            font-size: 14px;
            font-weight: 500;
        }
    `;

    // ============ 工具函数 ============
    function showMessage(message, type = 'success') {
        const msgEl = document.getElementById('onenav-message');
        msgEl.textContent = message;
        msgEl.className = `onenav-message ${type}`;
        msgEl.style.display = 'block';

        setTimeout(() => {
            msgEl.style.display = 'none';
        }, 3000);
    }

    function makeRequest(url, method, data) {
        return new Promise((resolve, reject) => {
            GM_API.xmlHttpRequest({
                method: method,
                url: url,
                data: data ? new URLSearchParams(data).toString() : null,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                onload: function(response) {
                    try {
                        console.log(response);
                        const result = JSON.parse(response.responseText);
                        resolve(result);
                    } catch (e) {
                        reject(new Error('解析响应失败'));
                    }
                },
                onerror: function(error) {
                    reject(new Error('网络请求失败'));
                }
            });
        });
    }

    // ============ API 调用函数 ============
    async function getCategories() {
        if (!CONFIG.oneNavUrl || !CONFIG.token) {
            throw new Error('请先配置 OneNav URL 和 Token');
        }

        const url = `${CONFIG.oneNavUrl}/index.php?c=api&method=category_list&page=1&limit=100&token=${CONFIG.token}`;
        const result = await makeRequest(url, 'GET');

        if (result.code === 0) {
            return result.data || [];
        } else {
            throw new Error(result.err_msg || '获取分类失败');
        }
    }

    async function addLink(linkData) {
        if (!CONFIG.oneNavUrl || !CONFIG.token) {
            throw new Error('请先配置 OneNav URL 和 Token');
        }

        const url = `${CONFIG.oneNavUrl}/index.php?c=api&method=add_link`;
        const data = {
            token: CONFIG.token,
            url: linkData.url,
            title: linkData.title,
            fid: linkData.fid,
            property: linkData.property,
            description: linkData.description || ''
        };

        const result = await makeRequest(url, 'POST', data);

        if (result.code === 0) {
            return result;
        } else {
            throw new Error(result.err_msg || '保存链接失败');
        }
    }

    // ============ UI 创建函数 ============
    function createFloatButton() {
        const btn = document.createElement('div');
        btn.id = 'onenav-float-btn';
        btn.className = 'is-hidden';
        btn.dataset.side = 'right';
        btn.setAttribute('role', 'button');
        btn.setAttribute('tabindex', '0');
        btn.setAttribute('aria-label', '保存当前页面到 OneNav');
        btn.setAttribute('title', '保存到 OneNav（可拖动）');
        btn.innerHTML = `
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M17,3H7C5.9,3,5,3.9,5,5v16l7-3l7,3V5C19,3.9,18.1,3,17,3z"/>
            </svg>
        `;

        let isDragging = false;
        let hasMoved = false;
        let hideTimer = null;
        let startX = 0;
        let startY = 0;
        let originLeft = 0;
        let originTop = 0;

        function reveal() {
            clearTimeout(hideTimer);
            btn.classList.remove('is-hidden');
        }

        function hide(delay = 400) {
            clearTimeout(hideTimer);
            hideTimer = setTimeout(() => {
                if (!isDragging) {
                    btn.classList.add('is-hidden');
                }
            }, delay);
        }

        function snapToEdge() {
            const rect = btn.getBoundingClientRect();
            const side = rect.left + rect.width / 2 < window.innerWidth / 2 ? 'left' : 'right';
            const top = Math.min(Math.max(rect.top, 8), Math.max(8, window.innerHeight - rect.height - 8));

            btn.dataset.side = side;
            btn.style.top = `${top}px`;
            btn.style.bottom = 'auto';
            btn.style.left = side === 'left' ? '0' : 'auto';
            btn.style.right = side === 'right' ? '0' : 'auto';
        }

        btn.addEventListener('pointerenter', (event) => {
            if (event.pointerType !== 'touch') reveal();
        });
        btn.addEventListener('pointerleave', () => hide());

        btn.addEventListener('pointerdown', (event) => {
            // 触屏设备第一次点击侧边触发区时只展开按钮。
            if (event.pointerType === 'touch' && btn.classList.contains('is-hidden')) {
                event.preventDefault();
                reveal();
                hide(2500);
                return;
            }

            event.preventDefault();
            reveal();
            isDragging = true;
            hasMoved = false;
            btn.classList.add('is-dragging');

            const rect = btn.getBoundingClientRect();
            startX = event.clientX;
            startY = event.clientY;
            originLeft = rect.left;
            originTop = rect.top;
            btn.setPointerCapture(event.pointerId);
        });

        btn.addEventListener('pointermove', (event) => {
            if (!isDragging) return;

            const deltaX = event.clientX - startX;
            const deltaY = event.clientY - startY;
            if (!hasMoved && Math.hypot(deltaX, deltaY) < 5) return;

            hasMoved = true;
            const left = Math.min(Math.max(originLeft + deltaX, 0), window.innerWidth - btn.offsetWidth);
            const top = Math.min(Math.max(originTop + deltaY, 0), window.innerHeight - btn.offsetHeight);
            btn.style.left = `${left}px`;
            btn.style.top = `${top}px`;
            btn.style.right = 'auto';
            btn.style.bottom = 'auto';
        });

        btn.addEventListener('pointerup', (event) => {
            if (!isDragging) return;

            isDragging = false;
            btn.classList.remove('is-dragging');
            if (btn.hasPointerCapture(event.pointerId)) {
                btn.releasePointerCapture(event.pointerId);
            }

            if (hasMoved) {
                snapToEdge();
                hide(500);
            } else {
                showModal();
                hide(0);
            }
        });

        btn.addEventListener('pointercancel', () => {
            isDragging = false;
            btn.classList.remove('is-dragging');
            snapToEdge();
            hide(500);
        });

        btn.addEventListener('focus', reveal);
        btn.addEventListener('blur', () => hide());
        btn.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                showModal();
                hide(0);
            }
        });

        return btn;
    }

    function createModal() {
        const overlay = document.createElement('div');
        overlay.id = 'onenav-modal-overlay';
        overlay.innerHTML = `
            <div class="onenav-modal" onclick="event.stopPropagation()">
                <div class="onenav-loading-overlay" id="onenav-loading">
                    <div class="onenav-spinner"></div>
                    <div class="onenav-loading-text">加载分类中...</div>
                </div>
                <div class="onenav-modal-header">
                    <h2>保存到 OneNav</h2>
                    <button class="onenav-close-btn" onclick="document.getElementById('onenav-modal-overlay').classList.remove('show')">×</button>
                </div>
                <form id="onenav-form">
                    <div class="onenav-form-group">
                        <label>链接地址<span class="required">*</span></label>
                        <input type="url" id="onenav-url" required />
                    </div>
                    <div class="onenav-form-group">
                        <label>链接名称<span class="required">*</span></label>
                        <input type="text" id="onenav-title" required />
                    </div>
                    <div class="onenav-form-group">
                        <label>所属分类<span class="required">*</span></label>
                        <select id="onenav-category" required>
                            <option value="">加载中...</option>
                        </select>
                    </div>
                    <div class="onenav-checkbox-group">
                        <input type="checkbox" id="onenav-private" />
                        <label for="onenav-private">设为私有</label>
                    </div>
                    <div class="onenav-form-group">
                        <label>描述</label>
                        <textarea id="onenav-description"></textarea>
                    </div>
                    <button type="submit" class="onenav-submit-btn">保存到 OneNav</button>
                    <a class="onenav-settings-link" id="onenav-settings">配置 OneNav 地址和 Token</a>
                </form>
            </div>
        `;

        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                overlay.classList.remove('show');
            }
        });

        return overlay;
    }

    function createMessageBox() {
        const msg = document.createElement('div');
        msg.id = 'onenav-message';
        msg.className = 'onenav-message';
        return msg;
    }

    // ============ 表单处理函数 ============
    async function loadCategories() {
        const select = document.getElementById('onenav-category');
        const loadingOverlay = document.getElementById('onenav-loading');

        try {
            // 显示 loading 遮罩
            loadingOverlay.classList.remove('hidden');

            const categories = await getCategories();
            select.innerHTML = '<option value="">请选择分类</option>';
            categories.forEach(cat => {
                const option = document.createElement('option');
                option.value = cat.id;
                option.textContent = cat.name;
                select.appendChild(option);
            });
        } catch (error) {
            select.innerHTML = '<option value="">加载失败</option>';
            showMessage(error.message, 'error');
        } finally {
            // 隐藏 loading 遮罩
            loadingOverlay.classList.add('hidden');
        }
    }

    function fillFormWithCurrentPage() {
        document.getElementById('onenav-url').value = window.location.href;
        document.getElementById('onenav-title').value = document.title;
    }

    function clearForm() {
        document.getElementById('onenav-form').reset();
    }

    function showModal() {
        const modal = document.getElementById('onenav-modal-overlay');
        modal.classList.add('show');
        fillFormWithCurrentPage();
        loadCategories();
    }

    function showSettings() {
        const url = prompt('请输入 OneNav 地址（例如：https://nav.example.com）:', CONFIG.oneNavUrl);
        if (url !== null) {
            GM_API.setValue('oneNavUrl', url.trim().replace(/\/$/, ''));
            CONFIG.oneNavUrl = url.trim().replace(/\/$/, '');
        }

        const token = prompt('请输入 OneNav API Token:', CONFIG.token);
        if (token !== null) {
            GM_API.setValue('token', token.trim());
            CONFIG.token = token.trim();
        }

        if (url !== null || token !== null) {
            showMessage('配置已保存', 'success');
        }
    }

    async function handleSubmit(e) {
        e.preventDefault();

        const submitBtn = e.target.querySelector('.onenav-submit-btn');
        submitBtn.disabled = true;
        submitBtn.textContent = '保存中...';

        try {
            const linkData = {
                url: document.getElementById('onenav-url').value.trim(),
                title: document.getElementById('onenav-title').value.trim(),
                fid: document.getElementById('onenav-category').value,
                property: document.getElementById('onenav-private').checked ? 1 : 0,
                description: document.getElementById('onenav-description').value.trim()
            };

            if (!linkData.url || !linkData.title || !linkData.fid) {
                throw new Error('请填写必填项');
            }

            await addLink(linkData);

            showMessage('保存成功！', 'success');
            clearForm();

            setTimeout(() => {
                document.getElementById('onenav-modal-overlay').classList.remove('show');
            }, 1000);

        } catch (error) {
            showMessage(error.message, 'error');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = '保存到 OneNav';
        }
    }

    // ============ 初始化 ============
    function init() {
        // 确保 document.body 存在
        if (!document.body) {
            console.warn('OneNav Quick Save: document.body 不存在，延迟初始化');
            setTimeout(init, 100);
            return;
        }

        // 检查 GM API 是否可用
        if (!GM_API.getValue || !GM_API.setValue || !GM_API.xmlHttpRequest) {
            console.error('OneNav Quick Save: GM API 不可用，请检查脚本管理器权限');
            alert('OneNav Quick Save 需要脚本管理器权限才能运行\n\n请确保：\n1. 已授予所有 @grant 权限\n2. 已允许跨域请求 (@connect)');
            return;
        }

        // 注入样式
        const style = document.createElement('style');
        style.textContent = STYLES;
        document.head.appendChild(style);

        // 创建UI元素
        document.body.appendChild(createFloatButton());
        document.body.appendChild(createModal());
        document.body.appendChild(createMessageBox());

        // 绑定事件
        document.getElementById('onenav-form').addEventListener('submit', handleSubmit);
        document.getElementById('onenav-settings').addEventListener('click', (e) => {
            e.preventDefault();
            showSettings();
        });

        // 首次运行时提示配置
        if (!CONFIG.oneNavUrl || !CONFIG.token) {
            setTimeout(() => {
                if (confirm('OneNav Quick Save 需要配置后才能使用，是否现在配置？')) {
                    showSettings();
                }
            }, 1000);
        }

        console.log('OneNav Quick Save 已加载成功');
    }

    // 等待页面加载完成
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
