document.addEventListener('DOMContentLoaded', () => {

    /* ==============================
       SCROLL REVEAL ANIMATION
    ============================== */

    const animatedElements = document.querySelectorAll(
        '.section-title, .swarajya-quote, .poster-card, .guest-card, .year-block, #statue-legacy, #official-teaser, #official-poster, #about-shivmahotsav'
    );

    if ('IntersectionObserver' in window) {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: "0px 0px -60px 0px"
        };

        const observer = new IntersectionObserver((entries, observerInstance) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, observerOptions);

        animatedElements.forEach(el => observer.observe(el));
    } else {
        animatedElements.forEach(el => el.classList.add('visible'));
    }


    /* ==============================
       MEMORIES: TABS + AUTO GALLERY
    ============================== */

    const YEARS = ['2025', '2024', '2023', '2022'];

    function loadMemoriesForYear(year) {
        const grid = document.querySelector(`#year-${year} .memory-grid`);
        if (!grid || grid.dataset.loaded === 'true') return;

        grid.dataset.loaded = 'true';

        const basePath = `images/memories/${year}/`;
        let index = 1;

        function loadNext() {
            const img = new Image();
            const src = `${basePath}${index}.jpg`;

            img.onload = () => {
                const wrapper = document.createElement('div');
                wrapper.className = index === 1 ? 'memory-item featured' : 'memory-item';
                wrapper.dataset.year = year;
                wrapper.dataset.index = String(index - 1);

                img.alt = `Shivmahotsav ${year} memory ${index}`;
                wrapper.appendChild(img);
                grid.appendChild(wrapper);

                index += 1;
                loadNext();
            };

            img.onerror = () => {
                // Stop when an image in the sequence does not exist
            };

            img.src = src;
        }

        loadNext();
    }

    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const year = btn.getAttribute('data-year');

            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            btn.classList.add('active');
            const targetContent = document.getElementById(`year-${year}`);
            if (targetContent) {
                targetContent.classList.add('active');
                loadMemoriesForYear(year);
            }
        });
    });

    // Load default year (2025) on first visit
    loadMemoriesForYear('2025');

    const memoriesLightbox = document.getElementById('memories-lightbox');
    const memoriesLightboxImg = memoriesLightbox ? memoriesLightbox.querySelector('.gallery-lightbox-img') : null;
    const memoriesCloseBtn = memoriesLightbox ? memoriesLightbox.querySelector('.gallery-lightbox-close') : null;
    const memoriesPrevBtn = memoriesLightbox ? memoriesLightbox.querySelector('.gallery-lightbox-prev') : null;
    const memoriesNextBtn = memoriesLightbox ? memoriesLightbox.querySelector('.gallery-lightbox-next') : null;

    let currentGalleryYear = null;
    let currentGalleryItems = [];
    let currentGalleryIndex = 0;
    let touchStartX = null;

    function buildGalleryForYear(year) {
        const grid = document.querySelector(`.memory-grid[data-year="${year}"]`);
        if (!grid) return false;
        currentGalleryItems = Array.from(grid.querySelectorAll('.memory-item img'));
        currentGalleryYear = year;
        return currentGalleryItems.length > 0;
    }

    function showGalleryImage(index) {
        if (!memoriesLightbox || !memoriesLightboxImg || currentGalleryItems.length === 0) return;

        if (index < 0) {
            index = currentGalleryItems.length - 1;
        } else if (index >= currentGalleryItems.length) {
            index = 0;
        }

        currentGalleryIndex = index;
        const sourceImg = currentGalleryItems[currentGalleryIndex];
        memoriesLightboxImg.src = sourceImg.src;
        memoriesLightboxImg.alt = sourceImg.alt || '';

        memoriesLightbox.classList.add('open');
        memoriesLightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeMemoriesLightbox() {
        if (!memoriesLightbox) return;
        memoriesLightbox.classList.remove('open');
        memoriesLightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    function openMemoriesFromThumb(imgElement) {
        if (!memoriesLightbox || !imgElement) return;
        const wrapper = imgElement.closest('.memory-item');
        if (!wrapper) return;

        const year = wrapper.dataset.year || (wrapper.closest('.tab-content')?.id || '').replace('year-', '');
        if (!year) return;

        if (!buildGalleryForYear(year)) return;

        const index = currentGalleryItems.indexOf(imgElement);
        const startIndex = index >= 0 ? index : 0;
        showGalleryImage(startIndex);
    }

    document.addEventListener('click', (e) => {
        const target = e.target;
        if (target instanceof HTMLElement && target.matches('.memory-item img')) {
            openMemoriesFromThumb(target);
        }
    });

    if (memoriesCloseBtn) {
        memoriesCloseBtn.addEventListener('click', () => {
            closeMemoriesLightbox();
        });
    }

    if (memoriesLightbox) {
        memoriesLightbox.addEventListener('click', (e) => {
            if (e.target.classList.contains('gallery-lightbox') || e.target.classList.contains('gallery-lightbox-backdrop')) {
                closeMemoriesLightbox();
            }
        });
    }

    if (memoriesPrevBtn) {
        memoriesPrevBtn.addEventListener('click', () => {
            showGalleryImage(currentGalleryIndex - 1);
        });
    }

    if (memoriesNextBtn) {
        memoriesNextBtn.addEventListener('click', () => {
            showGalleryImage(currentGalleryIndex + 1);
        });
    }

    if (memoriesLightbox) {
        memoriesLightbox.addEventListener('touchstart', (e) => {
            if (e.touches && e.touches.length === 1) {
                touchStartX = e.touches[0].clientX;
            }
        }, { passive: true });

        memoriesLightbox.addEventListener('touchend', (e) => {
            if (touchStartX === null) return;
            const diffX = e.changedTouches[0].clientX - touchStartX;
            const threshold = 50;

            if (diffX > threshold) {
                showGalleryImage(currentGalleryIndex - 1);
            } else if (diffX < -threshold) {
                showGalleryImage(currentGalleryIndex + 1);
            }

            touchStartX = null;
        });
    }


    /* ==============================
       HERO PARALLAX EFFECT
    ============================== */

    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        const heroBg = document.querySelector('.hero-bg');

        if (heroBg) {
            heroBg.style.transform = `translateY(${scrolled * 0.4}px)`;
        }
    });


    /* ==============================
       OPTIONAL: SMOOTH NAVIGATION
       (Safe if links exist)
    ============================== */

    const navLinks = document.querySelectorAll('.nav-menu a');

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');

            if (targetId && targetId.startsWith('#')) {
                e.preventDefault();
                const targetSection = document.querySelector(targetId);
                if (targetSection) {
                    targetSection.scrollIntoView({
                        behavior: 'smooth'
                    });
                }
            }
        });
    });

    const posterThumb = document.querySelector('.glory-poster-img');
    const posterLightbox = document.getElementById('poster-lightbox');
    const posterCloseBtn = document.querySelector('.poster-lightbox-close');

    function openPosterLightbox() {
        if (!posterLightbox) return;
        posterLightbox.classList.add('open');
        posterLightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closePosterLightbox() {
        if (!posterLightbox) return;
        posterLightbox.classList.remove('open');
        posterLightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    if (posterThumb && posterLightbox) {
        posterThumb.addEventListener('click', openPosterLightbox);
    }

    if (posterCloseBtn) {
        posterCloseBtn.addEventListener('click', closePosterLightbox);
    }

    if (posterLightbox) {
        posterLightbox.addEventListener('click', (e) => {
            if (e.target.classList.contains('poster-lightbox') || e.target.classList.contains('poster-lightbox-backdrop')) {
                closePosterLightbox();
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (posterLightbox && posterLightbox.classList.contains('open')) {
                closePosterLightbox();
            }
            if (memoriesLightbox && memoriesLightbox.classList.contains('open')) {
                closeMemoriesLightbox();
            }
        }

        if (memoriesLightbox && memoriesLightbox.classList.contains('open')) {
            if (e.key === 'ArrowRight') {
                showGalleryImage(currentGalleryIndex + 1);
            } else if (e.key === 'ArrowLeft') {
                showGalleryImage(currentGalleryIndex - 1);
            }
        }
    });

});
