import { Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";
import { Category } from './category.enum';
import { Difficulty } from "./difficulty.enum";


@Injectable({
    providedIn: 'root'
})

export class QuizService {

    private playerNameSource = new BehaviorSubject<string>("");
    playerName = this.playerNameSource.asObservable();

    private playerScoreSource = new BehaviorSubject<number>(0);
    playerScore = this.playerScoreSource.asObservable();

    private selectedDifficultySource = new BehaviorSubject<Difficulty>(Difficulty.medium);
    selectedDifficulty = this.selectedDifficultySource.asObservable();

    private selectedCategorySource = new BehaviorSubject<number>(27);
    selectedCategory = this.selectedCategorySource.asObservable();

    private audioOnSource = new BehaviorSubject<boolean>(true);
    audioOn = this.audioOnSource.asObservable();


    updateName(name: string) {
        this.playerNameSource.next(name);
    }

    updateScore(score: number) {
        this.playerScoreSource.next(score);
    }

    updateDifficulty(difficulty: Difficulty) {
        if (this.selectedDifficultySource.value != difficulty) {
            this.selectedDifficultySource.next(difficulty);
        }
    }

    updateCategory(cat: keyof typeof Category): void;
    updateCategory(cat: number): void;
    updateCategory(cat: string | number) {
        let numericValue = Number(cat);
        if (isNaN(numericValue)) {
            numericValue = Category[cat as keyof typeof Category];
        }
        
        if (this.selectedCategorySource.value != cat) {
            this.selectedCategorySource.next(numericValue);
        }
    }

    updateAudioSetting(on: boolean) {
        this.audioOnSource.next(on)
    }

    getApiUrl(): string {
        return `https://opentdb.com/api.php?amount=10&category=${this.selectedCategorySource.value}&difficulty=${this.selectedDifficultySource.value}&type=multiple`;
    }


}