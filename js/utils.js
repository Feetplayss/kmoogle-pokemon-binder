// Counts copies, not distinct card entries.
function countCards(cards) {
    return cards.reduce((total, card) => total + card.Count, 0);
}

// Both collection views search the card name and set name.
function matchesCardSearch(card, query) {
    return !query || card.Name.toLowerCase().includes(query) ||
        card.Set.toLowerCase().includes(query);
}

function optionList(values, placeholder) {
    return `<option value="">${placeholder}</option>` +
        values.map(value => `<option value="${value}">${value}</option>`).join('');
}
