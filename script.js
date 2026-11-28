(function () {
    var doc = document.documentElement;
    var header = document.querySelector('.site-header');
    var bar = document.querySelector('.progress');
    var menu = document.querySelector('.menu-links');
    var icon = document.querySelector('.hamburguer-icon');

    /* Menu */

    function setMenu(open) {
        menu.classList.toggle('open', open);
        icon.classList.toggle('open', open);
        icon.setAttribute('aria-expanded', open ? 'true' : 'false');
        icon.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }

    function toggleMenu() {
        setMenu(!menu.classList.contains('open'));
    }

    icon.addEventListener('click', function (e) {
        e.stopPropagation();
        toggleMenu();
    });

    menu.addEventListener('click', function (e) {
        if (e.target.closest('a')) setMenu(false);
    });

    document.addEventListener('click', function (e) {
        if (menu.classList.contains('open') && !e.target.closest('.hamburguer-menu')) setMenu(false);
    });

    /* Header state + scroll progress */

    var ticking = false;

    function onScroll() {
        var y = window.scrollY || doc.scrollTop;
        var max = doc.scrollHeight - window.innerHeight;
        header.classList.toggle('scrolled', y > 8);
        bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
        ticking = false;
    }

    window.addEventListener('scroll', function () {
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(onScroll);
        }
    }, { passive: true });

    window.addEventListener('resize', onScroll);
    onScroll();

    /* Active link while scrolling */

    var navLinks = document.querySelectorAll('.site-header a[href^="#"]');
    var sections = ['about', 'experience', 'projects', 'contact']
        .map(function (id) { return document.getElementById(id); })
        .filter(Boolean);

    function setActive(id) {
        navLinks.forEach(function (a) {
            if (a.getAttribute('href') === '#' + id) {
                a.setAttribute('aria-current', 'true');
            } else {
                a.removeAttribute('aria-current');
            }
        });
    }

    if ('IntersectionObserver' in window) {
        var spy = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) setActive(entry.target.id);
            });
        }, { rootMargin: '-45% 0px -50% 0px' });

        sections.forEach(function (s) { spy.observe(s); });

        var hero = document.getElementById('profile');
        new IntersectionObserver(function (entries) {
            if (entries[0].isIntersecting) setActive('');
        }, { rootMargin: '-45% 0px -50% 0px' }).observe(hero);
    }

    /* Scroll reveal */

    var revealEls = document.querySelectorAll('[data-reveal]');

    revealEls.forEach(function (el) {
        var siblings = Array.prototype.filter.call(el.parentElement.children, function (c) {
            return c.hasAttribute('data-reveal');
        });
        el.style.setProperty('--d', siblings.indexOf(el) * 110 + 'ms');
    });

    if ('IntersectionObserver' in window) {
        var reveal = new IntersectionObserver(function (entries, obs) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });

        revealEls.forEach(function (el) { reveal.observe(el); });
    } else {
        revealEls.forEach(function (el) { el.classList.add('in'); });
    }

    /* Card spotlight follows the pointer */

    document.addEventListener('pointermove', function (e) {
        var card = e.target.closest ? e.target.closest('.spot') : null;
        if (!card) return;
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', e.clientX - r.left + 'px');
        card.style.setProperty('--my', e.clientY - r.top + 'px');
    }, { passive: true });

    /* Skill popup */

    var skillDescriptions = {
        "HTML": "Proficient in structuring web pages with semantic HTML, ensuring accessibility and SEO best practices. Experience in building responsive and interactive websites, focusing on clean and maintainable code.",
        "CSS": "Skilled in designing modern and visually appealing layouts using CSS, Flexbox, Grid, and animations. Able to create responsive designs that adapt seamlessly across different screen sizes.",
        "JavaScript": "Basic knowledge gained from developing websites, allowing for interactive elements and improved user experience.",
        "PHP": "Experience in developing backend logic for web applications, handling dynamic content, and working with databases to create functional and efficient server-side processes.",
        "Python": " Developed basic to intermediate skills in Python, particularly for competitive programming. Learned Python for the national coding tournament ''Tecla 2024'', where I qualified for the finals and placed 14th in Portugal. Comfortable with scripting, automation, and problem-solving tasks",
        "SQL/MySQL": "Practical experience in designing, querying, and managing relational databases to ensure optimized performance and structured data retrieval in backend applications.",
        "Kotlin": "I have experience designing and optimizing MySQL databases for web applications.",
        "Git": "Familiar with version control best practices, using Git to track changes, collaborate on projects, and manage code repositories efficiently.",
        "C#": "Basic experience from early high school, where I worked on small projects and practiced object-oriented programming (OOP). Built foundational knowledge in structured programming and logical problem-solving."
    };

    var popup = document.getElementById('experience-popup');
    var popupTitle = document.getElementById('popup-title');
    var skillDetail = document.getElementById('skill-detail');
    var closeBtn = popup.querySelector('.close-btn');
    var lastTrigger = null;

    function showSkillDetail(skill, trigger) {
        lastTrigger = trigger || null;
        popupTitle.textContent = skill;
        skillDetail.textContent = (skillDescriptions[skill] || 'No description available.').trim();
        popup.setAttribute('aria-hidden', 'false');
        popup.classList.add('active');
        closeBtn.focus({ preventScroll: true });
    }

    function closeExperiencePopup() {
        popup.classList.remove('active');
        popup.setAttribute('aria-hidden', 'true');
        if (lastTrigger) lastTrigger.focus({ preventScroll: true });
    }

    document.querySelectorAll('.skill-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            showSkillDetail(btn.getAttribute('data-skill'), btn);
        });
    });

    closeBtn.addEventListener('click', closeExperiencePopup);

    popup.addEventListener('click', function (e) {
        if (e.target === popup) closeExperiencePopup();
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            if (popup.classList.contains('active')) closeExperiencePopup();
            else if (menu.classList.contains('open')) setMenu(false);
        }
        if (e.key === 'Tab' && popup.classList.contains('active')) {
            e.preventDefault();
            closeBtn.focus();
        }
    });
})();
