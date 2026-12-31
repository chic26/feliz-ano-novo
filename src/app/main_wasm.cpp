#include "app/TributeEngine.hpp"
#include <cstdint>

#ifdef __EMSCRIPTEN__
#include <emscripten/emscripten.h>
#define EXPORT_FN extern "C" EMSCRIPTEN_KEEPALIVE
#else
#define EXPORT_FN extern "C"
#endif

namespace {
ano_novo::app::TributeEngine g_engine;
}

EXPORT_FN void engine_init(float width, float height, uint32_t seed) {
    g_engine.init(width, height, seed);
}

EXPORT_FN void engine_resize(float width, float height) {
    g_engine.resize(width, height);
}

EXPORT_FN void engine_start() {
    g_engine.start();
}

EXPORT_FN void engine_pause() {
    g_engine.pause();
}

EXPORT_FN void engine_resume() {
    g_engine.resume();
}

EXPORT_FN void engine_restart() {
    g_engine.restart();
}

EXPORT_FN void engine_seek(float seconds) {
    g_engine.seek(seconds);
}

EXPORT_FN void engine_update(float dt) {
    g_engine.update(dt);
}

EXPORT_FN void engine_spawn_burst(float x, float y, int flowerFirst) {
    g_engine.spawnInteractiveBurst(x, y, flowerFirst != 0);
}

EXPORT_FN int engine_is_playing() { return g_engine.isPlaying() ? 1 : 0; }
EXPORT_FN int engine_is_finished() { return g_engine.isFinished() ? 1 : 0; }
EXPORT_FN float engine_get_elapsed() { return g_engine.state().elapsedSec; }
EXPORT_FN float engine_get_duration() { return g_engine.state().durationSec; }
EXPORT_FN float engine_get_progress() { return g_engine.state().overallProgress; }
EXPORT_FN int engine_get_scene_index() { return g_engine.state().sceneIndex; }
EXPORT_FN int engine_get_scene_act() { return static_cast<int>(g_engine.state().act); }
EXPORT_FN float engine_get_scene_alpha() { return g_engine.state().sceneAlpha; }
EXPORT_FN float engine_get_scene_zoom() { return g_engine.state().zoom; }
EXPORT_FN float engine_get_scene_pan_x() { return g_engine.state().panX; }
EXPORT_FN float engine_get_scene_pan_y() { return g_engine.state().panY; }
EXPORT_FN int engine_get_particle_count() { return g_engine.activeParticleCount(); }
EXPORT_FN int engine_get_particle_stride() { return g_engine.particleStrideFloats(); }
EXPORT_FN const float* engine_get_particle_ptr() { return g_engine.particleBufferPtr(); }
EXPORT_FN const char* engine_get_sender() { return ano_novo::core::TributeMetadata::kSender; }
EXPORT_FN const char* engine_get_recipient() { return ano_novo::core::TributeMetadata::kRecipient; }
EXPORT_FN const char* engine_get_youtube_id() { return ano_novo::core::TributeMetadata::kYouTubeVideoId; }

int main() {
    g_engine.init(1280.0f, 720.0f, ano_novo::core::kDefaultSeed);
    return 0;
}
