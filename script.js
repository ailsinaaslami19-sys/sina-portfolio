// =========================================================
// 1. بوم سه‌بعدی: شبکه عصبی ذرات
// =========================================================
const canvas = document.getElementById('webgl-canvas');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 15;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// ذرات
const particlesCount = 600;
const positions = new Float32Array(particlesCount * 3);
const colors = new Float32Array(particlesCount * 3);

const colorOptions = [
    new THREE.Color('#8b5cf6'),
    new THREE.Color('#ec4899'),
    new THREE.Color('#22d3ee')
];

const particleData = [];
for (let i = 0; i < particlesCount; i++) {
    const x = (Math.random() - 0.5) * 30;
    const y = (Math.random() - 0.5) * 30;
    const z = (Math.random() - 0.5) * 30;

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    const color = colorOptions[Math.floor(Math.random() * colorOptions.length)];
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;

    particleData.push({
        baseX: x, baseY: y, baseZ: z,
        speed: Math.random() * 0.02 + 0.005,
        offset: Math.random() * Math.PI * 2
    });
}

const geometry = new THREE.BufferGeometry();
geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

const material = new THREE.PointsMaterial({
    size: 0.15,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
});

const particlesMesh = new THREE.Points(geometry, material);
scene.add(particlesMesh);

// خطوط اتصال بین ذرات نزدیک (شبکه عصبی)
const lineGeometry = new THREE.BufferGeometry();
const linePositions = new Float32Array(particlesCount * particlesCount * 3);
let lineCount = 0;

const maxLines = 2000;
for (let i = 0; i < particlesCount; i++) {
    for (let j = i + 1; j < particlesCount; j++) {
        const dx = positions[i * 3] - positions[j * 3];
        const dy = positions[i * 3 + 1] - positions[j * 3 + 1];
        const dz = positions[i * 3 + 2] - positions[j * 3 + 2];
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (dist < 4 && lineCount < maxLines) {
            linePositions[lineCount * 6] = positions[i * 3];
            linePositions[lineCount * 6 + 1] = positions[i * 3 + 1];
            linePositions[lineCount * 6 + 2] = positions[i * 3 + 2];
            linePositions[lineCount * 6 + 3] = positions[j * 3];
            linePositions[lineCount * 6 + 4] = positions[j * 3 + 1];
            linePositions[lineCount * 6 + 5] = positions[j * 3 + 2];
            lineCount++;
        }
    }
}

const lineGeo = new THREE.BufferGeometry();
lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions.slice(0, lineCount * 6), 3));
const lineMat = new THREE.LineBasicMaterial({
    color: '#8b5cf6',
    transparent: true,
    opacity: 0.1,
    blending: THREE.AdditiveBlending
});
const linesMesh = new THREE.LineSegments(lineGeo, lineMat);
scene.add(linesMesh);

// ستاره‌های دور
const starsGeo = new THREE.BufferGeometry();
const starsCount = 2000;
const starPos = new Float32Array(starsCount * 3);
for (let i = 0; i < starsCount * 3; i++) {
    starPos[i] = (Math.random() - 0.5) * 200;
}
starsGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
const starsMat = new THREE.PointsMaterial({ size: 0.2, color: '#ffffff', transparent: true, opacity: 0.4 });
const starsField = new THREE.Points(starsGeo, starsMat);
scene.add(starsField);

// =========================================================
// 2. تعاملات ماوس و اسکرول
// =========================================================
const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
window.addEventListener('mousemove', (e) => {
    mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
});

let scrollY = 0;
let targetScroll = 0;
window.addEventListener('scroll', () => {
    targetScroll = window.scrollY;
    const total = document.documentElement.scrollHeight - window.innerHeight;
    document.getElementById('progress').style.width = (window.scrollY / total * 100) + '%';
});

// =========================================================
// 3. حلقه انیمیشن
// =========================================================
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();

    // حرکت نرم ماوس
    mouse.x += (mouse.targetX - mouse.x) * 0.05;
    mouse.y += (mouse.targetY - mouse.y) * 0.05;

    // حرکت نرم اسکرول
    scrollY += (targetScroll - scrollY) * 0.05;

    // به‌روزرسانی موقعیت ذرات (شبکه عصبی زنده)
    const positionsArray = particlesMesh.geometry.attributes.position.array;
    for (let i = 0; i < particlesCount; i++) {
        const data = particleData[i];
        positionsArray[i * 3] = data.baseX + Math.sin(elapsed * data.speed + data.offset) * 0.5;
        positionsArray[i * 3 + 1] = data.baseY + Math.cos(elapsed * data.speed + data.offset) * 0.5;
        positionsArray[i * 3 + 2] = data.baseZ + Math.sin(elapsed * data.speed + data.offset) * 0.5;
    }
    particlesMesh.geometry.attributes.position.needsUpdate = true;

    // چرخش کل شبکه
    particlesMesh.rotation.y = mouse.x * 0.5 + elapsed * 0.02;
    particlesMesh.rotation.x = -mouse.y * 0.5;
    linesMesh.rotation.y = particlesMesh.rotation.y;
    linesMesh.rotation.x = particlesMesh.rotation.x;

    starsField.rotation.y = elapsed * 0.01;

    // حرکت دوربین با اسکرول
    camera.position.z = 15 - (scrollY * 0.003);
    if (camera.position.z < 5) camera.position.z = 5;

    // نگاه دوربین با ماوس
    camera.position.x += (mouse.x * 2 - camera.position.x) * 0.05;
    camera.position.y += (mouse.y * 2 - camera.position.y) * 0.05;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
}
animate();

// =========================================================
// 4. ماوس سفارشی
// =========================================================
const cursor = document.getElementById('cursor');
const cursorFollower = document.getElementById('cursorFollower');
let cursorX = 0, cursorY = 0;
let followerX = 0, followerY = 0;

document.addEventListener('mousemove', (e) => {
    cursorX = e.clientX;
    cursorY = e.clientY;
});

function updateCursor() {
    followerX += (cursorX - followerX) * 0.15;
    followerY += (cursorY - followerY) * 0.15;
    cursor.style.left = cursorX + 'px';
    cursor.style.top = cursorY + 'px';
    cursorFollower.style.left = followerX + 'px';
    cursorFollower.style.top = followerY + 'px';
    requestAnimationFrame(updateCursor);
}
updateCursor();

// =========================================================
// 5. لودینگ
// =========================================================
window.addEventListener('load', () => {
    setTimeout(() => document.getElementById('loader').classList.add('hidden'), 2200);
});

// =========================================================
// 6. منو موبایل
// =========================================================
const menuBtn = document.getElementById('menuBtn');
const navLinks = document.getElementById('navLinks');

menuBtn.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    menuBtn.textContent = navLinks.classList.contains('open') ? '✕' : '☰';
});

navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuBtn.textContent = '☰';
    });
});

// =========================================================
// 7. Reveal در اسکرول
// =========================================================
const reveals = document.querySelectorAll('.bento-item, .service-card, .skill-card, .gallery-item, .timeline-card, .testimonial, .contact-big, .section-header');
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.1 });

reveals.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = (i % 8) * 0.05 + 's';
    revealObserver.observe(el);
});

// =========================================================
// 8. نوارهای مهارت
// =========================================================
const skillFills = document.querySelectorAll('.fill');
const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const el = entry.target;
            el.style.width = el.style.getPropertyValue('--w');
            skillObserver.unobserve(el);
        }
    });
}, { threshold: 0.5 });
skillFills.forEach(f => skillObserver.observe(f));

// =========================================================
// 9. شمارنده‌ها
// =========================================================
const counters = document.querySelectorAll('.counter-box .num');
const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const counter = entry.target;
            const target = +counter.dataset.target;
            let count = 0;
            const step = target / 60;
            const update = () => {
                count += step;
                if (count < target) {
                    counter.textContent = Math.ceil(count);
                    requestAnimationFrame(update);
                } else {
                    counter.textContent = target;
                }
            };
            update();
            counterObserver.unobserve(counter);
        }
    });
}, { threshold: 0.5 });
counters.forEach(c => counterObserver.observe(c));

// =========================================================
// 10. افکت Tilt سه‌بعدی روی کارت‌ها
// =========================================================
document.querySelectorAll('.tilt').forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        const rx = ((y - cy) / cy) * -6;
        const ry = ((x - cx) / cx) * 6;
        card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-5px)`;
    });
    card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
    });
});

// =========================================================
// 11. افکت Tilt سه‌بعدی لوکس روی گالری پروژه‌ها
// =========================================================
document.querySelectorAll('.gallery-item').forEach(item => {
    item.addEventListener('mousemove', (e) => {
        const rect = item.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const cx = rect.width / 2;
        const cy = rect.height / 2;

        const rotateX = ((y - cy) / cy) * -4;
        const rotateY = ((x - cx) / cx) * 4;

        item.style.transform = `
            perspective(1500px) 
            rotateX(${rotateX}deg) 
            rotateY(${rotateY}deg) 
            translateY(-10px) 
            scale(1.02)
        `;
    });

    item.addEventListener('mouseleave', () => {
        item.style.transform = '';
    });
});

// =========================================================
// 12. افکت Magnetic روی دکمه‌ها
// =========================================================
document.querySelectorAll('.magnetic').forEach(el => {
    el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        el.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`;
    });
    el.addEventListener('mouseleave', () => {
        el.style.transform = 'translate(0,0)';
    });
});

// =========================================================
// 13. Parallax روی هیرو
// =========================================================
const heroContent = document.querySelector('.parallax');
if (heroContent) {
    window.addEventListener('mousemove', (e) => {
        const x = (e.clientX / window.innerWidth - 0.5) * 20;
        const y = (e.clientY / window.innerHeight - 0.5) * 20;
        heroContent.style.transform = `translate(${x}px, ${y}px)`;
    });
}

// =========================================================
// 14. ریسایز
// =========================================================
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
// ===================================================
// ✅ افزودنی‌های جدید (فقط به انتهای script.js اضافه شود)
// ===================================================

// --- #۱: تغییر زبان FA / EN ---
const langBtn = document.getElementById('langBtn');
let currentLang = 'fa';

langBtn.addEventListener('click', () => {
    currentLang = currentLang === 'fa' ? 'en' : 'fa';

    if (currentLang === 'en') {
        document.documentElement.setAttribute('dir', 'ltr');
        document.documentElement.setAttribute('lang', 'en');
        langBtn.textContent = 'FA';
    } else {
        document.documentElement.setAttribute('dir', 'rtl');
        document.documentElement.setAttribute('lang', 'fa');
        langBtn.textContent = 'EN';
    }

    // ترجمه همه عناصر دارای data-fa و data-en
    document.querySelectorAll('[data-fa][data-en]').forEach(el => {
        el.innerHTML = el.getAttribute('data-' + currentLang);
    });

    // ترجمه متن nav links (data-text هم عوض شود)
    document.querySelectorAll('.nav-links a').forEach(a => {
        const fa = a.getAttribute('data-fa');
        const en = a.getAttribute('data-en');
        a.setAttribute('data-text', currentLang === 'fa' ? fa : en);
    });
});

// --- #۳: تغییر تم رنگی (۶ تم) ---
const themeBtn = document.getElementById('themeBtn');
const themes = ['dark-purple', 'dark-red', 'dark-blue', 'light', 'light-warm', 'light-green'];
const themeLabels = {
    'dark-purple': '🎨',
    'dark-red': '🔴',
    'dark-blue': '🔵',
    'light': '☀️',
    'light-warm': '🌅',
    'light-green': '🌿'
};

let currentThemeIndex = 0;

themeBtn.addEventListener('click', () => {
    currentThemeIndex = (currentThemeIndex + 1) % themes.length;
    const newTheme = themes[currentThemeIndex];
    document.documentElement.setAttribute('data-theme', newTheme);
    themeBtn.textContent = themeLabels[newTheme];
});

// --- #۶: اگر عکس لود نشد، جایگزین ---
document.querySelectorAll('img[src="profile.jpg"]').forEach(img => {
    img.addEventListener('error', () => {
        // اگر profile.jpg وجود نداشت، یک placeholder با حرف AS نشان بده
        const wrapper = document.createElement('div');
        wrapper.style.cssText = `
            width: ${img.classList.contains('loader-avatar') ? '70px' : img.classList.contains('footer-avatar') ? '48px' : '34px'};
            height: ${img.classList.contains('loader-avatar') ? '70px' : img.classList.contains('footer-avatar') ? '48px' : '34px'};
            border-radius: 50%;
            background: linear-gradient(135deg, var(--primary), var(--secondary));
            color: #fff;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-weight: 900;
            font-family: 'Space Grotesk', sans-serif;
            font-size: ${img.classList.contains('loader-avatar') ? '24px' : img.classList.contains('footer-avatar') ? '16px' : '12px'};
            border: 2px solid var(--primary);
        `;
        wrapper.textContent = 'AS';
        img.parentNode.replaceChild(wrapper, img);
    });
});

// --- اسکرول نرم برای منوی موبایل (باز و بسته) ---
// (بخش موجود در کد قبلی شما دست‌نخورده باقی می‌ماند)

// --- #۲ و #۴ و #۵: هیچ کد JS اضافه‌ای نیاز نیست چون از HTML و لینک‌های مستقیم استفاده کرده‌ایم ---