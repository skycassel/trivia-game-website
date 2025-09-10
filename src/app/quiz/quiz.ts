import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { QuizService } from '../quiz.service';
import { Audio } from '../services/audio';

interface QuizQuestion {
  type: string,
  difficulty: string,
  category: string,
  question: string,
  correct_answer: string,
  incorrect_answers: string[]
}

interface Response {
  response_code: number,
  results: QuizQuestion[]
}

@Component({
  selector: 'app-quiz',
  imports: [CommonModule],
  templateUrl: './quiz.html',
  styleUrl: './quiz.css'
})

export class Quiz implements OnInit {

  currentQuestionIndex: number = 0;
  questions: QuizQuestion[] = [];
  answers: string[] = [];
  isQuizCompleted: boolean = false;
  selectedAnswer: string | null = null;
  audioEnabled: boolean = false;
  answerSubmitted: boolean = false;
  _score: number = 0;
  get score() {
    return this._score;
  }
  set score(value: number) {
    this.quizData.updateScore(value)
  }

  constructor(private router: Router, private quizData: QuizService, private audio: Audio) {
    this.audio.loadSound('click', 'sounds/click.wav');
    this.audio.loadSound('answer-correct', 'sounds/answer-correct.mp3');
    this.audio.loadSound('answer-wrong', 'sounds/answer-wrong.wav');
}

ngOnInit(): void {
    this.loadQuestions();
    this._score = 0

    this.quizData.audioOn.subscribe(
      audioOn => this.audioEnabled = audioOn
    )

    this.quizData.playerScore.subscribe(
        score => this._score = score
    )
  }

  async loadQuestions(): Promise<void> {
    try {
      const response = await this.getQuizData();
      this.questions = response.results;

      this.setParsedQuestionsAndAnswers();
      this.setAnswersForCurrentQuestion();
    } catch (error) {
      console.error('Error loading questions:', error);
    }
  }

  // Fetch quiz using API
  async getQuizData(): Promise<Response> {
    const quizURL = this.quizData.getApiUrl();

    try {
      const response = await fetch(quizURL);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: Response = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching trivia questions:", error);
      throw error;
    }
  }

  // Parses HTML encoding of questions
  decodeHtmlEntities(text: string): string {
    const textArea = document.createElement('textarea');
    textArea.innerHTML = text;
    const result = textArea.value;
    textArea.textContent = '';
    return result;
  }

  setParsedQuestionsAndAnswers(): void {
    this.questions.forEach((q: QuizQuestion): void => {
      q.question = this.decodeHtmlEntities(q.question);
      q.correct_answer = this.decodeHtmlEntities(q.correct_answer);
      q.incorrect_answers = q.incorrect_answers.map(answer => this.decodeHtmlEntities(answer));
    });
  }

  // Sets answers for current question
  setAnswersForCurrentQuestion(): void {
    if (this.currentQuestionIndex >= this.questions.length) {
      this.isQuizCompleted = true;
      return;
    }

    const currentQuestion = this.questions[this.currentQuestionIndex];
    this.answers = Array.from(currentQuestion.incorrect_answers)

    // Inserts correct answer into answer array randomly
    const randomIndex = Math.floor(Math.random() * (currentQuestion.incorrect_answers.length + 1));
    this.answers.splice(randomIndex, 0, currentQuestion.correct_answer);

    // Resets selected answer and submission status
    this.selectedAnswer = null;
    this.answerSubmitted = false;
  }

  // Handles click on button to go to next question
  nextQuestion(): void {
    //Plays a click sound if audio is enabled
    if (this.audioEnabled) {
      this.audio.play('click');
    }

    //Checks if answer was correct
    if (this.selectedAnswer === this.getCurrentQuestion()?.correct_answer) {
      this.score++;
    }

    if (this.currentQuestionIndex < this.questions.length - 1) {
      this.currentQuestionIndex++;
      this.setAnswersForCurrentQuestion();
    } else {
      this.finishQuiz();
    }
  }

  selectAnswer(answer: string): void {
    // Can't select another answer if one is already submitted
    if (this.answerSubmitted) {
      return;
    }

    this.selectedAnswer = answer;
    this.answerSubmitted = true;

    // Plays audio if audio is toggled on
    if (this.audioEnabled && this.isCorrectAnswer(this.selectedAnswer)) {
      this.audio.play('answer-correct');
    }
    else if (this.audioEnabled && this.isIncorrectAnswer(this.selectedAnswer)) {
      this.audio.play('answer-wrong');
    }
  }

  finishQuiz(): void {
    this.isQuizCompleted = true;

    this.router.navigate(['/quiz-result']);
  }

  // Getters for HTML content
  getQuestionNum(): string {
    return `${this.currentQuestionIndex + 1} / ${this.questions.length}`
  }

  hasNextQuestion(): boolean {
    return this.currentQuestionIndex < this.questions.length - 1;
  }

  getCurrentQuestion(): QuizQuestion | null {
    if (this.currentQuestionIndex >= this.questions.length) {
      return null;
    }
    return this.questions[this.currentQuestionIndex];
  }

  isAnswerSelected(answer: string): boolean {
    return this.selectedAnswer === answer;
  }

  isCorrectAnswer(answer: string): boolean {
    return this.answerSubmitted && answer === this.getCurrentQuestion()?.correct_answer;
  }

  isIncorrectAnswer(answer: string): boolean {
    return this.answerSubmitted && answer !== this.getCurrentQuestion()?.correct_answer;
  }

}
