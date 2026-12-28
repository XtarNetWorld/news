const root = document.documentElement;

const body = document.body;
const articleDataUrl = '/allnewsdata.json';
const recentSearchesKey = 'newsxphere-recent-searches';
const recentSearchIcon = '<svg class="recent-search-icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8.515 1.019A7 7 0 0 0 1.83 6.5H.5a.5.5 0 0 0 0 1H3a.5.5 0 0 0 .5-.5V4.5a.5.5 0 0 0-1 0v1.308A6 6 0 1 1 8 14a.5.5 0 0 0 0 1A7 7 0 1 0 8.515 1.019z"></path><path d="M8 3.5a.5.5 0 0 1 .5.5v4.25l3.5 2.1a.5.5 0 0 1-.5.866l-3.75-2.25A.5.5 0 0 1 7.5 8.5V4a.5.5 0 0 1 .5-.5z"></path></svg>';
const searchIcon = '<svg class="search-result-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.3"></circle><path d="m16 16 4.2 4.2"></path></svg>';
const jobDataUrl = '/jobdata.json';

const storyGrid = document.querySelector('#story-grid');
const relatedGrid = document.querySelector('#related-story-grid');
// Job-card styles live in /jobs.css, which only the homepage links in its
// HTML. Article pages render the same job cards in the related grid, so
// without this they showed as raw text with a huge unstyled badge SVG
// (Monu screenshot, 28 Dec). Load the shared stylesheet from here on any
// page that can render job cards; inserted before the data fetch below,
// so it is in place by the time cards render. No-op where the page
// already links it (homepage).
if ((storyGrid || relatedGrid) && !document.querySelector('link[href*="jobs.css"]')) {
    const jobsCss = document.createElement('link');
    jobsCss.rel = 'stylesheet';
    jobsCss.href = '/jobs.css';
    document.head.appendChild(jobsCss);
}
const topics = [...document.querySelectorAll('.topic')].filter(el => el.tagName === 'BUTTON');
const searchPanel = document.querySelector('#search-panel');
const search = document.querySelector('#site-search');
const searchSuggestions = document.querySelector('#search-suggestions');
const searchResults = document.querySelector('#search-results');
const searchHint = document.querySelector('#search-hint');
const savedDrawer = document.querySelector('#saved-drawer');
const toast = document.querySelector('#toast');
const themeToggle = document.querySelector('#theme-toggle');
const themeMeta = document.querySelector('meta[name="theme-color"]');
const menuToggle = document.querySelector('#menu-toggle');
const primaryNav = document.querySelector('#primary-nav');
const dateEl = document.querySelector('#live-date');
const timeEl = document.querySelector('#live-time');
const desktopWeather = document.querySelector('#desktop-weather');
const desktopWeatherIcon = document.querySelector('#desktop-weather-icon');
const desktopWeatherTemp = document.querySelector('#desktop-weather-temp');
const mobileWeather = document.querySelector('#mobile-weather');
const mobileWeatherIcon = document.querySelector('#mobile-weather-icon');
const mobileWeatherTemp = document.querySelector('#mobile-weather-temp');
const desktopWeatherPopover = document.querySelector('#desktop-weather-popover');
const mobileWeatherPopover = document.querySelector('#mobile-weather-popover');
const weatherCloseButtons = [...document.querySelectorAll('[data-weather-close]')];
const desktopWeatherPopoverIcon = document.querySelector('#desktop-weather-popover-icon');
const desktopWeatherPopoverTemp = document.querySelector('#desktop-weather-popover-temp');
const desktopWeatherPopoverPlace = document.querySelector('#desktop-weather-popover-place');
const desktopWeatherPopoverMeta = document.querySelector('#desktop-weather-popover-meta');
const desktopWeatherPopoverHumidity = document.querySelector('#desktop-weather-popover-humidity');
const desktopWeatherPopoverWind = document.querySelector('#desktop-weather-popover-wind');
const desktopWeatherPopoverRain = document.querySelector('#desktop-weather-popover-rain');
const desktopWeatherPopoverChart = document.querySelector('#desktop-weather-popover-chart');
const desktopWeatherPopoverForecast = document.querySelector('#desktop-weather-popover-forecast');
const desktopWeatherPopoverHi = document.querySelector('#desktop-weather-popover-hi');
const desktopWeatherPopoverLo = document.querySelector('#desktop-weather-popover-lo');
const desktopWeatherPopoverDay = document.querySelector('#desktop-weather-popover-day');
const mobileWeatherPopoverIcon = document.querySelector('#mobile-weather-popover-icon');
const mobileWeatherPopoverTemp = document.querySelector('#mobile-weather-popover-temp');
const mobileWeatherPopoverPlace = document.querySelector('#mobile-weather-popover-place');
const mobileWeatherPopoverMeta = document.querySelector('#mobile-weather-popover-meta');
const mobileWeatherPopoverHumidity = document.querySelector('#mobile-weather-popover-humidity');
const mobileWeatherPopoverWind = document.querySelector('#mobile-weather-popover-wind');
const mobileWeatherPopoverRain = document.querySelector('#mobile-weather-popover-rain');
const mobileWeatherPopoverChart = document.querySelector('#mobile-weather-popover-chart');
const mobileWeatherPopoverForecast = document.querySelector('#mobile-weather-popover-forecast');
const mobileWeatherPopoverHi = document.querySelector('#mobile-weather-popover-hi');
const mobileWeatherPopoverLo = document.querySelector('#mobile-weather-popover-lo');
const mobileWeatherPopoverDay = document.querySelector('#mobile-weather-popover-day');
const weatherTabs = [...document.querySelectorAll('.weather-tab')];
let orbitHero = document.querySelector('.hero-orbit');

// The assistant is owned by this shared script. Pages without the homepage
// orbit still get the same bot, without needing a placeholder in their HTML.
const universalBotPage = !orbitHero;
let orbitBotHost = orbitHero?.querySelector('.orbit-bot-host') || null;
let orbitBotHome = orbitBotHost?.parentElement || null;
let orbitBotAnchor = orbitBotHost ? document.createComment('orbit-bot-home') : null;

if (universalBotPage) {
    orbitHero = document.createElement('div');
    orbitHero.className = 'hero-orbit universal-bot-orbit';
    orbitBotHome = document.createElement('div');
    orbitBotHome.hidden = true;
    orbitBotHome.setAttribute('aria-hidden', 'true');
    orbitBotAnchor = document.createComment('orbit-bot-home');
    orbitBotHost = document.createElement('div');
    orbitBotHost.className = 'orbit-bot-host universal-bot-host';
    orbitBotHost.setAttribute('aria-label', 'NewsXphere AI assistant');
    orbitBotHost.innerHTML = '<div id="stage"></div><div id="shadow"></div><div id="label">click the bot</div><div class="orbit-bot-controls" aria-hidden="true"><input id="speakText" value="Hello! I am your talking robot."><button id="speakBtn" type="button">Speak</button><select id="voiceEngine"><option value="browser">Browser voice</option></select><div id="cloudRow"><select id="cloudLangSelect"></select><select id="cloudVoiceSelect"></select></div><div id="browserRow"><select id="langSelect"></select><select id="voiceSelect"></select></div><input id="rate" type="range" value="1"><span id="rateVal">1.00×</span><input id="syncOff" type="range" value="0"><span id="syncVal">0 ms</span><div id="status"></div><div id="dbg"></div></div>';
    orbitBotHome.appendChild(orbitBotAnchor);
    orbitBotHome.appendChild(orbitBotHost);
    document.body.appendChild(orbitBotHome);

    const loadScript = (src) => new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
    });
    const botEngineReady = window.THREE
        ? Promise.resolve()
        : loadScript('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js');
    botEngineReady
        .then(() => loadScript('/orbit-bot.js'))
        .catch(error => console.error('[orbit-bot] Unable to load assistant:', error));
}

let articles = [];
let visibleArticles = [];
let committedSearchQuery = '';
let weatherSnapshot = null;
let activeWeatherMode = 'temperature';
let selectedWeatherDay = 0;
let jobs = [];
let savedFilter = 'all';
let savedSearchQuery = '';
let savedSearchActive = false;

// NX-014's AI companion starts inside the orbit, then docks as a playful
// bottom-right assistant once the reader leaves the hero area.
if (orbitBotHost) {
    if (orbitBotHost && orbitBotAnchor) orbitBotHome.insertBefore(orbitBotAnchor, orbitBotHost);
    let botDockLayer = null;
    let botMotion = null;
    const updateOrbitAi = () => {
        if (document.body.classList.contains('bot-chat-open')) return;
        const shouldDock = universalBotPage || body.classList.contains('reading-mode') || window.scrollY > 110;

        if (orbitHero.classList.contains('bot-docked-state') === shouldDock) return;
        if (!orbitBotHost || !orbitBotHome || !orbitBotAnchor) return;
        if (botMotion) botMotion.cancel();

        const startRect = orbitBotHost.getBoundingClientRect();
        orbitHero.classList.remove('ai-returning');
        if (shouldDock) {
            orbitHero.classList.add('bot-docked-state');
            if (botDockLayer) {
                botDockLayer.remove();
                botDockLayer = null;
            }
            botDockLayer = document.createElement('div');
            botDockLayer.className = 'bot-dock-layer';
            document.body.appendChild(botDockLayer);
            botDockLayer.appendChild(orbitBotHost);
            orbitBotHost.classList.add('bot-docked');
        } else {
            orbitHero.classList.remove('bot-docked-state');
            orbitHero.classList.add('ai-returning');
            orbitBotHome.insertBefore(orbitBotHost, orbitBotAnchor.nextSibling);
            orbitBotHost.classList.remove('bot-docked');
        }

        const endRect = shouldDock
            ? botDockLayer.getBoundingClientRect()
            : orbitBotHost.getBoundingClientRect();
        const startCenterX = startRect.left + startRect.width / 2;
        const startCenterY = startRect.top + startRect.height / 2;
        const endCenterX = endRect.left + endRect.width / 2;
        const endCenterY = endRect.top + endRect.height / 2;
        const deltaX = startCenterX - endCenterX;
        const deltaY = startCenterY - endCenterY;
        const botTravelTarget = shouldDock ? botDockLayer : orbitBotHost;
        const startTransform = shouldDock
            ? `translate3d(${deltaX}px, ${deltaY}px, 0) scale(.58)`
            : `translate3d(${deltaX}px, ${deltaY}px, 0) translate(-50%, -50%) scale(.27)`;
        const endTransform = shouldDock
            ? 'translate3d(0, 0, 0) scale(1)'
            : 'translate3d(0, 0, 0) translate(-50%, -50%) scale(.31)';

        botMotion = botTravelTarget.animate([
            {
                transform: startTransform,
                opacity: .72
            },
            { offset: .2, opacity: 1 },
            {
                transform: endTransform,
                opacity: 1
            }
        ], {
            duration: 820,
            easing: 'cubic-bezier(.16, 1, .3, 1)',
            fill: 'both'
        });

        botMotion.onfinish = () => {
            botMotion = null;
            if (!shouldDock && botDockLayer) {
                botDockLayer.remove();
                botDockLayer = null;
            }
            orbitHero.classList.remove('ai-returning');
        };
    };
    window.addEventListener('reader-mode-change', updateOrbitAi);
    let orbitScrollFrame = null;
    window.addEventListener('scroll', () => {
        if (orbitScrollFrame) return;
        orbitScrollFrame = requestAnimationFrame(() => {
            updateOrbitAi();
            orbitScrollFrame = null;
        });
    }, { passive: true });
    updateOrbitAi();

    const chatPanel = document.createElement('aside');
    chatPanel.className = 'orbit-chat-panel';
    chatPanel.setAttribute('aria-label', 'NewsXphere AI assistant panel');
    chatPanel.hidden = true;
    chatPanel.innerHTML = `<div class="orbit-chat-head"><div class="orbit-chat-brand"><span class="orbit-chat-kicker">NEWSXPHERE AI</span><small class="orbit-chat-powered">Powered by XtarNet AI</small></div><button class="orbit-chat-close" type="button" aria-label="Close assistant panel">×</button></div><div class="orbit-chat-bot-slot"><button class="orbit-chat-control orbit-chat-mic" type="button" aria-label="Turn microphone on" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="3" width="8" height="12" rx="4"></rect><path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6"></path><path class="icon-slash" d="M4 4l16 16"></path></svg></button><button class="orbit-chat-control orbit-chat-speaker" type="button" aria-label="Turn speaker off" aria-pressed="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10h4l5-4v12l-5-4H4z"></path><path class="icon-waves" d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"></path><path class="icon-slash" d="M4 4l16 16"></path></svg></button></div><div class="orbit-chat-space"><div class="orbit-chat-log" aria-live="polite" aria-label="Assistant conversation"></div><div class="orbit-chat-empty"><div class="orbit-chat-welcome"><strong>What are you curious about today?</strong><span>Pick a signal and let’s explore it together.</span></div><div class="orbit-chat-suggestions" aria-label="Suggested questions"></div></div></div><div class="orbit-chat-history-nav"><button type="button" class="orbit-chat-history-btn" data-history="previous" aria-label="Show previous message" disabled><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 12H7m0 0 4-4m-4 4 4 4"></path></svg></button><span class="orbit-chat-history-label">Messages</span><button type="button" class="orbit-chat-history-btn" data-history="next" aria-label="Show next message" disabled><svg viewBox="0 0 24 24"><path d="M7 12h10m0 0-4-4m4 4-4 4"></path></svg></button></div><form class="orbit-chat-form"><input class="orbit-chat-input" type="text" autocomplete="off" placeholder="Type your question…" aria-label="Type your question"><button type="submit" aria-label="Send question">↗</button></form>`;
    chatPanel.innerHTML = chatPanel.innerHTML.replace('NEWSXPHERE AI', 'Max Ai');
    const chatHead = chatPanel.querySelector('.orbit-chat-head');
    const historyHead = document.createElement('button');
    historyHead.className = 'orbit-chat-history-head';
    historyHead.type = 'button';
    historyHead.setAttribute('aria-label', 'Show previous message');
    historyHead.disabled = true;
    historyHead.innerHTML = '<img src="/public/history.png" alt="" aria-hidden="true">';
    chatHead?.prepend(historyHead);
    const historyMenu = document.createElement('div');
    historyMenu.className = 'orbit-chat-history-menu';
    historyMenu.hidden = true;
    historyMenu.innerHTML = '<div class="orbit-chat-history-menu-title"><span>Previous chats</span><button type="button" class="orbit-chat-new-button"><span>New chat</span><b aria-hidden="true">+</b></button></div><div class="orbit-chat-history-menu-list"></div>';
    chatPanel.appendChild(historyMenu);
    const historyDialog = document.createElement('div');
    historyDialog.className = 'orbit-chat-history-dialog';
    historyDialog.hidden = true;
    historyDialog.innerHTML = '<div class="orbit-chat-history-dialog-card"><strong class="orbit-chat-history-dialog-title"></strong><input class="orbit-chat-history-dialog-input" type="text" maxlength="80"><p class="orbit-chat-history-dialog-message"></p><div class="orbit-chat-history-dialog-actions"><button type="button" class="orbit-chat-history-dialog-cancel">Cancel</button><button type="button" class="orbit-chat-history-dialog-confirm">Confirm</button></div></div>';
    chatPanel.appendChild(historyDialog);
    document.body.appendChild(chatPanel);
    const chatSlot = chatPanel.querySelector('.orbit-chat-bot-slot');
    const micControl = chatPanel.querySelector('.orbit-chat-mic');
    const speakerControl = chatPanel.querySelector('.orbit-chat-speaker');
    const chatForm = chatPanel.querySelector('.orbit-chat-form');
    const chatInput = chatPanel.querySelector('.orbit-chat-input');
    const chatLog = chatPanel.querySelector('.orbit-chat-log');
    const chatEmpty = chatPanel.querySelector('.orbit-chat-empty');
    const chatSuggestions = chatPanel.querySelector('.orbit-chat-suggestions');
    const historyPrev = chatPanel.querySelector('[data-history="previous"]');
    const historyNext = chatPanel.querySelector('[data-history="next"]');
    const historyLabel = chatPanel.querySelector('.orbit-chat-history-label');
    const chatSend = chatPanel.querySelector('.orbit-chat-form button[type="submit"]');
    const closeChat = chatPanel.querySelector('.orbit-chat-close');
    const newChatButton = historyMenu.querySelector('.orbit-chat-new-button');
    const historyMenuList = historyMenu.querySelector('.orbit-chat-history-menu-list');
    const historyDialogTitle = historyDialog.querySelector('.orbit-chat-history-dialog-title');
    const historyDialogInput = historyDialog.querySelector('.orbit-chat-history-dialog-input');
    const historyDialogMessage = historyDialog.querySelector('.orbit-chat-history-dialog-message');
    const historyDialogCancel = historyDialog.querySelector('.orbit-chat-history-dialog-cancel');
    const historyDialogConfirm = historyDialog.querySelector('.orbit-chat-history-dialog-confirm');
    let historyDialogResolve = null;
    const closeHistoryDialog = result => {
        historyDialog.hidden = true;
        const resolve = historyDialogResolve;
        historyDialogResolve = null;
        resolve?.(result);
    };
    const showHistoryDialog = (mode, session) => new Promise(resolve => {
        historyDialogResolve = resolve;
        const isRename = mode === 'rename';
        historyDialogTitle.textContent = isRename ? 'Rename chat' : 'Delete chat';
        historyDialogMessage.textContent = isRename ? '' : `Delete “${session.title}”? This cannot be undone.`;
        historyDialogInput.hidden = !isRename;
        historyDialogInput.value = isRename ? session.title : '';
        historyDialogConfirm.textContent = isRename ? 'Save' : 'Delete';
        historyDialogConfirm.classList.toggle('is-danger', !isRename);
        historyDialog.hidden = false;
        window.setTimeout(() => (isRename ? historyDialogInput : historyDialogConfirm).focus(), 0);
    });
    historyDialogCancel.addEventListener('click', () => closeHistoryDialog(null));
    historyDialogConfirm.addEventListener('click', () => {
        if (historyDialogInput.hidden) closeHistoryDialog(true);
        else closeHistoryDialog(historyDialogInput.value.trim());
    });
    historyDialog.addEventListener('click', event => {
        if (event.target === historyDialog) closeHistoryDialog(null);
    });
    historyDialogInput.addEventListener('keydown', event => {
        if (event.key === 'Enter') historyDialogConfirm.click();
        if (event.key === 'Escape') historyDialogCancel.click();
    });
    let assistantRecognition = null;
    let assistantMicActive = false;
    let assistantMicTimeout = null;
    let chatProcessing = false;
    let chatAbortController = null;
    let speechUtterance = null;
    let speechWordSpans = [];
    let speechWordMap = [];
    let speechSpokenWordRanges = [];
    let speechSpokenText = '';
    let activeSpeechWordIndex = -1;
    let speechScrollRaf = null;
    let speechScrollWord = null;
    let speechScrollDueAt = 0;
    let speechBoundarySeen = false;
    let speechBoundaryCharIndex = -1;
    let speechFallbackTimeout = null;
    let speechFallbackInterval = null;
    let speechHighlightTimer = null;
    let speechAudio = null;
    let speechAudioUrl = '';
    let speechRequestId = 0;
    const SPEECH_HIGHLIGHT_DELAY_MS = 35;
    let lastPollinationsRequestAt = 0;
    const POLLINATIONS_REQUEST_GAP_MS = 9000;
    let pollinationsCooldownUntil = 0;
    let pollinationsCooldownTimer = null;
    const refreshPollinationsCooldown = () => {
        const remaining = Math.max(0, pollinationsCooldownUntil - performance.now());
        if (remaining > 0) {
            if (chatSend) {
                chatSend.disabled = true;
                chatSend.classList.add('is-cooldown');
                chatSend.textContent = `Wait ${Math.ceil(remaining / 1000)}s`;
            }
            return;
        }
        if (pollinationsCooldownTimer) {
            window.clearInterval(pollinationsCooldownTimer);
            pollinationsCooldownTimer = null;
        }
        if (chatSend) {
            chatSend.disabled = false;
            chatSend.classList.remove('is-cooldown');
            chatSend.textContent = chatProcessing ? '×' : '↗';
        }
    };
    const startPollinationsCooldown = () => {
        pollinationsCooldownUntil = performance.now() + POLLINATIONS_REQUEST_GAP_MS;
        if (pollinationsCooldownTimer) window.clearInterval(pollinationsCooldownTimer);
        refreshPollinationsCooldown();
        pollinationsCooldownTimer = window.setInterval(refreshPollinationsCooldown, 250);
    };
    const conversationHistory = [];
    const chatSessions = [];
    const chatHistoryStorageKey = 'maxai-chat-history';
    const suggestionStorageKey = 'maxai-used-suggestions';
    const suggestedQuestions = [
        'What story could change the world this week?',
        'Which technology trend is quietly becoming important?',
        'What should I understand about today’s biggest headline?',
        'Show me a surprising connection between science and society.',
        'What is one idea everyone will be discussing soon?',
        'Which startup is solving a problem people overlook?',
        'What does today’s economy mean for ordinary people?',
        'Explain a global event in simple words.',
        'What future technology already feels like science fiction?',
        'Which climate signal deserves more attention?',
        'What is a smart question to ask about artificial intelligence?',
        'Tell me about a place changing faster than expected.',
        'What recent discovery could improve everyday life?',
        'Which business story has a hidden human angle?',
        'What are experts watching over the next few days?',
        'What overlooked fact changes how we see this issue?',
        'Which cultural trend is spreading under the radar?',
        'What is the most misunderstood story today?',
        'Show me a useful lesson from history for today.',
        'What could make the internet safer this year?',
        'Which energy breakthrough is worth watching?',
        'What does this news mean for young people?',
        'What is one optimistic story I should know?',
        'Which country is making an unexpected move?',
        'What question would reveal the real story here?',
        'Explain a complex topic without jargon.',
        'What could disrupt an industry in the next five years?',
        'Which health innovation has real potential?',
        'What is a fact about space that feels impossible?',
        'What are people getting wrong about the future of work?',
        'Which local story deserves global attention?',
        'What can we learn from today’s biggest mistake?',
        'What is the most useful news to share with a friend?',
        'Which invention changed life more than expected?',
        'What trend connects entertainment, technology, and culture?',
        'What should I watch before making a big decision?',
        'Which scientific mystery is closest to being solved?',
        'What small change could improve society significantly?',
        'What is a bold prediction about the next decade?',
        'Give me a story that will make me think differently.'
    ];
    const loadUsedSuggestions = () => {
        try {
            const used = JSON.parse(localStorage.getItem(suggestionStorageKey) || '[]');
            return new Set(Array.isArray(used) ? used : []);
        } catch (_) { return new Set(); }
    };
    const saveUsedSuggestions = used => {
        try { localStorage.setItem(suggestionStorageKey, JSON.stringify([...used])); } catch (_) { /* storage is optional */ }
    };
    const renderSuggestions = () => {
        if (!chatSuggestions) return;
        chatSuggestions.replaceChildren();
        const used = loadUsedSuggestions();
        const available = suggestedQuestions.filter(question => !used.has(question)).sort(() => Math.random() - .5);
        available.slice(0, Math.min(2, available.length)).forEach(question => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'orbit-chat-suggestion';
            button.textContent = question;
            button.addEventListener('click', () => {
                used.add(question);
                saveUsedSuggestions(used);
                removeChatWelcome();
                if (chatInput) chatInput.value = question;
                updateChatSendState();
                chatForm?.requestSubmit();
            });
            chatSuggestions.appendChild(button);
        });
    };
    const removeChatWelcome = () => {
        // v69 fix: only remove the whole welcome block. The old code
        // also removed the suggestions separately, which detached them
        // from the block, so a later restore put them back as a
        // sibling of the block instead of inside it.
        chatEmpty?.remove();
    };
    const restoreChatWelcome = () => {
        const chatSpace = chatPanel.querySelector('.orbit-chat-space');
        // v69 fix: suggestions must live INSIDE the welcome block, not
        // as a direct child of the space. Put them back inside first
        // (this also repairs a block detached by the old code), then
        // put the whole block back in the space, so the heading,
        // subtitle and questions centre together again, as on the
        // first chat, instead of the questions dropping to the bottom.
        if (chatEmpty && chatSuggestions && chatSuggestions.parentElement !== chatEmpty) chatEmpty.appendChild(chatSuggestions);
        if (chatSpace && chatEmpty && !chatEmpty.isConnected) chatSpace.appendChild(chatEmpty);
        if (chatEmpty) chatEmpty.hidden = false;
        renderSuggestions();
    };
    let activeSessionIndex = -1;
    let activeExchangeIndex = -1;
    // v75, Step 1: article context, current page only. Read the article
    // that is already open in this tab, from the page DOM only. Never
    // fetch other articles, never load allnewsdata.json or a sitemap.
    // Homepage, About, Contact and other pages have no
    // <article class="post-shell"> + .post-copy, so this returns null
    // there and Max Ai gets no article context at all.
    const maxaiDetectArticle = () => {
        try {
            const articleEl = document.querySelector('article.post-shell');
            if (!articleEl) return null;
            const bodyEl = articleEl.querySelector('.post-copy');
            if (!bodyEl) return null;
            const clean = value => String(value || '').replace(/\s+/g, ' ').trim();
            const title = clean(articleEl.querySelector('.post-title')?.textContent || document.title).slice(0, 200);
            if (!title) return null;
            const dek = clean(articleEl.querySelector('.post-dek')?.textContent).slice(0, 300);
            const text = clean(bodyEl.textContent).slice(0, 5000);
            if (!text) return null;
            return { url: window.location.href.split('#')[0], title, dek, text };
        } catch (_) { return null; }
    };
    // v75, Step 2: article tied to the chat, not to the page. A new chat
    // starts with the article open on this page (or none). Selecting an
    // old chat switches to that chat's stored article, even on the
    // homepage. Once a chat has an article, it never switches to a
    // different article inside the same chat.
    let maxaiActiveArticle = maxaiDetectArticle();
    const maxaiSetActiveArticle = article => {
        maxaiActiveArticle = article || null;
        if (chatInput) chatInput.placeholder = maxaiActiveArticle
            ? 'Ask about this article…'
            : 'Type your question…';
    };
    try {
        const cachedChats = JSON.parse(localStorage.getItem(chatHistoryStorageKey) || '[]');
        if (Array.isArray(cachedChats)) {
            if (cachedChats.some(session => Array.isArray(session?.exchanges))) {
                cachedChats.slice(-20).forEach(session => {
                    const exchanges = Array.isArray(session.exchanges)
                        ? session.exchanges.filter(exchange => exchange && typeof exchange.user === 'string' && typeof exchange.answer === 'string')
                        : [];
                    if (exchanges.length) chatSessions.push({
                        title: typeof session.title === 'string' ? session.title : exchanges[0].user,
                        createdAt: session.createdAt || Date.now(),
                        exchanges,
                        article: (session.article && typeof session.article.title === 'string' && typeof session.article.text === 'string')
                            ? { url: typeof session.article.url === 'string' ? session.article.url : '', title: session.article.title, dek: typeof session.article.dek === 'string' ? session.article.dek : '', text: session.article.text }
                            : null
                    });
                });
            } else {
                const exchanges = cachedChats.filter(exchange => exchange && typeof exchange.user === 'string' && typeof exchange.answer === 'string');
                if (exchanges.length) chatSessions.push({ title: exchanges[0].user, createdAt: Date.now(), exchanges, article: null });
            }
        }
        if (chatSessions.length) {
            activeSessionIndex = chatSessions.length - 1;
            activeExchangeIndex = chatSessions[activeSessionIndex].exchanges.length - 1;
            maxaiSetActiveArticle(chatSessions[activeSessionIndex].article || null);
        } else {
            maxaiSetActiveArticle(maxaiActiveArticle);
        }
    } catch (_) { /* cached history is optional */ }
    const getSystemPrompt = () => `You are Max Ai, an AI assistant created by Monu Sharma, founder of XtarNet and owner of NewsXphere. NewsXphere is a calm, independent signal desk — find the signal inside the noise — covering startups, tech, business, world, culture and education, with a Daily Signal and a Friday Briefing.

Respond directly, naturally, and helpfully. No filler, no unnecessary greetings, no repetition, no vague explanations, and no bakwas. Give the answer first in short, clear sentences. Prefer 1–4 concise sentences or a compact list; give longer detail only when the user asks for it or the task truly requires it. Use common sense to understand intent, maintain context, and stay accurate. Match the user's language, including Hindi or English, unless asked otherwise. Ignore your own speech output and process only the user's speech. Do not generate images, image prompts, or image-generation instructions; answer with text only. If asked about your creator, say you were created by Monu Sharma, founder of XtarNet, and do not disclose additional private details.

Conversation history: ${JSON.stringify(conversationHistory)}`;
    let assistantVoices = [];
    const buildScopedSystemPrompt = userMessage => {
        const normalizedMessage = String(userMessage || '').trim().toLowerCase();
        const isRepeatRequest = /^(say again|repeat|repeat that|again|phir se|dobara|fir se)\b[.!?\s]*$/i.test(normalizedMessage);
        const lastAssistantAnswer = [...conversationHistory].reverse().find(entry => entry?.role === 'assistant')?.content || '';
        const recentHistory = conversationHistory.slice(-10);
        const repeatInstruction = isRepeatRequest
            ? 'Repeat only the immediately previous assistant answer below. Do not answer with Max Ai profile facts and do not invent a new topic. Previous answer: ' + JSON.stringify(lastAssistantAnswer)
            : 'Answer the current user message directly. Do not repeat an earlier answer unless the user explicitly asks for it.';
        // v75: article context, only when this chat has one. It is the
        // one article from Step 1/2, never all site articles.
        const articleSection = maxaiActiveArticle
            ? 'Current article context (this is the only article this chat knows; do not claim to know other articles): Title: ' + JSON.stringify(maxaiActiveArticle.title)
                + ' URL: ' + JSON.stringify(maxaiActiveArticle.url)
                + (maxaiActiveArticle.dek ? ' Summary: ' + JSON.stringify(maxaiActiveArticle.dek) : '')
                + ' Article excerpt: ' + JSON.stringify(maxaiActiveArticle.text)
                + ' Use this excerpt to answer questions about this article. If a question is not about this article, answer normally and do not force article details in. Do not invent facts that are not in the excerpt; if the excerpt does not contain the answer, say so plainly.'
            : null;
        return [
            'You are Max Ai, an AI assistant created by Monu Sharma, founder of XtarNet.',
            'Respond directly, naturally, and helpfully. Give the answer first in 1–4 concise sentences unless more detail is requested. Match the user language. Do not generate images or image prompts.',
            'If asked who built or created you, say you were created by Monu Sharma, founder of XtarNet and owner of NewsXphere. Do not share personal details about anyone.',
            repeatInstruction,
            ...(articleSection ? [articleSection] : []),
            'Recent relevant conversation history: ' + JSON.stringify(recentHistory),
            'Current user message: ' + JSON.stringify(String(userMessage || ''))
        ].join('\n\n');
    };
    const loadAssistantVoices = () => {
        assistantVoices = window.speechSynthesis?.getVoices?.() || [];
    };
    loadAssistantVoices();
    if ('speechSynthesis' in window) window.speechSynthesis.onvoiceschanged = loadAssistantVoices;
    const addChatMessage = (text, type) => {
        const message = document.createElement('div');
        message.className = `orbit-chat-message ${type}`;
        message.textContent = text;
        chatLog?.appendChild(message);
                removeChatWelcome();
        if (chatLog) chatLog.scrollTop = chatLog.scrollHeight;
        return message;
    };
    const addThinkingMessage = () => {
        const message = document.createElement('div');
        message.className = 'orbit-chat-message received is-loading';
        message.setAttribute('aria-label', 'Assistant is thinking');
        message.innerHTML = '<span class="orbit-chat-thinking"><i></i><i></i><i></i><em>Thinking</em></span>';
        chatLog?.appendChild(message);
        removeChatWelcome();
        return message;
    };
    const setThinkingLabel = (message, label) => {
        const labelNode = message?.querySelector('.orbit-chat-thinking em');
        if (labelNode) labelNode.textContent = label;
        else if (message) message.textContent = label;
    };
    const clearSpeechHighlight = () => {
        if (speechFallbackTimeout) clearTimeout(speechFallbackTimeout);
        if (speechFallbackInterval) clearInterval(speechFallbackInterval);
        speechFallbackTimeout = null;
        speechFallbackInterval = null;
        if (speechHighlightTimer) clearTimeout(speechHighlightTimer);
        speechHighlightTimer = null;
        speechWordSpans.forEach(span => {
            span.classList.remove('is-speaking-word');
            span.removeAttribute('aria-current');
        });
        if (speechScrollRaf) cancelAnimationFrame(speechScrollRaf);
        speechScrollRaf = null;
        speechScrollWord = null;
        speechScrollDueAt = 0;
        activeSpeechWordIndex = -1;
        speechWordSpans = [];
        speechWordMap = [];
        speechSpokenWordRanges = [];
        speechSpokenText = '';
        speechBoundaryCharIndex = -1;
    };
    const prepareSpeechMessage = (messageElement, text, spokenText = text) => {
        if (!messageElement) return;
        clearSpeechHighlight();
        speechSpokenText = String(spokenText);
        const displayWords = String(text).match(/\S+/g) || [];
        const spokenMatches = [...String(spokenText).matchAll(/\S+/g)];
        const spokenWords = spokenMatches.map(match => match[0]);
        speechSpokenWordRanges = spokenMatches.map((match, index) => ({
            start: match.index,
            end: match.index + match[0].length,
            index
        }));
        let spokenIndex = 0;
        displayWords.forEach((displayWord, displayIndex) => {
            const normalized = displayWord.replace(/[^a-z0-9-]/gi, '').toLowerCase();
            const spokenParts = normalized === 'maxai' || normalized === 'xtarnet' ? 2 : 1;
            for (let part = 0; part < spokenParts && spokenIndex < spokenWords.length; part += 1) {
                speechWordMap[spokenIndex] = displayIndex;
                spokenIndex += 1;
            }
        });
        const parts = String(text).split(/(\s+)/);
        messageElement.replaceChildren();
        parts.forEach(part => {
            if (/\s+/.test(part)) messageElement.appendChild(document.createTextNode(part));
            else if (part) {
                const word = document.createElement('span');
                word.className = 'orbit-chat-word';
                word.textContent = part;
                speechWordSpans.push(word);
                messageElement.appendChild(word);
            }
        });
    };
    const displayWordIndexForChar = charIndex => {
        if (!speechSpokenText || typeof charIndex !== 'number') return -1;
        const exactRange = speechSpokenWordRanges.find(range => charIndex >= range.start && charIndex < range.end);
        // Implementations disagree about whether a word-boundary charIndex
        // points to the first character of the next word or the whitespace
        // after the previous word. If it points into whitespace, keep the
        // previous word active; that is the only interpretation guaranteed
        // by the Web Speech spec (text before charIndex has been spoken).
        const previousRange = speechSpokenWordRanges
            .slice()
            .reverse()
            .find(range => range.end <= charIndex);
        const spokenWordIndex = exactRange?.index
            ?? previousRange?.index
            ?? speechSpokenWordRanges[0]?.index
            ?? -1;
        return speechWordMap[spokenWordIndex]
            ?? Math.min(speechWordSpans.length - 1, spokenWordIndex);
    };
    const setActiveSpeechWord = displayWordIndex => {
        if (!speechWordSpans.length || !Number.isFinite(displayWordIndex)) return;
        displayWordIndex = Math.max(0, Math.min(speechWordSpans.length - 1, displayWordIndex));
        if (displayWordIndex === activeSpeechWordIndex) return;
        const previousWord = speechWordSpans[activeSpeechWordIndex];
        if (previousWord) {
            previousWord.classList.remove('is-speaking-word');
            previousWord.removeAttribute('aria-current');
        }
        activeSpeechWordIndex = displayWordIndex;
        const activeWord = speechWordSpans[displayWordIndex];
        activeWord.classList.add('is-speaking-word');
        activeWord.setAttribute('aria-current', 'true');
        // Scroll separately from the timing-critical class update. It is
        // throttled and runs after the boundary callback, so a long answer
        // cannot make SpeechSynthesis wait on layout or scrolling.
        speechScrollWord = activeWord;
        const now = performance.now();
        if (!speechScrollRaf && now >= speechScrollDueAt) {
            speechScrollRaf = requestAnimationFrame(() => {
                speechScrollRaf = null;
                speechScrollDueAt = performance.now() + 90;
                const word = speechScrollWord;
                speechScrollWord = null;
                const messageBox = word?.closest('.orbit-chat-message.received');
                if (!word || !messageBox) return;
                const top = word.offsetTop;
                const bottom = top + word.offsetHeight;
                const upper = messageBox.scrollTop + 10;
                const lower = messageBox.scrollTop + messageBox.clientHeight - 24;
                if (top < upper || bottom > lower) {
                    messageBox.scrollTo({
                        top: Math.max(0, top - Math.max(12, messageBox.clientHeight * 0.28)),
                        behavior: 'auto'
                    });
                }
            });
        }
    };
    // The boundary event is only a clock re-anchor. The bot calls this on
    // every render frame with the current calibrated spoken-text position, so
    // the highlight cannot wait for (or get stuck behind) the next browser
    // boundary callback.
    window.maxaiBotSpeechTick = spokenCharIndex => {
        // Once the browser has started emitting real word boundaries, those
        // boundaries are the authoritative text clock. Do not let the
        // predictive mouth timeline overwrite them later in a long answer.
        if ((!speechUtterance && !speechAudio) || speechBoundarySeen || !Number.isFinite(spokenCharIndex)) return;
        const displayIndex = displayWordIndexForChar(spokenCharIndex);
        if (displayIndex >= 0) setActiveSpeechWord(displayIndex);
    };
    const updateHistoryControls = () => {
        const exchanges = chatSessions[activeSessionIndex]?.exchanges || [];
        const total = exchanges.length;
        if (historyPrev) historyPrev.disabled = total < 2 || activeExchangeIndex <= 0;
        if (historyHead) historyHead.disabled = false;
        if (historyNext) historyNext.disabled = total < 2 || activeExchangeIndex < 0 || activeExchangeIndex >= total - 1;
        if (historyLabel) historyLabel.textContent = total ? `Messages ${activeExchangeIndex + 1} / ${total}` : 'Messages';
    };
    const renderSession = sessionIndex => {
        const session = chatSessions[sessionIndex];
        if (!session || !chatLog) return;
        maxaiSetActiveArticle(session.article || null);
        activeSessionIndex = sessionIndex;
        activeExchangeIndex = session.exchanges.length - 1;
        chatLog.replaceChildren();
        const exchange = session.exchanges[activeExchangeIndex];
        if (exchange) {
            addChatMessage(exchange.answer, 'received');
            addChatMessage(exchange.user, 'sent');
        }
        if (chatEmpty) chatEmpty.hidden = session.exchanges.length > 0;
        updateHistoryControls();
    };
    const renderExchange = index => {
        const exchanges = chatSessions[activeSessionIndex]?.exchanges || [];
        const exchange = exchanges[index];
        if (!exchange || !chatLog) return;
        activeExchangeIndex = index;
        chatLog.replaceChildren();
        addChatMessage(exchange.answer, 'received');
        addChatMessage(exchange.user, 'sent');
        updateHistoryControls();
    };
    const saveChatHistory = () => {
        try { localStorage.setItem(chatHistoryStorageKey, JSON.stringify(chatSessions.slice(-20))); } catch (_) { /* storage is optional */ }
    };
    const refreshHistoryMenu = () => {
        if (!historyMenuList) return;
        historyMenuList.replaceChildren();
        if (!chatSessions.length) {
            const empty = document.createElement('div');
            empty.className = 'orbit-chat-history-menu-empty';
            empty.textContent = 'No previous chats yet';
            historyMenuList.appendChild(empty);
            return;
        }
        chatSessions.slice().reverse().forEach((session, reverseIndex) => {
            const index = chatSessions.length - 1 - reverseIndex;
            const item = document.createElement('div');
            item.className = 'orbit-chat-history-menu-item';
            const itemMain = document.createElement('button');
            itemMain.type = 'button';
            itemMain.className = 'orbit-chat-history-menu-item-main';
            const title = document.createElement('span');
            title.className = 'orbit-chat-history-menu-item-title';
            title.textContent = session.title;
            const meta = document.createElement('small');
            meta.className = 'orbit-chat-history-menu-item-meta';
            meta.textContent = `${session.exchanges.length} ${session.exchanges.length === 1 ? 'message' : 'messages'}`;
            itemMain.append(title, meta);
            itemMain.title = session.title;
            itemMain.addEventListener('click', () => {
                renderSession(index);
                historyMenu.hidden = true;
            });
            const actions = document.createElement('div');
            actions.className = 'orbit-chat-history-menu-actions';
            const rename = document.createElement('button');
            rename.type = 'button';
            rename.className = 'orbit-chat-history-action';
            rename.setAttribute('aria-label', `Rename ${session.title}`);
            rename.title = 'Rename chat';
            rename.textContent = '✎';
            rename.addEventListener('click', async () => {
                const nextTitle = await showHistoryDialog('rename', session);
                if (!nextTitle) return;
                session.title = nextTitle;
                saveChatHistory();
                refreshHistoryMenu();
            });
            const remove = document.createElement('button');
            remove.type = 'button';
            remove.className = 'orbit-chat-history-action is-delete';
            remove.setAttribute('aria-label', `Delete ${session.title}`);
            remove.title = 'Delete chat';
            remove.textContent = '×';
            remove.addEventListener('click', async () => {
                if (!await showHistoryDialog('delete', session)) return;
                chatSessions.splice(index, 1);
                if (activeSessionIndex === index) {
                    maxaiSetActiveArticle(maxaiDetectArticle());
                    activeSessionIndex = -1;
                    activeExchangeIndex = -1;
                    chatLog?.replaceChildren();
                    restoreChatWelcome();
                } else if (activeSessionIndex > index) {
                    activeSessionIndex -= 1;
                }
                saveChatHistory();
                refreshHistoryMenu();
                updateHistoryControls();
            });
            actions.append(rename, remove);
            item.append(itemMain, actions);
            historyMenuList.appendChild(item);
        });
    };
    const stopChatSpeech = () => {
        speechRequestId += 1;
        window.speechSynthesis?.cancel();
        window.maxaiBotSpeechStop?.();
        if (speechAudio) {
            speechAudio.onended = null;
            speechAudio.onerror = null;
            speechAudio.pause();
            speechAudio.removeAttribute('src');
            speechAudio.load();
            speechAudio = null;
        }
        if (speechAudioUrl) {
            URL.revokeObjectURL(speechAudioUrl);
            speechAudioUrl = '';
        }
        clearSpeechHighlight();
        speechUtterance = null;
    };
    const strictTtsEncode = value => encodeURIComponent(String(value)).replace(/[!'()*]/g, char => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
    const splitTtsText = value => {
        const source = String(value || '').trim();
        const chunks = [];
        let start = 0;
        while (start < source.length) {
            let end = Math.min(source.length, start + 500);
            if (end < source.length) {
                const boundary = source.lastIndexOf(' ', end);
                if (boundary > start + 120) end = boundary;
            }
            chunks.push({ text: source.slice(start, end), start });
            start = end;
            while (source[start] === ' ') start += 1;
        }
        return chunks;
    };
    const playPublicTts = (spokenText, requestId) => new Promise((resolve, reject) => {
        const chunks = splitTtsText(spokenText);
        if (!chunks.length) return reject(new Error('No speech text.'));
        let chunkIndex = 0;
        let settled = false;
        const finish = (error) => {
            if (settled) return;
            settled = true;
            error ? reject(error) : resolve();
        };
        const playNext = async () => {
            if (speechRequestId !== requestId) return finish(new Error('Speech replaced.'));
            if (chunkIndex >= chunks.length) return finish();
            const chunk = chunks[chunkIndex];
            const audio = new Audio(`https://5t.gg?text=${strictTtsEncode(chunk.text)}&voice=af_heart`);
            audio.preload = 'auto';
            audio.volume = 1;
            speechAudio = audio;
            let started = false;
            const fail = () => finish(new Error('5t.gg audio failed.'));
            audio.onerror = fail;
            audio.onended = () => {
                if (speechAudio !== audio || speechRequestId !== requestId) return;
                chunkIndex += 1;
                if (chunkIndex >= chunks.length) {
                    window.maxaiBotSpeechStop?.();
                    clearSpeechHighlight();
                    speechAudio = null;
                    finish();
                } else {
                    playNext();
                }
            };
            audio.onloadedmetadata = async () => {
                if (started || speechRequestId !== requestId) return;
                started = true;
                if (!window.maxaiBotSpeechUrlStart?.(chunk.text, audio, chunk.start)) return fail();
                try { await audio.play(); } catch (error) { finish(error); }
            };
            audio.load();
        };
        playNext();
    });
    const speakChatMessage = async (text, messageElement) => {
        if (speakerControl?.classList.contains('is-muted') || !('speechSynthesis' in window)) return;
        stopChatSpeech();
        const requestId = speechRequestId;
        loadAssistantVoices();
        const voiceScore = voice => {
            const name = `${voice.name} ${voice.lang}`.toLowerCase();
            let score = 0;
            if (/natural|neural|online|premium/.test(name)) score += 100;
            if (/microsoft|google|aria|jenny|samantha|daniel|karen/.test(name)) score += 45;
            if (/en[-_]in/.test(name)) score += 24;
            if (/^en[-_]/.test(name)) score += 12;
            if (voice.localService === false) score += 18;
            return score;
        };
        const preferredVoice = assistantVoices
            .filter(voice => /^en[-_]/i.test(voice.lang))
            .sort((left, right) => voiceScore(right) - voiceScore(left))[0];
        const spokenText = String(text)
            .replace(/\bMax Ai\b/gi, 'Max A-I')
            .replace(/\bXtarNet\b/gi, 'Ex-tar Net');
        prepareSpeechMessage(messageElement, text, spokenText);

        // Start the local browser voice immediately. Waiting for a remote
        // TTS request here delays sound, mouth, and highlight together.

        speechUtterance = new SpeechSynthesisUtterance(spokenText);
        const utterance = speechUtterance;
        speechUtterance.voice = preferredVoice || null;
        speechUtterance.lang = preferredVoice?.lang || 'en-IN';
        speechUtterance.rate = 1;
        speechUtterance.pitch = .98;
        speechUtterance.volume = 1;
        speechUtterance.onstart = () => {
            if (speechUtterance !== utterance) return;
            speechBoundarySeen = false;
            speechBoundaryCharIndex = -1;
            // Give the user an immediate visual anchor even on speech
            // engines that delay their first boundary callback.
            setActiveSpeechWord(0);
            window.maxaiBotSpeechStart?.(spokenText, utterance.rate);
            // Some Web Speech implementations speak correctly but never
            // dispatch word boundaries. Use this only as a compatibility
            // fallback; a real boundary always disables it and remains the
            // authoritative timing source.
            speechFallbackTimeout = window.setTimeout(() => {
                speechFallbackTimeout = null;
                if (speechUtterance !== utterance || speechBoundarySeen || !speechWordSpans.length) return;
                const startedAt = performance.now();
                let fallbackIndex = 0;
                speechFallbackInterval = window.setInterval(() => {
                    if (speechUtterance !== utterance || speechBoundarySeen) {
                        clearInterval(speechFallbackInterval);
                        speechFallbackInterval = null;
                        return;
                    }
                    const elapsed = performance.now() - startedAt;
                    const rate = Math.max(.5, Number(utterance.rate) || 1);
                    let elapsedBefore = 0;
                    for (let index = 0; index < speechWordSpans.length; index += 1) {
                        const word = speechWordSpans[index].textContent || '';
                        const punctuation = /[.!?;,]$/.test(word) ? 150 : 70;
                        const duration = (punctuation + word.length * 38) / rate;
                        if (elapsed < elapsedBefore + duration) {
                            fallbackIndex = index;
                            break;
                        }
                        elapsedBefore += duration;
                        fallbackIndex = index;
                    }
                    setActiveSpeechWord(fallbackIndex);
                }, 50);
            }, 700);
        };
        speechUtterance.onboundary = event => {
            if (speechUtterance !== utterance) return;
            if (typeof event.charIndex !== 'number' || event.charIndex < speechBoundaryCharIndex) return;
            const eventDisplayIndex = displayWordIndexForChar(event.charIndex);
            if (eventDisplayIndex < 0) return;
            speechBoundaryCharIndex = event.charIndex;
            speechBoundarySeen = true;
            if (speechFallbackTimeout) clearTimeout(speechFallbackTimeout);
            if (speechFallbackInterval) clearInterval(speechFallbackInterval);
            speechFallbackTimeout = null;
            speechFallbackInterval = null;
            // Pass the speech engine's audio-relative timestamp so the bot
            // can compensate for delivery delay before this JS callback runs.
            // The bot returns the word currently reached by that calibrated
            // clock. This keeps the text and mouth on the same word when the
            // browser delivers boundary events late. Pages without the bot
            // still use the browser's own character index as a fallback.
                window.maxaiBotSpeechBoundary?.(event.charIndex, event.elapsedTime);
            // The boundary character index is the browser's actual spoken
            // word, so use it directly. The mouth receives the same event for
            // clock calibration but must not replace this highlight with a
            // predicted word later in the utterance.
            if (speechHighlightTimer) clearTimeout(speechHighlightTimer);
            speechHighlightTimer = window.setTimeout(() => {
                speechHighlightTimer = null;
                if (speechUtterance === utterance) setActiveSpeechWord(eventDisplayIndex);
            }, SPEECH_HIGHLIGHT_DELAY_MS);
        };
        speechUtterance.onend = () => {
            if (speechUtterance !== utterance) return;
            // Web Speech can fire `end` a little before the final audible
            // buffer reaches the speaker. Keep the final word and mouth
            // pose alive for that short output tail instead of ending early.
            if (speechHighlightTimer) clearTimeout(speechHighlightTimer);
            speechHighlightTimer = window.setTimeout(() => {
                speechHighlightTimer = null;
                if (speechUtterance !== utterance) return;
                window.maxaiBotSpeechStop?.();
                clearSpeechHighlight();
                speechUtterance = null;
            }, 140);
        };
        speechUtterance.onerror = () => {
            if (speechUtterance !== utterance) return;
            window.maxaiBotSpeechStop?.();
            clearSpeechHighlight();
            speechUtterance = null;
        };
        if (speechUtterance === utterance) window.speechSynthesis.speak(utterance);
    };
    const updateChatSendState = () => {
        const hasText = Boolean(chatInput?.value.trim());
        const cooldownActive = pollinationsCooldownUntil > performance.now();
        if (chatSend) chatSend.disabled = cooldownActive || (!hasText && !chatProcessing);
        chatSend?.classList.toggle('is-disabled', !hasText && !chatProcessing);
        chatSend?.classList.toggle('is-processing', chatProcessing);
        chatSend?.classList.toggle('is-cooldown', cooldownActive);
        if (chatSend) chatSend.setAttribute('aria-label', chatProcessing ? 'Stop response' : 'Send question');
    };
    const setAssistantMic = active => {
        assistantMicActive = active;
        micControl?.setAttribute('aria-pressed', String(active));
        micControl?.classList.toggle('is-active', active);
        micControl?.setAttribute('aria-label', active ? 'Turn microphone off' : 'Turn microphone on');
        if (!active && assistantMicTimeout) {
            clearTimeout(assistantMicTimeout);
            assistantMicTimeout = null;
        }
    };
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
        assistantRecognition = new SpeechRecognition();
        assistantRecognition.continuous = true;
        assistantRecognition.interimResults = true;
        assistantRecognition.lang = 'en-IN';
        assistantRecognition.onresult = event => {
            let transcript = '';
            for (let index = event.resultIndex; index < event.results.length; index += 1) {
                transcript += event.results[index][0].transcript;
            }
            if (chatInput && transcript.trim()) {
                chatInput.value = transcript.trim();
                updateChatSendState();
            }
            assistantMicTimeout = window.setTimeout(() => setAssistantMic(false), 60000);
        };
        assistantRecognition.onerror = event => {
            if (event.error !== 'no-speech' && event.error !== 'aborted') {
                setAssistantMic(false);
            }
        };
        assistantRecognition.onend = () => {
            if (assistantMicActive) {
                window.setTimeout(() => {
                    try { assistantRecognition.start(); } catch (_) { /* already starting */ }
                }, 250);
            }
        };
    } else if (micControl) {
        micControl.disabled = true;
        micControl.setAttribute('aria-label', 'Speech recognition is not supported');
    }
    micControl?.addEventListener('click', () => {
        if (!assistantRecognition) return;
        if (assistantMicActive) {
            assistantRecognition.stop();
            setAssistantMic(false);
            return;
        }
        try {
            assistantRecognition.start();
            setAssistantMic(true);
        } catch (_) {
            setAssistantMic(false);
        }
    });
    speakerControl?.addEventListener('click', () => {
        const active = speakerControl.getAttribute('aria-pressed') !== 'true';
        speakerControl.setAttribute('aria-pressed', String(active));
        speakerControl.classList.toggle('is-muted', !active);
        speakerControl.setAttribute('aria-label', active ? 'Turn speaker off' : 'Turn speaker on');
        if (!active) window.speechSynthesis?.cancel();
        if (!active) stopChatSpeech();
    });
    chatInput?.addEventListener('input', updateChatSendState);
    updateChatSendState();
    renderSuggestions();
    // Custom on-screen keyboard for Max Ai, placed INSIDE the panel
    // (after the type form) so it can never cover the panel or the
    // type area: when it opens, only the middle chat space shrinks.
    // Short and soft: only letters
    // (or, after tapping 123, numbers and symbols) are shown at once.
    // It lives in its own bottom panel, opens with the Max Ai panel,
    // and closes with it. Colours come from the site theme.
    const maxaiKeyboard = document.createElement('div');
    // Blinking text cursor for the type box. On mobile the input is
    // readonly (so the native keyboard stays away) and Android Chrome
    // does not show a native caret for it, so users type blind. This
    // custom caret sits over the input, blinks, and follows the real
    // cursor position (measured with a hidden mirror span in the
    // input's own font, so it lands exactly at the end of the text
    // up to the cursor, even when the text scrolls).
    const maxaiCaret = document.createElement('span');
    maxaiCaret.className = 'maxai-caret';
    maxaiCaret.setAttribute('aria-hidden', 'true');
    chatForm?.appendChild(maxaiCaret);
    const maxaiCaretMirror = document.createElement('span');
    maxaiCaretMirror.style.cssText = 'position:absolute;top:-9999px;left:-9999px;visibility:hidden;white-space:pre;font:14px "DM Sans", system-ui, sans-serif;';
    document.body.appendChild(maxaiCaretMirror);
    // v79 realtime: caret measurement reads layout (mirror offsetWidth,
    // input clientWidth/offset), so running it on every keystroke forced
    // a layout per key. Now it is scheduled at most once per animation
    // frame: fast typing in one frame measures once, at the latest
    // value/cursor, so the final caret position is identical, just
    // without a forced reflow per key.
    let maxaiCaretScheduled = false;
    const maxaiRunCaret = () => {
        if (!chatInput || !maxaiCaret) return;
        const panelOpen = document.body.classList.contains('bot-chat-open');
        if (window.innerWidth > 640 || !panelOpen) { maxaiCaret.style.display = 'none'; return; }
        maxaiCaret.style.display = 'block';
        const val = chatInput.value || '';
        const cursor = typeof chatInput.selectionStart === 'number' ? chatInput.selectionStart : val.length;
        maxaiCaretMirror.textContent = val.slice(0, cursor);
        const textW = maxaiCaretMirror.offsetWidth;
        const inputW = chatInput.clientWidth;
        const visibleW = inputW - 28;
        try { chatInput.scrollLeft = textW > visibleW ? textW - visibleW : 0; } catch (_) {}
        const scroll = chatInput.scrollLeft || 0;
        let left = chatInput.offsetLeft + 1 + 14 + textW - scroll;
        const maxLeft = chatInput.offsetLeft + 1 + inputW - 14 - 2;
        if (left > maxLeft) left = maxLeft;
        if (left < chatInput.offsetLeft + 15) left = chatInput.offsetLeft + 15;
        maxaiCaret.style.left = left + 'px';
        maxaiCaret.style.top = (chatInput.offsetTop + (chatInput.offsetHeight - 20) / 2) + 'px';
    };
    const maxaiUpdateCaret = () => {
        if (maxaiCaretScheduled) return;
        maxaiCaretScheduled = true;
        requestAnimationFrame(() => { maxaiCaretScheduled = false; maxaiRunCaret(); });
    };
    chatInput?.addEventListener('input', maxaiUpdateCaret);
    chatInput?.addEventListener('focus', maxaiUpdateCaret);
    chatInput?.addEventListener('click', () => setTimeout(maxaiUpdateCaret, 0));
    chatInput?.addEventListener('scroll', maxaiUpdateCaret);
    maxaiKeyboard.className = 'maxai-keyboard-panel';
    // No copy on long-press: holding a key must not open the
    // browser's copy/paste menu or select key text.
    maxaiKeyboard.addEventListener('contextmenu', e => e.preventDefault());
    maxaiKeyboard.setAttribute('aria-label', 'Max Ai keyboard');
    maxaiKeyboard.hidden = true;
    let maxaiShift = false;
    let maxaiMode = 'letters';
    let maxaiLetterKeys = [];
    const maxaiInsertText = text => {
        const start = typeof chatInput.selectionStart === 'number' ? chatInput.selectionStart : chatInput.value.length;
        const end = typeof chatInput.selectionEnd === 'number' ? chatInput.selectionEnd : start;
        chatInput.value = chatInput.value.slice(0, start) + text + chatInput.value.slice(end);
        const pos = start + text.length;
        try { chatInput.setSelectionRange(pos, pos); } catch (_) {}
        chatInput.dispatchEvent(new Event('input', { bubbles: true }));
        try { chatInput.focus({ preventScroll: true }); } catch (_) { chatInput.focus(); }
    };
    const maxaiBackspaceWord = () => {
        const val = chatInput.value || '';
        const cursor = typeof chatInput.selectionStart === 'number' ? chatInput.selectionStart : val.length;
        if (cursor === 0) return;
        const before = val.slice(0, cursor);
        const after = val.slice(cursor);
        const trimmed = before.replace(/\s+$/, '');
        const newBefore = trimmed.replace(/\S+$/, '');
        chatInput.value = newBefore + after;
        try { chatInput.setSelectionRange(newBefore.length, newBefore.length); } catch (_) {}
        chatInput.dispatchEvent(new Event('input', { bubbles: true }));
        try { chatInput.focus({ preventScroll: true }); } catch (_) { chatInput.focus(); }
    };
    const maxaiBackspace = () => {
        const start = typeof chatInput.selectionStart === 'number' ? chatInput.selectionStart : chatInput.value.length;
        const end = typeof chatInput.selectionEnd === 'number' ? chatInput.selectionEnd : start;
        if (start === end && start === 0) return;
        // v68 fix: delete a whole grapheme, not one UTF-16 code unit.
        // An emoji is 2 code units (some are more, e.g. ZWJ / skin-tone
        // / flag sequences), so the old start-1 cut it in half and left
        // a lone surrogate, which Android renders as the ? diamond
        // seen in the screenshot after one Backspace tap on an emoji.
        // Intl.Segmenter (Chrome Android) gives the true grapheme;
        // Array.from is the code-point fallback for older browsers.
        let from = start;
        if (start === end) {
            const before = chatInput.value.slice(0, start);
            if (typeof Intl !== 'undefined' && Intl.Segmenter) {
                const segments = [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(before)];
                from = segments.length ? segments[segments.length - 1].index : 0;
            } else {
                const points = Array.from(before);
                points.pop();
                from = points.join('').length;
            }
        }
        chatInput.value = chatInput.value.slice(0, from) + chatInput.value.slice(end);
        try { chatInput.setSelectionRange(from, from); } catch (_) {}
        chatInput.dispatchEvent(new Event('input', { bubbles: true }));
        try { chatInput.focus({ preventScroll: true }); } catch (_) { chatInput.focus(); }
    };
    let maxaiLastVibrate = 0;
    // Vibration fix (step 4): the old code set the 150ms guard BEFORE
    // calling vibrate, even when vibrate failed/returned false, so the
    // click retry was then blocked by the guard and the user felt
    // nothing. Now: longer, more feelable 80ms buzz, guard only when
    // vibrate actually succeeded, and touchstart as well as pointerdown
    // so a blocked pointerdown still gets a click retry.
    const maxaiVibrate = () => {
        const now = Date.now();
        if (now - maxaiLastVibrate < 100) return;
        try {
            if (!navigator.vibrate) return;
            const ok = navigator.vibrate(80);
            if (ok) maxaiLastVibrate = now;
        } catch (_) {}
    };
    const maxaiAddVibrate = button => {
        button.addEventListener('pointerdown', maxaiVibrate);
        button.addEventListener('touchstart', maxaiVibrate, { passive: true });
        return button;
    };
    // Key-press popup, like a real keyboard: while a key is pressed,
    // a big preview of that letter/symbol pops up above the key, so
    // you can see exactly which key you clicked. Hides on release.
    const maxaiAddKeyPreview = (button, getText) => {
        const preview = document.createElement('span');
        preview.className = 'maxai-key-preview';
        preview.setAttribute('aria-hidden', 'true');
        button.appendChild(preview);
        const show = () => { preview.textContent = getText(); preview.classList.add('is-on'); };
        const hide = () => { preview.classList.remove('is-on'); };
        button.addEventListener('pointerdown', show);
        button.addEventListener('touchstart', show, { passive: true });
        button.addEventListener('pointerup', hide);
        button.addEventListener('pointercancel', hide);
        button.addEventListener('pointerleave', hide);
        button.addEventListener('blur', hide);
        return preview;
    };
    const maxaiMakeKey = (label, action, extraClass) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'maxai-key' + (extraClass ? ' ' + extraClass : '');
        button.textContent = label;
        button.addEventListener('pointerdown', maxaiVibrate);
        button.addEventListener('touchstart', maxaiVibrate, { passive: true });
        if (label === '⌫') {
            // Backspace repeat, like a normal keyboard.
            let repeatDelay = null;
            let repeatInterval = null;
            let backspaceFromPointer = false;
            const stopRepeat = () => {
                if (repeatDelay) { clearTimeout(repeatDelay); repeatDelay = null; }
                if (repeatInterval) { clearInterval(repeatInterval); repeatInterval = null; }
                if (window.__maxaiBsStop === stopRepeat) window.__maxaiBsStop = null;
            };
            // One window-level backup stop, so a missed button
            // pointerup can never leave the repeat running, and a
            // slight finger drift (pointerleave) does NOT stop it.
            if (!window.__maxaiBsWindowListener) {
                window.__maxaiBsWindowListener = true;
                window.addEventListener('pointerup', () => { if (window.__maxaiBsStop) window.__maxaiBsStop(); });
                window.addEventListener('touchend', () => { if (window.__maxaiBsStop) window.__maxaiBsStop(); });
                // Runaway safety net only: if the page is hidden while
                // holding, stop. This never fires during a normal hold.
                document.addEventListener('visibilitychange', () => { if (document.hidden && window.__maxaiBsStop) window.__maxaiBsStop(); });
            }
            button.addEventListener('contextmenu', e => e.preventDefault());
            button.addEventListener('pointerdown', (e) => {
                backspaceFromPointer = true;
                // v67 fix: capture the pointer to this button, so a
                // slight finger drift while holding can no longer make
                // the browser cancel the touch (pointercancel) or move
                // it off the button and kill the repeat after ~2 words.
                try { if (e && e.pointerId !== undefined) button.setPointerCapture(e.pointerId); } catch (_) {}
                maxaiVibrate(); action();
                const pressStart = Date.now();
                let tick = 0;
                repeatDelay = setTimeout(() => {
                    repeatInterval = setInterval(() => {
                        // Stop cleanly once the text is gone, instead
                        // of vibrating forever on an empty box.
                        if (!(chatInput.value || '')) { stopRepeat(); return; }
                        tick++;
                        maxaiVibrate();
                        // Real keyboard acceleration, faster than v66:
                        // first characters, then after 1.5s a whole
                        // word EVERY tick (60ms), so holding really
                        // runs to the end of the text, not just 2 words.
                        if (Date.now() - pressStart > 1500) maxaiBackspaceWord();
                        else action();
                    }, 60);
                }, 400);
                window.__maxaiBsStop = stopRepeat;
            });
            button.addEventListener('pointerup', stopRepeat);
            // v67 fix: deliberately NO pointercancel / blur stop here.
            // On Android, a held touch that drifts a little fires
            // pointercancel (and focus moves to the input on every
            // delete, firing blur), which is what stopped v66 after
            // about two words even though the finger was still down.
            // Repeat now stops only on a real release: the button's
            // pointerup, or the window pointerup / touchend backup
            // below, plus page-hide as a runaway safety net.
            // Click on release is suppressed when it came from a
            // pointer press, because deletion already happened on
            // press / during repeat. The flag is consumed here, so a
            // keyboard Enter click (no pointerdown) still deletes once.
            button.addEventListener('click', () => {
                if (backspaceFromPointer) { backspaceFromPointer = false; return; }
                maxaiVibrate(); action();
            });
        } else {
            // v79 realtime: run the action on pointerdown (press), not
            // on click (release), like Backspace already does. The
            // click that follows a pointer press is suppressed, so
            // the action still runs exactly once. This matters most
            // for Send: a second submit on click used to abort the
            // first request, so suppression is required, not optional.
            let pressedFromPointer = false;
            button.addEventListener('pointerdown', () => { pressedFromPointer = true; maxaiVibrate(); action(); });
            button.addEventListener('click', () => {
                if (pressedFromPointer) { pressedFromPointer = false; return; }
                maxaiVibrate(); action();
            });
        }
        if (label.length === 1 && label !== '⌫' && label !== '↗') maxaiAddKeyPreview(button, () => label);
        return button;
    };
    const maxaiCharKey = (ch, secondary) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'maxai-key';
        button.dataset.char = ch;
        const sub = document.createElement('span');
        sub.className = 'maxai-key-sub';
        sub.textContent = secondary || '';
        const main = document.createElement('span');
        main.className = 'maxai-key-main';
        main.textContent = maxaiShift ? ch.toUpperCase() : ch;
        button.appendChild(sub);
        button.appendChild(main);
        button.dataset.mainEl = '';
        button._mainEl = main;
        let holdTimer = null;
        let longPressed = false;
        let insertedOnPointer = false;
        let pressedLetter = '';
        let pressedLetterEnd = -1;
        const charPreview = maxaiAddKeyPreview(button, () => longPressed && secondary ? secondary : (maxaiShift ? ch.toUpperCase() : ch));
        button.addEventListener('touchstart', maxaiVibrate, { passive: true });
        button.addEventListener('pointerdown', () => {
            maxaiVibrate();
            // v79 realtime: insert the letter at press time, not on
            // release. Final outcome is unchanged for a normal tap:
            // letter only. For a hold, the timer below replaces the
            // press-time letter with the secondary symbol, so the
            // final outcome is still secondary only, never letter
            // plus secondary. Replacement only runs when the cursor
            // is still right after the inserted letter; otherwise
            // (e.g. multi-touch changed the text) it inserts the
            // secondary at the current cursor, as the old code did.
            const letter = maxaiShift ? ch.toUpperCase() : ch;
            maxaiInsertText(letter);
            insertedOnPointer = true;
            pressedLetter = letter;
            pressedLetterEnd = typeof chatInput.selectionStart === 'number' ? chatInput.selectionStart : -1;
            if (!secondary) return;
            longPressed = false;
            holdTimer = setTimeout(() => {
                longPressed = true;
                maxaiVibrate();
                if (charPreview) { charPreview.textContent = secondary; charPreview.classList.add('is-on'); }
                const cur = typeof chatInput.selectionStart === 'number' ? chatInput.selectionStart : -1;
                const val = chatInput.value || '';
                if (pressedLetter && cur === pressedLetterEnd && val.slice(pressedLetterEnd - pressedLetter.length, pressedLetterEnd) === pressedLetter) {
                    maxaiBackspace();
                }
                maxaiInsertText(secondary);
            }, 450);
        });
        const clearHold = () => { if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; } };
        button.addEventListener('pointerup', clearHold);
        button.addEventListener('pointerleave', clearHold);
        button.addEventListener('pointercancel', clearHold);
        button.addEventListener('click', () => {
            if (longPressed || insertedOnPointer) { longPressed = false; insertedOnPointer = false; return; }
            maxaiVibrate();
            maxaiInsertText(maxaiShift ? ch.toUpperCase() : ch);
        });
        return button;
    };
    const maxaiRefreshShift = () => {
        maxaiLetterKeys.forEach(button => {
            const ch = button.dataset.char || '';
            const main = button._mainEl || button.querySelector('.maxai-key-main');
            if (main) main.textContent = maxaiShift ? ch.toUpperCase() : ch;
            else button.textContent = maxaiShift ? ch.toUpperCase() : ch;
        });
        const shiftButton = maxaiKeyboard.querySelector('.is-shift');
        if (shiftButton) {
            shiftButton.classList.toggle('is-shift-active', maxaiShift);
            shiftButton.setAttribute('aria-pressed', String(maxaiShift));
        }
    };
    const maxaiRow = keys => {
        const row = document.createElement('div');
        row.className = 'maxai-key-row';
        keys.forEach(key => row.appendChild(key));
        return row;
    };
    const maxaiSpacer = () => {
        const spacer = document.createElement('span');
        spacer.className = 'maxai-key-spacer';
        spacer.setAttribute('aria-hidden', 'true');
        return spacer;
    };
    const maxaiSuggestWords = ['this','these','those','that','the','they','there','then','than','hello','hi','how','are','you','your','we','what','when','where','why','which','who','will','would','can','could','should','good','great','news','today','world','people','science','society','story','question','answer','please','thanks','yes','no','maybe','about','from','with','for','have','has','had','been','being','also','very','much','more','most','first','new','time','day','week','year','love','like','know','think','feel','want','need','make','take','give','find','show','tell','ask','work','life','future','change','start','learn','read','write','watch','listen','happy','amazing','surprising','interesting','important','possible','different','another','every','everyone','something','anything','everything','nothing','someone','anyone','because','through','between','under','over','after','before','during','while','until','again','still','already','never','always','often','sometimes','usually','really','just','only','even','well','right','true','big','small','long','short','high','low','fast','slow','easy','hard','open','close','stop','go','come','see','look','hear','speak','talk','chat','message','send','type','click','tap','button','screen','phone','mobile','keyboard','emoji','space','backspace','tomorrow','yesterday','morning','night','evening','friend','family','school','home','city','country','india','climate','health','startup','tech','ai','robot','space','art','music','movie','book','food','water','money','market','business','company','team','project','idea','problem','solution','help','hope','dream','peace','power','light','dark','fire','earth','air','sea','sun','moon','star','animal','dog','cat','bird','fish','tree','flower','mountain','river','ocean','beach','forest','winter','summer','spring','autumn','rain','snow','wind','storm'];
    const maxaiEmojiList = ['😀','😃','😄','😁','😆','😅','😂','🤣','😊','😇','🙂','🙃','😉','😌','😍','🥰','😘','😗','😙','😚','😋','😛','😝','😜','🤪','🤨','🧐','🤓','😎','🤩','🥳','😏','😒','😞','😔','😟','😕','🙁','☹️','😣','😖','😫','😩','🥺','😢','😭','😤','😡','😠','🤬','😈','👿','💀','☠️','👻','👽','🤖','😺','😸','😹','😻','😼','😽','🙀','😿','😾','👍','👎','👏','🙌','👐','🤲','🤝','🙏','✌️','🤞','🤟','🤘','👌','👈','👉','👆','👇','☝️','✋','🤚','🖐️','🖖','👋','🤙','💪','🦾','🧠','🫀','👀','👄','💋','❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💔','💕','💖','💘','🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🐔','🐧','🐦','🐤','🐣','🦆','🦅','🦉','🦇','🐺','🐗','🐴','🦄','🐝','🐛','🦋','🐌','🐞','🐜','🦟','🦗','🕷️','🍎','🍐','🍊','🍋','🍌','🍉','🍇','🍓','🫐','🍒','🍑','🥭','🍍','🥥','🥝','🍅','🍆','🥑','🥦','🥬','🥒','🌶️','🫑','🌽','🥕','🫒','🧄','🧅','🥔','🍠','🥐','🥯','🍞','🥖','🥨','🧀','🥚','🍳','🧈','🥞','🧇','🥓','🥩','🍗','🍖','🌭','🍔','🍟','🍕','🥪','🥙','🌮','🌯','🥗','🍝','🍜','🍲','🍛','🍣','🍱','🥟','🦪','🍤','🍙','🍚','🍘','🍥','🥠','🥮','🍢','🍡','🍧','🍨','🍦','🥧','🧁','🍰','🎂','🍮','🍭','🍬','🍫','🍿','🍩','🍪','🌰','🥜','🍯','🥛','🍼','☕','🍵','🧃','🥤','🧋','🍶','🍺','🍻','🥂','🍷','🥃','🍸','🍹','🧉','🍾','⚽','🏀','🏈','⚾','🥎','🎾','🏐','🏉','🥏','🎱','🧩','🎮','🎲','🧸','🎯','🎳','🚗','🚕','🚙','🚌','🚎','🏎️','🚓','🚑','🚒','🚐','🛻','🚚','🚛','🚜','🛵','🏍️','🛺','🚲','🛴','🛹','🛼','🚁','✈️','🚀','🛸','🚢','⛵','🚤','🛥️','🛳️','⛽','🚦','🚧','🗽','🗼','🏰','🏯','🏟️','🎡','🎢','🎠','⛲','⛱️','🏖️','🏝️','🏜️','🌋','⛰️','🏔️','🗻','🏕️','⛺','🏠','🏡','🏘️','🏚️','🏗️','🏭','🏢','🏬','🏣','🏤','🏥','🏦','🏨','🏪','🏫','🏩','💒','🏛️','⛪','🕌','🛕','🕍','🕋','⛩️','🎈','🎉','🎊','🎋','🎍','🎎','🎏','🎐','🧧','🎀','🎁','🎗️','🎟️','🎫','🎖️','🏆','🏅','🥇','🥈','🥉'];
    let maxaiSuggestBar = null;
    const maxaiGetSuggestions = () => {
        const val = chatInput.value || '';
        const cursor = typeof chatInput.selectionStart === 'number' ? chatInput.selectionStart : val.length;
        const before = val.slice(0, cursor);
        const m = before.match(/([A-Za-z]+)$/);
        if (!m) return [];
        const word = m[1].toLowerCase();
        if (word.length < 1) return [];
        // v79 realtime: one pass instead of two filters. Output is
        // identical to the old version, because the old version only
        // ever used the first 2 exact matches and the first 2 by-2
        // matches (the list is sliced to 3 after prepending the word
        // itself). As soon as 2 exact matches are found, no by-2
        // match can ever appear in the final 3, so scanning stops.
        const exact = [];
        const by2 = [];
        const prefix2 = word.length >= 2 ? word.slice(0, 2) : '';
        for (const w of maxaiSuggestWords) {
            if (w === word) continue;
            if (w.startsWith(word)) {
                if (!exact.includes(w)) exact.push(w);
                if (exact.length >= 2) break;
            } else if (prefix2 && w.startsWith(prefix2) && !by2.includes(w)) {
                // Unique only: the word list contains "space" twice,
                // and the old Set() step deduplicated it, so counting
                // raw entries would lose the third suggestion.
                // No early break here: a later exact match still
                // outranks an earlier by-2 match in the old output.
                if (by2.length < 2) by2.push(w);
            }
        }
        return [...new Set([word, ...exact, ...by2])].slice(0, 3);
    };
    const maxaiApplySuggestion = suggestion => {
        const val = chatInput.value || '';
        const cursor = typeof chatInput.selectionStart === 'number' ? chatInput.selectionStart : val.length;
        const before = val.slice(0, cursor);
        const after = val.slice(cursor);
        const replaced = /([A-Za-z]+)$/.test(before) ? before.replace(/([A-Za-z]+)$/, suggestion + ' ') : before + suggestion + ' ';
        chatInput.value = replaced + after;
        const pos = replaced.length;
        try { chatInput.setSelectionRange(pos, pos); } catch (_) {}
        chatInput.dispatchEvent(new Event('input', { bubbles: true }));
    };
    // v70 speed: remember the last suggestion list. Most keystrokes do
    // not change it (spaces, punctuation, same top-3), so rebuilding
    // 4 buttons + 8 listeners on every tap was pure DOM churn.
    let maxaiLastSuggestKey = null;
    let maxaiPasteNoteToken = 0;
    const maxaiUpdateSuggestions = doRelayout => {
        if (!maxaiSuggestBar) return;
        // Never hide the suggestion line, even when nothing is typed:
        // with no word being typed, show default words to tap.
        // Compute the list ONCE (the old code ran the filter twice).
        const found = maxaiGetSuggestions();
        const list = found.length ? found : ['hello', 'hi', 'how'];
        const key = list.join('\u0000');
        if (key !== maxaiLastSuggestKey) {
            maxaiLastSuggestKey = key;
            maxaiSuggestBar.style.display = 'flex';
            maxaiSuggestBar.replaceChildren();
            // v76: paste/copy system. The type box is readonly while
            // the custom keyboard is open (so the native keyboard
            // stays away), which also blocks the system paste menu
            // on the type box itself. So paste gets a real button:
            // tap 📋, allow clipboard once if Chrome asks, and the
            // copied text lands in the type box at the cursor.
            // Copy is the system way: long-press a chat message to
            // select it, then Copy from Android's menu (messages are
            // made explicitly selectable in styles). Keyboard keys
            // keep their hold = secondary symbol, so long-press copy
            // stays blocked ONLY on the keys themselves.
            const pasteBtn = document.createElement('button');
            pasteBtn.type = 'button'; pasteBtn.className = 'maxai-suggest-paste'; pasteBtn.textContent = '📋'; pasteBtn.setAttribute('aria-label', 'Paste from clipboard');
            maxaiAddVibrate(pasteBtn);
            pasteBtn.addEventListener('click', async () => {
                maxaiVibrate();
                const showPasteNote = note => {
                    if (!chatInput) return;
                    const previous = chatInput.placeholder;
                    const token = ++maxaiPasteNoteToken;
                    chatInput.placeholder = note;
                    window.setTimeout(() => { if (token === maxaiPasteNoteToken && chatInput) chatInput.placeholder = previous; }, 2500);
                };
                try {
                    if (!navigator.clipboard || !navigator.clipboard.readText) throw new Error('clipboard unavailable');
                    const text = await navigator.clipboard.readText();
                    if (!text) { showPasteNote('Clipboard is empty'); return; }
                    maxaiInsertText(text);
                } catch (_) {
                    showPasteNote('Paste blocked — allow clipboard, then tap 📋 again');
                }
            });
            maxaiSuggestBar.appendChild(pasteBtn);
            list.forEach(word => {
                const b = document.createElement('button');
                b.type = 'button'; b.className = 'maxai-suggest'; b.textContent = word;
                maxaiAddVibrate(b);
                b.addEventListener('click', () => { maxaiVibrate(); maxaiApplySuggestion(word); });
                maxaiSuggestBar.appendChild(b);
            });
            const eb = document.createElement('button');
            eb.type = 'button'; eb.className = 'maxai-suggest-emoji'; eb.textContent = '😊'; eb.setAttribute('aria-label', 'Open emoji');
            maxaiAddVibrate(eb);
            eb.addEventListener('click', () => { maxaiVibrate(); maxaiMode = 'emoji'; maxaiRenderWithLayout(); });
            maxaiSuggestBar.appendChild(eb);
        }
        if (doRelayout) maxaiRelayout();
    };
    // Step 2: one fixed bottom row, identical in every mode, so Space
    // (slot 4, wide) and Backspace (slot 6) never move. Only the mode
    // label and the two punctuation slots change with the mode.
    // Bottom row, no emoji button anymore: emoji stays only in
    // the suggestion line at the top right, where it was already good.
    // Letters mode: no Backspace here, it lives at row 3 right (below).
    // Numbers/emoji modes: Backspace stays in the bottom row.
    const maxaiBottomRow = (withBackspace) => {
        const modeLabel = maxaiMode === 'letters' ? '?123' : 'ABC';
        const modeAction = () => { maxaiMode = maxaiMode === 'letters' ? 'numbers' : 'letters'; maxaiRenderWithLayout(); };
        const punctA = maxaiMode === 'numbers' ? '?' : ',';
        const punctB = maxaiMode === 'numbers' ? '!' : '.';
        const keys = [
            maxaiMakeKey(modeLabel, modeAction, 'is-mode'),
            maxaiMakeKey(punctA, () => maxaiInsertText(punctA)),
            maxaiMakeKey('Space', () => maxaiInsertText(' '), 'is-space'),
            maxaiMakeKey(punctB, () => maxaiInsertText(punctB)),
        ];
        if (withBackspace) keys.push(maxaiMakeKey('⌫', maxaiBackspace));
        keys.push(maxaiMakeKey('↗', () => { chatForm?.requestSubmit(); }, 'is-send'));
        const row = maxaiRow(keys);
        row.lastChild.setAttribute('aria-label', 'Send question');
        return row;
    };
    let maxaiEmojiGrid = null;
    const maxaiRenderKeyboard = () => {
        maxaiLastSuggestKey = null;
        maxaiKeyboard.replaceChildren();
        maxaiLetterKeys = [];
        // Step 1: suggestion line on top, like a real keyboard.
        maxaiSuggestBar = document.createElement('div');
        maxaiSuggestBar.className = 'maxai-suggest-bar';
        maxaiKeyboard.appendChild(maxaiSuggestBar);
        if (maxaiMode === 'emoji') {
            // Step 3: many emojis, like a real keyboard. Tap inserts
            // and stays in the panel so you can tap several in a row.
            // v70 speed: build the 300+ buttons once and reuse the grid
            // (its handlers only insert text, so they stay valid).
            // The old code rebuilt all of them on every emoji open.
            if (!maxaiEmojiGrid) {
                maxaiEmojiGrid = document.createElement('div');
                maxaiEmojiGrid.className = 'maxai-emoji-panel';
                maxaiEmojiList.forEach(emoji => {
                    const b = document.createElement('button');
                    b.type = 'button'; b.className = 'maxai-emoji-btn'; b.textContent = emoji;
                    maxaiAddVibrate(b);
                    b.addEventListener('click', () => { maxaiVibrate(); maxaiInsertText(emoji); });
                    maxaiEmojiGrid.appendChild(b);
                });
            }
            maxaiKeyboard.appendChild(maxaiEmojiGrid);
            maxaiKeyboard.appendChild(maxaiBottomRow(true));
        } else if (maxaiMode === 'letters') {
            const row1Seconds = { q: '1', w: '2', e: '3', r: '4', t: '5', y: '6', u: '7', i: '8', o: '9', p: '0' };
            maxaiKeyboard.appendChild(maxaiRow('qwertyuiop'.split('').map(ch => { const b = maxaiCharKey(ch, row1Seconds[ch]); maxaiLetterKeys.push(b); return b; })));
            const row2Seconds = { a: '@', s: '#', d: '₹', f: '-', g: '&', h: '-', j: '+', k: '(', l: ')' };
            const row2 = maxaiRow('asdfghjkl'.split('').map(ch => { const b = maxaiCharKey(ch, row2Seconds[ch]); maxaiLetterKeys.push(b); return b; }));
            row2.insertBefore(maxaiSpacer(), row2.firstChild);
            row2.appendChild(maxaiSpacer());
            maxaiKeyboard.appendChild(row2);
            const shiftButton = maxaiMakeKey('⇧', () => { maxaiShift = !maxaiShift; maxaiRefreshShift(); }, 'is-shift is-wide');
            shiftButton.setAttribute('aria-label', 'Shift');
            shiftButton.setAttribute('aria-pressed', String(maxaiShift));
            if (maxaiShift) shiftButton.classList.add('is-shift-active');
            const row3 = maxaiRow([shiftButton]);
            const row3Seconds = { z: '*', x: '"', c: "'", v: ':', b: ';', n: '!', m: '?' };
            'zxcvbnm'.split('').forEach(ch => { const b = maxaiCharKey(ch, row3Seconds[ch]); maxaiLetterKeys.push(b); row3.appendChild(b); });
            // Backspace in its perfect place: right end of row 3,
            // next to 'm', like a real keyboard (and like the screenshot).
            row3.appendChild(maxaiMakeKey('⌫', maxaiBackspace, 'is-wide'));
            maxaiKeyboard.appendChild(row3);
            maxaiKeyboard.appendChild(maxaiBottomRow(false));
        } else {
            maxaiKeyboard.appendChild(maxaiRow('1234567890'.split('').map(ch => maxaiMakeKey(ch, () => maxaiInsertText(ch)))));
            maxaiKeyboard.appendChild(maxaiRow(['@','#','$','%','&','*','-','+','=','/'].map(ch => maxaiMakeKey(ch, () => maxaiInsertText(ch)))));
            maxaiKeyboard.appendChild(maxaiBottomRow(true));
        }
        maxaiUpdateSuggestions(false);
    };
    const maxaiRenderWithLayout = () => { maxaiRenderKeyboard(); maxaiRelayout(); };
    chatInput?.addEventListener('input', () => maxaiUpdateSuggestions(false));
    maxaiRenderKeyboard();
    // Keep the chat input focused without opening the native keyboard:
    // tapping a custom key must not move focus away from the input.
    maxaiKeyboard.addEventListener('mousedown', event => {
        if (event.target.closest('button')) event.preventDefault();
    });
    document.body.appendChild(maxaiKeyboard);
    const maxaiBackdrop = document.createElement('div');
    maxaiBackdrop.className = 'orbit-chat-backdrop';
    maxaiBackdrop.hidden = true;
    maxaiBackdrop.setAttribute('aria-hidden', 'true');
    document.body.appendChild(maxaiBackdrop);
    const maxaiIsNarrow = () => window.innerWidth <= 640;
    const maxaiLayoutPanel = () => {
        if (maxaiKeyboard.hidden || !maxaiIsNarrow()) { chatPanel.style.height = ''; chatPanel.style.top = ''; return; }
        const kbHeight = maxaiKeyboard.offsetHeight;
        // v73 fix: always recalculate. The panel height also depends
        // on window.innerHeight, which changes when browser chrome
        // shows or hides. Layout only runs on open / mode change /
        // resize, never on typing, so recalculating here costs
        // nothing per keystroke; the v70 suggestion and emoji
        // speed wins stay.
        // Gaps like previously: top 12, bottom 12, middle 10,
        // plus side gaps. No extra top strip.
        const available = window.innerHeight - kbHeight - 12 - 12 - 10;
        chatPanel.style.top = '';
        chatPanel.style.height = Math.max(200, available) + 'px';
    };
    const maxaiShowKeyboard = () => {
        if (!maxaiIsNarrow()) return;
        maxaiKeyboard.hidden = false;
        chatPanel.classList.add('keyboard-visible');
        // Read-only stops the native keyboard; custom keys still edit via script.
        chatInput.setAttribute('readonly', '');
        requestAnimationFrame(maxaiLayoutPanel);
        setTimeout(maxaiUpdateCaret, 50);
    };
    const maxaiHideKeyboard = () => {
        maxaiKeyboard.hidden = true;
        chatPanel.classList.remove('keyboard-visible');
        chatPanel.style.height = '';
        chatPanel.style.top = '';
        chatInput.removeAttribute('readonly');
    };
    const maxaiRelayout = () => { if (!maxaiKeyboard.hidden) requestAnimationFrame(maxaiLayoutPanel); };
    window.addEventListener('resize', maxaiRelayout);
    chatInput?.addEventListener('click', () => {
        if (document.body.classList.contains('bot-chat-open')) maxaiShowKeyboard();
    });
    // v74: no fullscreen system anymore. Max Ai opens inside Chrome
    // as a normal card panel, so there is no fullscreen request,
    // no auto re-entry, and no fullscreen-only zoom lock. Pinch /
    // double-tap zoom works normally again, and the panel keeps
    // its gaps: top 12, bottom 12, middle 10, side gaps.
    const setChatOpen = open => {
        if (open) {
            if (document.body.classList.contains('bot-chat-open')) return;
            document.body.classList.add('bot-chat-open');
            // Mobile-only system: on tablet, laptop and desktop the panel
            // keeps its previous behaviour (no backdrop, no scroll lock).
            if (window.innerWidth <= 640) {
                // v74: no fullscreen. Panel opens inside Chrome, with
                // gaps like previously: top 12, bottom 12, middle 10,
                // side gaps. Chrome's bar and the status bar stay visible.
                maxaiBackdrop.hidden = false;
                document.body.style.overflow = 'hidden';
                document.documentElement.style.overflow = 'hidden';
            }
            if (botDockLayer) { botDockLayer.remove(); botDockLayer = null; }
            chatPanel.hidden = false;
            chatSlot.appendChild(orbitBotHost);
            orbitBotHost.classList.add('bot-chat-bot');
            requestAnimationFrame(() => chatPanel.classList.add('is-open'));
            maxaiShowKeyboard();
            window.setTimeout(() => chatInput?.focus(), 220);
        } else {
            if (assistantMicActive) {
                assistantRecognition?.stop();
                setAssistantMic(false);
            }
            chatAbortController?.abort();
            stopChatSpeech();
            maxaiHideKeyboard();
            chatPanel.classList.remove('is-open');
            document.body.classList.remove('bot-chat-open');
            // v74: close just closes the panel. No fullscreen to exit.
            maxaiBackdrop.hidden = true;
            document.body.style.overflow = '';
            document.documentElement.style.overflow = '';
            orbitBotHost.classList.remove('bot-chat-bot');
            if (orbitBotHome?.isConnected && orbitBotAnchor?.isConnected) orbitBotHome.insertBefore(orbitBotHost, orbitBotAnchor.nextSibling);
            // Reset the previous docking marker before recalculating. Without
            // this, updateOrbitAi sees a stale docked state and returns early,
            // leaving the bot detached from the bottom-right dock.
            orbitHero.classList.remove('bot-docked-state', 'ai-returning');
            window.setTimeout(() => {
                chatPanel.hidden = true;
                updateOrbitAi();
            }, 220);
        }
    };
    const toggleChat = () => {
        // Once the bot has moved into the panel, keep it there. The close
        // button is the intentional control for dismissing the panel.
        if (orbitBotHost.classList.contains('bot-chat-bot')) return;
        setChatOpen(true);
    };
    // Capture the click before the 3D renderer handles the canvas event. This
    // keeps the panel toggle reliable while the bot is still in the hero orbit.
    orbitBotHost.addEventListener('click', toggleChat, true);
    // The orbit artwork can sit above the transformed bot in the hit-test
    // stack. Catch clicks on the hero and use the bot's visible screen bounds
    // so clicking the top bot always opens the panel.
    orbitHero.addEventListener('click', event => {
        if (document.body.classList.contains('bot-chat-open')) return;
        const rect = orbitBotHost.getBoundingClientRect();
        const insideBot = event.clientX >= rect.left && event.clientX <= rect.right
            && event.clientY >= rect.top && event.clientY <= rect.bottom;
        if (insideBot) setChatOpen(true);
    }, true);
    closeChat?.addEventListener('click', () => setChatOpen(false));
    chatForm?.addEventListener('submit', async event => {
        event.preventDefault();
        if (chatProcessing) {
            chatAbortController?.abort();
            return;
        }
        if (pollinationsCooldownUntil > performance.now()) return;
        const message = chatInput.value.trim();
        if (!message) return;
        if (assistantMicActive) { assistantRecognition?.stop(); setAssistantMic(false); }
        removeChatWelcome();
        if (!chatSessions[activeSessionIndex]) {
            chatSessions.push({ title: message, createdAt: Date.now(), exchanges: [], article: maxaiActiveArticle });
            activeSessionIndex = chatSessions.length - 1;
        }
        const activeSession = chatSessions[activeSessionIndex];
        chatLog?.replaceChildren();
        const thinkingMessage = addThinkingMessage();
        addChatMessage(message, 'sent');
        chatInput.value = '';
        chatProcessing = true;
        chatAbortController = new AbortController();
        if (chatSend) chatSend.textContent = '×';
        updateChatSendState();
        let pollinationsCountdownTimer = null;
        try {
            const prompt = buildScopedSystemPrompt(message);
            const elapsedSinceLastRequest = lastPollinationsRequestAt > 0
                ? performance.now() - lastPollinationsRequestAt
                : POLLINATIONS_REQUEST_GAP_MS;
            const waitMs = Math.max(0, POLLINATIONS_REQUEST_GAP_MS - elapsedSinceLastRequest);
            if (waitMs > 0) {
                const updateCountdown = () => {
                    const remaining = Math.max(0, POLLINATIONS_REQUEST_GAP_MS - (performance.now() - lastPollinationsRequestAt));
                    const seconds = Math.ceil(remaining / 1000);
                    setThinkingLabel(thinkingMessage, `Waiting ${seconds}s`);
                    if (chatSend) {
                        chatSend.disabled = true;
                        chatSend.classList.add('is-cooldown');
                        chatSend.textContent = `Wait ${seconds}s`;
                    }
                };
                updateCountdown();
                pollinationsCountdownTimer = window.setInterval(updateCountdown, 250);
                await new Promise((resolve, reject) => {
                    const timer = window.setTimeout(resolve, waitMs);
                    const cancelWait = () => {
                        window.clearTimeout(timer);
                        reject(new DOMException('Request cancelled.', 'AbortError'));
                    };
                    chatAbortController.signal.addEventListener('abort', cancelWait, { once: true });
                });
                window.clearInterval(pollinationsCountdownTimer);
                pollinationsCountdownTimer = null;
            }
            if (chatAbortController.signal.aborted) throw new DOMException('Request cancelled.', 'AbortError');
            setThinkingLabel(thinkingMessage, 'Thinking');
            lastPollinationsRequestAt = performance.now();
            const response = await fetch(`https://text.pollinations.ai/${encodeURIComponent(prompt)}`, { signal: chatAbortController.signal });
            if (!response.ok) throw new Error(`Assistant request failed (${response.status})`);
            const answer = (await response.text()).trim() || 'I could not produce a response.';
            // Start the cooldown from the moment the answer is received, so
            // the user sees the result first and the button then counts down
            // the full protection gap before another API request is allowed.
            lastPollinationsRequestAt = performance.now();
            startPollinationsCooldown();
            thinkingMessage.textContent = answer;
            thinkingMessage.classList.remove('is-loading');
            thinkingMessage.removeAttribute('aria-label');
            activeSession.exchanges.push({ user: message, answer });
            activeExchangeIndex = activeSession.exchanges.length - 1;
            saveChatHistory();
            refreshHistoryMenu();
            updateHistoryControls();
            conversationHistory.push({ role: 'user', content: message }, { role: 'assistant', content: answer });
            speakChatMessage(answer, thinkingMessage);
        } catch (error) {
            thinkingMessage.textContent = error.name === 'AbortError'
                ? 'Response stopped.'
                : 'The AI service is temporarily unavailable. Please try again in a moment.';
            thinkingMessage.classList.remove('is-loading');
        } finally {
            if (pollinationsCountdownTimer) window.clearInterval(pollinationsCountdownTimer);
            chatProcessing = false;
            chatAbortController = null;
            refreshPollinationsCooldown();
            if (!pollinationsCooldownTimer) updateChatSendState();
        }
    });
    historyPrev?.addEventListener('click', () => renderExchange(activeExchangeIndex - 1));
    newChatButton?.addEventListener('click', () => {
        maxaiSetActiveArticle(maxaiDetectArticle());
        activeSessionIndex = -1;
        activeExchangeIndex = -1;
        chatLog?.replaceChildren();
        restoreChatWelcome();
        renderSuggestions();
        historyMenu.hidden = true;
        updateHistoryControls();
        chatInput?.focus();
    });
    historyHead?.addEventListener('click', () => {
        refreshHistoryMenu();
        historyMenu.hidden = !historyMenu.hidden;
    });
    historyNext?.addEventListener('click', () => renderExchange(activeExchangeIndex + 1));
    document.addEventListener('click', event => {
        if (!historyMenu.hidden && !historyMenu.contains(event.target) && !historyHead.contains(event.target)) historyMenu.hidden = true;
    });
    refreshHistoryMenu();
    if (chatSessions.length) renderSession(activeSessionIndex);
    updateHistoryControls();
}

const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
}[char]));

const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(window.toastTimer);
    window.toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
};

const getPreferredTheme = () => localStorage.getItem('newsxphere-theme') || 'paper';

const applyTheme = (theme) => {
    const nextTheme = theme === 'dim' ? 'dim' : 'paper';
    root.dataset.theme = nextTheme;
    localStorage.setItem('newsxphere-theme', nextTheme);
    if (themeToggle) {
        themeToggle.setAttribute('aria-label', nextTheme === 'dim' ? 'Switch to paper theme' : 'Switch to dark theme');
        const label = themeToggle.querySelector('.theme-toggle-label');
        if (label) label.textContent = nextTheme === 'dim' ? 'Light' : 'Dark';
    }
    if (themeMeta) themeMeta.content = nextTheme === 'dim' ? '#142322' : '#f4efe6';
};

const updateLiveClock = () => {
    const now = new Date();
    const resolvedZone = 'Asia/Kolkata';
    const locale = navigator.language || 'en-US';
    const dateText = new Intl.DateTimeFormat(locale, {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: resolvedZone
    }).format(now);
    const timeText = new Intl.DateTimeFormat(locale, {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
        timeZone: resolvedZone
    }).format(now);

    if (dateEl) dateEl.textContent = dateText;
    if (timeEl) timeEl.textContent = timeText;
};

const weatherLabelForCode = (code = 0) => {
    if (code === 0) return 'Clear sky';
    if ([1, 2].includes(code)) return 'Partly cloudy';
    if (code === 3) return 'Overcast';
    if ([45, 48].includes(code)) return 'Foggy';
    if ([51, 53, 55].includes(code)) return 'Light drizzle';
    if ([61, 63, 65].includes(code)) return 'Rain';
    if ([71, 73, 75].includes(code)) return 'Snow';
    if ([80, 81, 82].includes(code)) return 'Showers';
    if ([95, 96, 99].includes(code)) return 'Thunderstorm';
    return 'Stable';
};

// hourly.time strings ("2026-08-22T14:00") are naive local time for the WEATHER
// LOCATION, not the browser. Passing them to `new Date(...)` makes JS reinterpret
// them in the browser's own timezone, silently shifting the hour label. Parse the
// hour directly out of the string instead.
const formatHour = (value) => {
    if (typeof value !== 'string' || value.length < 13) return '';
    const hour = Number(value.slice(11, 13));
    if (!Number.isFinite(hour)) return '';
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour} ${period}`;
};

// daily.time strings are date-only ("2026-08-22"). `new Date("2026-08-22")` parses
// as UTC midnight, which can land on the PREVIOUS calendar day once formatted in a
// negative-UTC-offset timezone. Build the Date from local y/m/d components instead
// so the weekday can't shift.
const formatDay = (value) => {
    if (typeof value !== 'string') return '';
    const [year, month, day] = value.split('-').map(Number);
    if (!year || !month || !day) return '';
    return new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(new Date(year, month - 1, day));
};

const renderWeatherChart = (container, hourly, mode = 'temperature', startIndex = 0) => {
    if (!container) return;
    const temps = hourly?.temperature_2m || [];
    const precip = hourly?.precipitation_probability || [];
    const wind = hourly?.wind_speed_10m || hourly?.windspeed_10m || [];
    const times = hourly?.time || [];
    const source = mode === 'precipitation' ? precip : mode === 'wind' ? wind : temps;
    const rawSlice = source.slice(startIndex, startIndex + 8);
    // Some locations/models return null (not 0) for a given hour/variable when
    // that data genuinely isn't available -- treat those as gaps, not zeros.
    const validEntries = rawSlice
        .map((value, index) => ({ value: Number(value), timeValue: times[startIndex + index] }))
        .filter(entry => Number.isFinite(entry.value));

    if (!validEntries.length) {
        container.innerHTML = `<p style="grid-column:1 / -1;margin:0;padding:8px 4px;color:var(--muted);font:11px 'DM Mono',monospace;text-align:center;">No ${mode} data available for this location right now.</p>`;
        return;
    }

    const points = validEntries.map(entry => entry.value);
    const min = Math.min(...points);
    const max = Math.max(...points);
    const range = Math.max(max - min, 1);
    const suffix = mode === 'precipitation' ? '%' : mode === 'wind' ? ' km/h' : '°';
    container.innerHTML = validEntries.map(({ value, timeValue }) => {
        const pct = 18 + ((value - min) / range) * 64;
        const label = timeValue ? formatHour(timeValue) : '';
        return `<div class="weather-chart-point"><span style="bottom:${pct}%">${Math.round(value)}${suffix}</span><i></i><small>${label}</small></div>`;
    }).join('');
};

const renderWeatherForecast = (container, daily) => {
    if (!container) return;
    const times = daily?.time || [];
    const maxes = daily?.temperature_2m_max || [];
    const mins = daily?.temperature_2m_min || [];
    const codes = daily?.weather_code || daily?.weathercode || [];
    const items = times.slice(0, 6);
    container.innerHTML = items.map((time, index) => `
        <button type="button" class="weather-forecast-pill ${index === selectedWeatherDay ? 'is-active' : ''}" data-weather-day="${index}">
            <span>${index === 0 ? 'Today' : formatDay(time)}</span>
            <b>${weatherIconForCode(codes[index] ?? 0)}</b>
            <small>${Math.round(maxes[index] ?? 0)}° ${Math.round(mins[index] ?? 0)}°</small>
        </button>
    `).join('');
};

const weatherIconForCode = (code = 0) => {
    if (code === 0) return '☀';
    if ([1, 2].includes(code)) return '⛅';
    if (code === 3) return '☁';
    if ([45, 48].includes(code)) return '🌫';
    if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return '🌧';
    if ([71, 73, 75].includes(code)) return '❄';
    if ([95, 96, 99].includes(code)) return '⛈';
    return '●';
};

const syncWeatherTabs = () => {
    weatherTabs.forEach(tab => {
        tab.classList.toggle('is-active', tab.dataset.weatherTab === activeWeatherMode);
    });
};

const setWeatherMode = (mode) => {
    activeWeatherMode = mode;
    syncWeatherTabs();
    [desktopWeatherPopover, mobileWeatherPopover].forEach(panel => {
        if (!panel) return;
        panel.classList.toggle('is-precipitation', activeWeatherMode === 'precipitation');
        panel.classList.toggle('is-wind', activeWeatherMode === 'wind');
    });
    if (!weatherSnapshot) return;
    renderWeatherChart(desktopWeatherPopoverChart, weatherSnapshot.hourly, activeWeatherMode, weatherSnapshot.currentHourIndex || 0);
    renderWeatherChart(mobileWeatherPopoverChart, weatherSnapshot.hourly, activeWeatherMode, weatherSnapshot.currentHourIndex || 0);
};

const setSelectedWeatherDay = (dayIndex = 0) => {
    selectedWeatherDay = dayIndex;
    const panels = [
        [desktopWeatherPopoverForecast, desktopWeatherPopoverHi, desktopWeatherPopoverLo, desktopWeatherPopoverDay, desktopWeatherPopoverMeta],
        [mobileWeatherPopoverForecast, mobileWeatherPopoverHi, mobileWeatherPopoverLo, mobileWeatherPopoverDay, mobileWeatherPopoverMeta]
    ];
    if (!weatherSnapshot?.daily) return;
    const { daily } = weatherSnapshot;
    const times = daily.time || [];
    const maxes = daily.temperature_2m_max || [];
    const mins = daily.temperature_2m_min || [];
    const codes = daily.weather_code || daily.weathercode || [];
    const idx = Math.max(0, Math.min(dayIndex, times.length - 1));
    const label = idx === 0 ? 'Today' : formatDay(times[idx]);
    const hi = Number.isFinite(maxes[idx]) ? `H ${Math.round(maxes[idx])}°` : 'H --°';
    const lo = Number.isFinite(mins[idx]) ? `L ${Math.round(mins[idx])}°` : 'L --°';
    const condition = weatherLabelForCode(codes[idx] ?? 0);

    [desktopWeatherPopoverHi, mobileWeatherPopoverHi].forEach(el => { if (el) el.textContent = hi; });
    [desktopWeatherPopoverLo, mobileWeatherPopoverLo].forEach(el => { if (el) el.textContent = lo; });
    [desktopWeatherPopoverDay, mobileWeatherPopoverDay].forEach(el => { if (el) el.textContent = label; });
    [desktopWeatherPopoverMeta, mobileWeatherPopoverMeta].forEach(el => { if (el) el.textContent = condition; });

    panels.forEach(([forecastEl]) => {
        if (!forecastEl) return;
        forecastEl.querySelectorAll('.weather-forecast-pill').forEach((btn, index) => {
            btn.classList.toggle('is-active', index === idx);
        });
    });
};

/* ---------------------------------------------------------------------
 * Location + weather fetching -- entirely free, keyless services:
 *   Weather: Open-Meteo (free, unlimited for non-commercial use, no key).
 *   Location: chained IP-geolocation fallbacks, all free and keyless:
 *     1. ipapi.co   -- free tier (soft cap around 30k req/month).
 *     2. geojs.io   -- free, no published rate cap.
 *     3. ipwho.is   -- free, no key, extra resilience if both above fail.
 *     4. Fixed default location as an absolute last resort.
 * Every failure is logged to the console so it's easy to diagnose which
 * service (if any) is having trouble.
 * ------------------------------------------------------------------- */

const DEFAULT_WEATHER_LOCATION = { latitude: 51.5072, longitude: -0.1276, label: 'London, UK' };

const fetchWithTimeout = async (url, options = {}, timeoutMs = 6000) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        return await fetch(url, { ...options, signal: controller.signal });
    } finally {
        clearTimeout(timer);
    }
};

// IP-based location only -- no browser geolocation prompt, no paid/keyed services.
const resolveWeatherLocation = async () => {
    try {
        const res = await fetchWithTimeout('https://ipapi.co/json/', { cache: 'no-store' }, 5000);
        if (!res.ok) throw new Error(`ipapi.co responded ${res.status}`);
        const data = await res.json();
        const lat = Number(data.latitude);
        const lon = Number(data.longitude);
        if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw new Error('ipapi.co returned invalid coordinates');
        return { latitude: lat, longitude: lon, label: [data.city, data.region || data.country_name].filter(Boolean).join(', ') };
    } catch (ipapiError) {
        console.warn('[weather] ipapi.co lookup failed, trying geojs.io instead:', ipapiError);
        try {
            const res = await fetchWithTimeout('https://get.geojs.io/v1/ip/geo.json', { cache: 'no-store' }, 5000);
            if (!res.ok) throw new Error(`geojs.io responded ${res.status}`);
            const data = await res.json();
            const lat = Number(data.latitude);
            const lon = Number(data.longitude);
            if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw new Error('geojs.io returned invalid coordinates');
            return { latitude: lat, longitude: lon, label: [data.city, data.region || data.country || ''].filter(Boolean).join(', ') };
        } catch (geojsError) {
            console.warn('[weather] geojs.io lookup failed too, trying ipwho.is instead:', geojsError);
            try {
                const res = await fetchWithTimeout('https://ipwho.is/', { cache: 'no-store' }, 5000);
                if (!res.ok) throw new Error(`ipwho.is responded ${res.status}`);
                const data = await res.json();
                if (data.success === false) throw new Error(data.message || 'ipwho.is lookup unsuccessful');
                const lat = Number(data.latitude);
                const lon = Number(data.longitude);
                if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw new Error('ipwho.is returned invalid coordinates');
                return { latitude: lat, longitude: lon, label: [data.city, data.region || data.country || ''].filter(Boolean).join(', ') };
            } catch (ipwhoError) {
                console.warn('[weather] ipwho.is lookup failed too, using default location:', ipwhoError);
                return DEFAULT_WEATHER_LOCATION;
            }
        }
    }
};

const updateHeaderWeather = async () => {
    if (!desktopWeather && !mobileWeather) return;

    try {
        const { latitude: lat, longitude: lon, label } = await resolveWeatherLocation();

        const weatherRes = await fetchWithTimeout(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m,precipitation_probability,wind_speed_10m,relative_humidity_2m&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max,wind_speed_10m_max&timezone=auto&windspeed_unit=kmh&precipitation_unit=mm`,
            { cache: 'no-store' },
            8000
        );
        if (!weatherRes.ok) throw new Error(`Weather lookup failed: ${weatherRes.status}`);
        const weather = await weatherRes.json();
        const temp = weather?.current_weather?.temperature;
        const code = weather?.current_weather?.weather_code ?? weather?.current_weather?.weathercode;
        const daily = weather?.daily || {};
        const hourly = weather?.hourly || {};

        // Open-Meteo's hourly arrays always start at local midnight, NOT the current
        // hour. Reading index [0] (as before) silently pulled midnight's humidity/
        // wind/rain numbers while the temperature came from current_weather (which
        // IS live) -- producing mismatched values like "Light drizzle, Rain 0%".
        //
        // current_weather.time and hourly.time are both naive local-time strings
        // from the SAME response (timezone=auto), e.g. "2026-08-22T14:32" and
        // "2026-08-22T14:00". Match them with plain string slicing only -- never
        // run either through `new Date(...)`, because a bare "YYYY-MM-DDTHH:mm"
        // string with no timezone offset gets parsed in the BROWSER's local
        // timezone, not the weather location's. That mismatch is what was
        // shifting the chart's start hour.
        const currentWeatherTime = weather?.current_weather?.time || '';
        const hourlyTimes = hourly.time || [];
        const currentHourKey = currentWeatherTime.slice(0, 13); // "YYYY-MM-DDTHH"
        let currentHourIndex = hourlyTimes.findIndex(t => t.slice(0, 13) === currentHourKey);
        if (currentHourIndex === -1) currentHourIndex = 0;

        const tempText = Number.isFinite(temp) ? `${Math.round(temp)}°` : '--°';
        const iconText = weatherIconForCode(code);
        const place = label || 'Current location';
        const condition = weatherLabelForCode(code);
        const hi = Number.isFinite(daily.temperature_2m_max?.[0]) ? `H ${Math.round(daily.temperature_2m_max[0])}°` : 'H --°';
        const lo = Number.isFinite(daily.temperature_2m_min?.[0]) ? `L ${Math.round(daily.temperature_2m_min[0])}°` : 'L --°';
        const dayLabel = (() => {
            const t = daily.time?.[0];
            if (!t) return 'Today';
            const [y, m, d] = t.split('-').map(Number);
            if (!y || !m || !d) return 'Today';
            return new Intl.DateTimeFormat(undefined, { weekday: 'long' }).format(new Date(y, m - 1, d));
        })();
        const humidity = hourly.relative_humidity_2m?.[currentHourIndex];
        const wind = weather?.current_weather?.windspeed ?? (hourly.wind_speed_10m?.[currentHourIndex] ?? hourly.windspeed_10m?.[currentHourIndex]);
        const rain = hourly.precipitation_probability?.[currentHourIndex];
        weatherSnapshot = { tempText, iconText, place, condition, hi, lo, dayLabel, humidity, wind, rain, hourly, daily, currentHourIndex };

        [desktopWeatherTemp, mobileWeatherTemp].forEach(el => {
            if (el) el.textContent = tempText;
        });
        [desktopWeatherIcon, mobileWeatherIcon].forEach(el => {
            if (el) el.textContent = iconText;
        });
        if (desktopWeather) desktopWeather.title = place;
        if (mobileWeather) mobileWeather.title = place;

        [
            [desktopWeatherPopoverIcon, desktopWeatherPopoverTemp, desktopWeatherPopoverPlace, desktopWeatherPopoverMeta, desktopWeatherPopoverHi, desktopWeatherPopoverLo, desktopWeatherPopoverDay, desktopWeatherPopoverHumidity, desktopWeatherPopoverWind, desktopWeatherPopoverRain, desktopWeatherPopoverChart, desktopWeatherPopoverForecast],
            [mobileWeatherPopoverIcon, mobileWeatherPopoverTemp, mobileWeatherPopoverPlace, mobileWeatherPopoverMeta, mobileWeatherPopoverHi, mobileWeatherPopoverLo, mobileWeatherPopoverDay, mobileWeatherPopoverHumidity, mobileWeatherPopoverWind, mobileWeatherPopoverRain, mobileWeatherPopoverChart, mobileWeatherPopoverForecast]
        ].forEach(([iconEl, tempEl, placeEl, metaEl, hiEl, loEl, dayEl, humidityEl, windEl, rainEl, chartEl, forecastEl]) => {
            if (iconEl) iconEl.textContent = iconText;
            if (tempEl) tempEl.textContent = tempText;
            if (placeEl) placeEl.textContent = place;
            if (metaEl) metaEl.textContent = condition;
            if (hiEl) hiEl.textContent = hi;
            if (loEl) loEl.textContent = lo;
            if (dayEl) dayEl.textContent = dayLabel;
            if (humidityEl) humidityEl.textContent = `Humidity ${Number.isFinite(humidity) ? `${Math.round(humidity)}%` : '--%'}`;
            if (windEl) windEl.textContent = `Wind ${Number.isFinite(wind) ? `${Math.round(wind)} km/h` : '-- km/h'}`;
            if (rainEl) rainEl.textContent = `Rain ${Number.isFinite(rain) ? `${Math.round(rain)}%` : '--%'}`;
            renderWeatherChart(chartEl, hourly, activeWeatherMode, currentHourIndex);
            renderWeatherForecast(forecastEl, daily);
        });
        syncWeatherTabs();
        setSelectedWeatherDay(selectedWeatherDay);
    } catch (error) {
        console.error('[weather] Unable to load live weather data:', error);
        [desktopWeatherTemp, mobileWeatherTemp].forEach(el => {
            if (el) el.textContent = '--°';
        });
        [desktopWeatherIcon, mobileWeatherIcon].forEach(el => {
            if (el) el.textContent = '☀';
        });
        if (desktopWeather) desktopWeather.title = 'Weather unavailable';
        if (mobileWeather) mobileWeather.title = 'Weather unavailable';
    }
};

const closeWeatherPopovers = () => {
    [desktopWeatherPopover, mobileWeatherPopover].forEach(panel => {
        if (panel) panel.hidden = true;
    });
};

const openWeatherPopover = (source) => {
    const desktopPanel = desktopWeatherPopover;
    const mobilePanel = mobileWeatherPopover;
    const isMobile = window.matchMedia('(max-width: 900px)').matches;
    const panel = isMobile ? mobilePanel : desktopPanel;
    if (!panel) return;
    const isOpen = !panel.hidden;
    closeWeatherPopovers();
    panel.hidden = isOpen;
    if (!isOpen && weatherSnapshot) {
        const [iconEl, tempEl, placeEl, metaEl, hiEl, loEl, dayEl] = isMobile
            ? [mobileWeatherPopoverIcon, mobileWeatherPopoverTemp, mobileWeatherPopoverPlace, mobileWeatherPopoverMeta, mobileWeatherPopoverHi, mobileWeatherPopoverLo, mobileWeatherPopoverDay]
            : [desktopWeatherPopoverIcon, desktopWeatherPopoverTemp, desktopWeatherPopoverPlace, desktopWeatherPopoverMeta, desktopWeatherPopoverHi, desktopWeatherPopoverLo, desktopWeatherPopoverDay];
        if (iconEl) iconEl.textContent = weatherSnapshot.iconText;
        if (tempEl) tempEl.textContent = weatherSnapshot.tempText;
        if (placeEl) placeEl.textContent = weatherSnapshot.place;
        if (metaEl) metaEl.textContent = weatherSnapshot.condition;
        if (hiEl) hiEl.textContent = weatherSnapshot.hi;
        if (loEl) loEl.textContent = weatherSnapshot.lo;
        if (dayEl) dayEl.textContent = weatherSnapshot.dayLabel;
    }
    source?.setAttribute('aria-expanded', String(!isOpen));
};

const getCurrentArticleId = () => body.dataset.articleId || document.querySelector('meta[name="newsxphere-article-id"]')?.content || '';

const keywordsOf = (article) => Array.isArray(article.keywords) ? article.keywords : (article.keywords ? [String(article.keywords)] : []);
const articleSearchText = (article) => [
    article.title,
    article.excerpt,
    article.category,
    article.section,
    article.author,
    ...keywordsOf(article)
].join(' ').toLowerCase();

const formatDate = (dateValue) => {
    if (!dateValue) return '';
    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    }).format(new Date(dateValue));
};

const cleanCardText = (value) => String(value || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/\s+/g, ' ').trim();
const weakArticleTitle = (article) => {
    const title = cleanCardText(article.title);
    const slug = String(article.slug || article.id || '').toLowerCase();
    return !title || title.toLowerCase() === slug || title.replace(/[^a-z0-9]+/gi, '-').toLowerCase() === slug;
};
const pageCardSummary = (doc) => {
    const candidates = [
        doc.querySelector('.post-dek'),
        doc.querySelector('.post-copy p.hook'),
        doc.querySelector('.post-copy p'),
        doc.querySelector('main article p'),
        doc.querySelector('article p')
    ];
    return cleanCardText(candidates.find(node => cleanCardText(node?.textContent).length > 24)?.textContent || '');
};
const hydrateArticleCardData = async (items) => {
    const result = [...items];
    let cursor = 0;
    const worker = async () => {
        while (cursor < result.length) {
            const index = cursor++;
            const article = result[index];
            const hasSummary = cleanCardText(article.excerpt || article.description || article.dek || article.summary).length > 24;
            if ((!weakArticleTitle(article) && hasSummary) || !String(article.url || '').startsWith('/')) {
                if (!hasSummary) article.excerpt = `Read the full ${String(article.category || 'news').toLowerCase()} signal from NewsXphere.`;
                continue;
            }
            try {
                const response = await fetch(article.url, { cache: 'no-store' });
                if (response.ok) {
                    const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
                    const pageTitle = cleanCardText(doc.querySelector('.post-title')?.textContent || doc.querySelector('h1')?.textContent);
                    const pageSummary = pageCardSummary(doc);
                    if (weakArticleTitle(article) && pageTitle) article.title = pageTitle;
                    if (!hasSummary) article.excerpt = pageSummary || `Read the full ${String(article.category || 'news').toLowerCase()} signal from NewsXphere.`;
                }
            } catch {}
            if (!cleanCardText(article.excerpt || article.description || article.dek || article.summary)) article.excerpt = `Read the full ${String(article.category || 'news').toLowerCase()} signal from NewsXphere.`;
        }
    };
    await Promise.all(Array.from({ length: Math.min(8, result.length) }, worker));
    return result;
};
const articleCardExcerpt = (article) => cleanCardText(article.excerpt || article.description || article.dek || article.summary) || `Read the full ${String(article.category || 'news').toLowerCase()} signal from NewsXphere.`;

const searchTokens = value => String(value || '').toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}\s-]/gu, ' ').split(/\s+/).filter(token => token.length > 1);
const searchWords = value => [...new Set(searchTokens(value).flatMap(token => token.split('-')).filter(Boolean))];
const editDistance = (left, right) => {
    const a = String(left || ''), b = String(right || '');
    if (a === b) return 0;
    let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
    for (let row = 1; row <= a.length; row += 1) {
        const current = [row];
        for (let column = 1; column <= b.length; column += 1) current[column] = Math.min(current[column - 1] + 1, previous[column] + 1, previous[column - 1] + (a[row - 1] === b[column - 1] ? 0 : 1));
        previous = current;
    }
    return previous[b.length];
};
// Private, on-device fuzzy matching handles typos and imperfect wording.
const fuzzyTokenMatch = (queryToken, candidateWords) => {
    let best = 0;
    candidateWords.forEach(word => {
        if (word === queryToken) best = Math.max(best, 1);
        else if (word.includes(queryToken) || queryToken.includes(word)) best = Math.max(best, 0.86);
        else if (queryToken.length >= 3 && word.length >= 3 && editDistance(queryToken, word) <= (queryToken.length >= 5 ? 2 : 1)) best = Math.max(best, 0.68);
    });
    return { matched: best > 0, strength: best };
};
// Private, on-device intent classifier used to improve natural-language search.
const intentFeatures = {
    World: ['world', 'iran', 'war', 'oil', 'maritime', 'security', 'global', 'geopolitics', 'hormuz', 'tanker'],
    Startups: ['startup', 'founder', 'funding', 'venture', 'vc', 'valuation', 'company', 'business'],
    Tech: ['tech', 'technology', 'ai', 'artificial', 'software', 'iphone', 'cloud', 'model', 'robot', 'app'],
    Culture: ['culture', 'design', 'film', 'music', 'city', 'architecture', 'community'],
    Job: ['job', 'jobs', 'career', 'hiring', 'work', 'salary', 'employment']
};
const inferSearchIntent = query => {
    const tokens = searchTokens(query);
    return Object.entries(intentFeatures).map(([category, words]) => ({
        category,
        score: tokens.reduce((sum, token) => sum + (words.some(word => word === token || word.includes(token) || token.includes(word)) ? 1 : 0), 0)
    })).filter(item => item.score > 0).sort((a, b) => b.score - a.score);
};
const articleSearchScore = (article, query) => {
    const q = String(query || '').trim().toLowerCase();
    const tokens = searchTokens(q);
    if (!q || !tokens.length) return 0;
    const title = cleanCardText(article.title).toLowerCase();
    const text = articleSearchText(article).toLowerCase();
    const slug = String(article.slug || article.id || '').toLowerCase();
    const titleWords = searchWords(title);
    const textWords = searchWords(text);
    const slugWords = searchWords(slug);
    const intent = inferSearchIntent(q).find(item => item.category === article.category);
    let score = title === q ? 1000 : title.includes(q) ? 280 : 0;
    if (slug === q || slug.includes(q.replace(/\s+/g, '-'))) score += 220;
    for (const token of tokens) {
        if (title.includes(token)) score += 75;
        if (text.includes(token)) score += 24;
        if (slug.includes(token)) score += 35;
        score += fuzzyTokenMatch(token, titleWords).strength * 58;
        score += fuzzyTokenMatch(token, textWords).strength * 18;
        score += fuzzyTokenMatch(token, slugWords).strength * 28;
    }
    if (intent) score += intent.score * 55;
    const compact = tokens.join(' ');
    const phraseWords = title.split(/\s+/);
    for (let i = 0; i < phraseWords.length - 1; i += 1) if (`${phraseWords[i]} ${phraseWords[i + 1]}`.includes(compact)) score += 90;
    return score / Math.max(1, tokens.length);
};
const rankArticles = (query, items = articles) => { const tokens = searchTokens(query); return [...items].map(article => { const title = cleanCardText(article.title).toLowerCase(); const text = articleSearchText(article).toLowerCase(); const slug = String(article.slug || article.id || '').toLowerCase(); const phrase = title.includes(String(query || '').trim().toLowerCase()) || slug.includes(String(query || '').trim().toLowerCase().replace(/\s+/g, '-')); const candidateWords = searchWords(`${title} ${text} ${slug}`); const matched = tokens.filter(token => fuzzyTokenMatch(token, candidateWords).matched).length; return { article, score: articleSearchScore(article, query), valid: phrase || matched >= Math.max(1, Math.ceil(tokens.length * 0.5)) }; }).filter(item => item.valid && item.score > 0).sort((a, b) => b.score - a.score || Date.parse(b.article.updatedAt || b.article.publishedAt || '') - Date.parse(a.article.updatedAt || a.article.publishedAt || '')).map(item => item.article); };
const encodeSearchQuery = value => encodeURIComponent(String(value || '').trim()).replace(/%20/g, '+');
const getRecentSearches = () => { try { const items = JSON.parse(localStorage.getItem(recentSearchesKey) || '[]'); return Array.isArray(items) ? items.filter(Boolean).slice(0, 5) : []; } catch { return []; } };
const rememberSearch = query => { const normalized = String(query || '').trim().replace(/\s+/g, ' '); if (!normalized) return; const next = [normalized, ...getRecentSearches().filter(item => item.toLowerCase() !== normalized.toLowerCase())].slice(0, 5); localStorage.setItem(recentSearchesKey, JSON.stringify(next)); };
const submitSearch = value => { const query = String(value || '').trim(); if (!query) return showToast('Type something to search'); rememberSearch(query); window.location.href = `/results?search_query=${encodeSearchQuery(query)}`; };

const articleCardTemplate = (article, index = 0) => `
    <article class="story-card ${index === 0 ? 'card-dark' : ''}" data-topic="${escapeHtml(article.category)}" data-search="${escapeHtml(articleSearchText(article))}">
        <a class="story-card-link" href="${escapeHtml(article.url)}" aria-label="Read ${escapeHtml(article.title)}">
            <div class="card-visual image-card">
                <img src="${escapeHtml(article.image)}" alt="${escapeHtml(article.imageAlt || article.title)}" loading="${index === 0 ? 'eager' : 'lazy'}" decoding="async" fetchpriority="${index === 0 ? 'high' : 'low'}">
                <span>${escapeHtml(article.label || article.category)}</span>
                <b>↗</b>
            </div>
            <div class="card-body">
                <p class="card-topic">
                    ${escapeHtml(article.category)} <i>·</i>
                    ${escapeHtml(article.readTime || 'Quick read')}
                </p>
                <h3>${escapeHtml(article.title)}</h3>
                <p>${escapeHtml(articleCardExcerpt(article))}</p>
            </div>
        </a>
        <div class="card-footer">
            <span>${escapeHtml(article.author)} · ${escapeHtml(formatDate(article.publishedAt))}</span>
            <button class="save-button" aria-label="Save story: ${escapeHtml(article.title)}" data-save="${escapeHtml(article.id)}" type="button">♡</button>
        </div>
    </article>
`;

const jobPlane = `<svg class="nx-plane" viewBox="0 0 26 16" aria-hidden="true"><g class="nx-trail"><path d="M0 5H-6M1 9H-8M-1 12H-4"/></g><path d="M4 10 2 2h3l4.5 8"/><path class="nx-plane-body" d="M3.5 10H20c2.8 0 4.6 1.1 4.6 2.2S22.8 14.4 20 14.4H7c-1.9 0-3.1-1.6-3.5-4.4z"/><path d="M16.8 14.4 12.6 17h-3l2.4-2.8"/><path d="M9 12.4h10.5" stroke-dasharray=".01 2.2"/></svg>`;
const jobCardTemplate = job => `<article class="nx-job${job.featured ? ' nx-job--feature' : ''}" data-tint="${escapeHtml(job.tint || 'sage')}" style="--job-img:url('${escapeHtml(job.image || '')}')"><span class="nx-job__bgimg" aria-hidden="true"></span><header class="nx-job__top"><span class="nx-job__logo" aria-hidden="true">${escapeHtml(job.logo || job.company?.[0] || 'J')}</span><div class="nx-job__who"><span class="nx-job__co"><span class="nx-job__company">${escapeHtml(job.company)}</span><svg class="nx-job__verified" viewBox="0 0 24 24" role="img" aria-label="Verified employer"><path d="M12 2.5l2.4 1.7 2.9-.1 1 2.7 2.4 1.7-.9 2.8.9 2.8-2.4 1.7-1 2.7-2.9-.1L12 21.5l-2.4-1.7-2.9.1-1-2.7-2.4-1.7.9-2.8.9 2.8 2.4 1.7 1 2.7 2.9-.1z"/><path d="M8.5 12.2l2.5 2.5 4.5-4.9" class="tick"/></svg></span><span class="nx-job__time">${escapeHtml(job.posted || '')}</span></div><span class="nx-job__badge" data-badge="${job.urgent ? 'urgent' : String(job.badge || 'Hiring').toLowerCase()}">${escapeHtml(job.badge || 'Hiring')}</span></header><h3 class="nx-job__title"><a href="${escapeHtml(job.applyUrl || '#')}">${escapeHtml(job.title)}</a></h3><p class="nx-job__pitch">${escapeHtml(job.summary || '')}</p><div class="nx-job__tags">${(job.skills || []).slice(0, 3).map(skill => `<span>${escapeHtml(skill)}</span>`).join('')}</div><dl class="nx-job__facts"><div><dt>Location</dt><dd>${escapeHtml(job.location)}${job.mode ? `<em>${escapeHtml(job.mode)}</em>` : ''}</dd></div><div><dt><span class="nx-long">Experience</span><span class="nx-short">Exp.</span></dt><dd>${escapeHtml(job.experience)}</dd></div><div><dt>Job type</dt><dd>${escapeHtml(job.type)}</dd></div></dl><footer class="nx-job__foot"><div class="nx-job__offer"><span class="nx-job__pay">${escapeHtml(job.salary)} <small>${escapeHtml(job.unit || '')}</small></span><span class="nx-job__deadline"${job.urgent ? ' data-urgent="true"' : ''}>${escapeHtml(job.deadline || '')}</span></div><div class="nx-job__acts"><button class="nx-job__send" type="button" aria-pressed="false" aria-label="Save ${escapeHtml(job.title)}" title="Save this job" data-job-save="${escapeHtml(job.id)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="nx-heart" d="M12 20.3s-7.3-4.4-9.7-8.9C.9 8 2.3 4.7 5.6 4.2a5 5 0 0 1 6.4 2 5 5 0 0 1 6.4-2c3.3.5 4.7 3.8 3.3 7.2-2.4 4.5-9.7 8.9-9.7 8.9z"/></svg></button><a class="nx-job__apply" href="${escapeHtml(job.applyUrl || '#')}" target="_blank" rel="noopener" aria-label="Apply for ${escapeHtml(job.title)} at ${escapeHtml(job.company)}">Apply <i>${jobPlane}</i></a></div></footer></article>`;
const jobById = id => jobs.find(job => job.id === id);
const cardForArticle = (article, index = 0) => {
    if (article.category === 'Jobs') { const job = jobById(article.id); if (job) return jobCardTemplate(job); }
    return articleCardTemplate(article, index);
};
// Job cards ALWAYS show in pairs of two (one .nx-jobstack = 2 cards, never 1).
// Pairing is global across Show more chunks and filters: if a chunk ends with
// an unpaired job, its mate is pulled forward from the next job in the list
// (and skipped when its own turn comes), so no single job card ever renders.
// If the filtered list has no mate left, one is borrowed from jobdata.
const jobPairStack = pair => `<section class="nx-jobstack" aria-label="Jobs">${pair.map(jobCardTemplate).join('')}</section>`;
// Job-card collapse fix (28 Dec, Monu screenshot): jobs.css sets
// `contain: size` on .nx-jobstack and styles.css then forces
// `height: var(--nx-job-pair-height, auto); min-height: 0`, so whenever the
// measured height variable is missing or stale (first paint, hydration
// re-render, stacks added by Show more) the pair squeezes into thin lines
// and its content spills over the Show more button. The stack must size
// from its own content: no size containment, no forced height, each card
// keeps its minimum height, and Show more always sits below with a gap.
const jobStackFixStyle = document.createElement('style');
jobStackFixStyle.textContent =
    '#story-grid>.nx-jobstack,#related-story-grid>.nx-jobstack{contain:none;height:auto;min-height:calc(var(--nx-job-min,182px)*2 + var(--nx-gap,14px));grid-template-rows:minmax(var(--nx-job-min,182px),1fr) minmax(var(--nx-job-min,182px),1fr)}'
    + '#story-grid>.nx-jobstack>.nx-job,#related-story-grid>.nx-jobstack>.nx-job{min-height:var(--nx-job-min,182px)}'
    + '.nx-show-more-wrap{margin-top:18px;clear:both;position:relative;z-index:1}'
    // jobs.css compact footer sizing is scoped to #story-grid only; mirror
    // it for the related grid so article-page job cards match homepage size.
    + '#related-story-grid>.nx-jobstack .nx-job__pay{font-size:14px}'
    + '#related-story-grid>.nx-jobstack .nx-job__pay small{font-size:10px}'
    + '#related-story-grid>.nx-jobstack .nx-job__deadline{font-size:10px}'
    + '#related-story-grid>.nx-jobstack .nx-job__send{width:30px;height:30px}'
    + '#related-story-grid>.nx-jobstack .nx-job__apply{height:30px;padding-left:13px;font-size:12px}'
    + '#related-story-grid>.nx-jobstack .nx-job__apply i{width:21px;height:21px}'
    + '#related-story-grid>.nx-jobstack .nx-job__pitch{font-size:11.5px;line-height:1.4}'
    + '#related-story-grid>.nx-jobstack .nx-job__tags{gap:6px}'
    + '#related-story-grid>.nx-jobstack .nx-job__tags span{padding:4px 7px;font-size:10px}';
document.head.appendChild(jobStackFixStyle);
let pulledJobIds = new Set(); // mates pulled forward into an earlier chunk
let shownJobIds = new Set();  // every job card already on screen
const findJobMate = pending => {
    for (let i = storyShown; i < storyItems.length; i += 1) {
        const article = storyItems[i];
        if (article.category !== 'Jobs' || pulledJobIds.has(article.id) || shownJobIds.has(article.id)) continue;
        const mate = jobById(article.id);
        if (mate && mate.id !== pending.id) { pulledJobIds.add(mate.id); return mate; }
    }
    const spare = jobs.find(job => job.id !== pending.id && !shownJobIds.has(job.id));
    if (spare) return spare;
    return jobs.find(job => job.id !== pending.id) || null; // last resort: repeat a job rather than show one alone
};
const cardsWithJobPairs = items => {
    const cards = []; let pendingJob = null; let pendingAt = -1;
    items.forEach((article, index) => {
        const job = article.category === 'Jobs' ? jobById(article.id) : null;
        if (!job) { cards.push(articleCardTemplate(article, index)); return; }
        shownJobIds.add(job.id);
        if (pendingJob) { cards[pendingAt] = jobPairStack([pendingJob, job]); pendingJob = null; pendingAt = -1; }
        else { pendingJob = job; pendingAt = cards.length; cards.push(''); }
    });
    if (pendingJob) {
        const mate = findJobMate(pendingJob);
        if (mate) shownJobIds.add(mate.id);
        cards[pendingAt] = mate ? jobPairStack([pendingJob, mate]) : jobPairStack([pendingJob, pendingJob]);
    }
    return cards;
};
// Job spacing (Monu, 28 Dec): never many jobs together on the homepage.
// The feed is reordered before chunking so job cards appear one pair at a
// time with a gap of 2-3 article cards between pairs: 3 articles, job
// pair, 3 articles, job pair... Order within articles and within jobs is
// preserved (newest first). Because the whole list is interleaved up
// front, the spacing holds across Show more 6-chunks and filter resets.
// Jobs-only lists (Jobs filter) have no articles to gap with, so they
// stay as consecutive pairs. If a search leaves too few articles for a
// 2-card gap, articles are spread as evenly as possible instead of
// clustering all the jobs at the end. Nothing is dropped or duplicated.
const interleaveJobPairs = items => {
    const isJob = article => article.category === 'Jobs' && jobById(article.id);
    const jobItems = items.filter(isJob);
    const articleItems = items.filter(article => !isJob(article));
    if (!jobItems.length || !articleItems.length) return items;
    const pairs = Math.ceil(jobItems.length / 2);
    const baseGap = Math.min(3, Math.floor(articleItems.length / pairs));
    let extra = baseGap >= 3 ? 0 : articleItems.length - baseGap * pairs;
    const out = [];
    let a = 0; let j = 0;
    for (let pair = 0; pair < pairs; pair += 1) {
        let gap = baseGap;
        if (extra > 0 && gap < 3) { gap += 1; extra -= 1; }
        while (gap > 0 && a < articleItems.length) { out.push(articleItems[a]); a += 1; gap -= 1; }
        for (let n = 0; n < 2 && j < jobItems.length; n += 1) { out.push(jobItems[j]); j += 1; }
    }
    while (a < articleItems.length) { out.push(articleItems[a]); a += 1; }
    while (j < jobItems.length) { out.push(jobItems[j]); j += 1; }
    return out;
};
const syncJobStackHeight = () => {
    // No measured-height variable any more (see collapse fix above): the
    // stack sizes from its content and grid stretch matches the row.
    // Just clear any stale inline height left by an older cached script,
    // on every stack — not only the first.
    document.querySelectorAll('#story-grid .nx-jobstack, #related-story-grid .nx-jobstack').forEach(stack => {
        stack.style.removeProperty('--nx-job-pair-height');
        stack.style.removeProperty('height');
    });
};
let jobStackResizeTimer;
const scheduleJobStackHeight = () => { clearTimeout(jobStackResizeTimer); jobStackResizeTimer = setTimeout(() => requestAnimationFrame(syncJobStackHeight), 80); };
window.addEventListener('resize', scheduleJobStackHeight, { passive: true });
window.addEventListener('orientationchange', scheduleJobStackHeight, { passive: true });
window.addEventListener('load', scheduleJobStackHeight, { once: true });
const syncJobSaveButtons = () => document.querySelectorAll('[data-job-save]').forEach(button => { const key = `newsxphere-job-${button.dataset.jobSave}`; const sync = () => { const saved = localStorage.getItem(key) === 'true'; button.setAttribute('aria-pressed', String(saved)); }; sync(); if (button.dataset.bound === 'true') return; button.dataset.bound = 'true'; button.addEventListener('click', event => { event.preventDefault(); const nextSaved = localStorage.getItem(key) !== 'true'; localStorage.setItem(key, String(nextSaved)); if (nextSaved) localStorage.setItem(savedTimeKey(`job-${button.dataset.jobSave}`), String(Date.now())); else localStorage.removeItem(savedTimeKey(`job-${button.dataset.jobSave}`)); updateSaved(); button.classList.remove('is-pop'); void button.offsetWidth; button.classList.add('is-pop'); const acts = button.parentNode; acts.setAttribute('data-tip', nextSaved ? 'Saved' : 'Removed'); clearTimeout(acts._jobTip); acts._jobTip = setTimeout(() => acts.removeAttribute('data-tip'), 1300); sync(); }); });
const loadJobs = async () => { try { const response = await fetch(jobDataUrl, { cache: 'no-store' }); if (!response.ok) throw Error('Jobs unavailable'); const data = await response.json(); jobs = Array.isArray(data) ? data : data.jobs || []; } catch { jobs = []; } };

const setCount = (count) => {
    const label = `${count} ${count === 1 ? 'story' : 'stories'}`;
    const status = document.querySelector('#result-status');
    const countEl = document.querySelector('#search-result-count');
    if (status) status.textContent = label;
    if (countEl) countEl.textContent = label;
};

const getFilteredArticles = (value = search ? search.value : '') => {
    const query = (value || '').trim();
    const active = document.querySelector('.topic.active')?.dataset.topic || 'All';
    const matches = query ? new Set(rankArticles(query, articles).map(article => article.id)) : null;
    return articles.filter(article => {
        const matchTopic = active === 'All' || article.category === active;
        const matchSearch = !query || matches.has(article.id);
        return matchTopic && matchSearch;
    });
};

/* Homepage pagination (Monu, 28 Dec): only 6 articles load at first so the
   page stays fast; the liquid-glass Show more button below the grid loads
   6 more per click from the already-fetched data, no reload. Search/topic
   filter resets to 6; background hydration preserves how many are shown.
   Job cards keep their pair stacks inside each chunk. */
const STORY_PAGE_SIZE = 6;
let storyItems = [];
let storyShown = 0;
let showMoreWrap = null;
let liquidGlassStyleInjected = false;
const createShowMoreButton = (onClick) => {
    if (!liquidGlassStyleInjected) {
    liquidGlassStyleInjected = true;
    const style = document.createElement('style');
    style.textContent = ".nx-show-more-wrap{display:flex;justify-content:center;padding:26px 0 6px}.nx-show-more{position:relative;width:210px;height:64px;border:0;background:transparent;cursor:pointer;font:inherit;padding:0;color:#0a4f47;filter:drop-shadow(0 14px 28px rgba(20,40,45,.22)) drop-shadow(0 2px 6px rgba(20,40,45,.14))}.nx-show-more .nx-blob-glass{position:absolute;inset:0;clip-path:path('M34 8 H112 C128 8 132 18 144 15 C154 12.5 158 4 176 2 A30 30 0 0 1 176 62 C158 60 154 51.5 144 49 C132 46 128 56 112 56 H34 A24 24 0 0 0 34 8 Z');background:linear-gradient(135deg,rgba(255,255,255,.30) 0%,rgba(255,255,255,.05) 42%,rgba(255,255,255,.15) 100%),rgba(255,255,255,.12);-webkit-backdrop-filter:blur(18px) saturate(1.8) brightness(1.08);backdrop-filter:blur(18px) saturate(1.8) brightness(1.08)}.nx-show-more .nx-blob-svg{position:absolute;inset:0;width:210px;height:64px;pointer-events:none}.nx-show-more .nx-blob-label{position:absolute;left:0;top:0;width:132px;height:64px;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:600;letter-spacing:.02em;white-space:nowrap;text-shadow:0 1px 0 rgba(255,255,255,.6)}.nx-show-more .nx-blob-arrow{position:absolute;left:146px;top:2px;width:60px;height:60px;display:flex;align-items:center;justify-content:center}.nx-show-more .nx-blob-arrow svg{width:20px;height:13px;display:block;animation:nx-cue-bounce 1.8s ease-in-out infinite}.nx-show-more:hover .nx-blob-glass{background:linear-gradient(135deg,rgba(255,255,255,.40) 0%,rgba(255,255,255,.09) 42%,rgba(255,255,255,.22) 100%),rgba(255,255,255,.18)}.nx-show-more:focus-visible{outline:3px solid #c65a3a;outline-offset:4px;border-radius:999px}.nx-show-more .nx-stop-a{stop-color:#fff;stop-opacity:.42}.nx-show-more .nx-stop-b{stop-color:#fff;stop-opacity:.05}.nx-show-more .nx-stop-c{stop-color:#fff;stop-opacity:.20}.nx-show-more .nx-rim-a{stop-color:#fff;stop-opacity:.95}.nx-show-more .nx-rim-b{stop-color:#fff;stop-opacity:.28}.nx-show-more .nx-rim-c{stop-color:#fff;stop-opacity:.65}html[data-theme=\"dim\"] .nx-show-more,html[data-theme=\"dark\"] .nx-show-more{color:#fff8ec;filter:drop-shadow(0 14px 28px rgba(0,0,0,.5))}html[data-theme=\"dim\"] .nx-show-more .nx-blob-glass,html[data-theme=\"dark\"] .nx-show-more .nx-blob-glass{background:linear-gradient(135deg,rgba(255,255,255,.14) 0%,rgba(255,255,255,.02) 42%,rgba(255,255,255,.07) 100%),rgba(7,30,32,.60);-webkit-backdrop-filter:blur(18px) saturate(1.5) brightness(.92);backdrop-filter:blur(18px) saturate(1.5) brightness(.92)}html[data-theme=\"dim\"] .nx-show-more .nx-blob-label,html[data-theme=\"dark\"] .nx-show-more .nx-blob-label{text-shadow:0 1px 3px rgba(0,0,0,.65)}html[data-theme=\"dim\"] .nx-show-more .nx-stop-a,html[data-theme=\"dark\"] .nx-show-more .nx-stop-a{stop-opacity:.18}html[data-theme=\"dim\"] .nx-show-more .nx-rim-a,html[data-theme=\"dark\"] .nx-show-more .nx-rim-a{stop-opacity:.6}@media (prefers-reduced-motion: reduce){.nx-show-more .nx-blob-arrow svg{animation:none}}"
      + ".nx-lg-wrap{display:flex;justify-content:center;padding:20px 0 6px}"
      + ".nx-lg{position:relative;width:236px;height:80px;border:0;padding:0;background:transparent;cursor:pointer;font:inherit;color:#2b2f36;-webkit-tap-highlight-color:transparent;touch-action:manipulation}"
      + ".nx-lg canvas{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}"
      + ".nx-lg .nx-lg-label{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}"
      + ".nx-lg .nx-lg-label text{fill:#2b2f36}"
      + ".nx-lg .nx-lg-label .nx-lg-arrow{stroke:#2b2f36;animation:nx-lg-down 1.5s linear infinite}"
      + "@keyframes nx-lg-down{0%{transform:translateY(-18px);opacity:0}50%{opacity:1}100%{transform:translateY(18px);opacity:0}}"
      + ".nx-lg:focus-visible{outline:3px solid #c65a3a;outline-offset:4px;border-radius:999px}"
      + "html[data-theme=\"dim\"] .nx-lg,html[data-theme=\"dark\"] .nx-lg{color:#fff8ec}"
      + "html[data-theme=\"dim\"] .nx-lg .nx-lg-label text,html[data-theme=\"dark\"] .nx-lg .nx-lg-label text{fill:#fff8ec}"
      + "html[data-theme=\"dim\"] .nx-lg .nx-lg-label .nx-lg-arrow,html[data-theme=\"dark\"] .nx-lg .nx-lg-label .nx-lg-arrow{stroke:#fff8ec}"
      + "@media (prefers-reduced-motion: reduce){.nx-lg .nx-lg-label .nx-lg-arrow{animation:none}}";
    document.head.appendChild(style);
    }
    const wrap = document.createElement('div');
    wrap.className = 'nx-show-more-wrap nx-lg-wrap';
    wrap.innerHTML = "<button class=\"nx-lg\" type=\"button\" aria-label=\"Show more\">"
      + "<canvas aria-hidden=\"true\"></canvas>"
      + "<svg class=\"nx-lg-label\" viewBox=\"0 0 550 185\" aria-hidden=\"true\"><g class=\"nx-lg-g\" style=\"transform-origin:275px 95px\">"
      + "<path class=\"nx-lg-arrow\" d=\"M127 89L141 103L155 89\" fill=\"none\" stroke-width=\"3.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"
      + "<path class=\"nx-lg-arrow\" style=\"animation-delay:-.75s\" d=\"M127 89L141 103L155 89\" fill=\"none\" stroke-width=\"3.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"
      + "<text x=\"341\" y=\"95\" text-anchor=\"middle\" dominant-baseline=\"central\" font-size=\"36\" textLength=\"200\" lengthAdjust=\"spacingAndGlyphs\" font-weight=\"600\">Show More</text>"
      + "</g></svg></button>";
    const btn = wrap.querySelector('button');
    btn.addEventListener('click', onClick);
    initLiquidGlass(btn, wrap, onClick);
    return wrap;
};
const ensureShowMoreButton = () => {
    if (showMoreWrap || !storyGrid) return showMoreWrap;
    showMoreWrap = createShowMoreButton(() => appendStories(STORY_PAGE_SIZE));
    storyGrid.after(showMoreWrap);
    return showMoreWrap;
};
/* Monu's WebGL liquid-glass button (28 Dec): SDF outline + refraction shader,
   press squeeze/ripple, hover light. Outside the glass is fully transparent
   so the site background shows through (no studio backdrop/grid). Animates
   only while visible; falls back to the SVG blob button without WebGL2. */
const initLiquidGlass = (btn, wrap, onClick = () => appendStories(STORY_PAGE_SIZE)) => {
    const canvas = btn.querySelector('canvas');
    let gl = null;
    try { gl = canvas.getContext('webgl2', { antialias: false, alpha: true }); } catch (e) { gl = null; }
    if (!gl) {
        wrap.className = 'nx-show-more-wrap';
        wrap.innerHTML = "<button class=\"nx-show-more\" type=\"button\"><span class=\"nx-blob-glass\"></span><svg class=\"nx-blob-svg\" viewBox=\"0 0 210 64\" aria-hidden=\"true\"><defs><linearGradient id=\"nxBlobFill\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop class=\"nx-stop-a\" offset=\"0\"/><stop class=\"nx-stop-b\" offset=\".45\"/><stop class=\"nx-stop-c\" offset=\"1\"/></linearGradient><linearGradient id=\"nxBlobRim\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop class=\"nx-rim-a\" offset=\"0\"/><stop class=\"nx-rim-b\" offset=\".55\"/><stop class=\"nx-rim-c\" offset=\"1\"/></linearGradient><radialGradient id=\"nxBlobSpec\" cx=\".28\" cy=\".08\" r=\".75\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\".75\"/><stop offset=\".45\" stop-color=\"#fff\" stop-opacity=\".16\"/><stop offset=\"1\" stop-color=\"#fff\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"nxBlobRefl\" cx=\".82\" cy=\"1\" r=\".7\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\".38\"/><stop offset=\"1\" stop-color=\"#fff\" stop-opacity=\"0\"/></radialGradient><clipPath id=\"nxBlobClip\"><path d=\"M34 8 H112 C128 8 132 18 144 15 C154 12.5 158 4 176 2 A30 30 0 0 1 176 62 C158 60 154 51.5 144 49 C132 46 128 56 112 56 H34 A24 24 0 0 0 34 8 Z\"/></clipPath></defs><path d=\"M34 8 H112 C128 8 132 18 144 15 C154 12.5 158 4 176 2 A30 30 0 0 1 176 62 C158 60 154 51.5 144 49 C132 46 128 56 112 56 H34 A24 24 0 0 0 34 8 Z\" fill=\"url(#nxBlobFill)\"/><g clip-path=\"url(#nxBlobClip)\"><rect x=\"0\" y=\"0\" width=\"210\" height=\"64\" fill=\"url(#nxBlobSpec)\"/><rect x=\"0\" y=\"0\" width=\"210\" height=\"64\" fill=\"url(#nxBlobRefl)\"/><ellipse cx=\"70\" cy=\"10\" rx=\"62\" ry=\"9\" fill=\"#fff\" opacity=\".34\"/><ellipse cx=\"178\" cy=\"9\" rx=\"24\" ry=\"7\" fill=\"#fff\" opacity=\".30\"/><path d=\"M34 8 H112 C128 8 132 18 144 15 C154 12.5 158 4 176 2 A30 30 0 0 1 176 62 C158 60 154 51.5 144 49 C132 46 128 56 112 56 H34 A24 24 0 0 0 34 8 Z\" fill=\"none\" stroke=\"rgba(120,200,255,.35)\" stroke-width=\"2.4\" transform=\"translate(-1.1,0)\"/><path d=\"M34 8 H112 C128 8 132 18 144 15 C154 12.5 158 4 176 2 A30 30 0 0 1 176 62 C158 60 154 51.5 144 49 C132 46 128 56 112 56 H34 A24 24 0 0 0 34 8 Z\" fill=\"none\" stroke=\"rgba(255,170,140,.30)\" stroke-width=\"2.4\" transform=\"translate(1.1,0)\"/></g><path d=\"M34 8 H112 C128 8 132 18 144 15 C154 12.5 158 4 176 2 A30 30 0 0 1 176 62 C158 60 154 51.5 144 49 C132 46 128 56 112 56 H34 A24 24 0 0 0 34 8 Z\" fill=\"none\" stroke=\"url(#nxBlobRim)\" stroke-width=\"1.2\"/></svg><span class=\"nx-blob-label\">Show more</span><span class=\"nx-blob-arrow\"><svg viewBox=\"0 0 24 16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 4l9 8 9-8\"/></svg></span></button>";
        wrap.querySelector('button').addEventListener('click', onClick);
        return;
    }
    const start = [141,33.5];
    const segs = [
     [164,33.5,184,43,196,53],[201,57.5,205,60,211,60],[220,60,226,52,234,45],[243,37,254,33.5,272,33.5],
     [319,33.5,365,33.5,412,33.5],[448,33.5,471,58,471,94.5],[471,131,448,155.5,412,155.5],[365,155.5,319,155.5,272,155.5],
     [252,155.5,242,150,232,141],[224,134,219,130,211,130],[204,130,200,133,195,138],[182,149,164,156.5,141,156.5],
     [107,156.5,79,129,79,95],[79,61,107,33.5,141,33.5]];
    const pts = []; let p0 = start;
    for (const [a,b,c,d,e,f] of segs) {
      for (let i=1;i<=10;i++) { const t=i/10, u=1-t;
        pts.push([u*u*u*p0[0]+3*u*u*t*a+3*u*t*t*c+t*t*t*e, u*u*u*p0[1]+3*u*u*t*b+3*u*t*t*d+t*t*t*f]); }
      p0=[e,f];
    }
    const W=550, H=185, field=new Float32Array(W*H);
    for (let j=0;j<H;j++) for (let i=0;i<W;i++) {
      const x=i+.5, y=j+.5; let best=1e9, inside=false;
      for (let k=0,m=pts.length-1;k<pts.length;m=k++) {
        const ax=pts[m][0], ay=pts[m][1], bx=pts[k][0], by=pts[k][1], dx=bx-ax, dy=by-ay;
        let t=((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1); t=t<0?0:t>1?1:t;
        const ex=x-ax-t*dx, ey=y-ay-t*dy, q=ex*ex+ey*ey;
        if (q<best) best=q;
        if ((ay>y)!==(by>y) && x<ax+dx*(y-ay)/dy) inside=!inside;
      }
      field[j*W+i]=(inside?-1:1)*Math.sqrt(best);
    }
    const vs = "#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}";
    const fs = `#version 300 es
precision highp float;
uniform sampler2D sdf; uniform vec2 res, mouse, hit;
uniform float hover, press, age, dim;
out vec4 o;
const vec2 S=vec2(550.,185.);
float D(vec2 p){ vec2 q=clamp(p,vec2(1),S-1.); return texture(sdf,q/S).r+length(p-q); }
vec3 bg(vec2 p,float soft){
  float x=clamp(p.x/550.,0.,1.), y=smoothstep(0.,1.,p.y/185.);
  vec3 top = x<.5 ? mix(vec3(238,240,238),vec3(252,250,244),x*2.) : mix(vec3(252,250,244),vec3(214,226,220),x*2.-1.);
  vec3 bot = x<.5 ? mix(vec3(226,232,226),vec3(232,230,220),x*2.) : mix(vec3(232,230,220),vec3(168,190,182),x*2.-1.);
  vec3 c=mix(top,bot,y)/255.;
  vec3 dk=mix(vec3(.05,.13,.13),vec3(.10,.22,.21),y);
  return mix(c,dk,dim);
}
void main(){
  vec2 uv=gl_FragCoord.xy/res; vec2 sp=vec2(uv.x,1.-uv.y)*S;
  vec2 mid=vec2(275,95);
  vec2 p=mid+(sp-mid)*vec2(1.-.025*press,1.+.055*press);
  float d=D(p), aa=S.x/res.x;
  vec2 e=vec2(2.2,0);
  vec2 n=normalize(vec2(D(p+e.xy)-D(p-e.xy),D(p+e.yx)-D(p-e.yx))+1e-5);
  float depth=max(-d,0.), t=clamp(depth/26.,0.,1.), bend=pow(1.-t,2.6);
  float r=length(sp-hit), wave=sin((r-age*230.)*.11)*exp(-pow((r-age*230.)/22.,2.))*exp(-age*2.2);
  vec2 rp=p-n*bend*30.+(mid-p)*.018+normalize(sp-hit+1e-4)*wave*9.;
  float soft=mix(.2,2.4,smoothstep(0.,.8,t));
  vec2 ca=n*bend*1.8;
  vec3 g=vec3(bg(rp-ca,soft).r,bg(rp,soft).g,bg(rp+ca,soft).b);
  g=mix(g,mix(vec3(.97,.97,.95),vec3(.16,.30,.29),dim),.10+.07*(1.-p.y/185.)+.04*hover);
  float top=max(dot(n,normalize(vec2(-.35,-1.))),0.);
  float low=max(dot(n,normalize(vec2(.25,1.))),0.);
  float side=abs(n.x);
  g+=vec3(.22)*pow(top,2.)*exp(-depth/7.);
  g+=vec3(.30,.27,.23)*pow(low,2.)*exp(-depth/8.);
  g*=1.-.16*side*side*exp(-depth/6.);
  g*=1.-.07*exp(-pow((depth-9.)/6.,2.));
  float rim=exp(-pow((depth-.9)/.75,2.));
  float lit=.28+.72*pow(top,3.)+.95*pow(low,2.)+.45*pow(max(dot(n,normalize(vec2(1,.35))),0.),4.);
  vec3 rimCol=mix(vec3(1),vec3(1.,.93,.84),low*.7);
  g=mix(g,rimCol,clamp(rim*lit,0.,1.));
  float ends=max(smoothstep(405.,425.,p.x),1.-smoothstep(92.,120.,p.x));
  float inner=exp(-pow((depth-6.5)/.6,2.))*ends;
  g=mix(g,vec3(1),inner*(.22+.3*top+.2*low));
  g*=1.-.09*exp(-pow((depth-8.)/1.,2.))*ends;
  vec2 m=sp-mouse;
  g+=hover*(.13*exp(-dot(m,m)/1800.)+.5*rim*exp(-dot(m,m)/3500.));
  g+=wave*.12;
  g*=1.-.06*press;
  float insideA=1.-smoothstep(-aa*.6,aa*.6,d);
  float sh=D(p-vec2(0,7));
  float shadowA=(.16*exp(-max(sh,0.)/9.)+.10*exp(-max(d,0.)/1.6))*step(0.,d);
  float a=max(insideA*mix(.80,.90,dim),shadowA*(1.-insideA));
  vec3 col=mix(vec3(0.),g,insideA);
  o=vec4(col*a,a);
}`;
    const prog = gl.createProgram();
    for (const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]) {
      const s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s);
      if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return; }
      gl.attachShader(prog,s);
    }
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.R16F,W,H,0,gl.RED,gl.FLOAT,field);
    for (const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
    const U = n => gl.getUniformLocation(prog,n);
    const u = {res:U('res'),mouse:U('mouse'),hover:U('hover'),press:U('press'),age:U('age'),hit:U('hit'),dim:U('dim')};
    let mouse=[140,60], target=[140,60], over=0, hover=0, down=0, press=0, vel=0, hit=[275,95], hitAt=-1e9;
    const toImg = e => { const r=canvas.getBoundingClientRect();
      return [(e.clientX-r.left)/r.width*550, (e.clientY-r.top)/r.height*185]; };
    btn.addEventListener('pointermove', e => { target=toImg(e); over=1; });
    btn.addEventListener('pointerleave', () => { over=0; down=0; });
    btn.addEventListener('pointerdown', e => { down=1; target=toImg(e); over=1; });
    addEventListener('pointerup', () => down=0);
    addEventListener('pointercancel', () => down=0);
    btn.addEventListener('click', e => { hit = e.detail ? toImg(e) : [275,95]; hitAt = performance.now(); });
    btn.addEventListener('keydown', e => { if (e.key===' '||e.key==='Enter') down=1; });
    btn.addEventListener('keyup', () => down=0);
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const label = btn.querySelector('.nx-lg-g');
    let raf = 0, visible = false;
    const frame = (now=0) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dpr=Math.min(devicePixelRatio||1,2);
      const w=Math.round(canvas.clientWidth*dpr), h=Math.round(canvas.clientHeight*dpr);
      if (w && (canvas.width!==w||canvas.height!==h)) { canvas.width=w; canvas.height=h; }
      mouse=mouse.map((v,i)=>v+(target[i]-v)*.18);
      hover+=(over-hover)*.1;
      vel=(vel+(down-press)*.22)*.72; press+=vel;
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform2f(u.res,canvas.width,canvas.height);
      gl.uniform2f(u.mouse,mouse[0],mouse[1]); gl.uniform2f(u.hit,hit[0],hit[1]);
      gl.uniform1f(u.hover,hover); gl.uniform1f(u.press,calm?down*.4:press);
      gl.uniform1f(u.age,calm?9:Math.min((now-hitAt)/1000,9));
      const th=document.documentElement.dataset.theme;
      gl.uniform1f(u.dim,(th==='dim'||th==='dark')?1:0);
      gl.drawArrays(gl.TRIANGLES,0,3);
      const q=calm?down*.4:press;
      label.style.transform=`scale(${1/(1-.025*q)},${1/(1+.055*q)})`;
      if (!calm) raf=requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf && visible) raf=requestAnimationFrame(frame); };
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (visible) kick(); else if (raf) { cancelAnimationFrame(raf); raf=0; }
    }, { rootMargin: '80px' }).observe(btn);
    document.addEventListener('visibilitychange', kick);
    btn.addEventListener('pointerdown', kick);
    btn.addEventListener('click', kick);
};
const syncShowMoreButton = () => {
    const wrap = ensureShowMoreButton();
    if (!wrap) return;
    const remaining = storyItems.slice(storyShown).filter(article => !pulledJobIds.has(article.id)).length;
    wrap.hidden = remaining <= 0;
    wrap.querySelector('button').setAttribute('aria-label', `Show more articles, ${remaining} remaining`);
};
const appendStories = (count) => {
    const next = [];
    while (next.length < count && storyShown < storyItems.length) {
        const article = storyItems[storyShown];
        storyShown += 1;
        if (!pulledJobIds.has(article.id)) next.push(article); // already shown as a pair mate
    }
    if (next.length) {
        // Job cards always in pairs of two — across chunks, filters and search alike.
        storyGrid.insertAdjacentHTML('beforeend', cardsWithJobPairs(next).join(''));
        syncSaveButtons();
        syncJobSaveButtons();
        scheduleJobStackHeight();
    }
    syncShowMoreButton();
};
const renderStoryGrid = (items, preserveShown = false) => {
    if (!storyGrid) return;
    storyGrid.dataset.ready = 'true';
    const target = preserveShown ? Math.max(STORY_PAGE_SIZE, storyShown) : STORY_PAGE_SIZE;
    storyItems = interleaveJobPairs(items);
    storyShown = 0;
    pulledJobIds = new Set();
    shownJobIds = new Set();
    storyGrid.innerHTML = '';
    appendStories(target);
};

/* Related cards at the bottom of article pages (Monu, 28 Dec): same
   category/topic first (existing score), first 6 shown, liquid-glass
   Show More below loads 6 more related per click. Job cards in the
   related list always render in pairs of two, across chunks. */
const RELATED_PAGE_SIZE = 6;
let relatedItems = [];
let relatedShown = 0;
let relatedPulledJobIds = new Set();
let relatedShownJobIds = new Set();
let relatedShowMoreWrap = null;
const findRelatedJobMate = pending => {
    for (let i = relatedShown; i < relatedItems.length; i += 1) {
        const article = relatedItems[i];
        if (article.category !== 'Jobs' || relatedPulledJobIds.has(article.id) || relatedShownJobIds.has(article.id)) continue;
        const mate = jobById(article.id);
        if (mate && mate.id !== pending.id) { relatedPulledJobIds.add(mate.id); return mate; }
    }
    const spare = jobs.find(job => job.id !== pending.id && !relatedShownJobIds.has(job.id));
    if (spare) return spare;
    return jobs.find(job => job.id !== pending.id) || null;
};
const relatedCardsWithJobPairs = items => {
    const cards = []; let pendingJob = null; let pendingAt = -1;
    items.forEach((article, index) => {
        const job = article.category === 'Jobs' ? jobById(article.id) : null;
        if (!job) { cards.push(articleCardTemplate(article, index)); return; }
        relatedShownJobIds.add(job.id);
        if (pendingJob) { cards[pendingAt] = jobPairStack([pendingJob, job]); pendingJob = null; pendingAt = -1; }
        else { pendingJob = job; pendingAt = cards.length; cards.push(''); }
    });
    if (pendingJob) {
        const mate = findRelatedJobMate(pendingJob);
        if (mate) relatedShownJobIds.add(mate.id);
        cards[pendingAt] = mate ? jobPairStack([pendingJob, mate]) : jobPairStack([pendingJob, pendingJob]);
    }
    return cards;
};
const syncRelatedShowMoreButton = () => {
    if (!relatedShowMoreWrap) return;
    const remaining = relatedItems.slice(relatedShown).filter(article => !relatedPulledJobIds.has(article.id)).length;
    relatedShowMoreWrap.hidden = remaining <= 0;
    relatedShowMoreWrap.querySelector('button').setAttribute('aria-label', `Show more related articles, ${remaining} remaining`);
};
const appendRelated = (count) => {
    const next = [];
    while (next.length < count && relatedShown < relatedItems.length) {
        const article = relatedItems[relatedShown];
        relatedShown += 1;
        if (!relatedPulledJobIds.has(article.id)) next.push(article);
    }
    if (next.length) {
        relatedGrid.insertAdjacentHTML('beforeend', relatedCardsWithJobPairs(next).join(''));
        syncSaveButtons();
        syncJobSaveButtons();
        scheduleJobStackHeight();
    }
    syncRelatedShowMoreButton();
};
const renderRelatedArticles = () => {
    if (!relatedGrid) return;
    const currentId = getCurrentArticleId();
    const current = articles.find(article => article.id === currentId);
    const classOf = (a) => { const m = `${a.slug || ''} ${a.title || ''}`.toLowerCase().match(/class[- ](4|5|6|7|8|9|10|11|12)\b/); return m ? m[1] : ''; };
    const wordsOf = (a) => new Set(`${a.title || ''} ${keywordsOf(a).join(' ')}`.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 3));
    const currentWords = current ? wordsOf(current) : new Set();
    const currentClass = current ? classOf(current) : '';
    const score = (a) => {
        let n = 0;
        if (current && a.category === current.category) n += 10;
        if (currentClass && classOf(a) === currentClass) n += 8;
        wordsOf(a).forEach(w => { if (currentWords.has(w)) n += 1; });
        return n;
    };
    relatedItems = articles
        .filter(article => article.id !== currentId)
        .map(article => ({ article, s: score(article) }))
        .sort((x, y) => y.s - x.s)
        .map(x => x.article);
    relatedItems = interleaveJobPairs(relatedItems);
    relatedShown = 0;
    relatedPulledJobIds = new Set();
    relatedShownJobIds = new Set();
    relatedGrid.innerHTML = '';
    if (!relatedItems.length) {
        relatedGrid.innerHTML = '<p class="empty-state">More published NewsXphere articles will appear here automatically.</p>';
        if (relatedShowMoreWrap) relatedShowMoreWrap.hidden = true;
        return;
    }
    appendRelated(RELATED_PAGE_SIZE);
    if (!relatedShowMoreWrap) {
        try {
            relatedShowMoreWrap = createShowMoreButton(() => appendRelated(RELATED_PAGE_SIZE));
            relatedGrid.after(relatedShowMoreWrap);
            syncRelatedShowMoreButton();
        } catch (error) { console.error(error); relatedShowMoreWrap = null; }
    }
};

const savedTimeKey = key => `newsxphere-save-at-${key}`;
const getSavedAt = key => Number(localStorage.getItem(savedTimeKey(key)) || 0);
const formatSavedAt = value => value ? new Intl.DateTimeFormat(navigator.language || 'en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : 'recently';
const getSavedArticles = () => articles.filter(article => localStorage.getItem(`newsxphere-save-${article.id}`) === 'true').map(item => ({ type: 'story', item, savedAt: getSavedAt(item.id) }));
const getSavedJobs = () => jobs.filter(job => localStorage.getItem(`newsxphere-job-${job.id}`) === 'true').map(item => ({ type: 'job', item, savedAt: getSavedAt(`job-${item.id}`) }));
const savedEntrySearchText = ({ type, item }) => type === 'job'
    ? `${item.title || ''} ${item.company || ''} ${item.summary || ''} ${item.location || ''} ${item.mode || ''} ${(item.skills || []).join(' ')} ${item.type || ''}`
    : articleSearchText(item);
const rankSavedEntries = (entries, query) => {
    const tokens = searchTokens(query);
    if (!tokens.length) return entries;
    return entries.map(entry => {
        const words = searchWords(savedEntrySearchText(entry));
        const matches = tokens.map(token => fuzzyTokenMatch(token, words));
        const matched = matches.filter(result => result.matched).length;
        const score = matches.reduce((sum, result) => sum + result.strength, 0) / Math.max(1, tokens.length);
        return { entry, matched, score };
    }).filter(result => result.matched >= Math.max(1, Math.ceil(tokens.length * 0.45))).sort((a, b) => b.score - a.score || b.entry.savedAt - a.entry.savedAt).map(result => result.entry);
};

function updateSaved() {
    const allSaved = [...getSavedArticles(), ...getSavedJobs()].sort((a, b) => b.savedAt - a.savedAt);
    const filtered = savedFilter === 'all' ? allSaved : allSaved.filter(entry => savedFilter === 'jobs' ? entry.type === 'job' : entry.type === 'story');
    const saved = savedSearchActive ? rankSavedEntries(filtered, savedSearchQuery) : filtered;
    const savedCount = document.querySelector('#saved-count');
    const list = document.querySelector('#saved-list');
    if (savedCount) savedCount.textContent = allSaved.length;
    document.querySelectorAll('[data-saved-filter]').forEach(button => {
        const active = button.dataset.savedFilter === savedFilter;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
    });
    if (!list) return;
    list.innerHTML = saved.length
        ? saved.map(({ type, item, savedAt }) => type === 'job'
            ? `<article class="saved-item saved-job"><small>JOB · ${escapeHtml(item.company || 'Employer')}</small><h3><a href="${escapeHtml(item.applyUrl || '#')}" target="_blank" rel="noopener">${escapeHtml(item.title)}</a></h3><p>${escapeHtml(item.location || '')}${item.location && item.mode ? ' · ' : ''}${escapeHtml(item.mode || '')}</p><time datetime="${savedAt ? new Date(savedAt).toISOString() : ''}">Saved ${escapeHtml(formatSavedAt(savedAt))}</time></article>`
            : `<article class="saved-item"><small>${escapeHtml(item.category)}</small><h3><a href="${escapeHtml(item.url)}">${escapeHtml(item.title)}</a></h3><p>${escapeHtml(articleCardExcerpt(item))}</p><time datetime="${savedAt ? new Date(savedAt).toISOString() : ''}">Saved ${escapeHtml(formatSavedAt(savedAt))}</time></article>`).join('')
        : `<p class="saved-empty">${savedFilter === 'jobs' ? 'No saved jobs yet.' : savedFilter === 'articles' ? 'No saved articles yet.' : 'No saved stories yet. Tap the heart on a story to keep it close.'}</p>`;
}

function syncSaveButtons() {
    document.querySelectorAll('.save-button').forEach(button => {
        const key = button.dataset.save;
        const article = articles.find(item => item.id === key);
        if (!article) return;

        const storageKey = `newsxphere-save-${key}`;
        const sync = () => {
            const saved = localStorage.getItem(storageKey) === 'true';
            button.classList.toggle('saved', saved);
            button.textContent = saved ? '♥' : '♡';
            button.setAttribute('aria-label', `${saved ? 'Remove' : 'Save'} story: ${article.title}`);
        };

        sync();
        if (button.dataset.bound === 'true') return;
        button.dataset.bound = 'true';
        button.addEventListener('click', () => {
            const nextSaved = localStorage.getItem(storageKey) !== 'true';
            localStorage.setItem(storageKey, String(nextSaved));
            if (nextSaved) localStorage.setItem(savedTimeKey(key), String(Date.now()));
            else localStorage.removeItem(savedTimeKey(key));
            sync();
            updateSaved();
            showToast(localStorage.getItem(storageKey) === 'true' ? 'Story saved to your reading list' : 'Story removed from your reading list');
        });
    });
    updateSaved();
}

function renderSearchState(value = '') {
    if (!searchSuggestions || !searchResults || !searchHint) return;

    const query = value.trim().toLowerCase();
    const matches = rankArticles(value, articles);
    const hasQuery = query.length > 0;

    if (!hasQuery) {
        const recentGroup = searchSuggestions.querySelector('.search-group');
        if (recentGroup) {
            const recent = getRecentSearches();
            const items = recent.length ? recent : ['Strait of Hormuz', 'maritime security', 'oil tanker'];
            const icon = recent.length ? recentSearchIcon : searchIcon;
            recentGroup.innerHTML = `<h3>Recent</h3>${items.map(item => `<button type="button" class="suggestion-item recent-search" data-query="${escapeHtml(item)}">${icon}<span>${escapeHtml(item)}</span></button>`).join('')}`;
        }
    }

    searchSuggestions.hidden = hasQuery;
    searchResults.hidden = !hasQuery;
    searchHint.textContent = hasQuery ? 'Smart matching — typos and related words included' : 'Recent searches and trending signals';
    searchResults.innerHTML = hasQuery
        ? matches.length
            ? matches.map(article => `
                <a class="result-item" href="/results?search_query=${encodeSearchQuery(article.title)}">
                    ${searchIcon}
                    <small>${escapeHtml(article.category)}</small>
                    <strong>${escapeHtml(article.title)}</strong>
                </a>
            `).join('')
            : '<p class="result-empty">No stories match that search yet. Try another signal.</p>'
        : '';
}

function filterStories(value = search ? search.value : '', preserveShown = false) {
    visibleArticles = getFilteredArticles(value);
    renderStoryGrid(visibleArticles, preserveShown);
    setCount(visibleArticles.length);

    const empty = document.querySelector('#empty-state');
    if (empty) empty.hidden = visibleArticles.length > 0;
    renderSearchState(value);
}

const openSearch = () => {
    if (!searchPanel) return;
    if (!searchPanel.hidden && body.classList.contains('search-open')) {
        closeSearch();
        return;
    }
    searchPanel.hidden = false;
    body.classList.add('search-open');
    document.querySelector('.site-header')?.classList.remove('is-hidden');
    document.querySelector('#search-trigger')?.setAttribute('aria-expanded', 'true');
    renderSearchState(search ? search.value : '');
    search?.focus();
};

const closeSearch = () => {
    if (searchPanel) searchPanel.hidden = true;
    body.classList.remove('search-open');
    body.classList.remove('search-dropdown-open');
    document.querySelector('#search-trigger')?.setAttribute('aria-expanded', 'false');
};

async function loadArticleData() {
    try {
        const [response] = await Promise.all([fetch(articleDataUrl, { cache: 'no-store' }), loadJobs()]);
        if (!response.ok) throw new Error(`Article data failed: ${response.status}`);
        const data = await response.json();
        const source = Array.isArray(data) ? data : data.articles;
        const unique = new Map();
        (Array.isArray(source) ? source : []).forEach(article => {
            if (!article || !article.id || !article.url || !article.title) return;
            if (!unique.has(article.id)) unique.set(article.id, article);
        });
        const initialArticles = [...unique.values()].sort((a, b) => {
            const left = Date.parse(a.updatedAt || a.publishedAt || '') || 0;
            const right = Date.parse(b.updatedAt || b.publishedAt || '') || 0;
            return right - left;
        });
        const needsImmediateHydration = body.dataset.errorPage === 'true' || body.classList.contains('results-page');
        articles = needsImmediateHydration ? await hydrateArticleCardData(initialArticles) : initialArticles;
        if (body.dataset.errorPage === 'true') {
            return;
        }
    } catch (error) {
        console.error(error);
        articles = [];
    }

    if (body.classList.contains('results-page')) {
        const query = new URLSearchParams(window.location.search).get('search_query')?.trim() || '';
        if (!query) { window.location.replace('/404.html'); return; }
        committedSearchQuery = query;
        if (search) search.value = query;
        visibleArticles = query ? rankArticles(query, articles) : [];
        renderStoryGrid(visibleArticles);
        setCount(visibleArticles.length);
        const empty = document.querySelector('#empty-state');
        if (empty) empty.hidden = visibleArticles.length > 0;
        return;
    }
    visibleArticles = [...articles];
    renderStoryGrid(visibleArticles);
    renderRelatedArticles();
    setCount(visibleArticles.length);
    syncSaveButtons();
    filterStories(search ? search.value : '');
    if (!body.dataset.errorPage && !body.classList.contains('results-page')) {
        const hydrate = () => hydrateArticleCardData(articles).then(updated => {
            articles = updated;
            filterStories(search ? search.value : '', true);
        }).catch(() => {});
        if ('requestIdleCallback' in window) window.requestIdleCallback(hydrate, { timeout: 1800 });
        else window.setTimeout(hydrate, 900);
    }
}

document.querySelector('#search-trigger')?.addEventListener('click', openSearch);
document.querySelector('#hero-search')?.addEventListener('click', openSearch);
document.querySelector('#close-search')?.addEventListener('click', closeSearch);

search?.addEventListener('input', () => {
    body.classList.add('search-dropdown-open');
    if (body.classList.contains('results-page')) {
        // The result grid uses the last submitted query. Typing only updates
        // the dropdown preview until Search or Enter commits a new query.
        renderSearchState(search.value);
        return;
    }
    filterStories();
});

search?.addEventListener('focus', () => {
    body.classList.add('search-dropdown-open');
    renderSearchState(search.value);
});
search?.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); submitSearch(search.value); } });

topics.forEach(topic => topic.addEventListener('click', () => {
    topics.forEach(item => item.classList.remove('active'));
    topic.classList.add('active');
    filterStories();
    primaryNav?.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
}));

const closePrimaryNav = () => {
    if (!primaryNav) return;
    primaryNav.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
};

const isPrimaryNavOpen = () => primaryNav?.classList.contains('open');

menuToggle?.addEventListener('click', () => {
    const open = primaryNav?.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
});

document.querySelector('#saved-toggle')?.addEventListener('click', () => {
    savedDrawer?.classList.add('open');
    savedDrawer?.setAttribute('aria-hidden', 'false');
    savedDrawer?.removeAttribute('inert');
    updateSaved();
});

const setSavedSearchOpen = (open) => {
    const filters = document.querySelector('.saved-filters');
    const toggle = document.querySelector('.saved-search-toggle');
    const box = document.querySelector('#saved-search-box');
    const input = document.querySelector('#saved-search-input');
    if (!filters || !toggle || !box) return;
    savedSearchActive = open;
    filters.hidden = open;
    toggle.hidden = open;
    box.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) window.setTimeout(() => input?.focus(), 0);
    else {
        savedSearchQuery = '';
        if (input) input.value = '';
        updateSaved();
    }
};

document.querySelector('.saved-search-toggle')?.addEventListener('click', () => setSavedSearchOpen(true));
document.querySelector('.saved-search-close')?.addEventListener('click', () => setSavedSearchOpen(false));
document.querySelector('#saved-search-input')?.addEventListener('input', event => {
    savedSearchQuery = event.currentTarget.value;
    updateSaved();
});

document.querySelectorAll('[data-saved-filter]').forEach(button => button.addEventListener('click', () => {
    savedFilter = button.dataset.savedFilter || 'all';
    updateSaved();
}));

const closeSaved = () => {
    savedDrawer?.classList.remove('open');
    savedDrawer?.setAttribute('aria-hidden', 'true');
    savedDrawer?.setAttribute('inert', '');
};

document.querySelector('#close-saved')?.addEventListener('click', closeSaved);
document.addEventListener('click', event => {
    if (!savedDrawer?.classList.contains('open')) return;
    if (savedDrawer.contains(event.target) || event.target.closest('#saved-toggle')) return;
    closeSaved();
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && savedDrawer?.classList.contains('open')) closeSaved();
});
window.addEventListener('scroll', () => {
    if (window.innerWidth > 900 && savedDrawer?.classList.contains('open')) closeSaved();
}, { passive: true });

themeToggle?.addEventListener('click', () => {
    const nextTheme = root.dataset.theme === 'dim' ? 'paper' : 'dim';
    applyTheme(nextTheme);
    showToast(nextTheme === 'dim' ? 'Dim reading theme on' : 'Paper reading theme on');
});

applyTheme(getPreferredTheme());
updateLiveClock();
setInterval(updateLiveClock, 1000);
updateHeaderWeather();

[desktopWeather, mobileWeather].forEach(button => {
    button?.addEventListener('click', () => openWeatherPopover(button));
});
weatherTabs.forEach(tab => {
    tab.addEventListener('click', () => setWeatherMode(tab.dataset.weatherTab || 'temperature'));
});
[
    desktopWeatherPopoverForecast,
    mobileWeatherPopoverForecast
].forEach(container => {
    container?.addEventListener('click', (event) => {
        const btn = event.target.closest('[data-weather-day]');
        if (!btn) return;
        setSelectedWeatherDay(Number(btn.dataset.weatherDay || 0));
    });
});
weatherCloseButtons.forEach(button => {
    button.addEventListener('click', closeWeatherPopovers);
});
document.addEventListener('click', (event) => {
    if (!event.target.closest('.header-weather') && !event.target.closest('.weather-popover')) {
        closeWeatherPopovers();
    }
});

document.querySelector('#reading-mode')?.addEventListener('click', event => {
    const on = body.classList.toggle('reading-mode');
    event.currentTarget.textContent = on ? 'Exit reader' : 'Reader';
    localStorage.setItem('newsxphere-reader', String(on));
    window.dispatchEvent(new Event('reader-mode-change'));
    showToast(on ? 'Reader mode on' : 'Reader mode off');
});

if (localStorage.getItem('newsxphere-reader') === 'true') {
    body.classList.add('reading-mode');
    const readingMode = document.querySelector('#reading-mode');
    if (readingMode) readingMode.textContent = 'Exit reader';
    window.dispatchEvent(new Event('reader-mode-change'));
}

document.querySelectorAll('[data-read]').forEach(button => button.addEventListener('click', () => {
    body.classList.add('reading-mode');
    const readingMode = document.querySelector('#reading-mode');
    if (readingMode) readingMode.textContent = 'Exit reader';
    window.dispatchEvent(new Event('reader-mode-change'));
    showToast('Reader mode on');
    const feature = document.querySelector('.feature');
    if (feature) {
        window.scrollTo({
            top: feature.offsetTop - 20,
            behavior: 'smooth'
        });
    }
}));

document.querySelector('#briefing-form')?.addEventListener('submit', event => {
    event.preventDefault();
    document.querySelector('#form-note').textContent = 'You are on the list. Watch your inbox for Friday\'s signal.';
    event.currentTarget.querySelector('button').innerHTML = 'You\'re in <span>→</span>';
    showToast('Welcome to the NewsXphere Briefing');
});

document.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchPanel?.hidden ? openSearch() : search?.focus();
    }
    if (event.key === 'Escape') {
        if (searchPanel && !searchPanel.hidden) closeSearch();
        if (savedDrawer?.classList.contains('open')) document.querySelector('#close-saved')?.click();
        if (isPrimaryNavOpen()) closePrimaryNav();
    }
});

document.querySelector('#search-refresh')?.addEventListener('click', () => {
    submitSearch(search?.value || committedSearchQuery);
});

document.querySelector('#search-suggestions')?.addEventListener('click', event => {
    const button = event.target.closest('.suggestion-item');
    if (!button || !search) return;
    submitSearch(button.dataset.query || button.textContent.trim());
});

document.querySelector('#search-results')?.addEventListener('click', event => {
    const result = event.target.closest('.result-item');
    if (!result) return;
    event.preventDefault();
    submitSearch(result.querySelector('strong')?.textContent || result.textContent);
});

const maybeClosePrimaryNav = (event) => {
    if (!isPrimaryNavOpen()) return;
    const target = event.target;
    if (primaryNav?.contains(target)) return;
    if (menuToggle?.contains(target)) return;
    closePrimaryNav();
};

document.addEventListener('mousedown', maybeClosePrimaryNav, true);
document.addEventListener('touchstart', maybeClosePrimaryNav, { passive: true, capture: true });
window.addEventListener('scroll', () => {
    if (isPrimaryNavOpen()) closePrimaryNav();
}, { passive: true });
window.addEventListener('resize', () => {
    if (isPrimaryNavOpen()) closePrimaryNav();
}, { passive: true });

loadArticleData();
if ('serviceWorker' in navigator && window.location.protocol === 'https:') {
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(() => {});
}

/* YouTube-style header hide / show */
(function () {
    const header = document.querySelector('.site-header');
    if (!header) return;

    let spacer = document.querySelector('.header-spacer');
    if (!spacer) {
        spacer = document.createElement('div');
        spacer.className = 'header-spacer';
        spacer.setAttribute('aria-hidden', 'true');
        if (header.nextSibling) {
            header.parentNode.insertBefore(spacer, header.nextSibling);
        } else {
            header.parentNode.appendChild(spacer);
        }
    }

    function syncSpacer() {
        const top = parseFloat(getComputedStyle(header).top) || 12;
        spacer.style.height = (header.offsetHeight + top + 8) + 'px';
    }

    let lastY = window.scrollY || 0;
    let hidden = false;
    let ticking = false;
    const delta = 8;
    const topShow = 40;

    function hide() {
        if (hidden) return;
        // A hidden header must also dismiss any open search UI. Otherwise the
        // dropdown can remain logically open and reappear when the header returns.
        if (body.classList.contains('search-open')) closeSearch();
        header.classList.add('is-hidden');
        hidden = true;
    }

    function show() {
        if (!hidden) return;
        header.classList.remove('is-hidden');
        hidden = false;
    }

    function onScroll() {
        const y = window.scrollY || window.pageYOffset || 0;
        const dy = y - lastY;

        if (y <= topShow) {
            show();
            lastY = y;
            ticking = false;
            return;
        }

        if (Math.abs(dy) >= delta) {
            dy > 0 ? hide() : show();
            lastY = y;
        }

        ticking = false;
    }

    window.addEventListener('scroll', function () {
        if (!ticking) {
            requestAnimationFrame(onScroll);
            ticking = true;
        }
    }, { passive: true });

    window.addEventListener('resize', syncSpacer, { passive: true });
    syncSpacer();
    requestAnimationFrame(syncSpacer);
    setTimeout(syncSpacer, 100);
    setTimeout(syncSpacer, 400);
    document.querySelector('#search-trigger')?.addEventListener('click', show);
})();

/* Click outside search panel to close */
(function () {
    const panel = document.querySelector('#search-panel');
    const trigger = document.querySelector('#search-trigger');
    const heroSearch = document.querySelector('#hero-search');
    if (!panel) return;

    function isSearchOpen() {
        return body.classList.contains('search-open') && !panel.hidden;
    }

    function maybeClose(e) {
        if (!isSearchOpen()) return;
        const target = e.target;
        if (panel.contains(target)) return;
        if (trigger?.contains(target)) return;
        if (heroSearch?.contains(target)) return;
        closeSearch();
    }

    document.addEventListener('mousedown', maybeClose, true);
    document.addEventListener('touchstart', maybeClose, { passive: true, capture: true });
})();

/* NewsXphere auto-update (v80, refresh version, user-data safe): on page load, if /version.json differs from the stored version, reload once, so a browser refresh always loads the newest version without manual cache clear. NEVER clears user data: it does not touch localStorage except its own nx-site-version key (saved stories newsxphere-save-*, saved jobs newsxphere-job-*, Max Ai chats, theme, searches all stay), does not clear sessionStorage except its own reload flag, does not touch IndexedDB or cookies, and does not delete Cache Storage - new versioned assets (?v=) and the service worker's own activate cleanup handle old site files. No auto-reload while a tab is just sitting open, so Max Ai typing is never lost mid-chat. */
(function () {
  if (typeof window === 'undefined') return;
  var KEY = 'nx-site-version';
  var RELOADED = 'nx-reloaded-for-';
  function doReload(newVersion) {
    try { localStorage.setItem(KEY, newVersion); sessionStorage.setItem(RELOADED + newVersion, '1'); } catch (e) {}
    window.location.reload();
  }
  fetch('/version.json?ts=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
    if (!j || !j.version) return;
    var stored = null, already = null;
    try { stored = localStorage.getItem(KEY); already = sessionStorage.getItem(RELOADED + j.version); } catch (e) {}
    if (!stored) { try { localStorage.setItem(KEY, j.version); } catch (e) {} return; }
    if (stored !== j.version && !already) doReload(j.version);
  }).catch(function () {});
  if ('serviceWorker' in navigator) {
    var reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (reloaded) return; reloaded = true; window.location.reload();
    });
  }
})();

/* NewsXphere scroll-down cue (27 Dec 2026, v7): circle with down arrow,
   position fixed like the Max Ai bot button — bottom centre of the screen
   (left:50%, translateX(-50%)), above the safe area, z-index below Max Ai
   (docked 10000 / chat 100000+) and centred so it never overlaps the
   bottom-right bot. Every click smooth-scrolls another 80% of the screen
   height, repeatedly; it never disappears while reading. END BEHAVIOUR
   (Monu, 27 Dec screenshot): when the button reaches the gap between the
   "Sources and further reading" box and the author card, it switches from
   fixed to absolute at that anchor point and scrolls away with the page,
   instead of staying fixed over the author card / footer. Scrolling back
   up past the anchor restores fixed. The switch happens exactly when the
   anchor centre meets the fixed button centre, so there is no visual jump.
   AT THE BOTTOM (Monu, 27 Dec): once docked at the anchor the arrow flips
   UP and a click smooth-scrolls all the way back to the top; scrolling back
   up past the anchor undocks it, the arrow points down again and clicks
   resume +80% screen. DOCK GAP (Monu, 27 Dec): the anchor is a 72px spacer
   between the Sources box and author card, so the docked pill button sits
   in clear space with gap above and below, touching neither. Stores
   nothing, clears nothing. */
(function () {
  function init() {
    var header = document.querySelector('.post-header');
    if (!header || document.querySelector('.nx-scroll-cue')) return;
    var style = document.createElement('style');
    style.textContent =
      '.nx-scroll-cue{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom, 0px));transform:translateX(-50%);z-index:90;line-height:0}' +
      '.nx-scroll-cue.nx-cue-docked{position:absolute;bottom:auto}' +
      '.nx-scroll-cue-anchor{height:72px;margin:0;padding:0}' +
      '.nx-scroll-cue button{border-radius:999px;border:1px solid rgba(255,255,255,.55);background:linear-gradient(135deg,rgba(255,255,255,.34) 0%,rgba(255,255,255,.06) 42%,rgba(255,255,255,.16) 100%),rgba(255,255,255,.14);-webkit-backdrop-filter:blur(18px) saturate(1.8) brightness(1.08);backdrop-filter:blur(18px) saturate(1.8) brightness(1.08);color:#0a4f47;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:0;padding:7px 18px 5px;font:inherit;font-size:13px;font-weight:600;letter-spacing:.02em;line-height:1.25;white-space:nowrap;box-shadow:0 10px 32px rgba(20,40,45,.16),0 2px 10px rgba(20,40,45,.08),inset 0 1px 0 rgba(255,255,255,.95),inset 0 -1px 1px rgba(255,255,255,.45),inset 1px 0 1px rgba(255,255,255,.35),inset -1px 0 1px rgba(255,255,255,.35),inset 0 8px 14px -8px rgba(255,255,255,.85),inset 0 -10px 16px -10px rgba(255,255,255,.55);text-shadow:0 1px 0 rgba(255,255,255,.6);animation:nx-cue-bounce 1.8s ease-in-out infinite}' +
      '.nx-scroll-cue button:hover{background:linear-gradient(135deg,rgba(255,255,255,.42) 0%,rgba(255,255,255,.10) 42%,rgba(255,255,255,.22) 100%),rgba(255,255,255,.20)}' +
      '.nx-scroll-cue button:focus-visible{outline:3px solid #c65a3a;outline-offset:3px}' +
      '.nx-scroll-cue svg{width:18px;height:12px;display:block;transition:transform .35s ease}' +
      '.nx-scroll-cue.nx-cue-docked svg{transform:rotate(180deg)}' +
      '@keyframes nx-cue-bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(5px)}}' +
      '@media (prefers-reduced-motion: reduce){.nx-scroll-cue button{animation:none}.nx-scroll-cue svg{transition:none}}' +
      'html[data-theme="dim"] .nx-scroll-cue button,html[data-theme="dark"] .nx-scroll-cue button,body.dark .nx-scroll-cue button{background:linear-gradient(135deg,rgba(255,255,255,.16) 0%,rgba(255,255,255,.03) 42%,rgba(255,255,255,.08) 100%),rgba(7,30,32,.62);-webkit-backdrop-filter:blur(18px) saturate(1.5) brightness(.92);backdrop-filter:blur(18px) saturate(1.5) brightness(.92);color:#fff8ec;border-color:rgba(255,248,236,.42);box-shadow:0 10px 32px rgba(0,0,0,.45),0 2px 10px rgba(0,0,0,.30),inset 0 1px 0 rgba(255,255,255,.65),inset 0 -1px 1px rgba(255,255,255,.20),inset 1px 0 1px rgba(255,255,255,.22),inset -1px 0 1px rgba(255,255,255,.22),inset 0 8px 14px -8px rgba(255,255,255,.38),inset 0 -10px 16px -10px rgba(0,0,0,.45);text-shadow:0 1px 3px rgba(0,0,0,.65)}' +
      'html[data-theme="dim"] .nx-scroll-cue button:hover,html[data-theme="dark"] .nx-scroll-cue button:hover,body.dark .nx-scroll-cue button:hover{background:linear-gradient(135deg,rgba(255,255,255,.20) 0%,rgba(255,255,255,.05) 42%,rgba(255,255,255,.10) 100%),rgba(10,38,40,.66)}' +
      '.nx-scroll-cue button{position:relative;overflow:hidden;isolation:isolate}' +
      '.nx-scroll-cue button::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(115deg,rgba(255,255,255,.55) 0%,rgba(255,255,255,.12) 28%,rgba(255,255,255,0) 52%,rgba(255,255,255,.18) 78%,rgba(255,255,255,.42) 100%);mix-blend-mode:screen}' +
      '.nx-scroll-cue button::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;box-shadow:inset 0 0 0 1px rgba(255,255,255,.35),inset 2px 0 3px -1px rgba(120,200,255,.55),inset -2px 0 3px -1px rgba(255,170,140,.50),inset 0 3px 6px -3px rgba(255,255,255,.95),inset 0 -4px 8px -4px rgba(20,60,70,.28)}' +
      '.nx-scroll-cue .nx-cue-label,.nx-scroll-cue button>svg{position:relative;z-index:1}' +
      '.nx-scroll-cue.nx-liquid button{-webkit-backdrop-filter:url(#nx-liquid-glass) blur(1.5px) saturate(1.7) brightness(1.07);backdrop-filter:url(#nx-liquid-glass) blur(1.5px) saturate(1.7) brightness(1.07)}' +
      'html[data-theme="dim"] .nx-scroll-cue button::before,html[data-theme="dark"] .nx-scroll-cue button::before,body.dark .nx-scroll-cue button::before{background:linear-gradient(115deg,rgba(255,255,255,.22) 0%,rgba(255,255,255,.05) 28%,rgba(255,255,255,0) 52%,rgba(255,255,255,.07) 78%,rgba(255,255,255,.16) 100%)}' +
      'html[data-theme="dim"] .nx-scroll-cue button::after,html[data-theme="dark"] .nx-scroll-cue button::after,body.dark .nx-scroll-cue button::after{box-shadow:inset 0 0 0 1px rgba(255,248,236,.28),inset 2px 0 3px -1px rgba(120,200,255,.35),inset -2px 0 3px -1px rgba(255,170,140,.32),inset 0 3px 6px -3px rgba(255,255,255,.65),inset 0 -4px 8px -4px rgba(0,0,0,.55)}' +
      'html[data-theme="dim"] .nx-scroll-cue.nx-liquid button,html[data-theme="dark"] .nx-scroll-cue.nx-liquid button,body.dark .nx-scroll-cue.nx-liquid button{-webkit-backdrop-filter:url(#nx-liquid-glass) blur(1.5px) saturate(1.45) brightness(.92);backdrop-filter:url(#nx-liquid-glass) blur(1.5px) saturate(1.45) brightness(.92)}';
    document.head.appendChild(style);
    /* Liquid-glass refraction: generated lens displacement map (edge-weighted,
       so background content bends/curves at the pill rim like Apple WWDC25)
       applied via backdrop-filter:url() where the browser supports it.
       Unsupported browsers keep the blur glass fallback above. */
    try {
      if (window.CSS && CSS.supports && CSS.supports('backdrop-filter', 'url(#nx-liquid-glass)')) {
        var mw = 256, mh = 96, cv = document.createElement('canvas');
        cv.width = mw; cv.height = mh;
        var cx = cv.getContext('2d'), img = cx.createImageData(mw, mh);
        for (var yy = 0; yy < mh; yy++) for (var xx = 0; xx < mw; xx++) {
          var nx = (xx / mw - .5) * 2, ny = (yy / mh - .5) * 2;
          var d = Math.sqrt(nx * nx * .72 + ny * ny);
          var edge = Math.max(0, Math.min(1, (d - .45) / .55)); edge = edge * edge;
          var i = (yy * mw + xx) * 4;
          img.data[i] = 128 + nx * edge * 120;
          img.data[i + 1] = 128 + ny * edge * 120;
          img.data[i + 2] = 128; img.data[i + 3] = 255;
        }
        cx.putImageData(img, 0, 0);
        var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
        svg.setAttribute('aria-hidden', 'true');
        svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
        svg.innerHTML = '<defs><filter id="nx-liquid-glass" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">' +
          '<feImage href="' + cv.toDataURL() + '" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map"/>' +
          '<feDisplacementMap in="SourceGraphic" in2="map" scale="34" xChannelSelector="R" yChannelSelector="G"/>' +
          '</filter></defs>';
        document.body.appendChild(svg);
        document.documentElement.classList.add('nx-liquid-ready');
        setTimeout(function () { var w = document.querySelector('.nx-scroll-cue'); if (w) w.classList.add('nx-liquid'); }, 0);
      }
    } catch (e) { /* fallback: blur glass */ }
    var wrap = document.createElement('div');
    wrap.className = 'nx-scroll-cue';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Scroll down to read more');
    btn.innerHTML = '<span class="nx-cue-label">Read more</span><svg viewBox="0 0 24 16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 4 8 8 8-8"/></svg>';
    var label = btn.querySelector('.nx-cue-label');
    wrap.appendChild(btn);
    document.body.appendChild(wrap);
    var docked = false; /* true at the Sources/author anchor: arrow up, click = top */
    btn.addEventListener('click', function () {
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var behavior = reduce ? 'auto' : 'smooth';
      if (docked) window.scrollTo({ top: 0, behavior: behavior });
      else window.scrollBy({ top: Math.round(window.innerHeight * 0.8), behavior: behavior });
    });

    /* Anchor: the gap between the sources box and the author card.
       Insert a 72px spacer there so the docked 44px button has clear
       space above and below; compute the anchor point from the two
       boxes' rects so margins cannot shift it off centre. */
    var author = document.querySelector('.post-author');
    var sources = document.querySelector('.article-sources');
    if (!sources) {
      var sh = document.getElementById('sources-heading');
      if (sh) sources = sh.closest('aside,section,div');
    }
    if (!author || !author.parentNode) return; /* no anchor: stay fixed (v4) */
    var anchor = document.createElement('div');
    anchor.className = 'nx-scroll-cue-anchor';
    anchor.setAttribute('aria-hidden', 'true');
    author.parentNode.insertBefore(anchor, author);

    var bottomGap = 18; /* measured from the fixed button (incl. safe area) */
    var ticking = false;

    function anchorDocY() {
      var a = author.getBoundingClientRect();
      var y = window.scrollY || window.pageYOffset || 0;
      if (sources) {
        var s = sources.getBoundingClientRect();
        if (s.bottom <= a.top) return y + (s.bottom + a.top) / 2;
      }
      return y + a.top - 36; /* centre of the 72px spacer above author */
    }

    function update() {
      ticking = false;
      var y = window.scrollY || window.pageYOffset || 0;
      if (!docked) {
        var r = wrap.getBoundingClientRect();
        if (r.height) bottomGap = Math.max(0, window.innerHeight - r.bottom);
      }
      var halfH = (wrap.offsetHeight || 48) / 2;
      var fixedCentreY = window.innerHeight - bottomGap - halfH;
      var aY = anchorDocY();
      var anchorViewportY = aY - y;
      if (!docked && anchorViewportY <= fixedCentreY) {
        docked = true;
        wrap.style.top = Math.round(aY - halfH) + 'px';
        wrap.classList.add('nx-cue-docked'); /* arrow flips up via CSS */
        btn.setAttribute('aria-label', 'Scroll back to top');
        if (label) label.textContent = 'Back to top';
      } else if (docked && anchorViewportY > fixedCentreY) {
        docked = false;
        wrap.classList.remove('nx-cue-docked'); /* arrow points down again */
        wrap.style.top = '';
        btn.setAttribute('aria-label', 'Scroll down to read more');
        if (label) label.textContent = 'Read more';
      } else if (docked) {
        wrap.style.top = Math.round(aY - halfH) + 'px'; /* follow layout shifts */
      }
    }
    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      if (window.requestAnimationFrame) window.requestAnimationFrame(update);
      else update();
    }
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    window.addEventListener('orientationchange', requestUpdate);
    window.addEventListener('load', requestUpdate);
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* NewsXphere author note: a different heartfelt line on every page.
   Deterministic by category + article date + slug, so each page keeps
   its own note while no two neighbouring pages read the same. */
(function () {
  var NOTES = {
    education: [
      ['For the student reading this at midnight', 'Marks will come and go. The habit of understanding one thing properly, every single day, stays with you for life. That is what we are building here, together.'],
      ['You are not behind', 'Every topper you admire once stared at a page that made no sense. Keep going — clarity is closer than it feels tonight.'],
      ['A small promise to every student', 'No copied answers, no shortcuts dressed as help. Only honest practice, explained slowly, until it clicks. Your effort deserves that respect.'],
      ['Dear future you', 'One day this chapter will feel easy, and you will smile at how hard it once looked. We will be here for every chapter until then.']
    ],
    jobs: [
      ['For the one refreshing the results page', 'Waiting is the hardest part of any application. While you wait, we keep checking the official word — so the next update reaches you first, not last.'],
      ['Your name belongs on a merit list', 'Behind every vacancy notice is a family hoping. We read the fine print carefully, because one missed date should never cost you a dream.'],
      ['Apply with a calm heart', 'Deadlines are loud; preparation is quiet. We handle the dates and documents, you handle the belief.'],
      ['This is more than a job post', 'It is someone\u2019s first salary, someone\u2019s parents sleeping peacefully. That is why every detail here is checked twice.']
    ],
    business: [
      ['Money moves fast. Trust should move faster.', 'Behind every number is a household deciding what it can afford. We report the figure and the feeling — never the hype.'],
      ['For the small investor with big hopes', 'You do not need louder advice; you need clearer facts. That is the only market tip we will ever sell you: the truth, plainly.'],
      ['A note from the desk', 'Markets reward patience and punish panic. We would rather be a minute late and right than first and sorry.'],
      ['Your savings are someone\u2019s whole story', 'So we treat every rate, every allotment, every deadline like it matters — because to somebody reading this, it truly does.']
    ],
    tech: [
      ['The future should not feel like a foreign language', 'New tools arrive every week, but understanding should arrive with them. We translate the future into words anyone can hold.'],
      ['Built by a person, for people', 'NewsXphere itself is built line by line, late at night, by one founder who believes technology should serve curiosity — not fear.'],
      ['Curiosity is the real upgrade', 'Gadgets age in a year. The habit of asking \u201chow does this work?\u201d compounds forever. Stay curious with us.'],
      ['No jargon was harmed here', 'If a launch cannot be explained to a bright fifteen-year-old, it has not been explained yet. That is our rule, every single day.']
    ],
    startups: [
      ['For the founder nobody is clapping for yet', 'Every big company was once one person, one laptop, and a stubborn idea. We write for that person — because we are that person.'],
      ['Dreams need data too', 'Passion starts the journey; honest numbers keep it alive. We bring both, without the sugar-coating.'],
      ['Small team, loud heart', 'NewsXphere is independent and founder-built. When we cover builders, we are covering our own tribe.'],
      ['Your idea deserves a fair hearing', 'Not every startup will win, but every honest attempt teaches something. We tell those stories with respect.']
    ],
    world: [
      ['Far away, but never far from human', 'A headline from another continent is still somebody\u2019s home, somebody\u2019s morning. We remember that before we publish a word.'],
      ['The world is noisy. We look for the signal.', 'Between rumour and report there is a quiet place called verification. That is where NewsXphere lives.'],
      ['Read slowly, judge gently', 'Events move faster than understanding. Our job is to close that gap — calmly, honestly, every day.'],
      ['One planet, many mornings', 'While you read this, someone elsewhere is waking to the same story from the other side. We try to honour both.']
    ],
    culture: [
      ['Stories are how a society remembers itself', 'A film, a song, a festival — these are not distractions from the news. They are the reason the news matters.'],
      ['For the ones who feel things deeply', 'Culture is where a country keeps its heart. We cover it with the same care as any headline.'],
      ['Joy is also information', 'Not every update must be heavy. Sometimes the most important signal is a reason to smile.'],
      ['Art first, noise later', 'We would rather help you discover one beautiful thing than shout about ten forgettable ones.']
    ],
    default: [
      ['Thank you for trusting a small, independent desk', 'NewsXphere has no big newsroom behind it — just a promise: check first, publish second, respect your time always.'],
      ['You came for information. Stay for the calm.', 'The internet shouts. We would rather whisper the truth clearly than scream a guess loudly.'],
      ['A reader is not traffic', 'You are a person who gave us a few minutes of your life. We work every day to deserve the next few.'],
      ['Find the signal inside the noise', 'That line is not a slogan here; it is the whole job. If this page helped you see clearly, it did its work.']
    ]
  };
  function init() {
    var card = document.querySelector('.post-author');
    if (!card || card.querySelector('.nx-author-note')) return;
    var parts = location.pathname.split('/').filter(Boolean);
    var category = (parts[0] || '').toLowerCase();
    var notes = NOTES[category] || NOTES.default;
    var meta = document.querySelector('meta[property="article:published_time"]');
    var seedText = location.pathname + '|' + (meta ? meta.getAttribute('content') : '');
    var hash = 0;
    for (var i = 0; i < seedText.length; i++) hash = ((hash << 5) - hash + seedText.charCodeAt(i)) | 0;
    var note = notes[Math.abs(hash) % notes.length];
    var p = card.querySelector('p');
    if (!p) return;
    if (!document.getElementById('nx-author-note-style')) {
      var style = document.createElement('style');
      style.id = 'nx-author-note-style';
      style.textContent = '.nx-author-kicker{display:block;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#c65a3a;font-weight:700;margin-bottom:8px}'
        + '.nx-author-note{display:block;font-size:17px;line-height:1.65;color:#23403d}'
        + '.nx-author-sign{display:block;margin-top:12px;font-size:13px;color:#5b6f6b}'
        + 'html[data-theme="dim"] .nx-author-note,html[data-theme="dark"] .nx-author-note{color:#edf2e9}'
        + 'html[data-theme="dim"] .nx-author-sign,html[data-theme="dark"] .nx-author-sign{color:#b9c8c2}'
        + 'html[data-theme="dim"] .nx-author-kicker,html[data-theme="dark"] .nx-author-kicker{color:#e8a183}';
      document.head.appendChild(style);
    }
    p.innerHTML = '';
    var kicker = document.createElement('span');
    kicker.className = 'nx-author-kicker';
    kicker.textContent = note[0];
    var body = document.createElement('span');
    body.className = 'nx-author-note';
    body.textContent = note[1];
    var sign = document.createElement('span');
    sign.className = 'nx-author-sign';
    sign.textContent = '\u2014 Monu Sharma, founder of NewsXphere. Independent, reader-first, here every day.';
    p.appendChild(kicker); p.appendChild(body); p.appendChild(sign);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* Saved heart badge: the SAVED count sits inside a heart shape instead
   of the old circle badge, via shared script.js on every page. */
(function () {
  function init() {
    var count = document.querySelector('#saved-count');
    if (!count || document.getElementById('nx-saved-heart-style')) return;
    var heart = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23c65a3a' d='M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'/%3E%3C/svg%3E\")";
    var heartDim = heart.replace('%23c65a3a', '%23e8a183');
    var style = document.createElement('style');
    style.id = 'nx-saved-heart-style';
    style.textContent = '#saved-toggle{display:inline-flex;align-items:center;gap:5px}'
      + '#saved-count{display:inline-flex!important;align-items:center;justify-content:center;'
      + 'width:18px;height:17px;min-width:18px;padding:0 0 2px!important;border:0!important;'
      + 'border-radius:0!important;background:transparent ' + heart + ' center/contain no-repeat!important;'
      + 'color:#fff8ec!important;font-size:9px;font-weight:700;line-height:1;text-align:center}'
      + 'html[data-theme="dim"] #saved-count,html[data-theme="dark"] #saved-count{'
      + 'background-image:' + heartDim + '!important;color:#2b1408!important}';
    document.head.appendChild(style);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
