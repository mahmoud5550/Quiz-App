const main = document.querySelector(".main");
const main2 = document.querySelector(".main2");
const categoryMenu = document.getElementById("categoryMenu");
const difficultyoptions = document.getElementById("difficulty");
const numberQ = document.getElementById("number-q");
const startBtn = document.getElementById("start");

const rowContainer = document.getElementById("questionsContainer");

startBtn.addEventListener("click", startQuiz);

let questions;
let quiz;
async function startQuiz() {
  let category = categoryMenu.value;
  let difficulty = difficultyoptions.value;
  let number = numberQ.value;

  quiz = new Quiz(category, difficulty, number);
  questions = await quiz.getAllQui();
  console.log(questions);

  let myQuestion = new Question(0);

  main.classList.replace("d-flex", "d-none");
  main2.classList.replace("d-none", "d-flex");

  myQuestion.display();
}

class Quiz {
  constructor(category, difficulty, number) {
    this.category = category;
    this.difficulty = difficulty;
    this.number = number;
    this.score = 0;
  }

  getApi() {
    return `https://opentdb.com/api.php?amount=${this.number}&category=${this.category}&difficulty=${this.difficulty}`;
  }

  async getAllQui() {
    let res = await fetch(this.getApi());
    let data = await res.json();
    return data.results;
  }
}

class Question {
  constructor(index) {
    this.index = index;
    this.question = questions[index].question;
    this.category = questions[index].category;
    this.correct_answer = questions[index].correct_answer;
    this.incorrect_answers = questions[index].incorrect_answers;
    this.difficulty = questions[index].difficulty;
    this.isAnswer = false;
  }

  getAllAnswers() {
    let answers = [...this.incorrect_answers, this.correct_answer];
    return answers.sort();
  }

  display() {
    let questionMarkUp = `
    
<div
    class="question  shadow-lg bg-white  p-5 rounded-3 d-flex flex-column  justify-content-center align-items-center gap-3 animate__animated animate__pulse">
    <div class="w-100 d-flex bg-white justify-content-between">
        <span class="btn btn-category">${this.category}</span>
        <span class="fs-6 btn btn-questions">${this.index + 1} of ${questions.length} Questions</span>
    </div>
    <h2 class="text-capitalize h4 text-center">${this.question}</h2>
    <ul class="choices row  g-3 gx-3  list-unstyled  text-center">

        ${this.getAllAnswers()
          .map((answer) => {
            return `<li class="col-6 ">
                            <div class="">${answer}</div>
                        </li>`;
          })
          .toString()
          .replaceAll(",", "")}
    </ul>
   <div class="progress w-100 mt-3" style="height: 18px;">
  <div
    class="progress-bar bg-info progress-bar-striped progress-bar-animated"
    style="width: ${((this.index + 1) / questions.length) * 100}%">
    Question ${this.index + 1} of ${questions.length}
  </div>
</div>

</div>

    
    `;

    rowContainer.innerHTML = questionMarkUp;

    let choices = document.querySelectorAll(".choices li div");

    choices.forEach((choice) => {
      choice.addEventListener("click", () => {
        this.checkAnswer(choice);
        this.nextQuestion();
      });
    });
  }

  checkAnswer(choice) {
    if (!this.isAnswer) {
      this.isAnswer = true;
      if (choice.innerHTML == this.correct_answer) {
        choice.classList.add("correct", "animate__animated", "animate__pulse");
        quiz.score++;
      } else {
        choice.classList.add("wrong", "animate__animated", "animate__headShake");
      }
    }
  }

  nextQuestion() {
    this.index++;

    setTimeout(() => {
      if (this.index < questions.length) {
        let nextQuestion = new Question(this.index);
        nextQuestion.display();
      } else {
        rowContainer.innerHTML = `<div class="question shadow-lg bg-white p-5 rounded-3 d-flex flex-column justify-content-center align-items-center gap-3 animate__animated animate__pulse">
            <h2 class="text-capitalize text-center">Quiz Finished</h2>
            <p class="fs-4 fw-bold text-center"> ${
              quiz.score == quiz.number
                ? `Congratulations🎉 <br>     your score: ${quiz.score} `
                : `keep it up <br> your Score: ${quiz.score}`
            } </p>
            <button class="btn btn-info" onclick="location.reload()">Try Again</button>
        </div>`;
      }
    }, 2000);
  }
}
