#include "graphics/ParticleSystem.hpp"
#include "graphics/ColorPalette.hpp"
#include <cmath>
#include <algorithm>

namespace ano_novo::graphics {

ParticleSystem::ParticleSystem(int maxParticles, uint32_t seed)
    : maxParticles_(std::max(64, maxParticles)),
      rng_(seed),
      pool_(static_cast<std::size_t>(std::max(64, maxParticles))),
      renderBuffer_(static_cast<std::size_t>(std::max(64, maxParticles) * core::kFloatsPerParticle), 0.0f) {
}

void ParticleSystem::reset(float width, float height) {
    width_ = std::max(1.0f, width);
    height_ = std::max(1.0f, height);
    rocketAccum_ = 0.0f;
    flowerAccum_ = 0.0f;
    activeCount_ = 0;
    for (auto& p : pool_) {
        p.alive = false;
    }
    seedAmbientStars(110);
    packRenderBuffer();
}

void ParticleSystem::resize(float width, float height) {
    if (width <= 1.0f || height <= 1.0f) return;
    const float sx = width / width_;
    const float sy = height / height_;
    for (auto& p : pool_) {
        if (!p.alive) continue;
        p.pos.x *= sx;
        p.pos.y *= sy;
    }
    width_ = width;
    height_ = height;
}

Particle* ParticleSystem::allocate() {
    for (auto& p : pool_) {
        if (!p.alive) {
            p.alive = true;
            p.age = 0.0f;
            return &p;
        }
    }
    return nullptr;
}

void ParticleSystem::seedAmbientStars(int count) {
    for (int i = 0; i < count; ++i) {
        Particle* p = allocate();
        if (!p) break;
        p->kind = ParticleKind::StarDust;
        p->pos = { rng_.range(0.0f, width_), rng_.range(0.0f, height_) };
        p->vel = { rng_.range(-8.0f, 8.0f), rng_.range(-16.0f, -4.0f) };
        p->size = rng_.range(1.2f, 3.4f);
        p->lifetime = rng_.range(6.0f, 14.0f);
        p->age = rng_.range(0.0f, p->lifetime);
        p->drag = 1.0f;
        p->gravity = 0.0f;
        p->flickerPhase = rng_.range(0.0f, core::kTwoPi);
        p->color = (i % 3 == 0) ? kFestiveColors[0] : kFestiveColors[1];
        p->color.a = rng_.range(0.35f, 0.85f);
    }
}

void ParticleSystem::spawnRocket(float x, float targetY) {
    Particle* p = allocate();
    if (!p) return;
    const float startY = height_ + 10.0f;
    const float distY = std::max(80.0f, startY - targetY);
    const float gravity = 175.0f;
    const float launchVy = -std::sqrt(2.0f * gravity * distY);

    p->kind = ParticleKind::Rocket;
    p->pos = { x, startY };
    p->vel = { rng_.range(-28.0f, 28.0f), launchVy };
    p->size = rng_.range(2.8f, 4.0f);
    p->lifetime = std::max(0.45f, (-launchVy / gravity) * 0.96f);
    p->drag = 0.996f;
    p->gravity = gravity;
    p->flickerPhase = rng_.range(0.0f, core::kTwoPi);
    p->color = kFestiveColors[static_cast<std::size_t>(rng_.rangeInt(0, static_cast<int>(kFestiveColors.size()) - 1))];
}

void ParticleSystem::spawnFireworkBurst(float x, float y, int paletteIndex) {
    const int idx = (paletteIndex >= 0)
        ? (paletteIndex % static_cast<int>(kFestiveColors.size()))
        : rng_.rangeInt(0, static_cast<int>(kFestiveColors.size()) - 1);
    const core::ColorRGBA baseColor = kFestiveColors[static_cast<std::size_t>(idx)];
    const core::ColorRGBA accentColor = kFestiveColors[static_cast<std::size_t>((idx + 1) % static_cast<int>(kFestiveColors.size()))];

    const int count = rng_.rangeInt(48, 76);
    const float baseSpeed = std::min(width_, height_) * rng_.range(0.16f, 0.28f);

    for (int i = 0; i < count; ++i) {
        Particle* p = allocate();
        if (!p) break;
        const float angle = (core::kTwoPi * static_cast<float>(i)) / static_cast<float>(count)
                          + rng_.range(-0.08f, 0.08f);
        const float speed = baseSpeed * ((i % 2 == 0) ? rng_.range(0.75f, 1.15f) : rng_.range(0.35f, 0.72f));

        p->kind = ParticleKind::Spark;
        p->pos = { x, y };
        p->vel = { std::cos(angle) * speed, std::sin(angle) * speed };
        p->size = rng_.range(2.0f, 4.4f);
        p->lifetime = rng_.range(1.1f, 2.35f);
        p->drag = rng_.range(0.955f, 0.978f);
        p->gravity = 72.0f;
        p->flickerPhase = rng_.range(0.0f, core::kTwoPi);
        p->color = (i % 3 == 0) ? accentColor : baseColor;
        p->color.a = 1.0f;
    }
}

void ParticleSystem::spawnBloomingFlower(float x, float y, int paletteIndex) {
    const int idx = (paletteIndex >= 0)
        ? (paletteIndex % static_cast<int>(kFlowerColors.size()))
        : rng_.rangeInt(0, static_cast<int>(kFlowerColors.size()) - 1);
    const core::ColorRGBA petalColor = kFlowerColors[static_cast<std::size_t>(idx)];
    const int petals = rng_.rangeInt(18, 28);
    const int lobes = rng_.rangeInt(5, 8);
    const float baseSpeed = std::min(width_, height_) * rng_.range(0.05f, 0.10f);

    for (int i = 0; i < petals; ++i) {
        Particle* p = allocate();
        if (!p) break;
        const float angle = static_cast<float>(i) * core::kGoldenAngle;
        const float roseShape = 0.55f + 0.45f * std::abs(std::cos(static_cast<float>(lobes) * angle * 0.5f));
        const float speed = baseSpeed * roseShape;

        p->kind = ParticleKind::Petal;
        p->pos = { x, y };
        p->vel = { std::cos(angle) * speed, std::sin(angle) * speed - 8.0f };
        p->size = rng_.range(5.0f, 10.5f);
        p->lifetime = rng_.range(2.2f, 4.0f);
        p->drag = 0.972f;
        p->gravity = 14.0f;
        p->flickerPhase = angle;
        p->color = (i % 5 == 0) ? kFestiveColors[1] : petalColor;
        p->color.a = 0.95f;
    }

    // Nucleo luminoso dourado da flor
    for (int k = 0; k < 8; ++k) {
        Particle* c = allocate();
        if (!c) break;
        const float a = (core::kTwoPi * static_cast<float>(k)) / 8.0f;
        c->kind = ParticleKind::Spark;
        c->pos = { x, y };
        c->vel = { std::cos(a) * 26.0f, std::sin(a) * 26.0f };
        c->size = 3.2f;
        c->lifetime = 1.4f;
        c->drag = 0.95f;
        c->gravity = 4.0f;
        c->flickerPhase = a;
        c->color = kFestiveColors[0];
        c->color.a = 1.0f;
    }
}

void ParticleSystem::update(float dt, float fireworkRate, float flowerRate) {
    const float safeDt = core::clampf(dt, 0.0f, 0.05f);
    if (safeDt <= 0.0f) return;

    // Lancadores automaticos de fogos e flores luminosas
    rocketAccum_ += safeDt * std::max(0.0f, fireworkRate);
    while (rocketAccum_ >= 1.0f) {
        rocketAccum_ -= 1.0f;
        spawnRocket(rng_.range(width_ * 0.12f, width_ * 0.88f),
                    rng_.range(height_ * 0.12f, height_ * 0.44f));
    }

    flowerAccum_ += safeDt * std::max(0.0f, flowerRate);
    while (flowerAccum_ >= 1.0f) {
        flowerAccum_ -= 1.0f;
        spawnBloomingFlower(rng_.range(width_ * 0.10f, width_ * 0.90f),
                            rng_.range(height_ * 0.22f, height_ * 0.82f));
    }

    const float dragScale = safeDt * 60.0f;
    std::vector<core::Vec2> burstsToSpawn;
    burstsToSpawn.reserve(6);

    for (auto& p : pool_) {
        if (!p.alive) continue;
        p.age += safeDt;

        if (p.kind == ParticleKind::StarDust) {
            if (p.age >= p.lifetime) {
                p.age = 0.0f;
                p.pos.y = height_ + 4.0f;
                p.pos.x = rng_.range(0.0f, width_);
            }
            p.pos.x += (p.vel.x + std::sin(p.age * 1.3f + p.flickerPhase) * 9.0f) * safeDt;
            p.pos.y += p.vel.y * safeDt;
            if (p.pos.y < -6.0f) p.pos.y = height_ + 4.0f;
            if (p.pos.x < -6.0f) p.pos.x = width_ + 4.0f;
            if (p.pos.x > width_ + 6.0f) p.pos.x = -4.0f;
            continue;
        }

        if (p.age >= p.lifetime) {
            if (p.kind == ParticleKind::Rocket) {
                burstsToSpawn.push_back(p.pos);
            }
            p.alive = false;
            continue;
        }

        const float factor = std::pow(p.drag, dragScale);
        p.vel.x *= factor;
        p.vel.y = p.vel.y * factor + p.gravity * safeDt;
        p.pos.x += p.vel.x * safeDt;
        p.pos.y += p.vel.y * safeDt;

        if (p.kind == ParticleKind::Petal) {
            p.pos.x += std::sin(p.age * 2.6f + p.flickerPhase) * 14.0f * safeDt;
        }
    }

    for (const auto& pos : burstsToSpawn) {
        spawnFireworkBurst(pos.x, pos.y);
    }

    packRenderBuffer();
}

void ParticleSystem::packRenderBuffer() {
    int count = 0;
    for (const auto& p : pool_) {
        if (!p.alive) continue;
        const float normAge = core::clampf(p.age / std::max(0.001f, p.lifetime), 0.0f, 1.0f);
        float alpha = p.color.a;
        if (p.kind == ParticleKind::StarDust) {
            alpha *= 0.55f + 0.45f * std::sin(p.age * 3.1f + p.flickerPhase);
        } else if (p.kind == ParticleKind::Spark) {
            const float twinkle = 0.72f + 0.28f * std::sin(p.age * 16.0f + p.flickerPhase);
            alpha *= (1.0f - normAge) * twinkle;
        } else if (p.kind == ParticleKind::Petal) {
            alpha *= std::sin(core::kPi * normAge);
        }

        const std::size_t off = static_cast<std::size_t>(count * core::kFloatsPerParticle);
        renderBuffer_[off + 0] = p.pos.x;
        renderBuffer_[off + 1] = p.pos.y;
        renderBuffer_[off + 2] = p.size * (p.kind == ParticleKind::Petal ? (0.6f + 0.6f * std::sin(normAge * core::kPi)) : 1.0f);
        renderBuffer_[off + 3] = p.color.r;
        renderBuffer_[off + 4] = p.color.g;
        renderBuffer_[off + 5] = p.color.b;
        renderBuffer_[off + 6] = core::clampf(alpha, 0.0f, 1.0f);
        renderBuffer_[off + 7] = static_cast<float>(static_cast<int>(p.kind));
        ++count;
    }
    activeCount_ = count;
}

} // namespace ano_novo::graphics
