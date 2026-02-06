import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Alert, Image, ScrollView, useColorScheme, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import styled from 'styled-components/native';
import { ButtonText, Row, ScreenContainer, Subtitle, Tag, TagText, Title } from '../components/StyledComponents';
import { customMapStyle } from '../constants/mapStyle';
import { darkTheme, lightTheme, ThemeType } from '../constants/theme';
import { usePlaces } from '../context/PlacesContext';
import { CATEGORIES, CategoryType, EMOTIONS, EmotionType } from '../types/place';

const MapContainer = styled.View`
  height: 200px;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 24px;
`;

const PhotoContainer = styled.View`
  height: 200px;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 24px;
`;

const EmotionBadge = styled.View<{ color: string }>`
  background-color: ${(props: { color: string }) => props.color};
  padding: 12px 20px;
  border-radius: 16px;
  flex-direction: row;
  align-items: center;
  align-self: flex-start;
  margin-bottom: 8px;
`;

const CategoryBadge = styled.View<{ color: string }>`
  background-color: ${(props: { color: string }) => props.color}20;
  border-width: 1px;
  border-color: ${(props: { color: string }) => props.color};
  padding: 8px 16px;
  border-radius: 12px;
  flex-direction: row;
  align-items: center;
  align-self: flex-start;
  margin-bottom: 24px;
`;

const BadgeText = styled.Text`
  color: #fff;
  font-weight: bold;
  font-size: 16px;
  margin-left: 8px;
`;

const CategoryBadgeText = styled.Text<{ color: string }>`
  color: ${(props: { color: string }) => props.color};
  font-weight: 600;
  font-size: 14px;
  margin-left: 8px;
`;

const Section = styled.View`
  margin-bottom: 24px;
`;

const NoteText = styled.Text<{ theme: ThemeType }>`
  font-size: 18px;
  color: ${(p: { theme: ThemeType }) => p.theme.colors.text};
  line-height: 26px;
`;

const DateText = styled.Text<{ theme: ThemeType }>`
  font-size: 14px;
  color: ${(p: { theme: ThemeType }) => p.theme.colors.textSecondary};
  margin-bottom: 16px;
`;

const ActionButtonsRow = styled.View`
  flex-direction: row;
  gap: 12px;
  margin-top: 16px;
`;

const EditButton = styled.TouchableOpacity<{ theme: ThemeType }>`
  flex: 1;
  background-color: ${(p: { theme: ThemeType }) => p.theme.colors.primary};
  padding: 16px;
  border-radius: 12px;
  align-items: center;
  flex-direction: row;
  justify-content: center;
`;

const DeleteButton = styled.TouchableOpacity<{ theme: ThemeType }>`
  flex: 1;
  background-color: ${(p: { theme: ThemeType }) => p.theme.colors.error};
  padding: 16px;
  border-radius: 12px;
  align-items: center;
  flex-direction: row;
  justify-content: center;
`;

export default function ViewPlaceScreen() {
    const params = useLocalSearchParams();
    const router = useRouter();
    const { places, removePlace } = usePlaces();
    const colorScheme = useColorScheme();
    const theme = colorScheme === 'dark' ? darkTheme : lightTheme;

    const placeId = params.id as string;
    const place = places.find(p => p.id === placeId);

    if (!place) {
        return (
            <ScreenContainer style={{ justifyContent: 'center', alignItems: 'center' }}>
                <Ionicons name="alert-circle-outline" size={64} color={theme.colors.textSecondary} />
                <Title style={{ textAlign: 'center', marginTop: 16 }}>Lugar não encontrado</Title>
                <Subtitle style={{ textAlign: 'center' }}>Este lugar pode ter sido removido.</Subtitle>
            </ScreenContainer>
        );
    }

    const emotionData = EMOTIONS[place.emotion as EmotionType];
    const categoryData = place.category ? CATEGORIES[place.category as CategoryType] : null;

    const handleEdit = () => {
        Haptics.selectionAsync();
        router.push({
            pathname: '/edit-place' as any,
            params: { id: place.id }
        });
    };

    const handleDelete = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        Alert.alert(
            "Apagar lugar",
            "Tem certeza que deseja remover este lugar permanentemente?",
            [
                { text: "Cancelar", style: "cancel" },
                {
                    text: "Apagar",
                    style: "destructive",
                    onPress: async () => {
                        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                        await removePlace(place.id);
                        router.back();
                    }
                }
            ]
        );
    };

    return (
        <ScreenContainer>
            <ScrollView contentContainerStyle={{ padding: 24 }}>
                {/* Map */}
                <MapContainer>
                    <MapView
                        style={{ flex: 1 }}
                        customMapStyle={customMapStyle}
                        initialRegion={{
                            latitude: place.latitude,
                            longitude: place.longitude,
                            latitudeDelta: 0.003,
                            longitudeDelta: 0.003,
                        }}
                        scrollEnabled={false}
                        zoomEnabled={false}
                    >
                        <Marker
                            coordinate={{ latitude: place.latitude, longitude: place.longitude }}
                            pinColor={emotionData.color}
                        />
                    </MapView>
                </MapContainer>

                {/* Date */}
                <DateText theme={theme}>
                    Salvo em {new Date(place.createdAt).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                    })}
                </DateText>

                {/* Emotion */}
                <EmotionBadge color={emotionData.color}>
                    <Title style={{ fontSize: 24, marginBottom: 0 }}>{emotionData.emoji}</Title>
                    <BadgeText>{emotionData.label}</BadgeText>
                </EmotionBadge>

                {/* Category */}
                {categoryData && (
                    <CategoryBadge color={categoryData.color}>
                        <Ionicons name={categoryData.icon as any} size={18} color={categoryData.color} />
                        <CategoryBadgeText color={categoryData.color}>{categoryData.label}</CategoryBadgeText>
                    </CategoryBadge>
                )}

                {/* Note */}
                <Section>
                    <Title style={{ fontSize: 18 }}>Nota</Title>
                    <NoteText theme={theme}>{place.note}</NoteText>
                </Section>

                {/* Tags */}
                {place.tags.length > 0 && (
                    <Section>
                        <Title style={{ fontSize: 18 }}>Tags</Title>
                        <Row style={{ flexWrap: 'wrap' }}>
                            {place.tags.map((tag, i) => (
                                <Tag key={i} style={{ marginBottom: 8 }}>
                                    <TagText>#{tag.trim()}</TagText>
                                </Tag>
                            ))}
                        </Row>
                    </Section>
                )}

                {/* Photo */}
                {place.photoUri && (
                    <Section>
                        <Title style={{ fontSize: 18 }}>Foto</Title>
                        <PhotoContainer>
                            <Image
                                source={{ uri: place.photoUri }}
                                style={{ width: '100%', height: '100%' }}
                                resizeMode="cover"
                            />
                        </PhotoContainer>
                    </Section>
                )}

                {/* Action Buttons */}
                <ActionButtonsRow>
                    <EditButton onPress={handleEdit} theme={theme}>
                        <Ionicons name="pencil" size={20} color="#fff" />
                        <ButtonText style={{ marginLeft: 8 }}>Editar</ButtonText>
                    </EditButton>
                    <DeleteButton onPress={handleDelete} theme={theme}>
                        <Ionicons name="trash-outline" size={20} color="#fff" />
                        <ButtonText style={{ marginLeft: 8 }}>Remover</ButtonText>
                    </DeleteButton>
                </ActionButtonsRow>

                <View style={{ height: 40 }} />
            </ScrollView>
        </ScreenContainer>
    );
}