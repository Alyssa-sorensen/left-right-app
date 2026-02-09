import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import styled from 'styled-components/native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useDispatch, useSelector } from 'react-redux';

import type { RootStackParamList } from '../types/navigation';
import type { AppDispatch, RootState } from '../redux/store';
import { setDirection, clearPrompt, Direction } from '../redux/promptSlice';
import {
  incrementCorrect,
  incrementIncorrect,
  resetScore,
} from '../redux/scoreSlice';
import { handDetectionService } from '../services/HandDetectionService';
import { audioService } from '../services/AudioService';
import { promptGenerator } from '../utils/PromptGenerator';
import FeedbackOverlay from '../components/FeedbackOverlay';
import CustomButton from '../components/CustomButton';

// ── Constants ────────────────────────────────────────────────────────
const TOTAL_ROUNDS = 10;
const DETECTION_POLL_MS = 800;
const DETECTION_TIMEOUT_MS = 7000;
const FEEDBACK_PAUSE_MS = 2200;
const PRE_DETECT_DELAY_MS = 1600;

const { width: SCREEN_W } = Dimensions.get('window');

type Props = NativeStackScreenProps<RootStackParamList, 'Game'>;

type GamePhase =
  | 'loading'
  | 'ready'
  | 'prompting'
  | 'detecting'
  | 'feedback'
  | 'finished';

// ── Styled Components ────────────────────────────────────────────────
const Container = styled.View`
  flex: 1;
  background-color: #263238;
`;

const CameraContainer = styled.View`
  flex: 1;
  overflow: hidden;
`;

const Hud = styled.View`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  justify-content: space-between;
`;

const TopBar = styled.SafeAreaView`
  align-items: center;
  padding: 12px 20px;
`;

const RoundBadge = styled.Text`
  font-size: 18px;
  color: #ffffffcc;
  background-color: #00000066;
  padding: 6px 18px;
  border-radius: 16px;
  overflow: hidden;
`;

const PromptBanner = styled.View<{ dir: 'left' | 'right' }>`
  align-self: center;
  background-color: ${(p) =>
    p.dir === 'left' ? '#1565C0' : '#C62828'};
  padding: 20px 48px;
  border-radius: 24px;
  margin-top: 8px;
`;

const PromptText = styled.Text`
  font-size: 52px;
  font-weight: bold;
  color: #ffffff;
  text-align: center;
`;

const PromptArrow = styled.Text`
  font-size: 64px;
  text-align: center;
  margin-top: 4px;
`;

const BottomBar = styled.SafeAreaView`
  align-items: center;
  padding: 16px;
`;

const ScoreRow = styled.View`
  flex-direction: row;
  justify-content: center;
  gap: 32px;
  margin-bottom: 12px;
`;

const ScoreChip = styled.Text<{ variant: 'good' | 'bad' }>`
  font-size: 20px;
  font-weight: 600;
  color: ${(p) => (p.variant === 'good' ? '#66BB6A' : '#EF5350')};
  background-color: #00000066;
  padding: 4px 16px;
  border-radius: 12px;
  overflow: hidden;
`;

const LoadingWrap = styled.View`
  flex: 1;
  align-items: center;
  justify-content: center;
  background-color: #263238;
`;

const LoadingText = styled.Text`
  font-size: 22px;
  color: #ffffffcc;
  margin-top: 20px;
  text-align: center;
`;

const PermissionWrap = styled.SafeAreaView`
  flex: 1;
  align-items: center;
  justify-content: center;
  background-color: #fff9c4;
  padding: 32px;
`;

const PermissionTitle = styled.Text`
  font-size: 28px;
  font-weight: bold;
  color: #ff6f00;
  text-align: center;
  margin-bottom: 16px;
`;

const PermissionBody = styled.Text`
  font-size: 18px;
  color: #795548;
  text-align: center;
  margin-bottom: 40px;
  line-height: 26px;
`;

// ── Component ────────────────────────────────────────────────────────
const GameScreen: React.FC<Props> = ({ navigation }) => {
  const dispatch = useDispatch<AppDispatch>();
  const currentDirection = useSelector(
    (s: RootState) => s.prompt.currentDirection,
  );
  const { correct, incorrect } = useSelector((s: RootState) => s.score);

  // Camera
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();

  // Game state
  const [phase, setPhase] = useState<GamePhase>('loading');
  const [modelReady, setModelReady] = useState(false);
  const [feedbackType, setFeedbackType] = useState<
    'correct' | 'incorrect' | null
  >(null);
  const [showFeedback, setShowFeedback] = useState(false);

  // Refs for async callback stability
  const phaseRef = useRef<GamePhase>('loading');
  const roundRef = useRef(0);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const capturingRef = useRef(false);

  const setGamePhase = useCallback((p: GamePhase) => {
    phaseRef.current = p;
    setPhase(p);
  }, []);

  // ── Initialise ──────────────────────────────────────────────────
  useEffect(() => {
    let mounted = true;

    const init = async () => {
      dispatch(resetScore());
      promptGenerator.reset();

      const ok = await handDetectionService.initialize();
      if (!mounted) return;
      setModelReady(ok);
      setGamePhase('ready');
    };

    init();

    return () => {
      mounted = false;
      cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Cleanup timers ──────────────────────────────────────────────
  const cleanup = useCallback(() => {
    if (pollRef.current) clearInterval(pollRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    pollRef.current = null;
    timeoutRef.current = null;
    audioService.stop();
  }, []);

  // ── Start a new round ───────────────────────────────────────────
  const startRound = useCallback(() => {
    if (roundRef.current >= TOTAL_ROUNDS) {
      setGamePhase('finished');
      const c = roundRef.current; // ensure we read latest
      // Small delay so the last feedback can finish
      setTimeout(() => {
        navigation.replace('Score', {
          correct: correct + (c === roundRef.current ? 0 : 0), // will use Redux
          incorrect,
        });
      }, 300);
      return;
    }

    // Generate prompt
    const dir = promptGenerator.generate();
    dispatch(setDirection(dir));
    setGamePhase('prompting');
    audioService.playDirection(dir);

    // After a pause, start polling the camera
    timeoutRef.current = setTimeout(() => {
      if (phaseRef.current !== 'prompting') return;
      setGamePhase('detecting');
      beginDetectionPolling(dir);
    }, PRE_DETECT_DELAY_MS);
  }, [dispatch, navigation, correct, incorrect, setGamePhase, cleanup]);

  // ── Poll camera for hand detection ──────────────────────────────
  const beginDetectionPolling = useCallback(
    (expectedDir: Direction) => {
      capturingRef.current = false;

      // Safety timeout – if no hand detected in time, count as incorrect
      timeoutRef.current = setTimeout(() => {
        if (phaseRef.current === 'detecting') {
          if (pollRef.current) clearInterval(pollRef.current);
          pollRef.current = null;
          handleResult(false);
        }
      }, DETECTION_TIMEOUT_MS);

      pollRef.current = setInterval(async () => {
        if (capturingRef.current) return;
        if (phaseRef.current !== 'detecting') return;

        capturingRef.current = true;
        try {
          const photo = await cameraRef.current?.takePictureAsync({
            quality: 0.25,
            skipProcessing: true,
          });

          if (!photo?.uri) {
            capturingRef.current = false;
            return;
          }

          const result = await handDetectionService.detectRaisedHand(
            photo.uri,
          );

          if (result.hand && phaseRef.current === 'detecting') {
            // We got a detection – stop polling
            if (pollRef.current) clearInterval(pollRef.current);
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
            pollRef.current = null;
            timeoutRef.current = null;

            const isCorrect = result.hand === expectedDir;
            handleResult(isCorrect);
          }
        } catch (err) {
          console.warn('[GameScreen] capture/detect error:', err);
        } finally {
          capturingRef.current = false;
        }
      }, DETECTION_POLL_MS);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  // ── Handle a round result ───────────────────────────────────────
  const handleResult = useCallback(
    (isCorrect: boolean) => {
      if (isCorrect) {
        dispatch(incrementCorrect());
      } else {
        dispatch(incrementIncorrect());
      }
      roundRef.current += 1;

      setFeedbackType(isCorrect ? 'correct' : 'incorrect');
      setShowFeedback(true);
      setGamePhase('feedback');
      audioService.playFeedback(isCorrect);

      timeoutRef.current = setTimeout(() => {
        setShowFeedback(false);
        setFeedbackType(null);
        dispatch(clearPrompt());

        if (roundRef.current >= TOTAL_ROUNDS) {
          // Navigate after a tick so Redux state is flushed
          setTimeout(() => {
            navigation.replace('Score', {
              correct:
                correct +
                (isCorrect ? 1 : 0),
              incorrect:
                incorrect +
                (isCorrect ? 0 : 1),
            });
          }, 100);
        } else {
          startRound();
        }
      }, FEEDBACK_PAUSE_MS);
    },
    [dispatch, navigation, correct, incorrect, setGamePhase, startRound],
  );

  // ── Permission not yet determined ───────────────────────────────
  if (!permission) {
    return (
      <LoadingWrap>
        <ActivityIndicator size="large" color="#FFFFFF" />
      </LoadingWrap>
    );
  }

  if (!permission.granted) {
    return (
      <PermissionWrap>
        <PermissionTitle>Camera Access Needed</PermissionTitle>
        <PermissionBody>
          {'We need to see which hand you raise!\nAsk a grown-up to tap the button below.'}
        </PermissionBody>
        <CustomButton
          title="Allow Camera"
          onPress={requestPermission}
          color="#FF6F00"
        />
      </PermissionWrap>
    );
  }

  // ── Loading / model init ────────────────────────────────────────
  if (phase === 'loading') {
    return (
      <LoadingWrap>
        <ActivityIndicator size="large" color="#FFFFFF" />
        <LoadingText>Getting ready...</LoadingText>
      </LoadingWrap>
    );
  }

  // ── Main game UI ────────────────────────────────────────────────
  return (
    <Container>
      <CameraContainer>
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing="front"
          mode="picture"
        />
      </CameraContainer>

      {/* HUD drawn on top of camera */}
      <Hud pointerEvents="box-none">
        {/* Top: round counter */}
        <TopBar>
          <RoundBadge>
            Round {Math.min(roundRef.current + 1, TOTAL_ROUNDS)} /{' '}
            {TOTAL_ROUNDS}
          </RoundBadge>
        </TopBar>

        {/* Middle: prompt */}
        <View style={styles.center}>
          {phase === 'ready' && (
            <CustomButton
              title="Start!"
              onPress={startRound}
              color="#FF6F00"
              size="large"
              disabled={!modelReady}
            />
          )}

          {(phase === 'prompting' || phase === 'detecting') &&
            currentDirection && (
              <PromptBanner dir={currentDirection}>
                <PromptText>
                  {currentDirection === 'left' ? 'LEFT' : 'RIGHT'}
                </PromptText>
                <PromptArrow>
                  {currentDirection === 'left' ? '\u2B05\uFE0F' : '\u27A1\uFE0F'}
                </PromptArrow>
              </PromptBanner>
            )}

          {phase === 'detecting' && (
            <ActivityIndicator
              size="small"
              color="#FFFFFF"
              style={{ marginTop: 16 }}
            />
          )}
        </View>

        {/* Bottom: score */}
        <BottomBar>
          <ScoreRow>
            <ScoreChip variant="good">
              {'\u2B50'} {correct}
            </ScoreChip>
            <ScoreChip variant="bad">
              {'\u274C'} {incorrect}
            </ScoreChip>
          </ScoreRow>
        </BottomBar>
      </Hud>

      {/* Full-screen feedback overlay */}
      <FeedbackOverlay type={feedbackType} visible={showFeedback} />
    </Container>
  );
};

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default GameScreen;
