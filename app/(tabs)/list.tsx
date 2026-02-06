import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, FlatList, ScrollView, TouchableOpacity, useColorScheme, View } from 'react-native';
import styled from 'styled-components/native';
import { Card, Row, ScreenContainer, StyledInput, Subtitle, Tag, TagText, Title } from '../../components/StyledComponents';
import { darkTheme, lightTheme, ThemeType } from '../../constants/theme';
import { usePlaces } from '../../context/PlacesContext';
import { CATEGORIES, CategoryType, EMOTIONS, EmotionType, Place } from '../../types/place';

const FilterChip = styled.TouchableOpacity<{ selected: boolean; color: string; theme: ThemeType }>`
  background-color: ${(props: { selected: boolean; color: string; theme: ThemeType }) =>
        props.selected ? props.color : props.theme.colors.surface};
  border-width: 1px;
  border-color: ${(props: { selected: boolean; color: string }) => props.color};
  border-radius: 20px;
  padding: 8px 14px;
  margin-right: 8px;
  flex-direction: row;
  align-items: center;
`;

const FilterChipText = styled.Text<{ selected: boolean; color: string }>`
  color: ${(props: { selected: boolean; color: string }) => props.selected ? '#fff' : props.color};
  font-weight: 600;
  font-size: 13px;
  margin-left: 4px;
`;

const CategoryBadge = styled.View<{ color: string }>`
  background-color: ${(props: { color: string }) => props.color}20;
  padding: 4px 8px;
  border-radius: 8px;
  flex-direction: row;
  align-items: center;
  margin-right: 8px;
`;

const CategoryBadgeText = styled.Text<{ color: string }>`
  color: ${(props: { color: string }) => props.color};
  font-size: 11px;
  font-weight: 600;
  margin-left: 4px;
`;

export default function ListScreen() {
    const { places, removePlace } = usePlaces();
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<CategoryType | null>(null);
    const [selectedEmotion, setSelectedEmotion] = useState<EmotionType | null>(null);
    const router = useRouter();
    const colorScheme = useColorScheme();
    const theme = colorScheme === 'dark' ? darkTheme : lightTheme;

    const filtered = places.filter(p => {
        const matchesSearch = search.trim() === '' ||
            p.note.toLowerCase().includes(search.toLowerCase()) ||
            p.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));

        const matchesCategory = selectedCategory === null || p.category === selectedCategory;
        const matchesEmotion = selectedEmotion === null || p.emotion === selectedEmotion;
        return matchesSearch && matchesCategory && matchesEmotion;
    });

    const confirmDelete = (id: string) => {
        Alert.alert(
            "Apagar lugar",
            "Tem certeza que deseja remover este lugar?",
            [
                { text: "Cancelar", style: "cancel" },
                { text: "Apagar", style: "destructive", onPress: () => removePlace(id) }
            ]
        );
    };

    const handleOpenPlace = (id: string) => {
        Haptics.selectionAsync();
        router.push({
            pathname: '/view-place' as any,
            params: { id }
        });
    };

    const handleCategoryFilter = (category: CategoryType) => {
        Haptics.selectionAsync();
        setSelectedCategory(selectedCategory === category ? null : category);
    };

    const handleEmotionFilter = (emotion: EmotionType) => {
        Haptics.selectionAsync();
        setSelectedEmotion(selectedEmotion === emotion ? null : emotion);
    };

    const clearFilters = () => {
        setSelectedCategory(null);
        setSelectedEmotion(null);
        setSearch('');
    };

    const hasActiveFilters = selectedCategory !== null || selectedEmotion !== null || search.trim() !== '';

    return (
        <ScreenContainer>
            <View style={{ padding: 16, paddingBottom: 0 }}>
                <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                    <Title>Seus Lugares</Title>
                    {hasActiveFilters && (
                        <TouchableOpacity onPress={clearFilters}>
                            <Subtitle style={{ color: theme.colors.primary, marginBottom: 0 }}>Limpar filtros</Subtitle>
                        </TouchableOpacity>
                    )}
                </Row>
                <StyledInput
                    placeholder="Buscar por notas ou tags..."
                    value={search}
                    onChangeText={setSearch}
                />
            </View>

            {/* Category Filters */}
            <View style={{ paddingHorizontal: 16, marginBottom: 8 }}>
                <Subtitle style={{ fontSize: 14, marginBottom: 8 }}>Categorias</Subtitle>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {(Object.keys(CATEGORIES) as CategoryType[]).map((key) => (
                        <FilterChip
                            key={key}
                            selected={selectedCategory === key}
                            color={CATEGORIES[key].color}
                            theme={theme}
                            onPress={() => handleCategoryFilter(key)}
                        >
                            <Ionicons
                                name={CATEGORIES[key].icon as any}
                                size={14}
                                color={selectedCategory === key ? '#fff' : CATEGORIES[key].color}
                            />
                            <FilterChipText selected={selectedCategory === key} color={CATEGORIES[key].color}>
                                {CATEGORIES[key].label}
                            </FilterChipText>
                        </FilterChip>
                    ))}
                </ScrollView>
            </View>

            {/* Emotion Filters */}
            <View style={{ paddingHorizontal: 16, marginBottom: 8 }}>
                <Subtitle style={{ fontSize: 14, marginBottom: 8 }}>Emoções</Subtitle>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {(Object.keys(EMOTIONS) as EmotionType[]).map((key) => (
                        <FilterChip
                            key={key}
                            selected={selectedEmotion === key}
                            color={EMOTIONS[key].color}
                            theme={theme}
                            onPress={() => handleEmotionFilter(key)}
                        >
                            <Title style={{ fontSize: 14, marginBottom: 0 }}>{EMOTIONS[key].emoji}</Title>
                            <FilterChipText selected={selectedEmotion === key} color={EMOTIONS[key].color}>
                                {EMOTIONS[key].label}
                            </FilterChipText>
                        </FilterChip>
                    ))}
                </ScrollView>
            </View>

            <FlatList<Place>
                data={filtered}
                keyExtractor={item => item.id}
                contentContainerStyle={{ padding: 16 }}
                ListEmptyComponent={
                    <Subtitle style={{ textAlign: 'center', marginTop: 40 }}>
                        {hasActiveFilters
                            ? 'Nenhum lugar corresponde aos filtros.'
                            : 'Nenhum lugar encontrado. Adicione um no mapa!'}
                    </Subtitle>
                }
                ListHeaderComponent={
                    <Subtitle style={{ marginBottom: 8 }}>
                        {filtered.length} {filtered.length === 1 ? 'lugar' : 'lugares'}
                    </Subtitle>
                }
                renderItem={({ item }) => (
                    <TouchableOpacity
                        onPress={() => handleOpenPlace(item.id)}
                        activeOpacity={0.7}
                    >
                        <Card>
                            <Row style={{ justifyContent: 'space-between', marginBottom: 8 }}>
                                <Row style={{ flex: 1 }}>
                                    <Title style={{ fontSize: 24, marginRight: 8, marginBottom: 0 }}>{EMOTIONS[item.emotion].emoji}</Title>
                                    <View style={{ flex: 1 }}>
                                        <Title style={{ fontSize: 16, marginBottom: 0 }}>{EMOTIONS[item.emotion].label}</Title>
                                        <Row>
                                            <Subtitle style={{ fontSize: 12, marginBottom: 0 }}>
                                                {new Date(item.createdAt).toLocaleDateString()}
                                            </Subtitle>
                                            {item.category && (
                                                <CategoryBadge color={CATEGORIES[item.category].color} style={{ marginLeft: 8 }}>
                                                    <Ionicons
                                                        name={CATEGORIES[item.category].icon as any}
                                                        size={10}
                                                        color={CATEGORIES[item.category].color}
                                                    />
                                                    <CategoryBadgeText color={CATEGORIES[item.category].color}>
                                                        {CATEGORIES[item.category].label}
                                                    </CategoryBadgeText>
                                                </CategoryBadge>
                                            )}
                                        </Row>
                                    </View>
                                </Row>
                                <TouchableOpacity onPress={() => confirmDelete(item.id)} style={{ padding: 4 }}>
                                    <Ionicons name="trash-outline" size={20} color={theme.colors.error} />
                                </TouchableOpacity>
                            </Row>

                            <Subtitle style={{ color: theme.colors.text, marginBottom: 12 }} numberOfLines={2}>
                                {item.note}
                            </Subtitle>

                            <Row style={{ flexWrap: 'wrap' }}>
                                {item.tags.map((tag, i) => (
                                    <Tag key={i}><TagText>#{tag.trim()}</TagText></Tag>
                                ))}
                            </Row>
                        </Card>
                    </TouchableOpacity>
                )}
            />
        </ScreenContainer>
    );
}