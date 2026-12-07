import React from 'react';
import { Ionicons } from '@expo/vector-icons';

// Icono de países
export function CountriesIcon({ size = 25, color = '#800020' }) {
    return <Ionicons name="earth-outline" size={size} color={color} />;
}

// Icono de productos
export function ProductsIcon({ size = 25, color = '#800020' }) {
    return <Ionicons name="fast-food-outline" size={size} color={color} />;
}

// Icono de usuarios
export function UsersIcon({ size = 25, color = '#800020' }) {
    return <Ionicons name="people-outline" size={size} color={color} />;
}

// Icono de categorías
export function CategoriesIcon({ size = 25, color = '#800020' }) {
    return <Ionicons name="grid-outline" size={size} color={color} />;
}