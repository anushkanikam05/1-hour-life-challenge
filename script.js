// Game State
let age = 0;
let timeLeft = 3600; // 60 minutes in seconds
let stats = { happiness: 50, wealth: 20, health: 80, social: 50 };
let history = [];
let gameActive = true;

// Music Setup
const music = new Audio();
music.src = 'assets/music/bg-music.mp3';
music.loop = true;
let isPlaying = false;

// Scenarios Database
const scenarios = [
    {
        id: 'infant_1',
        ageRange: [1, 5],
        tag: 'CHILDHOOD',
        text: "Your parents offer you broccoli or a cookie. What do you reach for?",
        choices: [
            { text: "Broccoli", effect: { health: 10, happiness: -5 }, log: "Focused on health early." },
            { text: "Cookie", effect: { health: -5, happiness: 10 }, log: "Chose the sweet life." }
        ]
    },
    {
        id: 'teen_1',
        ageRange: [13, 19],
        tag: 'SOCIAL',
        text: "A group of popular kids invites you to skip class. What do you do?",
        choices: [
            { text: "Go with them", effect: { social: 15, wealth: -5, happiness: 10 }, log: "Socialized but neglected studies." },
            { text: "Stay in class", effect: { social: -10, wealth: 10, happiness: -5 }, log: "Prioritized education over popularity." }
        ]
    },
    {
        id: 'adult_1',
        ageRange: [22, 35],
        tag: 'CAREER',
        text: "You have enough savings for a risky startup or a stable corporate job.",
        choices: [
            { text: "Startup", effect: { wealth: 30, health: -15, happiness: 10 }, log: "Took a huge career risk." },
            { text: "Corporate", effect: { wealth: 10, health: 5, social: 5 }, log: "Chose stability." }
        ]
    }
    // Add more scenarios following this pattern...
];

// Core Engine
function init() {
    updateStatsUI();
    const gameTimer = setInterval(() => {
        if (!gameActive) {
            clearInterval(gameTimer);
            return;
        }

        // 1 Hour = 80 Years. 3600s / 80 = 45s per year.
        // For testing/demonstration, let's age every 5 seconds.
        if (timeLeft % 5 === 0) {
            age++;
            updateAgeDisplay();
            checkEvents();
        }

        timeLeft--;
        updateClockDisplay();

        if (age >= 80 || timeLeft <= 0) {
            endGame();
        }
    }, 1000);
}

function updateAgeDisplay() {
    document.getElementById('age-display').innerText = age;
    let stage = "Old Age";
    if (age < 5) stage = "Infancy";
    else if (age < 13) stage = "Childhood";
    else if (age < 20) stage = "Teenage";
    else if (age < 40) stage = "Adult";
    else if (age < 60) stage = "Midlife";
    
    document.getElementById('life-stage').innerText = stage;
}

function updateClockDisplay() {
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    document.getElementById('clock-display').innerText = 
        `${mins}:${secs.toString().padStart(2, '0')}`;
}

function checkEvents() {
    // Randomly trigger a scenario suitable for the current age
    const available = scenarios.filter(s => age >= s.ageRange[0] && age <= s.ageRange[1]);
    if (available.length > 0 && Math.random() > 0.7) {
        showScenario(available[Math.floor(Math.random() * available.length)]);
    }
}

function showScenario(scenario) {
    const card = document.getElementById('scenario-card');
    const text = document.getElementById('scenario-text');
    const tag = document.getElementById('event-tag');
    const container = document.getElementById('choices-container');

    tag.innerText = scenario.tag;
    text.innerText = scenario.text;
    container.innerHTML = '';

    scenario.choices.forEach(choice => {
        const btn = document.createElement('button');
        btn.className = 'choice-btn';
        btn.innerText = choice.text;
        btn.onclick = () => makeChoice(choice, scenario);
        container.appendChild(btn);
    });

    card.classList.remove('hidden');
}

function makeChoice(choice, scenario) {
    // Update Stats
    for (let s in choice.effect) {
        stats[s] = Math.min(100, Math.max(0, stats[s] + choice.effect[s]));
    }
    
    history.push({ age: age, text: choice.log });
    updateStatsUI();
    document.getElementById('scenario-card').classList.add('hidden');
    
    // Emotional UI check
    if (stats.happiness < 30) document.body.classList.add('sad-ui');
    else document.body.classList.remove('sad-ui');
}

function updateStatsUI() {
    document.getElementById('stat-happiness').style.width = stats.happiness + '%';
    document.getElementById('stat-wealth').style.width = stats.wealth + '%';
    document.getElementById('stat-health').style.width = stats.health + '%';
    document.getElementById('stat-social').style.width = stats.social + '%';

    // Color logic
    document.querySelectorAll('.fill').forEach(fill => {
        const val = parseInt(fill.style.width);
        if (val < 30) fill.style.background = '#ff4d4d';
        else if (val < 60) fill.style.background = '#ffd166';
        else fill.style.background = '#4ecca3';
    });
}

function endGame() {
    gameActive = false;
    document.getElementById('end-screen').classList.remove('hidden');
    
    let result = "";
    if (stats.wealth > 70 && stats.social < 30) result = "You died rich but utterly alone.";
    else if (stats.happiness > 70 && stats.health > 70) result = "A legendary, blissful journey.";
    else if (stats.health < 20) result = "Life was cut short by poor health.";
    else result = "You lived a balanced, quiet life.";

    document.getElementById('end-summary').innerText = result;
    
    const timeline = document.getElementById('timeline-recap');
    timeline.innerHTML = '<h3>Life Milestones:</h3>';
    history.forEach(h => {
        timeline.innerHTML += `<p>Age ${h.age}: ${h.text}</p>`;
    });
}

// Audio Toggle
document.getElementById('toggle-music').onclick = () => {
    if (isPlaying) {
        music.pause();
        document.getElementById('toggle-music').innerText = "🎵 Play Music";
    } else {
        music.play();
        document.getElementById('toggle-music').innerText = "⏸ Pause Music";
    }
    isPlaying = !isPlaying;
};

document.getElementById('volume-slider').oninput = (e) => {
    music.volume = e.target.value;
};

// Start Game
init();