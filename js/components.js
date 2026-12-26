// The recovery handler uses these attributes to look up missing images.
function cardImageAttributes(card) {
    return `src="${card.ImageUrl || ''}" ` +
        `data-name="${encodeURIComponent(card.Name)}" ` +
        `data-set="${encodeURIComponent(card.Set)}"`;
}

function collectionCardImage(card, includeAlt) {
    const alt = includeAlt ? ` alt="${card.Name}"` : '';
    return `<img ${cardImageAttributes(card)}${alt} loading="lazy" ` +
        `onerror="fixCardImage(this)" onclick="openZoom(this)" style="cursor:zoom-in;">`;
}

function cardDetails(card, rarity) {
    return `<div class="card-name">${card.Name}</div>` +
        `<div class="card-meta">${card.Set} • ${rarity}</div>`;
}

function repairCardImages(container, shouldRepair = img => !img.getAttribute('src')) {
    container.querySelectorAll('img').forEach(img => {
        if (shouldRepair(img)) {
            fixCardImage(img);
        }
    });
}

function emptyMessage(message) {
    return `<p style="color:var(--muted);">${message}</p>`;
}
