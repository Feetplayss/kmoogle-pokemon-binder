async function init() {
    db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
    const { data: { session } } = await db.auth.getSession();
    currentUser = session?.user || null;
    renderAuth();
    const { data: binders } = await db.from('binders').select('*').order('twitch_username');
    allBinders = (binders || []).filter(isValidTrainer);
    const select = document.getElementById('userSelect');
    const renderDropdown = (list) => {
        select.innerHTML = list.map(b => `<option value="${b.twitch_user_id}">${b.twitch_username} (${(b.cards || []).reduce((s, c) => s + c.Count, 0)} cards)</option>`).join('');
    };
    renderDropdown(allBinders);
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
    select.addEventListener('change', () => loadSelectedBinder());
    document.getElementById('trainerFilter').addEventListener('input', function () {
        const q = this.value.trim().toLowerCase();
        const filtered = allBinders.filter(b => b.twitch_username.toLowerCase().includes(q));
        renderDropdown(filtered);
        if (filtered.length > 0) {
            select.value = filtered.at(0).twitch_user_id;
            loadSelectedBinder();
        }
    });
    document.getElementById('setFilter').addEventListener('change', () => {
        currentPage = 0;
        buildPages();
    });
    document.getElementById('rarityFilter').addEventListener('change', () => {
        currentPage = 0;
        buildPages();
    });
    document.getElementById('searchInput').addEventListener('input', () => {
        currentPage = 0;
        buildPages();
    });
    loadSelectedBinder();
    loadTrades();
}
const sbScript = document.createElement('script');
sbScript.src = "https://" + "cdn.jsdelivr.net" + "/npm/@supabase/supabase-js@2";
sbScript.onload = () => init();
document.head.appendChild(sbScript);
