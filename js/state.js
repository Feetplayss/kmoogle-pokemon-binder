// Shared state for the classic scripts loaded by index.html.
const imageCache = {};
const setMetaCache = {};

let db;
let currentUser = null;

let allBinders = [];
let selectedBinder = null;
let pages = [];
let currentPage = 0;

let pendingTargetCard = null;
