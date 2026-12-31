cmake_minimum_required(VERSION 3.16)
project(FelizAnoNovo2027 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

set(CORE_SOURCES
    src/core/Timeline.cpp
    src/graphics/ParticleSystem.cpp
    src/app/TributeEngine.cpp
)

add_library(tribute_core STATIC ${CORE_SOURCES})
target_include_directories(tribute_core PUBLIC ${CMAKE_CURRENT_SOURCE_DIR}/include)

if (MSVC)
    target_compile_options(tribute_core PRIVATE /W4)
else()
    target_compile_options(tribute_core PRIVATE -Wall -Wextra -Wpedantic)
endif()

if (EMSCRIPTEN)
    add_executable(feliz2027 src/app/main_wasm.cpp)
    target_link_libraries(feliz2027 PRIVATE tribute_core)
    set_target_properties(feliz2027 PROPERTIES
        RUNTIME_OUTPUT_DIRECTORY "${CMAKE_CURRENT_SOURCE_DIR}/web/build"
        OUTPUT_NAME "feliz2027"
    )
    target_link_options(feliz2027 PRIVATE
        "-sMODULARIZE=1"
        "-sEXPORT_NAME=Feliz2027Module"
        "-sENVIRONMENT=web"
        "-sEXPORTED_RUNTIME_METHODS=HEAPF32,UTF8ToString"
        "-sALLOW_MEMORY_GROWTH=1"
        "-sNO_EXIT_RUNTIME=1"
        "-O3"
    )
else()
    add_executable(feliz2027_cli src/main_native.cpp)
    target_link_libraries(feliz2027_cli PRIVATE tribute_core)

    enable_testing()
    add_executable(test_engine tests/test_engine.cpp)
    target_link_libraries(test_engine PRIVATE tribute_core)
    add_test(NAME EngineUnitTests COMMAND test_engine)
endif()
