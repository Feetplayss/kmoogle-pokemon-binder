function isValidTrainer(b) {
    if (!b || !b.twitch_username)
        return false;
    if (b.twitch_user_id === '0')
        return false;
    return !/^viewer_\d+$/i.test(b.twitch_username.trim());
}

function loadSelectedBinder() {
    selectedBinder = allBinders.find(b => b.twitch_user_id === document.getElementById('userSelect').value);
    const rf = document.getElementById('rarityFilter');
    const rarities = [...new Set((selectedBinder?.cards || []).map(c => c.Rarity || 'Standard'))].sort();
    rf.innerHTML = `<option value="">All Rarities</option>` + rarities.map(r => `<option value="${r}">${r}</option>`).join('');
    const sf = document.getElementById('setFilter');
    const setMap = {};
    (selectedBinder?.cards || []).forEach(c => {
        if (!setMap[c.Set] || normalizeDate(c.ReleaseDate) < setMap[c.Set])
            setMap[c.Set] = normalizeDate(c.ReleaseDate);
    });
    const sortedSets = Object.keys(setMap).sort((a, b) => setMap[a].localeCompare(setMap[b]) || a.localeCompare(b));
    sf.innerHTML = `<option value="">All Sets (${sortedSets.length})</option>` + sortedSets.map(s => `<option value="${s}">${s}</option>`).join('');
    currentPage = 0;
    buildPages();
}

function normalizeDate(d) {
    if (!d)
        return '9999-12-31';
    const c = String(d).replace(/\//g, '-').trim();
    return /^\d{4}-\d{2}-\d{2}/.test(c) ? c.slice(0, 10) : '9999-12-31';
}

function getCardNum(c) {
    if (!c.ImageUrl)
        return 999999;
    const m = c.ImageUrl.match(/\/(\d+)(?:_hires)?\.(?:png|jpg|webp)|\/(\d+)\/high\./i);
    const n = m ? parseInt(m[1] || m[2], 10) : NaN;
    return isNaN(n) ? 999999 : n;
}

function buildPages() {
    if (!selectedBinder)
        return;
    const query = document.getElementById('searchInput').value.trim().toLowerCase();
    const rarityVal = document.getElementById('rarityFilter').value;
    const setVal = document.getElementById('setFilter').value;
    const cards = (selectedBinder.cards || []).filter(c => {
        const matchText = !query || c.Name.toLowerCase().includes(query) || c.Set.toLowerCase().includes(query);
        const matchRarity = !rarityVal || (c.Rarity || 'Standard') === rarityVal;
        const matchSet = !setVal || c.Set === setVal;
        return matchText && matchRarity && matchSet;
    });
    const activeTags = [setVal, rarityVal].filter(Boolean).join(' • ');
    document.getElementById('statsBar').innerHTML = `<div><strong>${selectedBinder.twitch_username}'s Collection</strong> — ${cards.reduce((s, c) => s + c.Count, 0)} Total Cards (${cards.length} Unique)${activeTags ? ` • Filtered: ${activeTags}` : ''}</div>`;
    if (query || rarityVal || setVal) {
        const label = [activeTags, query ? `"${query}"` : ''].filter(Boolean).join(' • ');
        pages = [{ title: setVal || `Filtered: ${label}`, cards: cards.sort((a, b) => (getCardNum(a) - getCardNum(b)) || a.Name.localeCompare(b.Name)) }];
    }
    else {
        const grouped = {};
        cards.forEach(c => {
            const norm = normalizeDate(c.ReleaseDate);
            if (!grouped[c.Set])
                grouped[c.Set] = { set: c.Set, date: norm, cards: [] };
            else if (norm < grouped[c.Set].date)
                grouped[c.Set].date = norm;
            grouped[c.Set].cards.push(c);
        });
        pages = Object.values(grouped)
            .sort((a, b) => a.date.localeCompare(b.date) || a.set.localeCompare(b.set))
            .map(g => ({ title: g.set, cards: g.cards.sort((a, b) => (getCardNum(a) - getCardNum(b)) || a.Name.localeCompare(b.Name)) }));
    }
    if (currentPage >= pages.length)
        currentPage = 0;
    renderPage();
}

function renderPage() {
    const grid = document.getElementById('cardGrid');
    if (!pages.length || !pages[currentPage].cards.length) {
        grid.innerHTML = `<p style="color:var(--muted);">No cards found.</p>`;
        document.getElementById('pageLabel').textContent = 'Page 0 of 0';
        return;
    }
    const page = pages[currentPage], myId = currentUser?.user_metadata?.provider_id, canTrade = currentUser && myId && selectedBinder.twitch_user_id !== myId;
    updateSetBackdrop(page);
    grid.innerHTML = page.cards.map(c => {
        const tradeBtn = canTrade ? `<button class="primary" style="width:100%;" onclick='openTradeModal(${JSON.stringify(c).replace(/'/g, "&#39;")})'>Trade For This</button>` : '';
        return `<div class="card">${c.Count > 1 ? `<div class="badge">*${c.Count}</div>` : ''}<img src="${c.ImageUrl || ''}" data-name="${encodeURIComponent(c.Name)}" data-set="${encodeURIComponent(c.Set)}" alt="${c.Name}" loading="lazy" onerror="fixCardImage(this)" onclick="openZoom(this)" style="cursor:zoom-in;"><div class="card-name">${c.Name}</div><div class="card-meta">${c.Set} • ${c.Rarity || 'Standard'}</div>${tradeBtn}</div>`;
    }).join('');
    grid.querySelectorAll('img').forEach(img => {
        const setLower = decodeURIComponent(img.dataset.set || '').toLowerCase();
        const src = img.getAttribute('src') || '';
        if (!src || (setLower !== 'legendary treasures' && src.includes('/bw11/')))
            fixCardImage(img);
    });
    document.getElementById('pageLabel').textContent = `Page ${currentPage + 1} / ${pages.length} — ${page.title}`;
    document.getElementById('prevBtn').disabled = currentPage === 0;
    document.getElementById('nextBtn').disabled = currentPage >= pages.length - 1;
}

function changePage(delta) {
    currentPage = Math.max(0, Math.min(pages.length - 1, currentPage + delta));
    renderPage();
}
