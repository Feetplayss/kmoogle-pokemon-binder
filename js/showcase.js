function renderLeaderboard() {
    const ranked = allBinders.map(b => {
        const cards = b.cards || [];
        return { id: b.twitch_user_id, name: b.twitch_username, total: cards.reduce((s, c) => s + c.Count, 0), unique: cards.length, rares: cards.filter(c => isRarePlus(c.Rarity)).reduce((s, c) => s + c.Count, 0) };
    }).sort((a, b) => b.total - a.total);
    document.getElementById('leaderboardList').innerHTML = ranked.map((r, i) => `<div class="panel-box"><div><strong>#${i + 1} ${r.name}</strong> — ${r.total} Total Cards (${r.unique} Unique • ${r.rares} Rare+)</div><button class="primary" onclick="document.getElementById('userSelect').value='${r.id}';loadSelectedBinder();openSection('binder');">View Binder</button></div>`).join('');
}

function isRarePlus(r) {
    const low = (r || 'Standard').toLowerCase().trim();
    return low && !['common', 'uncommon', 'standard', 'none', 'promo'].includes(low);
}

function renderRares() {
    const allHits = [];
    allBinders.forEach(b => (b.cards || []).forEach(c => {
        if (isRarePlus(c.Rarity))
            allHits.push({ owner: b.twitch_username, ...c });
    }));
    const tInput = document.getElementById('rareTrainerSearch'), tList = document.getElementById('rareTrainerList');
    const sSel = document.getElementById('rareSetFilter'), rSel = document.getElementById('rareRarityFilter');
    const curS = sSel.value, curR = rSel.value;
    const owners = [...new Set(allHits.map(h => h.owner))].sort((a, b) => a.localeCompare(b));
    tList.innerHTML = `<option value="">All Trainers (${owners.length})</option>` + owners.map(o => `<option value="${o}">`).join('');
    const sets = [...new Set(allHits.map(h => h.Set))].sort((a, b) => a.localeCompare(b));
    sSel.innerHTML = `<option value="">All Sets (${sets.length})</option>` + sets.map(s => `<option value="${s}">${s}</option>`).join('');
    sSel.value = sets.includes(curS) ? curS : '';
    const rarities = [...new Set(allHits.map(h => h.Rarity))].sort();
    rSel.innerHTML = `<option value="">All Rare+ Tiers</option>` + rarities.map(r => `<option value="${r}">${r}</option>`).join('');
    rSel.value = rarities.includes(curR) ? curR : '';
    const tQuery = (tInput.value || '').trim().toLowerCase();
    const q = (document.getElementById('rareSearchInput').value || '').trim().toLowerCase();
    const filtered = allHits.filter(h => (!tQuery || h.owner.toLowerCase().includes(tQuery)) && (!sSel.value || h.Set === sSel.value) && (!rSel.value || h.Rarity === rSel.value) && (!q || h.Name.toLowerCase().includes(q) || h.Set.toLowerCase().includes(q)));
    document.getElementById('raresCountLabel').textContent = `✨ Rare & Secret Rare Showcase (${filtered.reduce((s, c) => s + c.Count, 0)} Total • ${filtered.length} Unique)`;
    const grid = document.getElementById('raresGrid');
    if (!filtered.length) {
        grid.innerHTML = `<p style="color:var(--muted);">No rare hits found for that filter.</p>`;
        return;
    }
    grid.innerHTML = filtered.map(c => `<div class="card" style="border-color:rgba(250,204,21,0.35);"><div class="badge" style="background:linear-gradient(135deg,#eab308,#9333ea);">${c.owner}${c.Count > 1 ? ` (x${c.Count})` : ''}</div><img src="${c.ImageUrl || ''}" data-name="${encodeURIComponent(c.Name)}" data-set="${encodeURIComponent(c.Set)}" loading="lazy" onerror="fixCardImage(this)" onclick="openZoom(this)" style="cursor:zoom-in;"><div class="card-name">${c.Name}</div><div class="card-meta">${c.Set} • ${c.Rarity}</div></div>`).join('');
    grid.querySelectorAll('img').forEach(img => {
        if (!img.getAttribute('src'))
            fixCardImage(img);
    });
}
