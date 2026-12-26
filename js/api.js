async function updateSetBackdrop(page) {
    const stamp = document.getElementById('setCornerStamp');
    if (!page || !page.cards || !page.cards.length || page.title.startsWith('Search:') || page.title.startsWith('Filtered:')) {
        applyBackdropLogo(stamp, '');
        return;
    }
    const cacheKey = page.title.toLowerCase().trim();
    if (setMetaCache[cacheKey] !== undefined) {
        applyBackdropLogo(stamp, setMetaCache[cacheKey]);
        return;
    }
    let logoUrl = SET_LOGO_OVERRIDES[cacheKey] || '';
    if (!logoUrl) {
        try {
            const res = await fetch(`https://api.tcgdex.net/v2/en/sets?name=${encodeURIComponent(page.title)}`);
            const list = await res.json();
            const m = Array.isArray(list) ? (list.find(s => s.name.toLowerCase() === cacheKey && s.logo) || list.find(s => s.logo)) : null;
            if (m && m.logo)
                logoUrl = m.logo + '.png';
        }
        catch (e) { }
    }
    if (!logoUrl) {
        try {
            const q = encodeURIComponent(`name:"${page.title.replace(/"/g, '')}"`);
            const res = await fetch(`https://api.pokemontcg.io/v2/sets?q=${q}&pageSize=1`);
            const j = await res.json();
            logoUrl = j && j.data && j.data.at(0) && j.data.at(0).images && j.data.at(0).images.logo || '';
        }
        catch (e) { }
    }
    // Cache misses too, so unavailable logos aren't fetched on every visit.
    setMetaCache[cacheKey] = logoUrl;
    applyBackdropLogo(stamp, logoUrl);
}

function applyBackdropLogo(stamp, logoUrl) {
    stamp.style.backgroundImage = logoUrl ? `url("${logoUrl}")` : 'none';
    applySetMoodColor(logoUrl);
}

async function fixCardImage(imgEl) {
    // Avoid a recovery loop if the replacement image also fails.
    if (imgEl.dataset.tried)
        return;
    imgEl.dataset.tried = "1";
    const name = decodeURIComponent(imgEl.dataset.name || "");
    const set = decodeURIComponent(imgEl.dataset.set || "");
    const cacheKey = `${name}|${set}`;
    if (imageCache[cacheKey]) {
        imgEl.src = imageCache[cacheKey];
        return;
    }
    try {
        const res = await fetch(`https://api.tcgdex.net/v2/en/cards?name=${encodeURIComponent(name)}`);
        const list = await res.json();
        const candidates = Array.isArray(list) ? list.filter(item => item.image) : [];
        // Prefer a matching set before falling back to the first candidate.
        for (const item of candidates.slice(0, 12)) {
            const dRes = await fetch(`https://api.tcgdex.net/v2/en/cards/${encodeURIComponent(item.id)}`);
            const detail = await dRes.json();
            if (detail && detail.set && detail.set.name && detail.set.name.toLowerCase() === set.toLowerCase()) {
                const url = item.image + "/high.png";
                cacheCardImage(imgEl, cacheKey, url);
                return;
            }
        }
        if (candidates.length > 0) {
            const u = candidates.at(0).image + "/high.png";
            cacheCardImage(imgEl, cacheKey, u);
            return;
        }
    }
    catch (e) { }
    try {
        const q = encodeURIComponent(`name:"${name.replace(/"/g, '')}" set.name:"${set.replace(/"/g, '')}"`);
        const res = await fetch(`https://api.pokemontcg.io/v2/cards?q=${q}&pageSize=1`);
        const j = await res.json();
        const found = j && j.data && j.data.at(0) && j.data.at(0).images && j.data.at(0).images.large;
        if (found) {
            cacheCardImage(imgEl, cacheKey, found);
            return;
        }
    }
    catch (e) { }
    imgEl.src = FALLBACK_IMG;
}

function cacheCardImage(imgEl, cacheKey, url) {
    imageCache[cacheKey] = url;
    imgEl.src = url;
}
