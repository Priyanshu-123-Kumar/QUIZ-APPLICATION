let quizzes = JSON.parse(localStorage.getItem('quizzes')) || [];
    let currentQuiz = null, currentQuestionIndex = 0, timer = null, timeLeft = 0, userAnswers = [];

    function showSection(id) {
      document.querySelectorAll('section').forEach(sec => sec.classList.add('hidden'));
      document.getElementById(id).classList.remove('hidden');
      if (id === 'adminPanel') loadAdminPanel();
      if (id === 'takeQuiz') loadQuizList();
    }

    function addQuestion() {
      const container = document.getElementById('questionsContainer');
      const box = document.createElement('div');
      box.className = 'question-box';
      box.innerHTML = `
        <input type="text" placeholder="Question" class="q-text">
        <input type="text" placeholder="Option A" class="opt">
        <input type="text" placeholder="Option B" class="opt">
        <input type="text" placeholder="Option C" class="opt">
        <input type="text" placeholder="Option D" class="opt">
        <select class="correctAnswer">
          <option value="">Correct Answer</option>
          <option value="0">A</option>
          <option value="1">B</option>
          <option value="2">C</option>
          <option value="3">D</option>
        </select>
      `;
      container.appendChild(box);
    }

    function saveQuiz() {
      const title = document.getElementById('quizTitle').value;
      const time = parseInt(document.getElementById('quizTime').value || '0');
      const boxes = document.querySelectorAll('.question-box');
      const questions = Array.from(boxes).map(box => {
        const q = box.querySelector('.q-text').value;
        const options = Array.from(box.querySelectorAll('.opt')).map(opt => opt.value);
        const answer = parseInt(box.querySelector('.correctAnswer').value);
        return { q, options, answer };
      });
      if (!title || questions.some(q => !q.q || q.options.includes("") || isNaN(q.answer))) {
        alert("Please complete all fields.");
        return;
      }
      quizzes.push({ title, time, questions });
      localStorage.setItem('quizzes', JSON.stringify(quizzes));
      alert('Quiz saved!');
      document.getElementById('questionsContainer').innerHTML = '';
      document.getElementById('quizTitle').value = '';
      document.getElementById('quizTime').value = '';
    }

    function loadQuizList() {
      const list = document.getElementById('quizSelectList');
      list.innerHTML = '';
      quizzes.forEach((quiz, i) => {
        const li = document.createElement('li');
        li.innerHTML = `<button onclick="startQuiz(${i})">${quiz.title}</button>`;
        list.appendChild(li);
      });
    }

    function startQuiz(index) {
      currentQuiz = quizzes[index];
      currentQuestionIndex = 0;
      userAnswers = Array(currentQuiz.questions.length).fill(null);
      document.getElementById('quizBox').classList.remove('hidden');
      document.getElementById('quizResult').classList.add('hidden');
      if (currentQuiz.time > 0) {
        timeLeft = currentQuiz.time;
        updateTimer();
        timer = setInterval(() => {
          timeLeft--;
          updateTimer();
          if (timeLeft <= 0) {
            clearInterval(timer);
            submitQuiz();
          }
        }, 1000);
      }
      showQuestion();
    }

    function updateTimer() {
      document.getElementById('timerBox').textContent = `⏳ Time Left: ${timeLeft}s`;
    }

    function showQuestion() {
      const q = currentQuiz.questions[currentQuestionIndex];
      const container = document.getElementById('quizQuestion');
      container.innerHTML = `<div><strong>Q${currentQuestionIndex + 1}: ${q.q}</strong></div>`;
      q.options.forEach((opt, i) => {
        const checked = userAnswers[currentQuestionIndex] === i ? 'checked' : '';
        container.innerHTML += `
          <div>
            <label>
              <input type="radio" name="option" value="${i}" ${checked}>
              ${opt}
            </label>
          </div>`;
      });
    }

    function nextQuestion() {
      saveAnswer();
      if (currentQuestionIndex < currentQuiz.questions.length - 1) {
        currentQuestionIndex++;
        showQuestion();
      }
    }

    function prevQuestion() {
      saveAnswer();
      if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        showQuestion();
      }
    }

    function saveAnswer() {
      const selected = document.querySelector('input[name="option"]:checked');
      if (selected) userAnswers[currentQuestionIndex] = parseInt(selected.value);
    }

    function submitQuiz() {
      clearInterval(timer);
      saveAnswer();
      let score = 0;
      let correct = 0;
      let wrong = 0;
      currentQuiz.questions.forEach((q, i) => {
        if (q.answer === userAnswers[i]) {
          score++;
          correct++;
        } else {
          wrong++;
        }
      });
      const result = document.getElementById('quizResult');
      result.innerHTML = `
        <h3>🎉 Quiz Completed!</h3>
        <p><strong>Total Questions:</strong> ${currentQuiz.questions.length}</p>
        <p><strong>Correct Answers:</strong> ${correct}</p>
        <p><strong>Wrong Answers:</strong> ${wrong}</p>
        <p><strong>Your Score:</strong> ${score}/${currentQuiz.questions.length}</p>
      `;
      result.classList.remove('hidden');
    }

    function loadAdminPanel() {
      const list = document.getElementById('adminQuizList');
      list.innerHTML = '';
      quizzes.forEach((quiz, index) => {
        const li = document.createElement('li');
        li.innerHTML = `
          ${quiz.title}
          <div>
            <button class="edit" onclick="editQuiz(${index})">Edit</button>
            <button onclick="deleteQuiz(${index})">Delete</button>
          </div>
        `;
        list.appendChild(li);
      });
    }

    function deleteQuiz(index) {
      if (confirm('Delete this quiz?')) {
        quizzes.splice(index, 1);
        localStorage.setItem('quizzes', JSON.stringify(quizzes));
        loadAdminPanel();
      }
    }

    function editQuiz(index) {
      const quiz = quizzes[index];
      document.getElementById('quizTitle').value = quiz.title;
      document.getElementById('quizTime').value = quiz.time;
      const container = document.getElementById('questionsContainer');
      container.innerHTML = '';
      quiz.questions.forEach(q => {
        addQuestion();
        const box = container.lastElementChild;
        box.querySelector('.q-text').value = q.q;
        box.querySelectorAll('.opt').forEach((input, i) => input.value = q.options[i]);
        box.querySelector('.correctAnswer').value = q.answer;
      });
      quizzes.splice(index, 1);
      showSection('createQuiz');
    }

    // Initial
    showSection('createQuiz');