#pragma once

#include "core/Timeline.hpp"
#include "graphics/ParticleSystem.hpp"

namespace ano_novo::app {

class TributeEngine {
public:
    TributeEngine();

    void init(float width, float height, uint32_t seed = core::kDefaultSeed);
    void resize(float width, float height);

    void start();
    void pause();
    void resume();
    void restart();
    void seek(float seconds);
    void update(float dt);

    void spawnInteractiveBurst(float x, float y, bool flowerFirst);

    bool isPlaying() const { return playing_; }
    bool isFinished() const { return state_.finished; }
    const core::TimelineState& state() const { return state_; }
    int activeParticleCount() const { return particles_.activeCount(); }
    const float* particleBufferPtr() const { return particles_.renderBuffer(); }
    int particleStrideFloats() const { return core::kFloatsPerParticle; }

private:
    float width_ = 1280.0f;
    float height_ = 720.0f;
    bool playing_ = false;
    bool burstSeeded_ = false;

    core::Timeline timeline_;
    core::TimelineState state_;
    graphics::ParticleSystem particles_;
};

} // namespace ano_novo::app
