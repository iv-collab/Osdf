(() => {
    if (window !== window.top || location.origin !== 'https://play.epochsofempire.test' || location.pathname !== '/empire.html') return;
    if (!window.chrome || !window.chrome.webview) return;
    // Keep Escape available to the game, including while the host is borderless.
    window.addEventListener('keydown', e => {
        if (e.key !== 'F11') return;
        e.preventDefault();
        e.stopImmediatePropagation();
        if (!e.repeat) window.chrome.webview.postMessage('toggle-fullscreen');
    }, true);
})();
