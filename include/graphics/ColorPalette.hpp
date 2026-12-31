#pragma once

#include "core/Math.hpp"
#include <array>

namespace ano_novo::graphics {

using core::ColorRGBA;

// Paletas luxuosas de Ano Novo 2027 (Ouro, Champanhe, Azul-Noite, Rubi, Esmeralda)
inline constexpr std::array<ColorRGBA, 8> kFestiveColors = {{
    { 1.00f, 0.87f, 0.42f, 1.0f }, // Ouro champanhe
    { 1.00f, 0.96f, 0.82f, 1.0f }, // Luz estelar branca-quente
    { 0.96f, 0.68f, 0.24f, 1.0f }, // Ambar real
    { 0.98f, 0.42f, 0.46f, 1.0f }, // Rosa coral luminoso
    { 0.36f, 0.86f, 0.98f, 1.0f }, // Ciano aurora
    { 0.56f, 0.95f, 0.72f, 1.0f }, // Verde esmeralda suave
    { 0.98f, 0.78f, 0.88f, 1.0f }, // Petala rosea
    { 0.84f, 0.72f, 1.00f, 1.0f }, // Lavanda celestial
}};

inline constexpr std::array<ColorRGBA, 4> kFlowerColors = {{
    { 1.00f, 0.84f, 0.38f, 1.0f }, // Flor dourada
    { 1.00f, 0.95f, 0.86f, 1.0f }, // Lirio perolado
    { 0.98f, 0.56f, 0.64f, 1.0f }, // Petala rosa aurora
    { 1.00f, 0.76f, 0.44f, 1.0f }, // Flor do sol do sertao
}};

} // namespace ano_novo::graphics
