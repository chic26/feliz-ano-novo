#include "app/TributeEngine.hpp"
#include <cassert>
#include <cmath>
#include <iostream>
#include <string>

int main() {
    using namespace ano_novo::core;
    using namespace ano_novo::app;

    // 1. Metadata
    assert(std::string(TributeMetadata::kSender).find("Francisco Gambarra") != std::string::npos);
    assert(std::string(TributeMetadata::kRecipient).find("Tiago Sarmento") != std::string::npos);
    assert(std::string(TributeMetadata::kYear) == "2027");
    assert(std::string(TributeMetadata::kYouTubeVideoId) == "70jzXITHH2w");
    assert(TributeMetadata::kMusicDurationSec == 180);

    // 2. Timeline cobertura continua de 0s a 180s
    assert(kDefaultScenes.front().startSec == 0.0f);
    assert(kDefaultScenes.back().endSec == 180.0f);
    for (std::size_t i = 1; i < kDefaultScenes.size(); ++i) {
        assert(std::abs(kDefaultScenes[i].startSec - kDefaultScenes[i - 1].endSec) < 0.001f);
    }

    Timeline tl;
    tl.seek(0.0f);
    assert(tl.evaluate().sceneIndex == 0);
    tl.seek(90.0f);
    assert(tl.evaluate().overallProgress > 0.49f && tl.evaluate().overallProgress < 0.51f);
    tl.seek(200.0f);
    assert(tl.evaluate().finished);
    assert(tl.evaluate().elapsedSec == 180.0f);

    // 3. Engine lifecycle + particulas + burst interativo
    TributeEngine engine;
    engine.init(1280.0f, 720.0f, 12345u);
    assert(!engine.isPlaying());
    const int initialCount = engine.activeParticleCount();
    assert(initialCount > 0);

    engine.start();
    assert(engine.isPlaying());
    engine.update(0.016f);
    assert(engine.activeParticleCount() > initialCount);

    engine.spawnInteractiveBurst(640.0f, 360.0f, true);
    engine.update(0.016f);
    assert(engine.activeParticleCount() <= kMaxParticles);

    const float* ptr = engine.particleBufferPtr();
    assert(ptr != nullptr);
    assert(engine.particleStrideFloats() == kFloatsPerParticle);

    engine.pause();
    assert(!engine.isPlaying());
    const float tPaused = engine.state().elapsedSec;
    engine.update(0.016f);
    assert(std::abs(engine.state().elapsedSec - tPaused) < 0.0001f);

    engine.restart();
    assert(engine.isPlaying());
    assert(engine.state().elapsedSec == 0.0f);

    std::cout << "TODOS OS TESTES C++20 PASSARAM COM SUCESSO!\n";
    return 0;
}
