import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { Config } from './config/config';
import { Quiz } from './quiz/quiz';
import { QuizResult } from './quiz-result/quiz-result';
import { Leaderboard } from './leaderboard/leaderboard';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Config, Quiz, QuizResult, Leaderboard],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('team-1-quiz');
}
