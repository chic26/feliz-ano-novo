#pragma once

#include "core/Config.hpp"

namespace ano_novo::core {

struct TimelineState {
    float elapsedSec = 0.0f;
    float durationSec = kTotalDurationSec;
    float overallProgress = 0.0f;
    int sceneIndex = 0;
    float sceneLocalProgress = 0.0f;
    float sceneAlpha = 1.0f;
    float zoom = 1.0f;
    float panX = 0.0f;
    float panY = 0.0f;
    float fireworkRate = 0.5f;
    float flowerRate = 0.2f;
    SceneAct act = SceneAct::Abertura;
    SceneMediaType mediaType = SceneMediaType::TitleCard;
    bool finished = false;
};

class Timeline {
public:
    Timeline() = default;

    void reset();
    void seek(float seconds);
    void advance(float dt);

    TimelineState evaluate() const;
    float elapsed() const { return elapsedSec_; }
    float duration() const { return kTotalDurationSec; }
    bool isFinished() const { return elapsedSec_ >= kTotalDurationSec; }
    const SceneSpec& sceneAt(int index) const;

private:
    float elapsedSec_ = 0.0f;
    float fadeWindowSec_ = 1.25f;
};

} // namespace ano_novo::core
