class Question {
    constructor(id, text, options, correctAnswer) {
        this.id = id;
        this.text = text;
        this.options = options;
        this.correctAnswer = correctAnswer;
    }
    render(container) {
        const wrapper = document.createElement("div");
        wrapper.className = "question";

        const title = document.createElement("p");
        title.textContent = this.text;
        wrapper.appendChild(title);

        this.options.forEach(option => {
            const label = document.createElement("label");
            const input = document.createElement("input");
            input.type = "radio";
            input.name = `q${this.id}`;
            input.value = option;

            if (this.answer === option) input.checked = true;

            input.addEventListener("change", () => {
                this.answer = option;
                Quiz.saveProgress();
            });

            label.appendChild(input);
            label.append(option);
            wrapper.appendChild(label);
        });

        container.appendChild(wrapper);
    }
    isCorrect() {
        return this.correctAnswer === this.answer;
    }
}

class MultipleChoiceQuestion extends Question {
    constructor(id, text, options, correctAnswer) {
        super(id, text, options, correctAnswer);
    }
}

class TrueFalseQuestion extends Question {
    constructor(id, text, correctAnswer) {
        super(id, text, ["True", "False"], correctAnswer);
    }
}

class Quiz {
    constructor(questions) {
        this.questions = questions;
        this.submitted = false;
    }
    render(container) {
        container.textContent = "";
        this.questions.forEach(q => q.render(container));

        const btnWrapper = document.createElement("div");

        const resetBtn = document.createElement("button");
        resetBtn.textContent = "Reset";
        resetBtn.onclick = () => this.reset();

        const submitBtn = document.createElement("button");
        submitBtn.textContent = "Submit";
        submitBtn.onclick = () => this.submit(container);

        btnWrapper.appendChild(resetBtn);
        btnWrapper.appendChild(submitBtn);
        container.appendChild(btnWrapper);
    }
    submit(container) {
        let score = this.questions.filter(q => q.isCorrect()).length;
        let total = this.questions.length;
        let percent = (score / total) * 100;

        this.submitted = true;
        localStorage.removeItem("quizProgress");

        const result = document.createElement("div");
        result.className = `result ${percent >= 70 ? "pass" : "fail"}`;
        result.textContent = `Score: ${score}/${total} → ${percent >= 70 ? "Pass" : "Fail"}`;
        container.appendChild(result);
    }
    reset() {
        this.questions.forEach(q => (q.answer = null));
        localStorage.removeItem("quizProgress");
        this.render(document.querySelector(".quiz"));
    }
    static saveProgress() {
        const data = quiz.questions.map(q => ({
            id: q.id,
            answer: q.answer
        }));
        localStorage.setItem("quizProgress", JSON.stringify(data));
    }

    static loadProgress(questions) {
        const quizProgress = localStorage.getItem("quizProgress");
        const data = quizProgress ? JSON.parse(quizProgress) : [];
        data.forEach(saved => {
            const q = questions.find(q => q.id === saved.id);
            if (q) q.answer = saved.answer;
        });
    }
}


const questions = [
    new MultipleChoiceQuestion(1, "Which language runs in a web browser?", ["Java", "C", "Python", "JavaScript"], "JavaScript"),
    new MultipleChoiceQuestion(2, "What does CSS stand for?", ["Central Style Sheets", "Cascading Style Sheets", "Computer Style Sheets"], "Cascading Style Sheets"),
    new MultipleChoiceQuestion(3, "What does HTML stand for?", ["Hypertext Markup Language", "Hyperloop Machine Language", "Hyper Tool Markup Language"], "Hypertext Markup Language"),
    new TrueFalseQuestion(4, "The <title> element defines the title shown in the browser tab.", "True"),
    new TrueFalseQuestion(5, "Inline CSS is written inside an external .css file.", "False"),
    new MultipleChoiceQuestion(6, "Which company developed JavaScript?", ["Microsoft", "Netscape", "Google", "Oracle"], "Netscape"),
    new MultipleChoiceQuestion(7, "Which HTML attribute is used to define inline styles?", ["class", "font", "style", "styles"], "style"),
    new TrueFalseQuestion(8, "The DOM stands for Document Object Model.", "True"),
    new MultipleChoiceQuestion(9, "Which tag is used to include JavaScript in HTML?", ["<script>", "<js>", "<code>", "<javascript>"], "<script>"),
    new TrueFalseQuestion(10, "localStorage persists even after the browser is closed.", "True")
];

Quiz.loadProgress(questions);

const quiz = new Quiz(questions);
quiz.render(document.querySelector(".quiz"));