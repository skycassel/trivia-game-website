import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { QuizService } from '../quiz.service';
import { CommonModule } from '@angular/common';
import { Difficulty } from '../difficulty.enum';
import { CategoryReverse } from '../category.enum';
import { combineLatest, startWith, Subscription } from 'rxjs';
import { Audio } from '../services/audio';

interface Player {
    name: string,
    correct: number,
    score: number,
    category: number,
    difficulty: Difficulty,
    createdAt: number
}
@Component({
    selector: 'app-leaderboard',
    imports: [CommonModule],
    templateUrl: './leaderboard.html',
    styleUrl: './leaderboard.css'
})
export class Leaderboard {

    sub: Subscription | null = null;

    storageName = "leaderboard"

    tempLeaderboard: Player[] = [
        {
            name: "Matt",
            correct: 9,
            score: 90,
            category: 15,
            difficulty: Difficulty.easy,
            createdAt: 1755657821956
        },
        {
            name: "Mark",
            correct: 8,
            score: 135,
            category: 15,
            difficulty: Difficulty.medium,
            createdAt: 1755657821956
        },
        {
            name: "Luke",
            correct: 10,
            score: 169,
            category: 15,
            difficulty: Difficulty.medium,
            createdAt: 1755657821956
        },
        {
            name: "John",
            correct: 8,
            score: 100,
            category: 26,
            difficulty: Difficulty.easy,
            createdAt: 1755657821956
        },
        {
            name: "Este",
            correct: 10,
            score: 200,
            category: 27,
            difficulty: Difficulty.hard,
            createdAt: 1755657821956
        },
    ]
    leaderboard: Player[] = [];

    playerObject: Player = {
        name: "",
        correct: 0,
        score: 0,
        category: 0,
        difficulty: Difficulty.medium,
        createdAt: Date.now()
    }

    hasLocalStorage = typeof window !== 'undefined' && window.localStorage;

    leaderboardPlaced = false;

    constructor(private quizData: QuizService, private router: Router, private audio: Audio) {
        this.audio.loadSound('click', 'sounds/click.wav');

        // generate some dummy data if leaderboard is empty
        if (this.hasLocalStorage) {
            if (localStorage.getItem(this.storageName) === null) {
                this.tempLeaderboard.sort((a, b) => b.score - a.score)
                localStorage.setItem(this.storageName, JSON.stringify(this.tempLeaderboard));
            }
        }

    }

    audioEnabled: boolean = false; 

    ngOnInit() {
        this.quizData.audioOn.subscribe(
            audioOn => this.audioEnabled = audioOn
        )

        /**
         * Deal with playerObject
         */
        if (this.hasLocalStorage) {
            const storedLB = localStorage.getItem('leaderboard') || null;
            this.leaderboard = storedLB ? JSON.parse(storedLB) : [];
        }

        this.sub = combineLatest([
            this.quizData.selectedCategory.pipe(startWith(29)),
            this.quizData.selectedDifficulty.pipe(startWith(Difficulty.medium)),
            this.quizData.playerName.pipe(startWith("No Name")),
            this.quizData.playerScore.pipe(startWith(0))
        ]).subscribe(([selectedCategory, selectedDifficulty, name, correct]) => {
            this.playerObject.category = selectedCategory;
            this.playerObject.difficulty = selectedDifficulty;
            this.playerObject.name = name || "No Name";
            this.playerObject.correct = correct;

            // Now that all data is available, calculate score
            this.playerObject.score = Number.isNaN(this.calculateScore(this.playerObject))
                ? 0
                : this.calculateScore(this.playerObject);

            // Add user to leaderboard
            if (this.playerObject.correct != 0 && this.playerObject.correct >= 8) {
                this.placeInLeaderboard(this.playerObject);
            }
        });

    }

    ngOnDestroy() {
        this.sub?.unsubscribe();
    }

    calculateScore(player: Player) {
        let modifier = 0;
        switch (player.difficulty) {
            case "easy":
                modifier = 1;
                break;
            case "medium":
                modifier = 5;
                break;
            case "hard":
                modifier = 10;
                break;
        }
        const difficultyFactor = Math.log(modifier) / Math.log(10);
        return Math.floor((player.correct / 10) * 100 * (1 + difficultyFactor));
    }

    placeInLeaderboard(newPlayer: object) {
        if (!this.hasLocalStorage) return;

        if (this.leaderboardPlaced) return;
        this.leaderboardPlaced = true;

        const storageData = this.getFromStorage();
        storageData.push(newPlayer);

        // place user in correct place in leaderboard and limit 10
        // note: this is a stable sort, so if the last person ties for last, it will keep the player who got there first.
        this.leaderboard = this.sortLeaderboard(storageData);

        // save leaderboard to storage
        this.saveToStorage();
    }

    getFromStorage() {
        let storedLeaderboard = localStorage.getItem(this.storageName);
        return storedLeaderboard ? JSON.parse(storedLeaderboard) : [];
    }

    saveToStorage() {
        localStorage.setItem(this.storageName, JSON.stringify(this.leaderboard));
    }

    sortLeaderboard(data: Player[]) {
        data.sort((a, b) => b.score - a.score)
        return data.slice(0, 10)
    }

    isPlayerInLeaderboard(date: number) {
        return this.leaderboard.some(player => player.createdAt === date)
    }

    getCategoryName(id: number) {
        return CategoryReverse[id];
    }

    startOver(): void {
        // maybe reset the stuff here?
        this.playerObject = {
            name: "",
            correct: 0,
            score: 0,
            category: 0,
            difficulty: Difficulty.medium,
            createdAt: 0
        }

        if (this.audioEnabled){
            this.audio.play('click');
        }

        this.router.navigate(['/']);
    }


}
