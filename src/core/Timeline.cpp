#include "core/Timeline.hpp"
#include "core/Math.hpp"

namespace ano_novo::core {

void Timeline::reset() {
    elapsedSec_ = 0.0f;
}

void Timeline::seek(float seconds) {
    elapsedSec_ = clampf(seconds, 0.0f, kTotalDurationSec);
}

void Timeline::advance(float dt) {
    if (dt <= 0.0f) return;
    elapsedSec_ = clampf(elapsedSec_ + dt, 0.0f, kTotalDurationSec);
}

const SceneSpec& Timeline::sceneAt(int index) const {
    if (index < 0) return kDefaultScenes.front();
    if (static_cast<std::size_t>(index) >= kDefaultScenes.size()) {
        return kDefaultScenes.back();
    }
    return kDefaultScenes[static_cast<std::size_t>(index)];
}

TimelineState Timeline::evaluate() const {
    TimelineState out;
    out.elapsedSec = elapsedSec_;
    out.durationSec = kTotalDurationSec;
    out.overallProgress = clampf(elapsedSec_ / kTotalDurationSec, 0.0f, 1.0f);
    out.finished = elapsedSec_ >= kTotalDurationSec;

    const SceneSpec* active = &kDefaultScenes.back();
    for (const auto& s : kDefaultScenes) {
        if (elapsedSec_ >= s.startSec && elapsedSec_ < s.endSec) {
            active = &s;
            break;
        }
    }

    const float span = std::max(0.001f, active->endSec - active->startSec);
    const float localSec = clampf(elapsedSec_ - active->startSec, 0.0f, span);
    const float localT = clampf(localSec / span, 0.0f, 1.0f);
    const float eased = easeInOutSine(localT);

    float alpha = 1.0f;
    if (active->index > 0 && localSec < fadeWindowSec_) {
        alpha = smoothstep(localSec / fadeWindowSec_);
    } else if (active->index + 1 < static_cast<int>(kSceneCount) && (span - localSec) < fadeWindowSec_) {
        alpha = smoothstep((span - localSec) / fadeWindowSec_);
    }

    out.sceneIndex = active->index;
    out.sceneLocalProgress = localT;
    out.sceneAlpha = alpha;
    out.zoom = lerpf(active->zoomStart, active->zoomEnd, eased);
    out.panX = lerpf(active->panXStart, active->panXEnd, eased);
    out.panY = lerpf(active->panYStart, active->panYEnd, eased);
    out.fireworkRate = active->fireworkRate;
    out.flowerRate = active->flowerRate;
    out.act = active->act;
    out.mediaType = active->mediaType;
    return out;
}

} // namespace ano_novo::core
