import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, useColorScheme, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import styled from 'styled-components/native';
import { ButtonText, PrimaryButton, ScreenContainer, StyledInput, Subtitle, Title } from '../components/StyledComponents';
import { customMapStyle } from '../constants/mapStyle';
import { darkTheme, lightTheme, ThemeType } from '../constants/theme';
import { usePlaces } from '../context/PlacesContext';
import { CATEGORIES, CategoryType, EMOTIONS, EmotionType } from '../types/place';

const EmotionButton = styled.TouchableOpacity<{ selected: boolean; color: string }>`
  background-color: ${(props: { selected: boolean; color: string }) => props.selected ? props.color : 'transparent'};
  border-width: 1px;
  border-color: ${(props: { selected: boolean; color: string }) => props.color};
  border-radius: 12px;
  padding: 10px 8px;
  margin: 4px;
  align-items: center;
  justify-content: center;
  width: 30%;
  min-height: 70px;
`;

const EmotionText = styled.Text<{ selected: boolean; theme: ThemeType }>`
  color: ${(props: { selected: boolean; theme: ThemeType }) => props.selected ? '#fff' : props.theme.colors.text};
  font-weight: 600;
  margin-top: 4px;
  font-size: 11px;
`;

const CategoryButton = styled.TouchableOpacity<{ selected: boolean; color: string; theme: ThemeType }>`
  background-color: ${(props: { selected: boolean; color: string; theme: ThemeType }) =>
        props.selected ? props.color : props.theme.colors.surface};
  border-width: 1px;
  border-color: ${(props: { selected: boolean; color: string }) => props.color};
  border-radius: 12px;
  padding: 12px 16px;
  margin: 4px;
  flex-direction: row;
  align-items: center;
`;

const CategoryText = styled.Text<{ selected: boolean; theme: ThemeType }>`
  color: ${(props: { selected: boolean; theme: ThemeType }) => props.selected ? '#fff' : props.theme.colors.text};
  font-weight: 600;
  font-size: 14px;
  margin-left: 8px;
`;

const MapContainer = styled.View<{ theme: ThemeType }>`
  height: 200px;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 24px;
  border-width: 1px;
  border-color: ${(p: { theme: ThemeType }) => p.theme.colors.border};
`;

const Spacer = styled.View<{ size?: string }>`
  height: ${(props: { size?: string }) => props.size || '16px'};
`;

export default function EditPlaceScreen() {
    const params = useLocalSearchParams();
    const router = useRouter();
    const { places, updatePlace } = usePlaces();
    const colorScheme = useColorScheme();
    const theme = colorScheme === 'dark' ? darkTheme : lightTheme;

    const placeId = params.id as string;
    const place = places.find(p => p.id === placeId);

    const [note, setNote] = useState(place?.note || '');
    const [tags, setTags] = useState(place?.tags.join(', ') || '');
    const [emotion, setEmotion] = useState<EmotionType>(place?.emotion || 'neutral');
    const [category, setCategory] = useState<CategoryType | undefined>(place?.category);

    useEffect(() => {
        if (place) {
            setNote(place.note);
            setTags(place.tags.join(', '));
            setEmotion(place.emotion);
            setCategory(place.category);
        }
    }, [place]);

    if (!place) {
        return (
            <ScreenContainer style={{ justifyContent: 'center', alignItems: 'center' }}>
                <Ionicons name="alert-circle-outline" size={64} color={theme.colors.textSecondary} />
                <Title style={{ textAlign: 'center', marginTop: 16 }}>Lugar não encontrado</Title>
            </ScreenContainer>
        );
    }

    const handleSelectEmotion = (key: EmotionType) => {
        Haptics.selectionAsync();
        setEmotion(key);
    };

    const handleSelectCategory = (key: CategoryType) => {
        Haptics.selectionAsync();
        setCategory(category === key ? undefined : key);
    };

    const handleSave = async () => {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

        if (!note.trim()) {
            Alert.alert("Ops", "Escreva uma nota sobre este lugar.");
            return;
        }

        const tagList = tags.split(',').map(t => t.trim()).filter(t => t.length > 0);

        await updatePlace(place.id, {
            note,
            tags: tagList,
            emotion,
            category,
        });

        router.back();
    };

    return (
        <ScreenContainer>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={{ padding: 24 }}>

                    <Title>Localização</Title>
                    <MapContainer>
                        <MapView
                            style={{ flex: 1 }}
                            customMapStyle={customMapStyle}
                            initialRegion={{
                                latitude: place.latitude,
                                longitude: place.longitude,
                                latitudeDelta: 0.005,
                                longitudeDelta: 0.005,
                            }}
                            scrollEnabled={false}
                            zoomEnabled={false}
                        >
                            <Marker
                                coordinate={{ latitude: place.latitude, longitude: place.longitude }}
                                pinColor={EMOTIONS[emotion].color}
                            />
                        </MapView>
                    </MapContainer>
                    <Subtitle style={{ marginTop: -16, marginBottom: 24, color: theme.colors.textSecondary }}>
                        A localização não pode ser alterada
                    </Subtitle>

                    <Title>Como você se sente aqui?</Title>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-start', marginBottom: 24 }}>
                        {(Object.keys(EMOTIONS) as EmotionType[]).map((key) => (
                            <EmotionButton
                                key={key}
                                selected={emotion === key}
                                color={EMOTIONS[key].color}
                                onPress={() => handleSelectEmotion(key)}
                            >
                                <Title style={{ fontSize: 22, marginBottom: 0 }}>{EMOTIONS[key].emoji}</Title>
                                <EmotionText selected={emotion === key} theme={theme}>{EMOTIONS[key].label}</EmotionText>
                            </EmotionButton>
                        ))}
                    </View>

                    <Title>Categoria</Title>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 24 }}>
                        {(Object.keys(CATEGORIES) as CategoryType[]).map((key) => (
                            <CategoryButton
                                key={key}
                                selected={category === key}
                                color={CATEGORIES[key].color}
                                theme={theme}
                                onPress={() => handleSelectCategory(key)}
                            >
                                <Ionicons
                                    name={CATEGORIES[key].icon as any}
                                    size={18}
                                    color={category === key ? '#fff' : CATEGORIES[key].color}
                                />
                                <CategoryText selected={category === key} theme={theme}>
                                    {CATEGORIES[key].label}
                                </CategoryText>
                            </CategoryButton>
                        ))}
                    </View>

                    <Title>Nota</Title>
                    <StyledInput
                        placeholder="O que torna este lugar especial?"
                        multiline
                        numberOfLines={4}
                        textAlignVertical="top"
                        value={note}
                        onChangeText={setNote}
                        style={{ marginBottom: 24, minHeight: 100 }}
                    />

                    <Title>Tags</Title>
                    <StyledInput
                        placeholder="Ex: trabalho, café, wifi (separe por vírgula)"
                        value={tags}
                        onChangeText={setTags}
                        style={{ marginBottom: 24 }}
                    />

                    <PrimaryButton onPress={handleSave}>
                        <ButtonText>Salvar Alterações</ButtonText>
                    </PrimaryButton>
                    <Spacer size="32px" />
                </ScrollView>
            </KeyboardAvoidingView>
        </ScreenContainer>
    );
}