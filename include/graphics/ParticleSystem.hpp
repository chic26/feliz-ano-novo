#pragma once

#include "core/Config.hpp"
#include "core/Math.hpp"
#include <vector>

namespace ano_novo::graphics {

enum class ParticleKind : int {
    Spark = 0,       // Faisca de fogo de artificio
    Petal = 1,       // Petala de flor luminosa
    StarDust = 2,    // Poeira estelar ambiente
    Rocket = 3       // Foguete ascendente
};

struct Particle {
    core::Vec2 pos;
    core::Vec2 vel;
    float size = 2.0f;
    float age = 0.0f;
    float lifetime = 1.0f;
    float drag = 0.98f;
    float gravity = 0.0f;
    float flickerPhase = 0.0f;
    core::ColorRGBA color;
    ParticleKind kind = ParticleKind::Spark;
    bool alive = false;
};

class ParticleSystem {
public:
    explicit ParticleSystem(int maxParticles = core::kMaxParticles, uint32_t seed = core::kDefaultSeed);

    void reset(float width, float height);
    void resize(float width, float height);
    void update(float dt, float fireworkRate, float flowerRate);

    void spawnRocket(float x, float targetY);
    void spawnFireworkBurst(float x, float y, int paletteIndex = -1);
    void spawnBloomingFlower(float x, float y, int paletteIndex = -1);

    int activeCount() const { return activeCount_; }
    const float* renderBuffer() const { return renderBuffer_.data(); }
    int renderBufferFloatCount() const { return activeCount_ * core::kFloatsPerParticle; }
    int capacity() const { return maxParticles_; }

private:
    Particle* allocate();
    void seedAmbientStars(int count);
    void packRenderBuffer();

    int maxParticles_;
    float width_ = 1280.0f;
    float height_ = 720.0f;
    float rocketAccum_ = 0.0f;
    float flowerAccum_ = 0.0f;
    int activeCount_ = 0;

    core::Xorshift32 rng_;
    std::vector<Particle> pool_;
    std::vector<float> renderBuffer_;
};

} // namespace ano_novo::graphics
