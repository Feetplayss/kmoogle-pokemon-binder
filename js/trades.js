async function loadHistory() {
    const { data: done } = await db.from('trades').select('*').eq('status', 'accepted').order('created_at', { ascending: false }).limit(30);
    const el = document.getElementById('historyList');
    if (!done || !done.length) {
        el.innerHTML = `<p style="color:var(--muted);">No completed trades yet.</p>`;
        return;
    }
    el.innerHTML = done.map(t => `<div class="panel-box"><div><strong>${t.from_username}</strong> swapped <strong>${t.offered_card.Name}</strong> [${t.offered_card.Set}] ⇄ <strong>${t.requested_card.Name}</strong> [${t.requested_card.Set}] with <strong>${t.to_username}</strong></div></div>`).join('');
}

function openTradeModal(targetCard) {
    const myBinder = allBinders.find(b => b.twitch_user_id === currentUser?.user_metadata?.provider_id);
    if (!myBinder || !myBinder.cards?.length) {
        alert("You don't have any cards to trade yet!");
        return;
    }
    pendingTargetCard = targetCard;
    document.getElementById('tradeTargetText').innerHTML = `Requesting <strong>${targetCard.Name}</strong> [${targetCard.Set}] from <strong>${selectedBinder.twitch_username}</strong>`;
    document.getElementById('offerSelect').innerHTML = myBinder.cards.map((c, i) => `<option value="${i}">${c.Name} [${c.Set}] (Owned: ${c.Count})</option>`).join('');
    document.getElementById('tradeModal').style.display = 'flex';
}

function closeTradeModal() {
    document.getElementById('tradeModal').style.display = 'none';
}

async function submitTrade() {
    const myId = currentUser.user_metadata.provider_id, myName = currentUser.user_metadata?.preferred_username || currentUser.user_metadata?.name;
    const offeredCard = allBinders.find(b => b.twitch_user_id === myId).cards.at(Number(document.getElementById('offerSelect').value));
    const { error } = await db.from('trades').insert({ from_user_id: myId, from_username: myName, to_user_id: selectedBinder.twitch_user_id, to_username: selectedBinder.twitch_username, offered_card: offeredCard, requested_card: pendingTargetCard });
    closeTradeModal();
    if (error)
        alert('Trade error: ' + error.message);
    else {
        alert('Trade offer sent!');
        loadTrades();
    }
}

async function loadTrades() {
    const { data: trades } = await db.from('trades').select('*').eq('status', 'pending').order('created_at', { ascending: false });
    const myId = currentUser?.user_metadata?.provider_id;
    const incomingCount = Array.isArray(trades) ? trades.filter(t => t.to_user_id === myId).length : 0;
    document.getElementById('tradeBadge').textContent = incomingCount ? `(${incomingCount})` : '';
    const list = document.getElementById('tradesList');
    if (!trades || !trades.length) {
        list.innerHTML = `<p style="color:var(--muted);">No active trade offers right now.</p>`;
        return;
    }
    list.innerHTML = trades.map(t => {
        const offImg = `<img src="${t.offered_card.ImageUrl || ''}" data-name="${encodeURIComponent(t.offered_card.Name)}" data-set="${encodeURIComponent(t.offered_card.Set)}" onerror="fixCardImage(this)" style="width:95px;border-radius:8px;aspect-ratio:2.5/3.5;object-fit:cover;background:#09090d;">`;
        const reqImg = `<img src="${t.requested_card.ImageUrl || ''}" data-name="${encodeURIComponent(t.requested_card.Name)}" data-set="${encodeURIComponent(t.requested_card.Set)}" onerror="fixCardImage(this)" style="width:95px;border-radius:8px;aspect-ratio:2.5/3.5;object-fit:cover;background:#09090d;">`;
        const btns = t.to_user_id === myId
            ? `<button class="primary" onclick="respondTrade('${t.id}', true)">Accept</button> <button onclick="respondTrade('${t.id}', false)">Decline</button>`
            : (t.from_user_id === myId ? `<button onclick="respondTrade('${t.id}', false)">Cancel Offer</button>` : '');
        return `<div class="trade-box">
      <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
        <div style="text-align:center;width:110px;">${offImg}<div style="font-size:0.78rem;margin-top:4px;"><strong>${t.offered_card.Name}</strong><br><span style="color:var(--muted);">${t.offered_card.Set}</span></div></div>
        <div style="font-size:1.3rem;font-weight:800;color:var(--red);">⇄</div>
        <div style="text-align:center;width:110px;">${reqImg}<div style="font-size:0.78rem;margin-top:4px;"><strong>${t.requested_card.Name}</strong><br><span style="color:var(--muted);">${t.requested_card.Set}</span></div></div>
        <div><strong>${t.from_username}</strong> offers <strong>${t.offered_card.Name}</strong> [${t.offered_card.Set}]<br><span style="color:var(--muted);">➔ wants</span> <strong>${t.requested_card.Name}</strong> [${t.requested_card.Set}] <span style="color:var(--muted);">from</span> <strong>${t.to_username}</strong></div>
      </div>
      <div>${btns}</div>
    </div>`;
    }).join('');
    list.querySelectorAll('img').forEach(img => {
        if (!img.getAttribute('src'))
            fixCardImage(img);
    });
}

async function respondTrade(tradeId, accept) {
    if (accept) {
        const { error } = await db.rpc('execute_trade', { trade_uuid: tradeId });
        if (error) {
            alert('Trade failed: ' + error.message);
            return;
        }
        alert('Trade completed! Cards swapped.');
    }
    else {
        await db.from('trades').update({ status: 'declined' }).eq('id', tradeId);
    }
    location.reload();
}
