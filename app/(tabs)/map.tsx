import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Dimensions, Keyboard, StyleSheet, useColorScheme, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import styled from 'styled-components/native';
import { FloatingButton, Subtitle, Title } from '../../components/StyledComponents';
import { customMapStyle } from '../../constants/mapStyle';
import { darkTheme, lightTheme, ThemeType } from '../../constants/theme';
import { usePlaces } from '../../context/PlacesContext';
import { EMOTIONS } from '../../types/place';

const SearchContainer = styled.View<{ theme: ThemeType }>`
  position: absolute;
  top: 60px;
  left: 16px;
  right: 16px;
  flex-direction: row;
  align-items: center;
  background-color: ${(p: { theme: ThemeType }) => p.theme.colors.surface};
  border-radius: 12px;
  padding: 0 16px;
  elevation: 4;
  shadow-color: #000;
  shadow-offset: 0px 2px;
  shadow-opacity: 0.15;
  shadow-radius: 4px;
`;

const SearchInput = styled.TextInput<{ theme: ThemeType }>`
  flex: 1;
  height: 50px;
  font-size: 16px;
  color: ${(p: { theme: ThemeType }) => p.theme.colors.text};
`;

const SearchButton = styled.TouchableOpacity`
  padding: 8px;
`;

const ResultCard = styled.TouchableOpacity<{ theme: ThemeType }>`
  position: absolute;
  bottom: 100px;
  left: 16px;
  right: 16px;
  background-color: ${(p: { theme: ThemeType }) => p.theme.colors.surface};
  border-radius: 16px;
  padding: 16px;
  elevation: 4;
  shadow-color: #000;
  shadow-offset: 0px 2px;
  shadow-opacity: 0.15;
  shadow-radius: 4px;
`;

export default function MapScreen() {
    const { places } = usePlaces();
    const router = useRouter();
    const mapRef = useRef<MapView>(null);
    const colorScheme = useColorScheme();
    const theme = colorScheme === 'dark' ? darkTheme : lightTheme;

    const [permissionStatus, setPermissionStatus] = useState<Location.PermissionStatus | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [searchResult, setSearchResult] = useState<{
        latitude: number;
        longitude: number;
        address: string;
    } | null>(null);

    useEffect(() => {
        (async () => {
            const { status } = await Location.requestForegroundPermissionsAsync();
            setPermissionStatus(status);
            if (status !== 'granted') {
                Alert.alert('Permissão negada', 'Precisamos da sua localização para funcionar corretamente.');
                return;
            }

            try {
                const location = await Location.getCurrentPositionAsync({});
                mapRef.current?.animateToRegion({
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude,
                    latitudeDelta: 0.005,
                    longitudeDelta: 0.005,
                });
            } catch (e) {
                console.log("Error getting location", e);
            }
        })();
    }, []);

    const handleSearch = async () => {
        if (!searchQuery.trim()) return;

        Keyboard.dismiss();
        setIsSearching(true);

        try {
            const results = await Location.geocodeAsync(searchQuery);

            if (results.length > 0) {
                const { latitude, longitude } = results[0];

                const reverseGeocode = await Location.reverseGeocodeAsync({ latitude, longitude });
                const address = reverseGeocode[0];
                const formattedAddress = [
                    address?.street,
                    address?.streetNumber,
                    address?.district,
                    address?.city,
                    address?.region
                ].filter(Boolean).join(', ') || searchQuery;

                setSearchResult({
                    latitude,
                    longitude,
                    address: formattedAddress
                });

                mapRef.current?.animateToRegion({
                    latitude,
                    longitude,
                    latitudeDelta: 0.005,
                    longitudeDelta: 0.005,
                });

                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            } else {
                Alert.alert('Não encontrado', 'Não conseguimos encontrar esse endereço. Tente outro.');
            }
        } catch (e) {
            console.log('Geocoding error:', e);
            Alert.alert('Erro', 'Erro ao buscar endereço. Tente novamente.');
        } finally {
            setIsSearching(false);
        }
    };

    const handleAddFromSearch = () => {
        if (!searchResult) return;

        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        router.push({
            pathname: '/add-place' as any,
            params: {
                lat: searchResult.latitude,
                long: searchResult.longitude
            }
        });
        setSearchResult(null);
        setSearchQuery('');
    };

    const handleAddPlace = async () => {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

        if (permissionStatus !== 'granted') {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert("Erro", "Sem permissão de localização.");
                return;
            }
        }

        try {
            const location = await Location.getCurrentPositionAsync({});
            router.push({
                pathname: '/add-place' as any,
                params: {
                    lat: location.coords.latitude,
                    long: location.coords.longitude
                }
            });
        } catch (e) {
            Alert.alert("Erro", "Não foi possível obter sua localização atual.");
        }
    };

    const handleMarkerPress = (placeId: string) => {
        Haptics.selectionAsync();
        router.push({
            pathname: '/view-place' as any,
            params: { id: placeId }
        });
    };

    return (
        <View style={styles.container}>
            <MapView
                ref={mapRef}
                style={styles.map}
                showsUserLocation
                showsMyLocationButton
                customMapStyle={customMapStyle}
            >
                {places.map(place => (
                    <Marker
                        key={place.id}
                        coordinate={{ latitude: place.latitude, longitude: place.longitude }}
                        title={EMOTIONS[place.emotion].label}
                        description={place.note}
                        pinColor={EMOTIONS[place.emotion].color}
                        onPress={() => handleMarkerPress(place.id)}
                    />
                ))}

                {/* Search result marker */}
                {searchResult && (
                    <Marker
                        coordinate={{ latitude: searchResult.latitude, longitude: searchResult.longitude }}
                        pinColor={theme.colors.primary}
                    />
                )}
            </MapView>

            {/* Search Bar */}
            <SearchContainer theme={theme}>
                <Ionicons name="search" size={20} color={theme.colors.textSecondary} />
                <SearchInput
                    theme={theme}
                    placeholder="Buscar endereço..."
                    placeholderTextColor={theme.colors.textSecondary}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    onSubmitEditing={handleSearch}
                    returnKeyType="search"
                />
                {isSearching ? (
                    <ActivityIndicator size="small" color={theme.colors.primary} />
                ) : searchQuery.length > 0 ? (
                    <SearchButton onPress={() => { setSearchQuery(''); setSearchResult(null); }}>
                        <Ionicons name="close-circle" size={20} color={theme.colors.textSecondary} />
                    </SearchButton>
                ) : null}
            </SearchContainer>

            {/* Search Result Card */}
            {searchResult && (
                <ResultCard theme={theme} onPress={handleAddFromSearch}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                        <Ionicons name="location" size={24} color={theme.colors.primary} />
                        <Title style={{ fontSize: 18, marginLeft: 8, marginBottom: 0, flex: 1 }} numberOfLines={1}>
                            {searchResult.address}
                        </Title>
                    </View>
                    <Subtitle style={{ marginBottom: 0, color: theme.colors.textSecondary }}>
                        Toque para adicionar este lugar
                    </Subtitle>
                </ResultCard>
            )}

            <FloatingButton onPress={handleAddPlace}>
                <Ionicons name="add" size={32} color="white" />
            </FloatingButton>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
    },
    map: {
        width: Dimensions.get('window').width,
        height: Dimensions.get('window').height,
    },
});