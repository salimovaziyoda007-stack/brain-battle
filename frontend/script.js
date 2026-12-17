
const categoriesBox = document.getElementById("categories");
const quizArea = document.getElementById("quizArea");

let questions = [];
let currentQuestion = 0;
let score = 0;
let timer = null;
let timeLeft = 15;
let selectedCategory = "";

async function loadCategories() {
    try {
        const response = await fetch("/api/categories");
        if (!response.ok) throw new Error("Server bilan aloqa yo'q");

        const categories = await response.json();

        categoriesBox.innerHTML = "";

        categories.forEach(category => {
            const card = document.createElement("button");

            card.className = "category-card bg-white p-7 rounded-2xl shadow-lg";
            card.innerHTML = `
                <div class="text-5xl mb-4">${category.icon}</div>
                <h3 class="text-xl font-bold text-purple-700">${category.name}</h3>
                <p class="text-gray-500 mt-2">Boshlash uchun bosing</p>
            `;

            card.addEventListener("click", () => {
                startQuiz(category.id, category.name);
            });

            categoriesBox.appendChild(card);
        });

    } catch (error) {
        categoriesBox.textContent = "Kategoriyalar yuklanmadi!";
        console.error(error);
    }
}

async function startQuiz(categoryId, categoryName) {
    clearInterval(timer);

    selectedCategory = categoryName;
    quizArea.innerHTML = "<p class='text-white text-xl'>Savollar yuklanmoqda...</p>";

    try {
        const response = await fetch(`/api/questions/${categoryId}`);
        if (!response.ok) throw new Error("Savollar yuklanmadi");

        questions = await response.json();

        if (!Array.isArray(questions) || questions.length === 0) {
            throw new Error("Bu fanda savollar mavjud emas");
        }

        currentQuestion = 0;
        score = 0;
        categoriesBox.style.display = "none";

        showQuestion();

    } catch (error) {
        quizArea.innerHTML = `<p class="text-white">${error.message}</p>`;
    }
}

function showQuestion() {
    clearInterval(timer);

    if (currentQuestion >= questions.length) {
        showResult();
        return;
    }

    const question = questions[currentQuestion];
    timeLeft = 15;

    quizArea.innerHTML = `
        <div class="quiz-container">
            <div class="quiz-info">
                <span>📚 ${selectedCategory}</span>
                <span>❓ ${currentQuestion + 1}/${questions.length}</span>
                <span>⭐ ${score} ball</span>
                <span id="timer">⏱️ 15</span>
            </div>

            <h2 class="text-2xl font-bold mb-6">${question.question}</h2>

            <div id="answers"></div>

            <p id="feedback" class="font-bold mt-4"></p>

            <button id="nextButton" class="quiz-button hidden">
                Keyingi savol ➡️
            </button>
        </div>
    `;

    const answersBox = document.getElementById("answers");

    question.options.forEach((option, index) => {
        const button = document.createElement("button");

        button.className = "quiz-option";
        button.textContent = `${String.fromCharCode(65 + index)}. ${option}`;

        button.addEventListener("click", () => checkAnswer(index));

        answersBox.appendChild(button);
    });

    document.getElementById("nextButton")
        .addEventListener("click", nextQuestion);

    startTimer();
}

function checkAnswer(selectedIndex) {
    clearInterval(timer);

    const question = questions[currentQuestion];
    const buttons = document.querySelectorAll(".quiz-option");
    const feedback = document.getElementById("feedback");

    buttons.forEach(button => button.disabled = true);

    if (selectedIndex === question.correctAnswer) {
        score += 10;
        buttons[selectedIndex].classList.add("correct");
        feedback.textContent = "🎉 To‘g‘ri javob! +10 ball";
        feedback.style.color = "green";
    } else {
        buttons[selectedIndex].classList.add("wrong");
        buttons[question.correctAnswer].classList.add("correct");
        feedback.textContent = "❌ Noto‘g‘ri javob!";
        feedback.style.color = "red";
    }

    document.getElementById("nextButton").classList.remove("hidden");
}

function startTimer() {
    timer = setInterval(() => {
        timeLeft--;

        const timerElement = document.getElementById("timer");

        if (timerElement) {
            timerElement.textContent = `⏱️ ${timeLeft}`;
        }

        if (timeLeft <= 0) {
            clearInterval(timer);

            const buttons = document.querySelectorAll(".quiz-option");
            buttons.forEach(button => button.disabled = true);

            const correctIndex = questions[currentQuestion].correctAnswer;
            buttons[correctIndex].classList.add("correct");

            document.getElementById("feedback").textContent =
                "⏰ Vaqt tugadi!";

            document.getElementById("nextButton").classList.remove("hidden");
        }
    }, 1000);
}

function nextQuestion() {
    currentQuestion++;
    showQuestion();
}

function showResult() {
    clearInterval(timer);

    const percentage = Math.round(
        score / (questions.length * 10) * 100
    );

    quizArea.innerHTML = `
        <div class="quiz-container quiz-result">
            <h1 class="text-3xl font-bold text-purple-700 mb-5">
                🏆 O‘yin tugadi!
            </h1>

            <h2 class="text-xl mb-3">${selectedCategory}</h2>

            <p class="text-3xl font-bold mb-3">⭐ ${score} ball</p>

            <p class="text-lg mb-3">📊 Natija: ${percentage}%</p>

            <p>${questions.length} ta savoldan ${score / 10} tasiga to‘g‘ri javob berdingiz.</p>

            <button onclick="backToCategories()" class="quiz-button">
                🔄 Boshqa fan
            </button>
        </div>
    `;
}

function backToCategories() {
    clearInterval(timer);
    quizArea.innerHTML = "";
    categoriesBox.style.display = "grid";
    loadCategories();
}

loadCategories();
