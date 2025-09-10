import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Difficulty } from '../difficulty.enum';
import { Category, CategoryReverse } from '../category.enum';
import { QuizService } from '../quiz.service';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Audio } from '../services/audio';

@Component({
    selector: 'app-config',
    imports: [CommonModule, ReactiveFormsModule, FormsModule],
    templateUrl: './config.html',
    styleUrl: './config.css'
})
export class Config {
    // difficulty
    difficultyOptions: string[];
    _selectedDifficulty: Difficulty = Difficulty.hard;
    get selectedDifficulty() {
        return this._selectedDifficulty;
    }
    set selectedDifficulty(value: string) {
        this.quizData.updateDifficulty(
            Difficulty[value as keyof typeof Difficulty]
        );
    }

    // category
    categoryOptions = Category;
    _selectedCategory: number = Category['Entertainment: Board Games'];
    get selectedCategory() {
        return this._selectedCategory;
    }
    set selectedCategory(cat: number) {
        this.quizData.updateCategory(cat)
    }

    //audio
    _audioEnabled: boolean = false;
    get audioEnabled() {
        return this._audioEnabled;
    }
    set audioEnabled(val: boolean) {
        this.quizData.updateAudioSetting(val)
    }

    //score
    _score: number = 0;
    get score() {
        return this._score;
    }
    set score(val: number) {
        this.quizData.updateScore(val)
    }

    constructor(private quizData: QuizService, private router: Router, private audio: Audio) {
        this.difficultyOptions = Object.values(Difficulty) as string[];

        this.audio.loadSound('click', 'sounds/click.wav');
    }

    ngOnInit() {
        this.quizData.selectedDifficulty.subscribe(
            selectedDifficulty => this._selectedDifficulty = selectedDifficulty
        )

        this.quizData.selectedCategory.subscribe(
            selectedCategory => this._selectedCategory = selectedCategory
        )

        this.quizData.audioOn.subscribe(
            audioOn => this._audioEnabled = audioOn
        )
    }

    playClick(e: Event): void {
        if((e.target as HTMLInputElement).checked) {
            this.audio.play('click');
        }
    }

    startQuiz(e: Event) {
        if(this._audioEnabled){
            this.audio.play('click');
        }
        this.score = 0
        this.router.navigate(['/quiz']);
    }

    toLeaderboard() {
        if (this.audioEnabled){
            this.audio.play('click');
        }

        this.score = 0;

        this.router.navigate(['/leaderboard']);
    }


}
