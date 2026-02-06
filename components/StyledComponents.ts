import styled from 'styled-components/native';
import { ThemeType, lightTheme } from '../constants/theme';

// Use static fallback for type safety
const t = lightTheme;

export const ScreenContainer = styled.View`
  flex: 1;
  background-color: ${(p: { theme: ThemeType }) => p.theme.colors.background};
`;

export const SafeScreenContainer = styled.SafeAreaView`
  flex: 1;
  background-color: ${(p: { theme: ThemeType }) => p.theme.colors.background};
`;

export const Card = styled.View`
  background-color: ${(p: { theme: ThemeType }) => p.theme.colors.surface};
  border-radius: ${(p: { theme: ThemeType }) => p.theme.borderRadius.md};
  padding: ${(p: { theme: ThemeType }) => p.theme.spacing.md};
  elevation: 2;
  margin-bottom: ${(p: { theme: ThemeType }) => p.theme.spacing.md};
  shadow-color: #000;
  shadow-offset: 0px 2px;
  shadow-opacity: 0.1;
  shadow-radius: 4px;
`;

export const Title = styled.Text`
  font-size: 24px;
  font-weight: bold;
  color: ${(p: { theme: ThemeType }) => p.theme.colors.text};
  margin-bottom: ${(p: { theme: ThemeType }) => p.theme.spacing.sm};
`;

export const Subtitle = styled.Text`
  font-size: 16px;
  color: ${(p: { theme: ThemeType }) => p.theme.colors.textSecondary};
  margin-bottom: ${(p: { theme: ThemeType }) => p.theme.spacing.md};
`;

export const StyledInput = styled.TextInput.attrs((p: { theme: ThemeType }) => ({
  placeholderTextColor: p.theme.colors.textSecondary,
}))`
  background-color: ${(p: { theme: ThemeType }) => p.theme.colors.surface};
  border-width: 1px;
  border-color: ${(p: { theme: ThemeType }) => p.theme.colors.border};
  border-radius: ${(p: { theme: ThemeType }) => p.theme.borderRadius.sm};
  padding: ${(p: { theme: ThemeType }) => p.theme.spacing.md};
  font-size: 16px;
  color: ${(p: { theme: ThemeType }) => p.theme.colors.text};
  margin-bottom: ${(p: { theme: ThemeType }) => p.theme.spacing.md};
`;

export const PrimaryButton = styled.TouchableOpacity`
  background-color: ${(p: { theme: ThemeType }) => p.theme.colors.primary};
  padding: ${(p: { theme: ThemeType }) => p.theme.spacing.md};
  border-radius: ${(p: { theme: ThemeType }) => p.theme.borderRadius.md};
  align-items: center;
  margin-top: ${(p: { theme: ThemeType }) => p.theme.spacing.sm};
`;

export const ButtonText = styled.Text`
  color: #fff;
  font-weight: bold;
  font-size: 16px;
`;

export const FloatingButton = styled.TouchableOpacity`
  position: absolute;
  bottom: 24px;
  right: 24px;
  background-color: ${(p: { theme: ThemeType }) => p.theme.colors.primary};
  width: 56px;
  height: 56px;
  border-radius: 28px;
  align-items: center;
  justify-content: center;
  elevation: 5;
  shadow-color: #000;
  shadow-offset: 0px 4px;
  shadow-opacity: 0.3;
  shadow-radius: 4.65px;
`;

export const Tag = styled.View`
  background-color: ${(p: { theme: ThemeType }) => p.theme.colors.primary}20;
  padding: 4px 8px;
  border-radius: ${(p: { theme: ThemeType }) => p.theme.borderRadius.round};
  margin-right: 8px;
  margin-top: 4px;
`;

export const TagText = styled.Text`
  color: ${(p: { theme: ThemeType }) => p.theme.colors.primary};
  font-size: 12px;
  font-weight: 600;
`;

export const Row = styled.View`
  flex-direction: row;
  align-items: center;
`;