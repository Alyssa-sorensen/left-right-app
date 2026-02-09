export type Direction = 'left' | 'right';

interface PromptGeneratorConfig {
  /** Minimum ms between prompts (default 3000) */
  minIntervalMs?: number;
  /** Maximum ms between prompts (default 6000) */
  maxIntervalMs?: number;
  /** Probability of switching direction vs repeating (default 0.7) */
  switchBias?: number;
}

class PromptGenerator {
  private lastDirection: Direction | null = null;
  private config: Required<PromptGeneratorConfig>;

  constructor(config: PromptGeneratorConfig = {}) {
    this.config = {
      minIntervalMs: config.minIntervalMs ?? 3000,
      maxIntervalMs: config.maxIntervalMs ?? 6000,
      switchBias: config.switchBias ?? 0.7,
    };
  }

  /** Generate a random 'left' or 'right', biased to alternate. */
  generate(): Direction {
    if (this.lastDirection && Math.random() < this.config.switchBias) {
      this.lastDirection =
        this.lastDirection === 'left' ? 'right' : 'left';
    } else {
      this.lastDirection = Math.random() < 0.5 ? 'left' : 'right';
    }
    return this.lastDirection;
  }

  /** Random interval (ms) useful for spacing prompts. */
  getNextInterval(): number {
    const { minIntervalMs, maxIntervalMs } = this.config;
    return (
      Math.floor(Math.random() * (maxIntervalMs - minIntervalMs)) +
      minIntervalMs
    );
  }

  reset(): void {
    this.lastDirection = null;
  }
}

export const promptGenerator = new PromptGenerator();
export default PromptGenerator;
