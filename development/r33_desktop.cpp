// Capture only the two Reach join regions, with DXGI desktop-update timestamps.
#include <windows.h>
#include <d3d11.h>
#include <dxgi1_2.h>
#include <wrl/client.h>
#include <algorithm>
#include <cstdio>
#include <cstring>
#include <filesystem>
#include <fstream>
#include <stdexcept>
#include <thread>
#include <vector>

using Microsoft::WRL::ComPtr;

struct Crop {
    const char* name;
    D3D11_BOX box;
    ComPtr<ID3D11Texture2D> staging;
    std::vector<unsigned char> pixels;
};

struct Output {
    const char* name;
    RECT bounds;
    DWORD refreshHz;
    std::vector<Crop> crops;
    ComPtr<IDXGIOutputDuplication> duplicate;
    ComPtr<ID3D11DeviceContext> context;
    std::exception_ptr error;
};

static void check(HRESULT result, const char* action) {
    if (FAILED(result)) {
        char message[160];
        sprintf_s(message, "%s failed (0x%08lX)", action, static_cast<unsigned long>(result));
        throw std::runtime_error(message);
    }
}

static long long qpc() {
    LARGE_INTEGER value;
    QueryPerformanceCounter(&value);
    return value.QuadPart;
}

static void prepare(Output& output, IDXGIAdapter1* adapter, IDXGIOutput* display) {
    ComPtr<ID3D11Device> device;
    check(D3D11CreateDevice(adapter, D3D_DRIVER_TYPE_UNKNOWN, nullptr, 0, nullptr, 0,
                            D3D11_SDK_VERSION, &device, nullptr, &output.context), "D3D11CreateDevice");
    ComPtr<IDXGIOutput1> display1;
    check(display->QueryInterface(IID_PPV_ARGS(&display1)), "IDXGIOutput1");
    check(display1->DuplicateOutput(device.Get(), &output.duplicate), "DuplicateOutput");
    for (auto& crop : output.crops) {
        D3D11_TEXTURE2D_DESC desc{};
        desc.Width = crop.box.right - crop.box.left;
        desc.Height = crop.box.bottom - crop.box.top;
        desc.MipLevels = desc.ArraySize = desc.SampleDesc.Count = 1;
        desc.Format = DXGI_FORMAT_B8G8R8A8_UNORM;
        desc.Usage = D3D11_USAGE_STAGING;
        desc.CPUAccessFlags = D3D11_CPU_ACCESS_READ;
        check(device->CreateTexture2D(&desc, nullptr, &crop.staging), "CreateTexture2D");
    }
}

struct Sample {
    long long present;
    long long acquired;
    unsigned accumulated;
};

static void capture(Output& output, const std::filesystem::path& dest, long long start, long long end) {
    try {
        std::vector<Sample> samples;
        // Reserve for up to 200 updates/s during a 16-second capture.
        constexpr size_t capacity = 3200;
        samples.reserve(capacity);
        for (auto& crop : output.crops) {
            crop.pixels.reserve(capacity * (crop.box.right - crop.box.left) * (crop.box.bottom - crop.box.top) * 4);
        }
        while (qpc() < end) {
            DXGI_OUTDUPL_FRAME_INFO info{};
            ComPtr<IDXGIResource> resource;
            const auto result = output.duplicate->AcquireNextFrame(100, &info, &resource);
            const auto acquired = qpc();
            if (result == DXGI_ERROR_WAIT_TIMEOUT) continue;
            check(result, "AcquireNextFrame");
            const auto presented = info.LastPresentTime.QuadPart;
            if (presented >= start && presented < end) {
                if (info.ProtectedContentMaskedOut || samples.size() == capacity)
                    throw std::runtime_error("Masked content or capture capacity exceeded");
                ComPtr<ID3D11Texture2D> surface;
                check(resource.As(&surface), "Acquire desktop texture");
                for (auto& crop : output.crops) {
                    output.context->CopySubresourceRegion(crop.staging.Get(), 0, 0, 0, 0, surface.Get(), 0, &crop.box);
                }
                for (auto& crop : output.crops) {
                    const size_t stride = (crop.box.right - crop.box.left) * 4;
                    const size_t rows = crop.box.bottom - crop.box.top;
                    const size_t offset = crop.pixels.size();
                    crop.pixels.resize(offset + stride * rows);
                    D3D11_MAPPED_SUBRESOURCE mapped{};
                    check(output.context->Map(crop.staging.Get(), 0, D3D11_MAP_READ, 0, &mapped), "Map crop");
                    for (size_t y = 0; y < rows; ++y) {
                        std::memcpy(crop.pixels.data() + offset + y * stride,
                                    static_cast<const unsigned char*>(mapped.pData) + y * mapped.RowPitch, stride);
                    }
                    output.context->Unmap(crop.staging.Get(), 0);
                }
                samples.push_back({presented, acquired, info.AccumulatedFrames});
            }
            check(output.duplicate->ReleaseFrame(), "ReleaseFrame");
        }
        output.duplicate.Reset();

        std::ofstream timing(dest / (std::string(output.name) + ".csv"));
        timing << "presentQpc,acquiredQpc,accumulated\n";
        for (const auto& s : samples) timing << s.present << ',' << s.acquired << ',' << s.accumulated << '\n';
        if (!timing || samples.empty()) throw std::runtime_error("Missing desktop timestamps");
        for (const auto& crop : output.crops) {
            std::ofstream raw(dest / (std::string(crop.name) + ".bgra"), std::ios::binary);
            raw.write(reinterpret_cast<const char*>(crop.pixels.data()), crop.pixels.size());
            if (!raw) throw std::runtime_error("Cannot save crop");
        }
    } catch (...) {
        output.error = std::current_exception();
    }
}

int wmain(int argc, wchar_t** argv) {
    try {
        if (argc != 2) throw std::runtime_error("Use r33_desktop --probe or r33_desktop <capture directory>");
        if (!SetProcessDpiAwarenessContext(DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2))
            throw std::runtime_error("Cannot enable physical-pixel DPI awareness");
        // Boxes are output-local, but the respective pairs share physical desktop rows.
        Output outputs[] = {
            {"left", {-3840,-720,0,1440}, 60, {{"lp-left", {3584,900,0,3840,1260,1}}}},
            {"primary", {0,0,2560,1440}, 180, {{"lp-primary", {0,180,0,256,540,1}},
                                           {"pr-primary", {2432,360,0,2560,1440,1}}}},
            {"right", {2560,360,4480,1440}, 75, {{"pr-right", {0,0,0,128,1080,1}}}},
        };
        ComPtr<IDXGIFactory1> factory;
        check(CreateDXGIFactory1(IID_PPV_ARGS(&factory)), "CreateDXGIFactory1");
        for (UINT i = 0;; ++i) {
            ComPtr<IDXGIAdapter1> adapter;
            auto result = factory->EnumAdapters1(i, &adapter);
            if (result == DXGI_ERROR_NOT_FOUND) break;
            check(result, "EnumAdapters1");
            for (UINT j = 0;; ++j) {
                ComPtr<IDXGIOutput> display;
                result = adapter->EnumOutputs(j, &display);
                if (result == DXGI_ERROR_NOT_FOUND) break;
                check(result, "EnumOutputs");
                DXGI_OUTPUT_DESC desc{};
                check(display->GetDesc(&desc), "GetDesc");
                for (auto& output : outputs) {
                    if (desc.AttachedToDesktop && EqualRect(&output.bounds, &desc.DesktopCoordinates)) {
                        if (desc.Rotation != DXGI_MODE_ROTATION_IDENTITY || output.duplicate)
                            throw std::runtime_error("Unexpected output rotation or duplicate");
                        DEVMODEW mode{};
                        mode.dmSize = sizeof(mode);
                        if (!EnumDisplaySettingsW(desc.DeviceName, ENUM_CURRENT_SETTINGS, &mode) ||
                            mode.dmDisplayFrequency != output.refreshHz)
                            throw std::runtime_error("R32 refresh mode did not match");
                        prepare(output, adapter.Get(), display.Get());
                        printf("%s attached\n", output.name);
                    }
                }
            }
        }
        for (auto& output : outputs) {
            if (!output.duplicate) throw std::runtime_error("R32 output bounds did not match");
        }
        if (!wcscmp(argv[1], L"--probe")) return 0;

        const std::filesystem::path dest(argv[1]);
        LARGE_INTEGER frequency;
        QueryPerformanceFrequency(&frequency);
        FILETIME utc;
        GetSystemTimePreciseAsFileTime(&utc);
        const auto clockQpc = qpc();
        const auto clockFileTime = (static_cast<unsigned long long>(utc.dwHighDateTime) << 32) | utc.dwLowDateTime;
        const auto start = clockQpc + frequency.QuadPart / 4;
        const auto end = start + frequency.QuadPart * 16;
        std::ofstream clock(dest / "dxgi-clock.csv");
        clock << "frequency,clockQpc,fileTimeUtc,startQpc,endQpc\n"
              << frequency.QuadPart << ',' << clockQpc << ',' << clockFileTime << ',' << start << ',' << end << '\n';
        clock.close();
        if (!clock) throw std::runtime_error("Cannot save capture clock");
        std::vector<std::jthread> workers;
        for (auto& output : outputs) workers.emplace_back(capture, std::ref(output), dest, start, end);
        workers.clear();
        for (const auto& output : outputs) {
            if (output.error) std::rethrow_exception(output.error);
        }
        return 0;
    } catch (const std::exception& error) {
        fprintf(stderr, "%s\n", error.what());
        return 1;
    }
}
