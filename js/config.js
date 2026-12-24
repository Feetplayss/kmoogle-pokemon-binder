const SUPABASE_URL = "https://" + "odlkikrkdnyvibloqcro" + ".supabase.co";
const SUPABASE_KEY = "sb_publishable_PsneS8vH_sXuAUleTU_2lQ_A08ZRyjP";
const FALLBACK_IMG = "https://" + "images.pokemontcg.io" + "/base1/4_hires.png";
const imageCache = {};
const setMetaCache = {};
let db, allBinders = [], currentUser = null, selectedBinder = null, pages = [], currentPage = 0, pendingTargetCard = null;
const SET_LOGO_OVERRIDES = { "hidden fates": "https://" + "images.pokemontcg.io" + "/sm115/logo.png", "temporal forces": "https://" + "images.pokemontcg.io" + "/sv5/logo.png" };
