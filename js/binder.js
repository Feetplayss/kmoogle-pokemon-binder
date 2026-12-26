function isValidTrainer(b) {
    if (!b || !b.twitch_username)
        return false;
    if (b.twitch_user_id === '0')
        return false;
    return !/^viewer_\d+$/i.test(b.twitch_username.trim());
}

function loadSelectedBinder() {
    selectedBinder = allBinders.find(b => b.twitch_user_id === document.getElementById('userSelect').value);
    const cards = selectedBinder?.cards || [];
    const rarityFilter = document.getElementById('rarityFilter');
    const rarities = [...new Set(cards.map(c => c.Rarity || 'Standard'))].sort();
    rarityFilter.innerHTML = optionList(rarities, 'All Rarities');
    const setFilter = document.getElementById('setFilter');
    // Use the earliest release date reported for each set.
    const setMap = {};
    cards.forEach(card => {
        const date = normalizeDate(card.ReleaseDate);
        if (!setMap[card.Set] || date < setMap[card.Set]) {
            setMap[card.Set] = date;
        }
    });
    const sortedSets = Object.keys(setMap).sort((a, b) =>
        setMap[a].localeCompare(setMap[b]) || a.localeCompare(b)
    );
    setFilter.innerHTML = optionList(sortedSets, `All Sets (${sortedSets.length})`);
    currentPage = 0;
    buildPages();
}

// Unknown dates sort after dated sets.
function normalizeDate(d) {
    if (!d)
        return '9999-12-31';
    const c = String(d).replace(/\//g, '-').trim();
    return /^\d{4}-\d{2}-\d{2}/.test(c) ? c.slice(0, 10) : '9999-12-31';
}

// Extract collector numbers from image URLs; unknown numbers sort last.
function getCardNum(c) {
    if (!c.ImageUrl)
        return 999999;
    const m = c.ImageUrl.match(/\/(\d+)(?:_hires)?\.(?:png|jpg|webp)|\/(\d+)\/high\./i);
    const n = m ? parseInt(m[1] || m[2], 10) : NaN;
    return isNaN(n) ? 999999 : n;
}

function compareCards(a, b) {
    return (getCardNum(a) - getCardNum(b)) || a.Name.localeCompare(b.Name);
}

function buildPages() {
    if (!selectedBinder)
        return;
    const query = document.getElementById('searchInput').value.trim().toLowerCase();
    const rarityVal = document.getElementById('rarityFilter').value;
    const setVal = document.getElementById('setFilter').value;
    const cards = (selectedBinder.cards || []).filter(c => {
        const matchText = matchesCardSearch(c, query);
        const matchRarity = !rarityVal || (c.Rarity || 'Standard') === rarityVal;
        const matchSet = !setVal || c.Set === setVal;
        return matchText && matchRarity && matchSet;
    });
    const activeTags = [setVal, rarityVal].filter(Boolean).join(' • ');
    document.getElementById('statsBar').innerHTML = `<div><strong>${selectedBinder.twitch_username}'s Collection</strong> — ${countCards(cards)} Total Cards (${cards.length} Unique)${activeTags ? ` • Filtered: ${activeTags}` : ''}</div>`;
    // Filtered results share one page; otherwise each set gets its own page.
    if (query || rarityVal || setVal) {
        const label = [activeTags, query ? `"${query}"` : ''].filter(Boolean).join(' • ');
        pages = [{
            title: setVal || `Filtered: ${label}`,
            cards: cards.sort(compareCards)
        }];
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
            .map(g => ({ title: g.set, cards: g.cards.sort(compareCards) }));
    }
    if (currentPage >= pages.length)
        currentPage = 0;
    renderPage();
}

function renderPage() {
    const grid = document.getElementById('cardGrid');
    if (!pages.length || !pages[currentPage].cards.length) {
        grid.innerHTML = emptyMessage('No cards found.');
        document.getElementById('pageLabel').textContent = 'Page 0 of 0';
        return;
    }
    const page = pages[currentPage];
    const myId = currentUser?.user_metadata?.provider_id;
    const canTrade = currentUser && myId && selectedBinder.twitch_user_id !== myId;
    updateSetBackdrop(page);
    grid.innerHTML = page.cards.map(card => renderBinderCard(card, canTrade)).join('');
    repairCardImages(grid, img => {
        const setLower = decodeURIComponent(img.dataset.set || '').toLowerCase();
        const src = img.getAttribute('src') || '';
        // bw11 is Legendary Treasures; other sets using it need a lookup.
        return !src || (setLower !== 'legendary treasures' && src.includes('/bw11/'));
    });
    document.getElementById('pageLabel').textContent = `Page ${currentPage + 1} / ${pages.length} — ${page.title}`;
    document.getElementById('prevBtn').disabled = currentPage === 0;
    document.getElementById('nextBtn').disabled = currentPage >= pages.length - 1;
}

function renderBinderCard(card, canTrade) {
    const tradeButton = canTrade
        ? `<button class="primary" style="width:100%;" onclick='openTradeModal(${JSON.stringify(card).replace(/'/g, "&#39;")})'>Trade For This</button>`
        : '';
    const badge = card.Count > 1 ? `<div class="badge">*${card.Count}</div>` : '';

    return `<div class="card">${badge}` +
        collectionCardImage(card, true) +
        cardDetails(card, card.Rarity || 'Standard') +
        `${tradeButton}</div>`;
}

function changePage(delta) {
    currentPage = Math.max(0, Math.min(pages.length - 1, currentPage + delta));
    renderPage();
}
