async function init() {
    db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
    const { data: { session } } = await db.auth.getSession();
    currentUser = session?.user || null;
    renderAuth();
    const { data: binders } = await db.from('binders').select('*').order('twitch_username');
    allBinders = (binders || []).filter(isValidTrainer);
    const select = document.getElementById('userSelect');
    renderDropdown(select, allBinders);
    // A binder link takes precedence over the signed-in trainer.
    const urlUser = new URLSearchParams(window.location.search).get('user');
    const myTwitchId = currentUser?.user_metadata?.provider_id;
    if (urlUser) {
        const m = allBinders.find(b => b.twitch_username.toLowerCase() === urlUser.toLowerCase());
        if (m)
            select.value = m.twitch_user_id;
    }
    else if (myTwitchId && allBinders.some(b => b.twitch_user_id === myTwitchId)) {
        select.value = myTwitchId;
    }
    // Register controls after the initial trainer list is ready.
    select.addEventListener('change', () => loadSelectedBinder());
    document.getElementById('trainerFilter').addEventListener('input', function () {
        const q = this.value.trim().toLowerCase();
        const filtered = allBinders.filter(b => b.twitch_username.toLowerCase().includes(q));
        renderDropdown(select, filtered);
        if (filtered.length > 0) {
            select.value = filtered.at(0).twitch_user_id;
            loadSelectedBinder();
        }
    });
    const resetBinderPage = () => {
        currentPage = 0;
        buildPages();
    };
    document.getElementById('setFilter').addEventListener('change', resetBinderPage);
    document.getElementById('rarityFilter').addEventListener('change', resetBinderPage);
    document.getElementById('searchInput').addEventListener('input', resetBinderPage);
    loadSelectedBinder();
    loadTrades();
}

function renderDropdown(select, binders) {
    select.innerHTML = binders.map(binder =>
        `<option value="${binder.twitch_user_id}">${binder.twitch_username} (${countCards(binder.cards || [])} cards)</option>`
    ).join('');
}


// Start only after the Supabase client library has loaded.
const sbScript = document.createElement('script');
sbScript.src = "https://" + "cdn.jsdelivr.net" + "/npm/@supabase/supabase-js@2";
sbScript.onload = () => init();
document.head.appendChild(sbScript);
