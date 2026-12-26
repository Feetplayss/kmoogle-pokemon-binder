function renderLeaderboard() {
    const ranked = allBinders.map(b => {
        const cards = b.cards || [];
        return {
            id: b.twitch_user_id,
            name: b.twitch_username,
            total: countCards(cards),
            unique: cards.length,
            rares: countCards(cards.filter(c => isRarePlus(c.Rarity)))
        };
    }).sort((a, b) => b.total - a.total);
    document.getElementById('leaderboardList').innerHTML = ranked.map((r, i) => `<div class="panel-box"><div><strong>#${i + 1} ${r.name}</strong> — ${r.total} Total Cards (${r.unique} Unique • ${r.rares} Rare+)</div><button class="primary" onclick="document.getElementById('userSelect').value='${r.id}';loadSelectedBinder();openSection('binder');">View Binder</button></div>`).join('');
}

function isRarePlus(r) {
    const low = (r || 'Standard').toLowerCase().trim();
    // The showcase excludes the ordinary rarity tiers and promos.
    return low && !['common', 'uncommon', 'standard', 'none', 'promo'].includes(low);
}

function renderRares() {
    const allHits = [];
    allBinders.forEach(b => (b.cards || []).forEach(c => {
        if (isRarePlus(c.Rarity))
            allHits.push({ owner: b.twitch_username, ...c });
    }));
    const tInput = document.getElementById('rareTrainerSearch');
    const tList = document.getElementById('rareTrainerList');
    const sSel = document.getElementById('rareSetFilter');
    const rSel = document.getElementById('rareRarityFilter');
    // Keep filters selected when rebuilding the available options.
    const curS = sSel.value;
    const curR = rSel.value;
    const owners = [...new Set(allHits.map(h => h.owner))].sort((a, b) => a.localeCompare(b));
    tList.innerHTML = `<option value="">All Trainers (${owners.length})</option>` + owners.map(o => `<option value="${o}">`).join('');
    const sets = [...new Set(allHits.map(h => h.Set))].sort((a, b) => a.localeCompare(b));
    sSel.innerHTML = optionList(sets, `All Sets (${sets.length})`);
    sSel.value = sets.includes(curS) ? curS : '';
    const rarities = [...new Set(allHits.map(h => h.Rarity))].sort();
    rSel.innerHTML = optionList(rarities, 'All Rare+ Tiers');
    rSel.value = rarities.includes(curR) ? curR : '';
    const tQuery = (tInput.value || '').trim().toLowerCase();
    const q = (document.getElementById('rareSearchInput').value || '').trim().toLowerCase();
    const filtered = allHits.filter(h =>
        (!tQuery || h.owner.toLowerCase().includes(tQuery)) &&
        (!sSel.value || h.Set === sSel.value) &&
        (!rSel.value || h.Rarity === rSel.value) &&
        matchesCardSearch(h, q)
    );
    document.getElementById('raresCountLabel').textContent = `✨ Rare & Secret Rare Showcase (${countCards(filtered)} Total • ${filtered.length} Unique)`;
    const grid = document.getElementById('raresGrid');
    if (!filtered.length) {
        grid.innerHTML = emptyMessage('No rare hits found for that filter.');
        return;
    }
    grid.innerHTML = filtered.map(renderRareCard).join('');
    repairCardImages(grid);
}

function renderRareCard(card) {
    const badge = `<div class="badge" style="background:linear-gradient(135deg,#eab308,#9333ea);">${card.owner}${card.Count > 1 ? ` (x${card.Count})` : ''}</div>`;
    return `<div class="card" style="border-color:rgba(250,204,21,0.35);">${badge}` +
        collectionCardImage(card, false) +
        cardDetails(card, card.Rarity) +
        `</div>`;
}
