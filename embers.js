/* Drifting embers, shared by the Pocket Player and Pocket DM pages. Switches off for reduce-motion. */
(function () {
    var canvas = document.getElementById('embers');
    if (!canvas || !canvas.getContext) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var ctx = canvas.getContext('2d');
    var COLOURS = ['255,191,92', '224,160,58', '255,191,92', '147,165,255', '124,189,148', '198,88,78'];
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w, h, specks = [];
    var lastScroll = window.scrollY || 0;
    var scrollShift = 0;
    window.addEventListener('scroll', function () {
        var y = window.scrollY || 0;
        scrollShift += y - lastScroll;
        lastScroll = y;
    }, { passive: true });

    function resize() {
        w = window.innerWidth; h = window.innerHeight;
        canvas.width = w * dpr; canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var target = Math.round(Math.min(140, (w * h) / 11000));
        while (specks.length < target) specks.push(make(true));
        specks.length = target;
    }
    function make(anywhere) {
        return {
            x: Math.random() * w,
            y: anywhere ? Math.random() * h : -10,
            r: 0.5 + Math.random() * 1.1,
            vy: 0.12 + Math.random() * 0.35,
            sway: Math.random() * Math.PI * 2,
            swaySpeed: 0.004 + Math.random() * 0.01,
            life: 0,
            max: 0.35 + Math.random() * 0.5,
            c: COLOURS[Math.floor(Math.random() * COLOURS.length)]
        };
    }
    function tick() {
        ctx.clearRect(0, 0, w, h);
        // move the specks with the page when it scrolls (0.7 = a touch of depth)
        var shift = scrollShift * 0.7;
        scrollShift = 0;
        for (var i = 0; i < specks.length; i++) {
            var p = specks[i];
            p.y += p.vy - shift;
            if (p.y < -10) { specks[i] = make(true); continue; }
            p.sway += p.swaySpeed;
            p.x += Math.sin(p.sway) * 0.25;
            p.life = Math.min(1, p.life + 0.01);
            // fade in at the start, fade out as it drifts down the screen
            var a = p.max * p.life * Math.max(0, 1 - p.y / h);
            if (p.y > h || a <= 0.002 && p.life >= 1) { specks[i] = make(false); continue; }
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(' + p.c + ',' + a.toFixed(3) + ')';
            ctx.shadowColor = 'rgba(' + p.c + ',' + (a * 0.9).toFixed(3) + ')';
            ctx.shadowBlur = 4;
            ctx.fill();
        }
        requestAnimationFrame(tick);
    }
    window.addEventListener('resize', resize);
    resize();
    requestAnimationFrame(tick);
})();
