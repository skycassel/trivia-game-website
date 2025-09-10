import { Routes } from '@angular/router';
import { Config } from './config/config';
import { QuizResult } from './quiz-result/quiz-result';
import { Quiz } from './quiz/quiz';
import { Leaderboard } from './leaderboard/leaderboard';

export const routes: Routes = [
    {
        path: '',
        component: Config
    },
    {
        path: 'quiz',
        component: Quiz
    },
    {
        path: 'quiz-result', //win or lose
        component: QuizResult
    },
    {
        path: 'leaderboard',
        component: Leaderboard
    }
];
