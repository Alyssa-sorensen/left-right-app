import * as tf from '@tensorflow/tfjs';
import { decodeJpeg } from '@tensorflow/tfjs-react-native';
import * as handPoseDetection from '@tensorflow-models/hand-pose-detection';

export type DetectedHand = 'left' | 'right' | null;

export interface HandDetectionResult {
  hand: DetectedHand;
  confidence: number;
}

/**
 * Set to true to use the real TensorFlow.js hand-pose-detection model.
 * Set to false to use a mock that returns random results (for UI development).
 */
const USE_ML_DETECTION = true;

class HandDetectionService {
  private detector: handPoseDetection.HandDetector | null = null;
  private isReady = false;
  private busy = false;
  private frontCamera = true;

  /**
   * Load the TF.js runtime and the hand-pose-detection model.
   * Call once at startup; returns true on success.
   */
  async initialize(): Promise<boolean> {
    if (this.isReady) return true;

    if (!USE_ML_DETECTION) {
      this.isReady = true;
      return true;
    }

    try {
      await tf.ready();
      console.log('[HandDetection] TF.js backend:', tf.getBackend());

      this.detector = await handPoseDetection.createDetector(
        handPoseDetection.SupportedModels.MediaPipeHands,
        {
          runtime: 'tfjs',
          modelType: 'lite',
          maxHands: 2,
        } as handPoseDetection.MediaPipeHandsTfjsModelConfig,
      );

      this.isReady = true;
      console.log('[HandDetection] Model loaded');
      return true;
    } catch (err) {
      console.error('[HandDetection] Init failed:', err);
      return false;
    }
  }

  /** Tell the service which camera is active so it can correct mirroring. */
  setFrontCamera(front: boolean): void {
    this.frontCamera = front;
  }

  /**
   * Detect which hand (if any) is raised in the image at `imageUri`.
   * Returns 'left' | 'right' | null and a confidence 0-1.
   *
   * For the front camera the image is mirrored, so the detected handedness
   * label is flipped to match the child's actual hand.
   */
  async detectRaisedHand(imageUri: string): Promise<HandDetectionResult> {
    if (!this.isReady) return { hand: null, confidence: 0 };
    if (this.busy) return { hand: null, confidence: 0 };

    if (!USE_ML_DETECTION) {
      return this.mockDetect();
    }

    this.busy = true;
    let imageTensor: tf.Tensor3D | null = null;

    try {
      // Read the JPEG file into a Uint8Array via fetch
      const response = await fetch(imageUri);
      const buffer = await response.arrayBuffer();
      const rawBytes = new Uint8Array(buffer);

      // Decode to a 3-D [height, width, 3] tensor
      imageTensor = decodeJpeg(rawBytes) as tf.Tensor3D;

      const hands = await this.detector!.estimateHands(imageTensor);

      if (hands.length === 0) {
        return { hand: null, confidence: 0 };
      }

      // Pick the hand whose wrist (keypoint 0) is highest on screen (lowest y).
      let best: handPoseDetection.Hand | null = null;
      let bestY = Infinity;

      for (const h of hands) {
        const wristY = h.keypoints[0]?.y ?? Infinity;
        if (wristY < bestY) {
          bestY = wristY;
          best = h;
        }
      }

      if (!best || !best.handedness) {
        return { hand: null, confidence: 0 };
      }

      // handedness comes as "Left" or "Right" (capitalised)
      let label = best.handedness.toLowerCase() as 'left' | 'right';
      const confidence = best.score ?? 0;

      // Front camera mirrors the image, so the model's label is inverted
      // relative to the child's actual hand.
      if (this.frontCamera) {
        label = label === 'left' ? 'right' : 'left';
      }

      return { hand: label, confidence };
    } catch (err) {
      console.error('[HandDetection] detect error:', err);
      return { hand: null, confidence: 0 };
    } finally {
      if (imageTensor) {
        imageTensor.dispose();
      }
      this.busy = false;
    }
  }

  /**
   * Accept a pre-built tensor (e.g. from cameraWithTensors).
   * The caller is responsible for disposing the tensor afterward.
   */
  async detectFromTensor(
    imageTensor: tf.Tensor3D,
  ): Promise<HandDetectionResult> {
    if (!this.isReady || !this.detector || this.busy) {
      return { hand: null, confidence: 0 };
    }

    this.busy = true;
    try {
      const hands = await this.detector.estimateHands(imageTensor);

      if (hands.length === 0) return { hand: null, confidence: 0 };

      let best: handPoseDetection.Hand | null = null;
      let bestY = Infinity;
      for (const h of hands) {
        const wy = h.keypoints[0]?.y ?? Infinity;
        if (wy < bestY) {
          bestY = wy;
          best = h;
        }
      }

      if (!best?.handedness) return { hand: null, confidence: 0 };

      let label = best.handedness.toLowerCase() as 'left' | 'right';
      if (this.frontCamera) {
        label = label === 'left' ? 'right' : 'left';
      }
      return { hand: label, confidence: best.score ?? 0 };
    } catch (err) {
      console.error('[HandDetection] detectFromTensor error:', err);
      return { hand: null, confidence: 0 };
    } finally {
      this.busy = false;
    }
  }

  /** Simple mock for UI development without the ML model. */
  private async mockDetect(): Promise<HandDetectionResult> {
    // Simulate inference latency
    await new Promise((r) => setTimeout(r, 200 + Math.random() * 300));
    const roll = Math.random();
    if (roll < 0.4) return { hand: 'left', confidence: 0.92 };
    if (roll < 0.8) return { hand: 'right', confidence: 0.89 };
    return { hand: null, confidence: 0 };
  }

  dispose(): void {
    this.detector?.dispose();
    this.detector = null;
    this.isReady = false;
  }
}

export const handDetectionService = new HandDetectionService();
export default HandDetectionService;
