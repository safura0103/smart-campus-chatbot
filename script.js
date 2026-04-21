const chatMessages = document.getElementById('chat-messages');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const resetBtn = document.getElementById('reset-btn');
const quickReplies = document.getElementById('quick-replies');

// --- CONTEXT MEMORY SYSTEM ---
let context = {
    userInterest: null,
    lastTopic: null,
    conversationStage: 'START', // START, GUIDING, DONE
    lastBotResponseText: null
};

// --- ADVANCED INTENT DB ---
const intentDB = {
    greeting: {
        keywords: ['hi', 'hello', 'hey', 'start', 'morning', 'afternoon', 'evening'],
        responses: [
            "Hello! 👋 How can I assist you with your college journey today?",
            "Hi there! 😊 Are you looking for information on courses, admissions, or something else?",
            "Greetings! 🎓 I'm here to help you navigate your college choices. Where should we start?"
        ],
        followUp: null
    },
    courses: {
        keywords: ['course', 'courses', 'program', 'programs', 'study', 'degree', 'bca', 'bba', 'btech', 'bsc'],
        responses: [
            "We offer top-rated undergraduate programs! You can choose from B.Tech, BCA, BBA, and B.Sc.",
            "Our academic portfolio includes B.Tech for engineers, BCA for coders, BBA for future managers, and B.Sc for science enthusiasts.",
            "You have great options here: B.Tech (IT/CS), BCA, BBA, and B.Sc. Do any of these fields excite you?"
        ],
        followUp: "Which specific field are you most passionate about?"
    },
    admission: {
        keywords: ['admission', 'apply', 'enroll', 'join', 'process', 'registration', 'form'],
        responses: [
            "The admission process is fully online and very straightforward. You just need to fill out the form on our portal and submit your transcripts.",
            "Joining us is simple! 1. Apply online, 2. Upload documents, 3. Take our basic entrance test, and 4. Pay the fee.",
            "Ready to apply? Our registration is open online. The basic requirements are your 10th and 12th-grade marksheets."
        ],
        followUp: "Would you like me to guide you on which course to select before you apply?"
    },
    fees: {
        keywords: ['fee', 'fees', 'cost', 'price', 'structure', 'scholarship', 'expensive'],
        responses: [
            "Tuition fees generally range from ₹60,000 to ₹1,20,000 per semester, depending on your chosen program. We also offer merit scholarships!",
            "Our fee structure is quite competitive, averaging ₹80,000 per semester. Plus, we have up to 50% scholarships for high achievers.",
            "Finances shouldn't stop you! Our courses cost between ₹60k to ₹1.2L per semester, and we provide excellent scholarship options."
        ],
        followUp: null
    },
    placements: {
        keywords: ['placement', 'placements', 'job', 'jobs', 'internship', 'recruiters', 'package'],
        responses: [
            "Our placement record is stellar at 95%! Top recruiters like Amazon and TCS regularly hire our graduates.",
            "We take careers seriously. Our highest package last year was 24 LPA, with an average of 6 LPA across all departments.",
            "You'll get full placement support, including mandatory 6-month internships in your final year with industry leaders."
        ],
        followUp: null
    },
    facilities: {
        keywords: ['facility', 'facilities', 'campus', 'hostel', 'library', 'labs', 'transport', 'wifi'],
        responses: [
            "Our 50-acre green campus features AC hostels, high-speed Wi-Fi, and a fully digitized library.",
            "We provide state-of-the-art tech labs, sports complexes, and secure campus hostels for both boys and girls.",
            "Campus life here is amazing! Enjoy 24/7 library access, modern classrooms, and reliable transport facilities."
        ],
        followUp: null
    },
    career_guidance: {
        keywords: ['career', 'future', 'scope', 'become', 'role', 'jobs'],
        responses: [
            "Your career path depends on your passion! Tech leads to Software Engineering, Business to Management, and Science to Research.",
            "Every course opens different doors. For example, B.Tech and BCA grads often become developers or data scientists.",
            "We have a dedicated career cell to help you figure out your path, whether that's corporate leadership, tech, or entrepreneurship."
        ],
        followUp: "What kind of work do you see yourself doing in 5 years?"
    },
    confusion: {
        keywords: ['unsure', 'confused', 'don\'t know', 'not sure', 'help me decide'],
        responses: [
            "It is completely normal to be unsure! Many successful students start here. Let's explore your interests.",
            "Don't worry, that's what I'm here for! Let's break it down together.",
            "Take a deep breath! Picking a major is a big decision. Let's figure out what you enjoy doing most."
        ],
        followUp: "Do you prefer working with technology/computers, managing business/people, or doing scientific experiments?"
    }
};

// --- INITIALIZATION ---
function init() {
    sendBtn.disabled = true;

    // Greeting with delay
    setTimeout(() => {
        addBotMessage("Hello! 👋 I’m your AI College Counselor. I can help you choose courses, guide admissions, and suggest careers.");
        setTimeout(() => {
            addBotMessage("To get started, what subjects or fields are you most interested in? (e.g., computers, business, science, or say 'unsure')");
        }, 1200);
    }, 500);

    // Event Listeners
    sendBtn.addEventListener('click', handleSend);
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSend();
    });
    userInput.addEventListener('input', () => {
        sendBtn.disabled = userInput.value.trim() === '';
    });
    
    resetBtn.addEventListener('click', resetChat);

    document.querySelectorAll('.qr-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            userInput.value = btn.getAttribute('data-text');
            handleSend();
        });
    });
}

// --- MESSAGE HANDLING ---
function handleSend() {
    const text = userInput.value.trim();
    if (!text) return;
    
    quickReplies.style.display = 'none';

    addUserMessage(text);
    userInput.value = '';
    sendBtn.disabled = true;

    const typingId = showTypingIndicator();
    
    // Artificial delay based on input length
    const delay = Math.min(1000 + (text.length * 20), 2500);

    setTimeout(() => {
        removeTypingIndicator(typingId);
        processEngine(text.toLowerCase());
    }, delay);
}

// --- CORE INTELLIGENCE ENGINE ---
function processEngine(input) {
    let responseObj = null;

    // 1. Check Context & Recommendations First
    if (context.conversationStage === 'START') {
        if (input.includes('computer') || input.includes('tech') || input.includes('code') || input.includes('it')) {
            context.userInterest = 'tech';
            context.lastTopic = 'courses';
            context.conversationStage = 'GUIDING';
            responseObj = {
                text: "Since you love technology, I strongly recommend checking out our BCA or B.Tech IT programs! 🚀",
                cards: [
                    { title: "B.Tech IT", desc: "4-year engineering program" },
                    { title: "BCA", desc: "3-year software development program" }
                ],
                followUp: "Would you like to know about the career scope for these, or the fee structure?"
            };
        } else if (input.includes('business') || input.includes('manage') || input.includes('commerce') || input.includes('finance')) {
            context.userInterest = 'business';
            context.lastTopic = 'courses';
            context.conversationStage = 'GUIDING';
            responseObj = {
                text: "For a business-minded person like you, our BBA program is a perfect fit! 📈",
                cards: [
                    { title: "BBA", desc: "3-year management & finance program" }
                ],
                followUp: "Should we discuss the admission process for BBA, or its placement records?"
            };
        } else if (input.includes('science') || input.includes('physics') || input.includes('biology')) {
            context.userInterest = 'science';
            context.lastTopic = 'courses';
            context.conversationStage = 'GUIDING';
            responseObj = {
                text: "Science is fascinating! 🔬 We have excellent B.Sc programs in Applied Sciences.",
                cards: [
                    { title: "B.Sc Applied Physics", desc: "Research-focused 3-year degree" }
                ],
                followUp: "Are you interested in the campus lab facilities for this course?"
            };
        }
    }

    // 2. Intent Detection (if no context override)
    if (!responseObj) {
        let matchedIntent = null;
        let highestMatches = 0;

        for (const [intentName, intentData] of Object.entries(intentDB)) {
            let matchCount = 0;
            for (const keyword of intentData.keywords) {
                if (input.includes(keyword)) {
                    matchCount++;
                }
            }
            if (matchCount > highestMatches) {
                highestMatches = matchCount;
                matchedIntent = intentName;
            }
        }

        if (matchedIntent) {
            context.lastTopic = matchedIntent;
            responseObj = {
                text: getNonRepetitiveResponse(intentDB[matchedIntent].responses),
                followUp: intentDB[matchedIntent].followUp
            };
        }
    }

    // 3. Fallback / Vague Input Handling
    if (!responseObj) {
        // Handle short vague inputs like "ok", "yes", "no"
        if (input.length < 4 || input === 'ok' || input === 'yes') {
            responseObj = {
                text: getNonRepetitiveResponse([
                    "Got it! What else would you like to explore?",
                    "Alright. Do you have any specific questions about our college?",
                    "Okay! Feel free to ask about courses, fees, or campus life."
                ])
            };
        } else {
            responseObj = {
                text: getNonRepetitiveResponse([
                    "I'm not entirely sure I understand. Could you rephrase that? You can ask about admissions, courses, or fees.",
                    "That's an interesting point, but could you specify if you are asking about a specific course or facility?",
                    "I might need a bit more clarity. Are we discussing courses, placements, or something else?"
                ])
            };
        }
    }

    // 4. Render Output
    context.lastBotResponseText = responseObj.text;
    addBotMessage(responseObj.text);
    
    if (responseObj.cards) {
        setTimeout(() => addCards(responseObj.cards), 400);
    }
    
    if (responseObj.followUp) {
        setTimeout(() => addBotMessage(responseObj.followUp), responseObj.cards ? 1200 : 800);
    }
}

// --- ANTI-REPETITION LOGIC ---
function getNonRepetitiveResponse(responsesArray) {
    if (responsesArray.length === 1) return responsesArray[0];

    // Filter out the last response to prevent consecutive repetition
    const availableResponses = responsesArray.filter(res => res !== context.lastBotResponseText);
    
    // If somehow all were filtered (shouldn't happen with our logic), fallback to array
    const pool = availableResponses.length > 0 ? availableResponses : responsesArray;
    
    // Pick random from pool
    const randomIndex = Math.floor(Math.random() * pool.length);
    return pool[randomIndex];
}

// --- UI HELPERS ---
function addUserMessage(text) {
    const div = document.createElement('div');
    div.className = 'message-wrapper user';
    div.innerHTML = `<div class="bubble">${escapeHTML(text)}</div>`;
    chatMessages.appendChild(div);
    scrollToBottom();
}

function addBotMessage(text) {
    const div = document.createElement('div');
    div.className = 'message-wrapper bot';
    div.innerHTML = `<div class="bubble">${text.replace(/\n/g, '<br>')}</div>`;
    chatMessages.appendChild(div);
    scrollToBottom();
}

function addCards(cardsArray) {
    const div = document.createElement('div');
    div.className = 'message-wrapper bot';
    
    const cardsHTML = cardsArray.map(card => `
        <div class="sugg-card">
            <h4>${card.title}</h4>
            <p>${card.desc}</p>
        </div>
    `).join('');

    div.innerHTML = `
        <div class="bubble" style="background: transparent; border: none; padding: 0;">
            <div class="card-container">
                ${cardsHTML}
            </div>
        </div>
    `;
    chatMessages.appendChild(div);
    scrollToBottom();
}

function showTypingIndicator() {
    const id = 'typing-' + Date.now();
    const div = document.createElement('div');
    div.className = 'message-wrapper bot';
    div.id = id;
    div.innerHTML = `
        <div class="bubble typing-dots">
            <div class="dot"></div>
            <div class="dot"></div>
            <div class="dot"></div>
        </div>
    `;
    chatMessages.appendChild(div);
    scrollToBottom();
    return id;
}

function removeTypingIndicator(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}

function scrollToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function resetChat() {
    chatMessages.innerHTML = '';
    quickReplies.style.display = 'flex';
    context = { userInterest: null, lastTopic: null, conversationStage: 'START', lastBotResponseText: null };
    init();
}

function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, tag => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    }[tag] || tag));
}

// Boot up
window.addEventListener('DOMContentLoaded', init);