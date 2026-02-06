import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, ScrollView, useColorScheme, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import styled from 'styled-components/native';
import { ButtonText, PrimaryButton, ScreenContainer, StyledInput, Subtitle, Title } from '../components/StyledComponents';
import { customMapStyle } from '../constants/mapStyle';
import { darkTheme, lightTheme, ThemeType } from '../constants/theme';
import { usePlaces } from '../context/PlacesContext';
import { CATEGORIES, CategoryType, EMOTIONS, EmotionType } from '../types/place';

const Spacer = styled.View<{ size?: string }>`
  height: ${(props: { size?: string }) => props.size || '16px'};
`;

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

const PhotoPlaceholder = styled.TouchableOpacity<{ theme: ThemeType }>`
  height: 200px;
  background-color: ${(p: { theme: ThemeType }) => p.theme.colors.border};
  border-radius: 12px;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
  overflow: hidden;
`;

const MapContainer = styled.View<{ theme: ThemeType }>`
  height: 200px;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 24px;
  border-width: 1px;
  border-color: ${(p: { theme: ThemeType }) => p.theme.colors.border};
`;

export default function AddPlaceScreen() {
    const params = useLocalSearchParams();
    const router = useRouter();
    const { addPlace } = usePlaces();
    const colorScheme = useColorScheme();
    const theme = colorScheme === 'dark' ? darkTheme : lightTheme;

    const [coordinate, setCoordinate] = useState({
        latitude: parseFloat(params.lat as string) || 0,
        longitude: parseFloat(params.long as string) || 0,
    });

    const [note, setNote] = useState('');
    const [tags, setTags] = useState('');
    const [emotion, setEmotion] = useState<EmotionType>('neutral');
    const [category, setCategory] = useState<CategoryType | undefined>(undefined);
    const [image, setImage] = useState<string | null>(null);

    const pickImage = async () => {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (permissionResult.granted === false) {
            Alert.alert("É necessário permissão para acessar a galeria.");
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.5,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    };

    const handleSelectEmotion = (key: EmotionType) => {
        Haptics.selectionAsync();
        setEmotion(key);
    };

    const handleSelectCategory = (key: CategoryType) => {
        Haptics.selectionAsync();
        setCategory(category === key ? undefined : key);
    };

    const handleMarkerDragEnd = (e: any) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setCoordinate(e.nativeEvent.coordinate);
    };

    const handleSave = async () => {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

        if (!note.trim()) {
            Alert.alert("Ops", "Escreva uma nota sobre este lugar.");
            return;
        }

        const tagList = tags.split(',').map(t => t.trim()).filter(t => t.length > 0);

        await addPlace({
            latitude: coordinate.latitude,
            longitude: coordinate.longitude,
            note,
            tags: tagList,
            emotion,
            category,
            photoUri: image || undefined,
        });

        router.back();
    };

    return (
        <ScreenContainer>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={{ padding: 24 }}>

                    <Title>Localização</Title>
                    <MapContainer theme={theme}>
                        <MapView
                            style={{ flex: 1 }}
                            customMapStyle={customMapStyle}
                            initialRegion={{
                                latitude: coordinate.latitude,
                                longitude: coordinate.longitude,
                                latitudeDelta: 0.005,
                                longitudeDelta: 0.005,
                            }}
                        >
                            <Marker
                                coordinate={coordinate}
                                draggable
                                onDragEnd={handleMarkerDragEnd}
                            />
                        </MapView>
                    </MapContainer>
                    <Subtitle style={{ marginTop: -16, marginBottom: 24 }}>Segure e arraste o pino para ajustar</Subtitle>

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

                    <Title>Categoria (Opcional)</Title>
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

                    <Title>Foto (Opcional)</Title>
                    <PhotoPlaceholder onPress={pickImage} theme={theme}>
                        {image ? (
                            <Image source={{ uri: image }} style={{ width: '100%', height: '100%' }} />
                        ) : (
                            <View style={{ alignItems: 'center' }}>
                                <Ionicons name="camera" size={40} color={theme.colors.textSecondary} />
                                <Subtitle style={{ marginBottom: 0 }}>Toque para adicionar foto</Subtitle>
                            </View>
                        )}
                    </PhotoPlaceholder>

                    <PrimaryButton onPress={handleSave}>
                        <ButtonText>Salvar Lugar</ButtonText>
                    </PrimaryButton>
                    <Spacer size="32px" />
                </ScrollView>
            </KeyboardAvoidingView>
        </ScreenContainer>
    );
}