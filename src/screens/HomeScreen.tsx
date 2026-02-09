import React from 'react';
import { StatusBar } from 'react-native';
import styled from 'styled-components/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types/navigation';
import CustomButton from '../components/CustomButton';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const Container = styled.SafeAreaView`
  flex: 1;
  background-color: #fff9c4;
  align-items: center;
  justify-content: center;
  padding: 24px;
`;

const Hands = styled.Text`
  font-size: 80px;
  text-align: center;
  margin-bottom: 24px;
`;

const Title = styled.Text`
  font-size: 48px;
  font-weight: bold;
  color: #ff6f00;
  text-align: center;
  margin-bottom: 16px;
`;

const Subtitle = styled.Text`
  font-size: 22px;
  color: #795548;
  text-align: center;
  margin-bottom: 60px;
  line-height: 32px;
`;

const HomeScreen: React.FC<Props> = ({ navigation }) => {
  return (
    <Container>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF9C4" />
      <Hands>{'\uD83D\uDC4B'}</Hands>
      <Title>Left or Right?</Title>
      <Subtitle>
        {'Learn your left and right\nby raising your hands!'}
      </Subtitle>
      <CustomButton
        title="Let's Play!"
        onPress={() => navigation.navigate('Game')}
        color="#FF6F00"
        size="large"
      />
    </Container>
  );
};

export default HomeScreen;
