// Subtle cursor glow and particle field
const glow = document.querySelector('.cursor-glow');
window.addEventListener('pointermove', e => {
    glow.style.left = e.clientX + 'px';
    glow.style.top = e.clientY + 'px';
    glow.style.opacity = '1';
});
const canvas = document.getElementById('particles'),
    ctx = canvas.getContext('2d');
let dots = [];

function resize() {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    dots = Array.from({ length: Math.min(75, Math.floor(innerWidth / 18)) }, () => ({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, vx: (Math.random() - .5) * .24, vy: (Math.random() - .5) * .24, r: Math.random() * 1.5 + .4 }));
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < dots.length; i++) {
        let p = dots[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(160,157,255,.55)';
        ctx.fill();
        for (let j = i + 1; j < dots.length; j++) {
            let q = dots[j],
                d = Math.hypot(p.x - q.x, p.y - q.y);
            if (d < 115) {
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(q.x, q.y);
                ctx.strokeStyle = `rgba(126,151,255,${(1-d/115)*.12})`;
                ctx.stroke();
            }
        }
    }
    requestAnimationFrame(draw);
}
resize();
draw();
addEventListener('resize', resize);

// Typing role
const roleEl = document.getElementById('typedRole'),
    roles = ['AI/ML Engineer', 'Software Developer', 'Curious Problem Solver'];
let ri = 0,
    ci = 0,
    del = false;

function type() {
    let word = roles[ri];
    roleEl.textContent = word.slice(0, ci);
    if (!del && ci < word.length) {
        ci++;
        setTimeout(type, 85)
    } else if (!del) {
        del = true;
        setTimeout(type, 1350)
    } else if (ci > 0) {
        ci--;
        setTimeout(type, 38)
    } else {
        del = false;
        ri = (ri + 1) % roles.length;
        setTimeout(type, 300)
    }
}
type();

// Scroll reveal
const observer = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target)
    }
}), { threshold: .12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// Mobile nav
const menu = document.getElementById('menuToggle'),
    nav = document.getElementById('nav');
menu.addEventListener('click', () => {
    let open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', open)
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false')
}));

// Profile card tilt
const tilt = document.querySelector('.tilt-card');
if (matchMedia('(pointer:fine)').matches) {
    tilt.addEventListener('pointermove', e => {
        let r = tilt.getBoundingClientRect(),
            x = (e.clientX - r.left) / r.width - .5,
            y = (e.clientY - r.top) / r.height - .5;
        tilt.style.transform = `rotateY(${x*9}deg) rotateX(${-y*9}deg)`
    });
    tilt.addEventListener('pointerleave', () => tilt.style.transform = 'rotateY(0) rotateX(0)');
}

// Mini-game tabs
document.querySelectorAll('.game-tab').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('.game-tab').forEach(b => b.classList.toggle('active', b === btn));
    ['ttt', 'flappy', 'memory'].forEach(g =>
        document.getElementById('game-' + g).classList.toggle(
            'hidden',
            g !== btn.dataset.game
        )
    );
}));

// Tic Tac Toe: player X vs simple computer O
let board = Array(9).fill(''),
    tttOver = false;
const winLines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];
const cells = [...document.querySelectorAll('#tttBoard button')],
    tttStatus = document.getElementById('tttStatus');

function winner(b) { for (const line of winLines) { let [a, c, d] = line; if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a] } return b.every(Boolean) ? 'draw' : null }

function paintTTT() {
    cells.forEach((c, i) => {
        c.textContent = board[i];
        c.disabled = !!board[i] || tttOver;
        c.style.color = board[i] === 'X' ? '#a99aff' : '#65d4ff'
    });
    let w = winner(board);
    if (w) {
        tttOver = true;
        tttStatus.textContent = w === 'draw' ? 'It’s a draw!' : w === 'X' ? 'You win! 🎉' : 'Computer wins. Try again!';
        cells.forEach(c => c.disabled = true)
    }
}

function computerMove() {
    if (tttOver) return;
    let empty = board.map((v, i) => v ? null : i).filter(v => v !== null);
    if (!empty.length) return;
    let move = empty.find(i => {
        let b = [...board];
        b[i] = 'O';
        return winner(b) === 'O'
    });
    if (move === undefined) move = empty.find(i => {
        let b = [...board];
        b[i] = 'X';
        return winner(b) === 'X'
    });
    if (move === undefined) move = empty.includes(4) ? 4 : empty[Math.floor(Math.random() * empty.length)];
    board[move] = 'O';
    paintTTT()
}
cells.forEach((c, i) => c.addEventListener('click', () => {
    if (board[i] || tttOver) return;
    board[i] = 'X';
    paintTTT();
    if (!tttOver) setTimeout(computerMove, 350)
}));
document.getElementById('tttReset').addEventListener('click', () => {
    board = Array(9).fill('');
    tttOver = false;
    tttStatus.textContent = 'Your turn — you’re X.';
    paintTTT()
});

// flappy

// FLAPPY BIRD GAME


const flappyCanvas = document.getElementById('flappyCanvas');
const fctx = flappyCanvas.getContext('2d');

const flappyScoreEl = document.getElementById('flappyScore');
const flappyBestEl = document.getElementById('flappyBest');
const flappyStatus = document.getElementById('flappyStatus');

const FW = flappyCanvas.width;
const FH = flappyCanvas.height;

let bird, pipes, score, bestScore;
let velocity, gameState, animationId;
let frame;

bestScore = Number(localStorage.getItem('flappyBest') || 0);
flappyBestEl.textContent = bestScore;

// Reset game
function resetFlappy() {
    cancelAnimationFrame(animationId);

    bird = {
        x: 85,
        y: 250,
        radius: 13
    };

    velocity = 0;
    pipes = [];
    score = 0;
    frame = 0;
    gameState = 'ready';

    flappyScoreEl.textContent = '0';

    flappyStatus.textContent =
        'Press SPACE or tap to start flying!';

    drawFlappy();
}

// Draw background
function drawFlappy() {
    const gradient = fctx.createLinearGradient(0, 0, 0, FH);

    gradient.addColorStop(0, '#70c5ce');
    gradient.addColorStop(1, '#d9f3cf');

    fctx.fillStyle = gradient;
    fctx.fillRect(0, 0, FW, FH);

    // Clouds
    fctx.fillStyle = 'rgba(255,255,255,0.65)';

    [
        [65, 90],
        [245, 145],
        [170, 55]
    ].forEach(([x, y]) => {
        fctx.beginPath();
        fctx.arc(x, y, 17, 0, Math.PI * 2);
        fctx.arc(x + 18, y + 5, 14, 0, Math.PI * 2);
        fctx.arc(x - 17, y + 7, 12, 0, Math.PI * 2);
        fctx.fill();
    });

    // Pipes
    pipes.forEach(pipe => {
        fctx.fillStyle = '#38a852';

        // Upper pipe
        fctx.fillRect(
            pipe.x, 0, 62, pipe.gapY - 75
        );

        fctx.fillRect(
            pipe.x - 5, pipe.gapY - 90, 72, 15
        );

        // Lower pipe
        fctx.fillRect(
            pipe.x, pipe.gapY + 75,
            62, FH - pipe.gapY
        );

        fctx.fillRect(
            pipe.x - 5, pipe.gapY + 75,
            72, 15
        );

        // Pipe highlights
        fctx.fillStyle = 'rgba(255,255,255,0.18)';
        fctx.fillRect(pipe.x + 8, 0, 6, pipe.gapY - 90);
        fctx.fillRect(pipe.x + 8, pipe.gapY + 90, 6, FH);
    });

    // Ground
    fctx.fillStyle = '#d4b36a';
    fctx.fillRect(0, FH - 20, FW, 20);

    fctx.fillStyle = '#79bf49';
    fctx.fillRect(0, FH - 24, FW, 5);

    // Bird
    fctx.save();

    fctx.translate(bird.x, bird.y);
    fctx.rotate(Math.min(Math.PI / 4, Math.max(-0.4, velocity * 0.055)));

    fctx.fillStyle = '#ffd43b';
    fctx.beginPath();
    fctx.arc(0, 0, bird.radius, 0, Math.PI * 2);
    fctx.fill();

    // Wing
    fctx.fillStyle = '#f5a623';
    fctx.beginPath();
    fctx.ellipse(-5, 5, 7, 4, 0, 0, Math.PI * 2);
    fctx.fill();

    // Eye
    fctx.fillStyle = '#ffffff';
    fctx.beginPath();
    fctx.arc(6, -5, 5, 0, Math.PI * 2);
    fctx.fill();

    fctx.fillStyle = '#222222';
    fctx.beginPath();
    fctx.arc(8, -5, 2, 0, Math.PI * 2);
    fctx.fill();

    // Beak
    fctx.fillStyle = '#ff8c32';
    fctx.beginPath();
    fctx.moveTo(10, 0);
    fctx.lineTo(21, 4);
    fctx.lineTo(10, 8);
    fctx.fill();

    fctx.restore();

    // Start and game-over overlays
    if (gameState !== 'playing') {
        fctx.fillStyle = 'rgba(8,9,20,0.65)';
        fctx.fillRect(35, 195, 290, 110);

        fctx.textAlign = 'center';
        fctx.fillStyle = '#ffffff';
        fctx.font = 'bold 25px Arial';

        fctx.fillText(
            gameState === 'ready' ? 'FLAPPY BIRD' : 'GAME OVER',
            FW / 2, 235
        );

        fctx.font = '15px Arial';

        fctx.fillText(
            gameState === 'ready' ?
            'Tap or press SPACE to fly' :
            'Press Restart to play again',
            FW / 2, 270
        );
    }
}

// Start or flap
function flapBird() {
    if (gameState === 'over') return;

    if (gameState === 'ready') {
        gameState = 'playing';
        flappyStatus.textContent = 'Keep flying! Avoid the pipes.';
        velocity = -7.2;
        animationId = requestAnimationFrame(flappyLoop);
        return;
    }

    velocity = -7.2;
}

// Collision detection
function checkCollision(pipe) {
    const r = bird.radius;

    const hitPipe =
        bird.x + r > pipe.x &&
        bird.x - r < pipe.x + 62 &&
        (
            bird.y - r < pipe.gapY - 75 ||
            bird.y + r > pipe.gapY + 75
        );

    return hitPipe ||
        bird.y - r < 0 ||
        bird.y + r > FH - 24;
}

// Game loop
function flappyLoop() {
    if (gameState !== 'playing') return;

    frame++;

    velocity += 0.38;
    bird.y += velocity;

    // Create pipes
    if (frame % 100 === 0) {
        pipes.push({
            x: FW,
            gapY: 120 + Math.random() * 240,
            passed: false
        });
    }

    // Move pipes and check score
    pipes.forEach(pipe => {
        pipe.x -= 2.5;

        if (!pipe.passed && pipe.x + 62 < bird.x) {
            pipe.passed = true;
            score++;

            flappyScoreEl.textContent = score;

            if (score > bestScore) {
                bestScore = score;
                flappyBestEl.textContent = bestScore;

                localStorage.setItem(
                    'flappyBest',
                    bestScore
                );
            }
        }

        if (checkCollision(pipe)) {
            endFlappy();
        }
    });

    pipes = pipes.filter(pipe => pipe.x > -75);

    drawFlappy();

    if (gameState === 'playing') {
        animationId = requestAnimationFrame(flappyLoop);
    }
}

// Game over
function endFlappy() {
    gameState = 'over';

    flappyStatus.textContent =
        `Game over! Your score: ${score}. Try again!`;

    drawFlappy();
}

// Keyboard controls
document.addEventListener('keydown', e => {
    if (
        e.code === 'Space' &&
        !document.getElementById('game-flappy').classList.contains('hidden')
    ) {
        e.preventDefault();
        flapBird();
    }
});

// Mouse and mobile touch controls
flappyCanvas.addEventListener('pointerdown', e => {
    e.preventDefault();
    flapBird();
});

// Restart
document.getElementById('flappyReset')
    .addEventListener('click', resetFlappy);

// Initialize game
resetFlappy();

// Memory Match
const emojis = ['🚀', '🧠', '💎', '🎧', '🌙', '⚡', '🎯', '🪐'];
let deck = [],
    first = null,
    lock = false,
    moves = 0,
    matches = 0;

function setupMemory() {
    deck = [...emojis, ...emojis].sort(() => Math.random() - .5);
    first = null;
    lock = false;
    moves = 0;
    matches = 0;
    document.getElementById('memoryMoves').textContent = '0';
    document.getElementById('memoryStatus').textContent = 'Find all matching pairs.';
    let root = document.getElementById('memoryBoard');
    root.innerHTML = '';
    deck.forEach((emoji, i) => {
        let b = document.createElement('button');
        b.className = 'memory-card';
        b.textContent = '?';
        b.setAttribute('aria-label', 'Hidden card');
        b.addEventListener('click', () => flip(b, i));
        root.appendChild(b)
    })
}

function flip(btn, i) {
    if (lock || btn.classList.contains('matched') || btn === first) return;
    btn.textContent = deck[i];
    btn.setAttribute('aria-label', deck[i]);
    if (!first) {
        first = btn;
        first.dataset.index = i;
        return
    }
    moves++;
    document.getElementById('memoryMoves').textContent = moves;
    let firstIndex = Number(first.dataset.index);
    if (deck[firstIndex] === deck[i]) {
        first.classList.add('matched');
        btn.classList.add('matched');
        first = null;
        matches++;
        if (matches === 8) document.getElementById('memoryStatus').textContent = `You matched every pair in ${moves} moves! 🎉`
    } else {
        lock = true;
        let previous = first;
        first = null;
        setTimeout(() => {
            previous.textContent = '?';
            btn.textContent = '?';
            previous.setAttribute('aria-label', 'Hidden card');
            btn.setAttribute('aria-label', 'Hidden card');
            lock = false
        }, 750)
    }
}
document.getElementById('memoryReset').addEventListener('click', setupMemory);
setupMemory();

// Contact form opens an email draft; no server-side form service is configured.
document.getElementById('contactForm').addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(e.currentTarget),
        subject = encodeURIComponent('Portfolio enquiry from ' + d.get('name')),
        body = encodeURIComponent(`Name: ${d.get('name')}\nEmail: ${d.get('email')}\n\n${d.get('message')}`);
    location.href = `mailto:vedanta810@gmail.com?subject=${subject}&body=${body}`;
});
document.getElementById('year').textContent = new Date().getFullYear();