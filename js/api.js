async function updateSetBackdrop(page) {
    const stamp = document.getElementById('setCornerStamp');
    if (!page || !page.cards || !page.cards.length || page.title.startsWith('Search:') || page.title.startsWith('Filtered:')) {
        stamp.style.backgroundImage = 'none';
        applySetMoodColor('');
        return;
    }
    const cacheKey = page.title.toLowerCase().trim();
    if (setMetaCache[cacheKey] !== undefined) {
        stamp.style.backgroundImage = setMetaCache[cacheKey] ? `url("${setMetaCache[cacheKey]}")` : 'none';
        applySetMoodColor(setMetaCache[cacheKey]);
        return;
    }
    let logoUrl = SET_LOGO_OVERRIDES[cacheKey] || '';
    if (!logoUrl) {
        try {
            const res = await fetch(`https://${"api.tcgdex.net"}/v2/en/sets?name=${encodeURIComponent(page.title)}`);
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
            const res = await fetch(`https://${"api.pokemontcg.io"}/v2/sets?q=${q}&pageSize=1`);
            const j = await res.json();
            logoUrl = j && j.data && j.data.at(0) && j.data.at(0).images && j.data.at(0).images.logo || '';
        }
        catch (e) { }
    }
    setMetaCache[cacheKey] = logoUrl;
    stamp.style.backgroundImage = logoUrl ? `url("${logoUrl}")` : 'none';
    applySetMoodColor(logoUrl);
}

async function fixCardImage(imgEl) {
    if (imgEl.dataset.tried)
        return;
    imgEl.dataset.tried = "1";
    const name = decodeURIComponent(imgEl.dataset.name || ""), set = decodeURIComponent(imgEl.dataset.set || ""), cacheKey = `${name}|${set}`;
    if (imageCache[cacheKey]) {
        imgEl.src = imageCache[cacheKey];
        return;
    }
    try {
        const res = await fetch(`https://${"api.tcgdex.net"}/v2/en/cards?name=${encodeURIComponent(name)}`);
        const list = await res.json();
        const candidates = Array.isArray(list) ? list.filter(item => item.image) : [];
        for (const item of candidates.slice(0, 12)) {
            const dRes = await fetch(`https://${"api.tcgdex.net"}/v2/en/cards/${encodeURIComponent(item.id)}`);
            const detail = await dRes.json();
            if (detail && detail.set && detail.set.name && detail.set.name.toLowerCase() === set.toLowerCase()) {
                const url = item.image + "/high.png";
                imageCache[cacheKey] = url;
                imgEl.src = url;
                return;
            }
        }
        if (candidates.length > 0) {
            const u = candidates.at(0).image + "/high.png";
            imageCache[cacheKey] = u;
            imgEl.src = u;
            return;
        }
    }
    catch (e) { }
    try {
        const q = encodeURIComponent(`name:"${name.replace(/"/g, '')}" set.name:"${set.replace(/"/g, '')}"`);
        const res = await fetch(`https://${"api.pokemontcg.io"}/v2/cards?q=${q}&pageSize=1`);
        const j = await res.json();
        const found = j && j.data && j.data.at(0) && j.data.at(0).images && j.data.at(0).images.large;
        if (found) {
            imageCache[cacheKey] = found;
            imgEl.src = found;
            return;
        }
    }
    catch (e) { }
    imgEl.src = FALLBACK_IMG;
}
