function renderAuth() {
    const area = document.getElementById('authArea');
    if (currentUser) {
        const name = currentUser.user_metadata?.preferred_username || currentUser.user_metadata?.name || 'Trainer';
        area.innerHTML = `<span>${name}</span><button onclick="logout()">Logout</button>`;
    }
    else {
        area.innerHTML = `<button class="primary" onclick="loginTwitch()">Log in with Twitch</button>`;
    }
}

async function loginTwitch() {
    await db.auth.signInWithOAuth({
        provider: 'twitch',
        options: {
            redirectTo: window.location.origin + window.location.pathname
        }
    });
}

async function logout() {
    await db.auth.signOut();
    location.reload();
}
