#include "app/TributeEngine.hpp"
#include "core/Math.hpp"

namespace ano_novo::app {

TributeEngine::TributeEngine()
    : particles_(core::kMaxParticles, core::kDefaultSeed) {
    state_ = timeline_.evaluate();
}

void TributeEngine::init(float width, float height, uint32_t seed) {
    width_ = std::max(1.0f, width);
    height_ = std::max(1.0f, height);
    particles_ = graphics::ParticleSystem(core::kMaxParticles, seed);
    particles_.reset(width_, height_);
    timeline_.reset();
    state_ = timeline_.evaluate();
    playing_ = false;
    burstSeeded_ = false;
}

void TributeEngine::resize(float width, float height) {
    width_ = std::max(1.0f, width);
    height_ = std::max(1.0f, height);
    particles_.resize(width_, height_);
}

void TributeEngine::start() {
    if (!playing_ && !burstSeeded_) {
        particles_.spawnFireworkBurst(width_ * 0.28f, height_ * 0.30f, 0);
        particles_.spawnFireworkBurst(width_ * 0.72f, height_ * 0.28f, 3);
        particles_.spawnBloomingFlower(width_ * 0.50f, height_ * 0.54f, 0);
        burstSeeded_ = true;
    }
    playing_ = true;
}

void TributeEngine::pause() {
    playing_ = false;
}

void TributeEngine::resume() {
    playing_ = true;
}

void TributeEngine::restart() {
    timeline_.reset();
    particles_.reset(width_, height_);
    state_ = timeline_.evaluate();
    burstSeeded_ = false;
    start();
}

void TributeEngine::seek(float seconds) {
    timeline_.seek(seconds);
    state_ = timeline_.evaluate();
}

void TributeEngine::update(float dt) {
    const float safeDt = core::clampf(dt, 0.0f, 0.05f);
    if (playing_) {
        timeline_.advance(safeDt);
    }
    state_ = timeline_.evaluate();

    const float fwRate = playing_ ? state_.fireworkRate : 0.18f;
    const float flRate = playing_ ? state_.flowerRate : 0.12f;
    particles_.update(safeDt, fwRate, flRate);
}

void TributeEngine::spawnInteractiveBurst(float x, float y, bool flowerFirst) {
    if (flowerFirst) {
        particles_.spawnBloomingFlower(x, y);
        particles_.spawnFireworkBurst(x, y, 0);
    } else {
        particles_.spawnFireworkBurst(x, y);
        particles_.spawnBloomingFlower(x, y, 1);
    }
}

} // namespace ano_novo::app
