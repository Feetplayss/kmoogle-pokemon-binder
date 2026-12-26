function toggleMenu(open) {
    document.getElementById('sideDrawer').style.display = open ? 'flex' : 'none';
    document.getElementById('drawerBg').style.display = open ? 'block' : 'none';
}

function openSection(name) {
    toggleMenu(false);
    document.body.classList.toggle('rare-theme', name === 'rares');
    document.getElementById('binderControls').style.display = (name === 'binder') ? 'flex' : 'none';
    document.querySelectorAll('.section-view').forEach(el => el.style.display = 'none');
    document.getElementById(name + 'View').style.display = (name === 'binder') ? 'flex' : 'block';
    document.getElementById('tabBinder').classList.toggle('active', name === 'binder');
    document.getElementById('tabTrades').classList.toggle('active', name === 'trades');
    if (name !== 'binder') {
        document.getElementById('setCornerStamp').style.backgroundImage = 'none';
        applySetMoodColor('');
    }
    else if (pages[currentPage]) {
        updateSetBackdrop(pages[currentPage]);
    }
    if (name === 'leaderboard')
        renderLeaderboard();
    if (name === 'rares')
        renderRares();
    if (name === 'history')
        loadHistory();
}

function applySetMoodColor(logoUrl) {
    const ambient = document.getElementById('setAmbient');
    const box = document.querySelector('.container');
    const stamp = document.getElementById('setCornerStamp');
    if (!logoUrl) {
        ambient.style.background = 'none';
        if (box) {
            box.style.background = 'none';
            box.style.boxShadow = 'none';
        }
        if (stamp)
            stamp.style.filter = 'drop-shadow(0 0 18px rgba(225,29,72,0.85))';
        return;
    }
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
        try {
            // Sample a small canvas, ignoring transparent and near-black pixels.
            const c = document.createElement('canvas');
            c.width = 24;
            c.height = 24;
            const ctx = c.getContext('2d');
            ctx.drawImage(img, 0, 0, 24, 24);
            const data = ctx.getImageData(0, 0, 24, 24).data;
            let r = 0, g = 0, b = 0, count = 0;
            for (let i = 0; i < data.length; i += 4) {
                if (data[i + 3] > 120 && (data[i] + data[i + 1] + data[i + 2]) > 60) {
                    r += data[i];
                    g += data[i + 1];
                    b += data[i + 2];
                    count++;
                }
            }
            if (count > 0) {
                r = Math.round(r / count);
                g = Math.round(g / count);
                b = Math.round(b / count);
                ambient.style.background = `radial-gradient(circle at 50% 35%, rgba(${r},${g},${b},0.28) 0%, rgba(${r},${g},${b},0.08) 50%, transparent 80%)`;
                if (box) {
                    box.style.background = `radial-gradient(circle at 50% 25%, rgba(${r},${g},${b},0.16) 0%, rgba(15,15,22,0.55) 75%)`;
                    box.style.boxShadow = `inset 0 0 42px rgba(${r},${g},${b},0.22)`;
                }
                if (stamp)
                    stamp.style.filter = `drop-shadow(0 0 16px rgba(${r},${g},${b},0.95)) drop-shadow(0 0 34px rgba(255,255,255,0.4))`;
            }
        }
        catch (e) {
            ambient.style.background = 'none';
        }
    };
    img.src = logoUrl;
}

function openZoom(imgEl) {
    document.getElementById('zoomImg').src = imgEl.src;
    const box = imgEl.closest('.card');
    const t = box ? box.querySelector('.card-name')?.textContent : '';
    const m = box ? box.querySelector('.card-meta')?.textContent : '';
    document.getElementById('zoomCaption').textContent = t ? `${t} — ${m}` : '';
    document.getElementById('zoomModal').style.display = 'flex';
}

function closeZoom() {
    document.getElementById('zoomModal').style.display = 'none';
}
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape')
        closeZoom();
});

function switchTab(tab) {
    openSection(tab);
}
