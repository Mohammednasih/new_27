// ===== ENVELOPE OPENING =====
function openEnvelope() {
    const envelopeScreen = document.getElementById('envelopeScreen');
    const videoScreen = document.getElementById('videoScreen');
    const video = document.getElementById('envelopeVideo');
    const invitationContent = document.getElementById('invitationContent');

    // Hide envelope, show video
    envelopeScreen.classList.add('hidden');
    videoScreen.classList.add('active');

    // Play video
    video.play();

    // When video ends, fade into invitation
    video.addEventListener('ended', function () {
        showInvitation(videoScreen, invitationContent);
    });

    // Fallback: if video fails or is too long, skip after 8 seconds
    setTimeout(function () {
        if (!invitationContent.classList.contains('visible')) {
            showInvitation(videoScreen, invitationContent);
        }
    }, 8000);
}

// ===== FADE INTO INVITATION =====
function showInvitation(videoScreen, invitationContent) {
    videoScreen.classList.remove('active');
    videoScreen.style.display = 'none';

    // Show content (display: block) but still opacity 0
    invitationContent.classList.add('visible');

    // Trigger fade-in after a tiny delay so the transition plays
    requestAnimationFrame(function () {
        requestAnimationFrame(function () {
            invitationContent.classList.add('fade-in-active');
        });
    });

    // Start scroll animations after fade completes
    setTimeout(initScrollAnimations, 300);

    // Start countdown
    startCountdown();

    // Render blessings from self db
    renderBlessings();
}

// Pre-render blessings on script load
document.addEventListener('DOMContentLoaded', renderBlessings);

// ===== BIDIRECTIONAL SCROLL ANIMATIONS =====
function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
            } else {
                // Remove class when out of view so it re-animates on scroll back
                entry.target.classList.remove('in-view');
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
    });

    document.querySelectorAll('.scroll-up').forEach(el => {
        observer.observe(el);
    });
}

// ===== COUNTDOWN TIMER =====
function startCountdown() {
    // Wedding date: 21st September 2027, 5:00 PM
    const weddingDate = new Date('2027-09-21T17:00:00').getTime();

    function update() {
        const now = new Date().getTime();
        const diff = weddingDate - now;

        if (diff <= 0) {
            document.getElementById('cd-days').textContent = '00';
            document.getElementById('cd-hours').textContent = '00';
            document.getElementById('cd-mins').textContent = '00';
            document.getElementById('cd-secs').textContent = '00';
            return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((diff % (1000 * 60)) / 1000);

        document.getElementById('cd-days').textContent = String(days).padStart(2, '0');
        document.getElementById('cd-hours').textContent = String(hours).padStart(2, '0');
        document.getElementById('cd-mins').textContent = String(mins).padStart(2, '0');
        document.getElementById('cd-secs').textContent = String(secs).padStart(2, '0');
    }

    update();
    setInterval(update, 1000);
}

// ===== BLESSINGS SYSTEM (SELF DB / LOCALSTORAGE) =====
const DEFAULT_BLESSINGS = [
    {
        id: 'blessing-1',
        name: 'Uncle David & Aunt Sarah',
        message: 'Wishing you both a lifetime of boundless love, shared laughter, and beautiful adventures together!',
        time: 'Just now',
        likes: 12
    },
    {
        id: 'blessing-2',
        name: 'Jessica & Family',
        message: 'May your union be blessed with peace, harmony, and joy. Can’t wait to celebrate your big day in Tuscany!',
        time: '2 hours ago',
        likes: 8
    },
    {
        id: 'blessing-3',
        name: 'Liam & Olivia',
        message: 'Congratulations Celeste & Theo! Wishing you an eternity of unforgettable smiles and warm cuddles.',
        time: 'Yesterday',
        likes: 15
    }
];

function getStoredBlessings() {
    try {
        const stored = localStorage.getItem('wedding_blessings');
        if (stored) {
            return JSON.parse(stored);
        }
    } catch (e) {
        console.warn('Storage read error:', e);
    }
    return DEFAULT_BLESSINGS;
}

function saveStoredBlessings(blessings) {
    try {
        localStorage.setItem('wedding_blessings', JSON.stringify(blessings));
    } catch (e) {
        console.warn('Storage save error:', e);
    }
}

function getLikedStatus() {
    try {
        const liked = localStorage.getItem('wedding_liked_blessings');
        return liked ? JSON.parse(liked) : {};
    } catch (e) {
        return {};
    }
}

function saveLikedStatus(likedMap) {
    try {
        localStorage.setItem('wedding_liked_blessings', JSON.stringify(likedMap));
    } catch (e) {
        console.warn(e);
    }
}

function renderBlessings() {
    const slider = document.getElementById('blessingsSlider');
    if (!slider) return;

    const blessings = getStoredBlessings();
    const likedMap = getLikedStatus();

    slider.innerHTML = blessings.map(b => {
        const isLiked = !!likedMap[b.id];
        return `
            <div class="blessing-card" id="card-${b.id}">
                <div>
                    <div class="card-top">
                        <span class="card-author">${escapeHTML(b.name)}</span>
                        <span class="card-time">${escapeHTML(b.time || 'Recently')}</span>
                    </div>
                    <p class="card-text">"${escapeHTML(b.message)}"</p>
                </div>
                <div class="card-bottom">
                    <button type="button" class="btn-like ${isLiked ? 'liked' : ''}" onclick="toggleLike('${b.id}')">
                        <span class="like-heart">${isLiked ? '♥' : '♡'}</span>
                        <span class="like-count">${b.likes || 0}</span>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function toggleLike(id) {
    const blessings = getStoredBlessings();
    const likedMap = getLikedStatus();
    const item = blessings.find(b => b.id === id);
    if (!item) return;

    if (likedMap[id]) {
        likedMap[id] = false;
        item.likes = Math.max(0, (item.likes || 1) - 1);
    } else {
        likedMap[id] = true;
        item.likes = (item.likes || 0) + 1;
    }

    saveLikedStatus(likedMap);
    saveStoredBlessings(blessings);
    renderBlessings();
}

function handleBlessingSubmit(e) {
    e.preventDefault();
    const nameInput = document.getElementById('guestName');
    const msgInput = document.getElementById('guestMessage');

    const name = nameInput.value.trim();
    const message = msgInput.value.trim();
    if (!name || !message) return;

    const newBlessing = {
        id: 'blessing-' + Date.now(),
        name: name,
        message: message,
        time: 'Just now',
        likes: 1
    };

    const blessings = getStoredBlessings();
    blessings.unshift(newBlessing);
    saveStoredBlessings(blessings);

    // Auto mark as liked by author
    const likedMap = getLikedStatus();
    likedMap[newBlessing.id] = true;
    saveLikedStatus(likedMap);

    renderBlessings();

    // Scroll to the start of the slider to show new blessing
    const slider = document.getElementById('blessingsSlider');
    if (slider) {
        slider.scrollTo({ left: 0, behavior: 'smooth' });
    }

    nameInput.value = '';
    msgInput.value = '';

    // Re-check animations for any dynamically mounted elements if needed
    initScrollAnimations();
}

function escapeHTML(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
