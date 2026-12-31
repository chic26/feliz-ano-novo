#pragma once

#include <cstdint>
#include <array>

namespace ano_novo::core {

constexpr float kTotalDurationSec = 180.0f; // Exatamente 3 minutos
constexpr uint32_t kDefaultSeed = 20270101u;
constexpr int kMaxParticles = 1800;
constexpr int kFloatsPerParticle = 8; // x, y, size, r, g, b, alpha, kind

enum class SceneMediaType : int {
    TitleCard = 0,
    Photo = 1,
    Video = 2,
    FinaleCard = 3
};

enum class SceneAct : int {
    Abertura = 0,
    ValeDosDinossauros = 1,
    MemoriaEmFamilia = 2,
    GrandeFinal2027 = 3
};

struct SceneSpec {
    int index;
    float startSec;
    float endSec;
    SceneMediaType mediaType;
    SceneAct act;
    float zoomStart;
    float zoomEnd;
    float panXStart;
    float panXEnd;
    float panYStart;
    float panYEnd;
    float fireworkRate; // rajadas por segundo
    float flowerRate;   // flores de luz por segundo
};

struct TributeMetadata {
    static constexpr const char* kSender = "Francisco Gambarra e fam\xC3\xADlia";
    static constexpr const char* kRecipient = "Tiago Sarmento e fam\xC3\xADlia";
    static constexpr const char* kYear = "2027";
    static constexpr const char* kLocation = "Vale dos Dinossauros - Sousa, PB";
    static constexpr const char* kYouTubeVideoId = "70jzXITHH2w";
    static constexpr int kMusicStartSec = 0;
    static constexpr int kMusicDurationSec = 180;
};

constexpr std::size_t kSceneCount = 16;

// Cronograma cinematografico completo: 0.0s -> 180.0s (3 minutos exatos)
constexpr std::array<SceneSpec, kSceneCount> kDefaultScenes = {{
    // Ato I: Abertura Celestial (0s - 14s)
    {  0,   0.0f,  14.0f, SceneMediaType::TitleCard,  SceneAct::Abertura,           1.00f, 1.06f,  0.00f,  0.00f,  0.00f,  0.00f, 0.85f, 0.35f },

    // Ato II: Vale dos Dinossauros - Sousa, PB (14s - 109s)
    {  1,  14.0f,  24.0f, SceneMediaType::Photo,      SceneAct::ValeDosDinossauros, 1.02f, 1.12f, -0.02f,  0.02f,  0.01f, -0.01f, 0.35f, 0.18f },
    {  2,  24.0f,  35.0f, SceneMediaType::Video,      SceneAct::ValeDosDinossauros, 1.00f, 1.05f,  0.00f,  0.00f,  0.00f,  0.00f, 0.30f, 0.15f },
    {  3,  35.0f,  45.0f, SceneMediaType::Photo,      SceneAct::ValeDosDinossauros, 1.08f, 1.00f,  0.02f, -0.02f, -0.01f,  0.01f, 0.30f, 0.18f },
    {  4,  45.0f,  53.0f, SceneMediaType::Video,      SceneAct::ValeDosDinossauros, 1.00f, 1.06f,  0.00f,  0.00f,  0.00f,  0.00f, 0.35f, 0.20f },
    {  5,  53.0f,  63.0f, SceneMediaType::Photo,      SceneAct::ValeDosDinossauros, 1.00f, 1.10f, -0.01f,  0.01f,  0.02f, -0.01f, 0.30f, 0.22f },
    {  6,  63.0f,  74.0f, SceneMediaType::Video,      SceneAct::ValeDosDinossauros, 1.00f, 1.04f,  0.00f,  0.00f,  0.00f,  0.00f, 0.30f, 0.25f },
    {  7,  74.0f,  84.0f, SceneMediaType::Photo,      SceneAct::ValeDosDinossauros, 1.04f, 1.14f,  0.02f, -0.01f,  0.00f, -0.02f, 0.35f, 0.25f },
    {  8,  84.0f,  96.0f, SceneMediaType::Video,      SceneAct::ValeDosDinossauros, 1.00f, 1.06f,  0.00f,  0.00f,  0.00f,  0.00f, 0.40f, 0.20f },
    {  9,  96.0f, 106.0f, SceneMediaType::Photo,      SceneAct::ValeDosDinossauros, 1.10f, 1.00f, -0.02f,  0.02f,  0.01f, -0.01f, 0.40f, 0.28f },

    // Ato III: Memorias em Familia e Natureza Viva (106s - 150s)
    { 10, 106.0f, 117.0f, SceneMediaType::Photo,      SceneAct::MemoriaEmFamilia,   1.00f, 1.10f,  0.00f,  0.00f,  0.02f, -0.01f, 0.45f, 0.35f },
    { 11, 117.0f, 132.0f, SceneMediaType::Video,      SceneAct::MemoriaEmFamilia,   1.00f, 1.05f,  0.00f,  0.00f,  0.00f,  0.00f, 0.55f, 0.40f },
    { 12, 132.0f, 141.0f, SceneMediaType::Photo,      SceneAct::MemoriaEmFamilia,   1.05f, 1.00f,  0.01f, -0.01f,  0.00f,  0.00f, 0.55f, 0.45f },
    { 13, 141.0f, 150.0f, SceneMediaType::Photo,      SceneAct::MemoriaEmFamilia,   1.00f, 1.08f, -0.01f,  0.01f, -0.01f,  0.01f, 0.70f, 0.48f },

    // Ato IV: Grande Final Feliz Ano Novo 2027 (150s - 180s)
    { 14, 150.0f, 162.0f, SceneMediaType::Photo,      SceneAct::GrandeFinal2027,    1.02f, 1.14f,  0.00f,  0.00f,  0.00f, -0.02f, 1.15f, 0.55f },
    { 15, 162.0f, 180.0f, SceneMediaType::FinaleCard, SceneAct::GrandeFinal2027,    1.00f, 1.08f,  0.00f,  0.00f,  0.00f,  0.00f, 1.55f, 0.75f },
}};

} // namespace ano_novo::core
