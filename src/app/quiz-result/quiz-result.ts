import { Component, Inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { combineLatest } from 'rxjs';

import { Audio } from '../services/audio';
import { QuizService } from '../quiz.service';

@Component({
  selector: 'app-quiz-result',
  imports: [FormsModule],
  templateUrl: './quiz-result.html',
  styleUrl: './quiz-result.css'
})
export class QuizResult implements OnInit {
  score: number = 0;
  audioEnabled: boolean = false;

  _name: string = '';
  get name() {
    return this._name;
  }
  set name(name: string) {
    this.quizData.updateName(name)
  }

  constructor(private router: Router, private quizData: QuizService, private audio: Audio) {
    this.audio.loadSound('click', 'sounds/click.wav');

    this.audio.loadSound('pass-yay', 'sounds/pass-yay.mp3');
    this.audio.loadSound('pass-tekken', 'sounds/pass-tekken.mp3');
    this.audio.loadSound('pass-mario', 'sounds/pass-mario.mp3');
    this.audio.loadSound('pass-game', 'sounds/pass-game.wav');

    this.audio.loadSound('fail-womp-womp', 'sounds/fail-womp-womp.mp3');
    this.audio.loadSound('fail-spongebob', 'sounds/fail-spongebob.mp3');
    this.audio.loadSound('fail-price-is-right', 'sounds/fail-price-is-right.mp3');
    this.audio.loadSound('fail-sad-audience', 'sounds/fail-sad-audience.mp3');
  }

  ngOnInit(): void {
    combineLatest([
      this.quizData.audioOn,
      this.quizData.playerScore
    ]).subscribe(([audioOn, playerScore]) => {
      this.audioEnabled = audioOn
      this.score = playerScore
    })

    if (this.audioEnabled) {
      this.playSound();
    }
  }

  playSound(): void {
    const passSounds = ['pass-yay', 'pass-tekken', 'pass-mario', 'pass-game'];
    const failSounds = ['fail-womp-womp', 'fail-spongebob', 'fail-price-is-right', 'fail-sad-audience'];

    const randomIndex = Math.floor(Math.random() * 4); // 4 = array length

    if (this.isPass()) {
      this.audio.play(passSounds[randomIndex]);
    } else {
      this.audio.play(failSounds[randomIndex]);
    }
  }

  isPass(): boolean {
    return this.score / 10 >= 0.8;
  }

  // If a name has been entered, user submits name and goes to leaderboard
  onClick(): void {
    if (this.audioEnabled) {
      this.audio.play('click');
    }

    this.quizData.updateName(this.name)
    this.router.navigate(['/leaderboard'])
  }

}
