import { Howl } from 'howler';

const sounds: Record<string, Howl> = {
  jumpscare: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/212/212-preview.mp3'], volume: 1.0 }),
  creak: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/214/214-preview.mp3'], volume: 0.3 }),
  generator: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/210/210-preview.mp3'], volume: 0.5, loop: true }),
  footstep: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/212/212-preview.mp3'], volume: 0.1 }),
  flashlight: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/214/214-preview.mp3'], volume: 0.2 }),
};

export const playSound = (name: keyof typeof sounds) => {
  if (sounds[name]) {
    sounds[name].play();
  }
};

export const stopSound = (name: keyof typeof sounds) => {
  if (sounds[name]) {
    sounds[name].stop();
  }
};
