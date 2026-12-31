CXX ?= g++
CXXFLAGS := -std=c++20 -O2 -Wall -Wextra -Werror -Iinclude
SRC_CORE := src/core/Timeline.cpp src/graphics/ParticleSystem.cpp src/app/TributeEngine.cpp

.PHONY: all test native wasm serve clean

all: native test

native:
	@mkdir -p build
	$(CXX) $(CXXFLAGS) $(SRC_CORE) src/main_native.cpp -o build/feliz2027_cli
	./build/feliz2027_cli

test:
	@mkdir -p build
	$(CXX) $(CXXFLAGS) $(SRC_CORE) tests/test_engine.cpp -o build/test_engine
	./build/test_engine

wasm:
	emcmake cmake -B build-wasm -DCMAKE_BUILD_TYPE=Release
	cmake --build build-wasm

serve:
	python3 -m http.server 8000 --directory web

clean:
	rm -rf build build-wasm web/build/feliz2027.js web/build/feliz2027.wasm
