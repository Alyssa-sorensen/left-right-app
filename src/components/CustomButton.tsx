import React from 'react';
import styled from 'styled-components/native';

interface CustomButtonProps {
  title: string;
  onPress: () => void;
  color?: string;
  textColor?: string;
  disabled?: boolean;
  size?: 'normal' | 'large';
}

const Touchable = styled.TouchableOpacity<{
  bgColor: string;
  isDisabled: boolean;
  isLarge: boolean;
}>`
  background-color: ${(p) => (p.isDisabled ? '#BDBDBD' : p.bgColor)};
  padding: ${(p) => (p.isLarge ? '24px 56px' : '18px 40px')};
  border-radius: 30px;
  align-items: center;
  justify-content: center;
  min-width: 200px;
  elevation: 4;
  shadow-color: #000;
  shadow-offset: 0px 3px;
  shadow-opacity: 0.25;
  shadow-radius: 4px;
`;

const Label = styled.Text<{ txtColor: string; isLarge: boolean }>`
  color: ${(p) => p.txtColor};
  font-size: ${(p) => (p.isLarge ? '32px' : '24px')};
  font-weight: bold;
  text-align: center;
`;

const CustomButton: React.FC<CustomButtonProps> = ({
  title,
  onPress,
  color = '#4CAF50',
  textColor = '#FFFFFF',
  disabled = false,
  size = 'normal',
}) => {
  return (
    <Touchable
      bgColor={color}
      isDisabled={disabled}
      isLarge={size === 'large'}
      disabled={disabled}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Label txtColor={textColor} isLarge={size === 'large'}>
        {title}
      </Label>
    </Touchable>
  );
};

export default CustomButton;
