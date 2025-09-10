import { Injectable } from '@angular/core';
import { Howl } from 'howler';

@Injectable({
    providedIn: 'root'
})
export class Audio {
    sounds: { [key: string]: Howl } = {};

    constructor() { }

    loadSound(key: string, src: string, loop: boolean = false, volume: number = 1): void {
        if (!this.sounds[key]) {
            this.sounds[key] = new Howl({
                src: [src],
                loop,
                volume
            });
        }
    }

    play(key: string): void {
        const sound = this.sounds[key];
        if (sound) {
            sound.play();
        } else {
            console.warn(`Sound "${key}" not loaded.`);
        }
    }

}
