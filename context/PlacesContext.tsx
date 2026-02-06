import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Place } from '../types/place';

type PlacesContextType = {
    places: Place[];
    addPlace: (placeData: Omit<Place, 'id' | 'createdAt'>) => Promise<void>;
    updatePlace: (id: string, placeData: Partial<Omit<Place, 'id' | 'createdAt'>>) => Promise<void>;
    removePlace: (id: string) => Promise<void>;
    loading: boolean;
};

const PlacesContext = createContext<PlacesContextType | undefined>(undefined);

export const PlacesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [places, setPlaces] = useState<Place[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadPlaces();
    }, []);

    const loadPlaces = async () => {
        try {
            const stored = await AsyncStorage.getItem('@places');
            if (stored) {
                setPlaces(JSON.parse(stored));
            }
        } catch (e) {
            console.error("Failed to load places", e);
        } finally {
            setLoading(false);
        }
    };

    const savePlaces = async (newPlaces: Place[]) => {
        try {
            await AsyncStorage.setItem('@places', JSON.stringify(newPlaces));
        } catch (e) {
            console.error("Failed to save places", e);
        }
    };

    const addPlace = async (placeData: Omit<Place, 'id' | 'createdAt'>) => {
        const newPlace: Place = {
            ...placeData,
            id: Date.now().toString(),
            createdAt: Date.now(),
        };
        const updatedPlaces = [newPlace, ...places];
        setPlaces(updatedPlaces);
        await savePlaces(updatedPlaces);
    };

    const updatePlace = async (id: string, placeData: Partial<Omit<Place, 'id' | 'createdAt'>>) => {
        const updatedPlaces = places.map(p =>
            p.id === id ? { ...p, ...placeData } : p
        );
        setPlaces(updatedPlaces);
        await savePlaces(updatedPlaces);
    };

    const removePlace = async (id: string) => {
        const updatedPlaces = places.filter(p => p.id !== id);
        setPlaces(updatedPlaces);
        await savePlaces(updatedPlaces);
    };

    return (
        <PlacesContext.Provider value={{ places, addPlace, updatePlace, removePlace, loading }}>
            {children}
        </PlacesContext.Provider>
    );
};

export const usePlaces = () => {
    const context = useContext(PlacesContext);
    if (!context) {
        throw new Error('usePlaces must be used within a PlacesProvider');
    }
    return context;
};