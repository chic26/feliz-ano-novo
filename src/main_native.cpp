#include "app/TributeEngine.hpp"
#include <iostream>
#include <iomanip>

int main() {
    using namespace ano_novo::core;
    using namespace ano_novo::app;

    TributeEngine engine;
    engine.init(1920.0f, 1080.0f, kDefaultSeed);
    engine.start();

    std::cout << "=== Homenagem de Feliz Ano Novo " << TributeMetadata::kYear << " (Motor C++20) ===\n";
    std::cout << "De:   " << TributeMetadata::kSender << "\n";
    std::cout << "Para: " << TributeMetadata::kRecipient << "\n";
    std::cout << "Local:" << " " << TributeMetadata::kLocation << "\n";
    std::cout << "YouTube ID: " << TributeMetadata::kYouTubeVideoId
              << " (" << TributeMetadata::kMusicDurationSec << "s)\n\n";

    constexpr float dt = 1.0f / 60.0f;
    const int totalFrames = static_cast<int>(kTotalDurationSec * 60.0f);
    int lastScene = -1;
    int peakParticles = 0;

    for (int f = 0; f <= totalFrames; ++f) {
        engine.update(dt);
        const auto& st = engine.state();
        if (engine.activeParticleCount() > peakParticles) {
            peakParticles = engine.activeParticleCount();
        }
        if (st.sceneIndex != lastScene) {
            lastScene = st.sceneIndex;
            std::cout << "[" << std::fixed << std::setprecision(1) << std::setw(5) << st.elapsedSec << "s] "
                      << "Cena #" << std::setw(2) << st.sceneIndex
                      << " | Ato " << static_cast<int>(st.act)
                      << " | Particulas ativas: " << engine.activeParticleCount() << "\n";
        }
    }

    std::cout << "\nSimulacao concluida com sucesso!\n";
    std::cout << "Frames simulados: " << totalFrames + 1 << "\n";
    std::cout << "Pico de particulas: " << peakParticles << "\n";
    std::cout << "Status finalizado: " << (engine.isFinished() ? "SIM (180.0s)" : "NAO") << "\n";
    return 0;
}
