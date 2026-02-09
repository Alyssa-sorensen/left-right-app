import React from 'react';
import { StatusBar } from 'react-native';
import styled from 'styled-components/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types/navigation';
import CustomButton from '../components/CustomButton';

type Props = NativeStackScreenProps<RootStackParamList, 'Score'>;

const Container = styled.SafeAreaView`
  flex: 1;
  background-color: #e8f5e9;
  align-items: center;
  justify-content: center;
  padding: 24px;
`;

const Trophy = styled.Text`
  font-size: 96px;
  text-align: center;
  margin-bottom: 16px;
`;

const Title = styled.Text`
  font-size: 44px;
  font-weight: bold;
  color: #2e7d32;
  text-align: center;
  margin-bottom: 32px;
`;

const ScoreRow = styled.View`
  flex-direction: row;
  align-items: center;
  margin-bottom: 16px;
`;

const ScoreLabel = styled.Text`
  font-size: 28px;
  color: #424242;
  margin-right: 12px;
`;

const ScoreValue = styled.Text<{ color: string }>`
  font-size: 36px;
  font-weight: bold;
  color: ${(p) => p.color};
`;

const Divider = styled.View`
  height: 2px;
  width: 60%;
  background-color: #c8e6c9;
  margin: 16px 0 24px;
`;

const PercentText = styled.Text`
  font-size: 22px;
  color: #616161;
  margin-bottom: 48px;
`;

const ButtonRow = styled.View`
  width: 100%;
  align-items: center;
  gap: 16px;
`;

const ScoreScreen: React.FC<Props> = ({ navigation, route }) => {
  const { correct, incorrect } = route.params;
  const total = correct + incorrect;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

  return (
    <Container>
      <StatusBar barStyle="dark-content" backgroundColor="#E8F5E9" />
      <Trophy>{'\uD83C\uDFC6'}</Trophy>
      <Title>Well Done!</Title>

      <ScoreRow>
        <ScoreLabel>{'\u2B50'} Correct:</ScoreLabel>
        <ScoreValue color="#2E7D32">{correct}</ScoreValue>
      </ScoreRow>

      <ScoreRow>
        <ScoreLabel>{'\uD83D\uDD04'} Missed:</ScoreLabel>
        <ScoreValue color="#C62828">{incorrect}</ScoreValue>
      </ScoreRow>

      <Divider />
      <PercentText>You got {pct}% right!</PercentText>

      <ButtonRow>
        <CustomButton
          title="Play Again"
          onPress={() => navigation.replace('Game')}
          color="#FF6F00"
        />
        <CustomButton
          title="Home"
          onPress={() => navigation.popToTop()}
          color="#78909C"
        />
      </ButtonRow>
    </Container>
  );
};

export default ScoreScreen;
