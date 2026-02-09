import * as Speech from 'expo-speech';

class AudioService {
  private speaking = false;
  private queue: string[] = [];

  /** Speak the direction prompt. Queues if already speaking. */
  async playDirection(direction: 'left' | 'right'): Promise<void> {
    const message = `Raise your ${direction} hand!`;
    await this.enqueue(message);
  }

  /** Speak feedback. Queues if already speaking. */
  async playFeedback(correct: boolean): Promise<void> {
    const message = correct ? 'Great job!' : 'Oops! Try again!';
    await this.enqueue(message);
  }

  /** Stop any current speech and clear the queue. */
  async stop(): Promise<void> {
    this.queue = [];
    this.speaking = false;
    await Speech.stop();
  }

  private async enqueue(text: string): Promise<void> {
    if (this.speaking) {
      this.queue.push(text);
      return;
    }
    await this.speak(text);
  }

  private speak(text: string): Promise<void> {
    return new Promise<void>((resolve) => {
      this.speaking = true;
      Speech.speak(text, {
        language: 'en-US',
        rate: 0.85,
        pitch: 1.15,
        onDone: () => {
          this.speaking = false;
          this.processQueue();
          resolve();
        },
        onError: () => {
          this.speaking = false;
          this.processQueue();
          resolve();
        },
      });
    });
  }

  private async processQueue(): Promise<void> {
    const next = this.queue.shift();
    if (next) {
      await this.speak(next);
    }
  }
}

export const audioService = new AudioService();
export default AudioService;
