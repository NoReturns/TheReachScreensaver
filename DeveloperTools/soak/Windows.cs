using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text;
using Microsoft.Win32;

internal static class SystemProbe
{
    [DllImport("user32")] static extern IntPtr MonitorFromPoint(Point point,uint flags);
    [DllImport("shcore")] static extern int GetDpiForMonitor(IntPtr monitor,int mode,out uint x,out uint y);
    internal static uint? Dpi(int x,int y) =>
        GetDpiForMonitor(MonitorFromPoint(new Point(x,y),0),0,out var dpi,out _)==0 ? dpi : null;
    [DllImport("ntdll")] static extern int NtQuerySystemInformation(int info, IntPtr buffer, int size, out int needed);
    [DllImport("ntdll")] static extern int NtQueryInformationProcess(IntPtr handle, int info, IntPtr buffer, int size, out int needed);
    [DllImport("kernel32", CharSet=CharSet.Unicode)] static extern int GetLongPathName(string path, StringBuilder dest, int length);
    [DllImport("kernel32")] static extern bool GetSystemTimes(out long idle, out long kernel, out long user);
    [DllImport("user32")] static extern bool GetLastInputInfo(ref Input info);
    [StructLayout(LayoutKind.Sequential)] struct Input { public uint size, tick; }

    internal static string LongPath(string path)
    {
        var b = new StringBuilder(32768);
        return GetLongPathName(path,b,b.Capacity)>0 ? b.ToString() : path;
    }

    internal static object Settings()
    {
        using var key = Registry.CurrentUser.OpenSubKey(@"Control Panel\Desktop");
        var selected = key?.GetValue("SCRNSAVE.EXE") as string;
        var last = new Input { size = 8 };
        return new { selected = selected != null && LongPath(selected).Equals(Installed, StringComparison.OrdinalIgnoreCase),
            active = key?.GetValue("ScreenSaveActive"), timeout = key?.GetValue("ScreenSaveTimeOut"),
            secure = key?.GetValue("ScreenSaverIsSecure"),
            idleMs = GetLastInputInfo(ref last) ? (uint?)unchecked((uint)Environment.TickCount - last.tick) : null };
    }
    internal static readonly string Installed = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        @"Programs\TheReachScreensaver\TheReachScreensaver.scr");

    // x64 SYSTEM_PROCESS_INFORMATION. Never persist other applications' names or arguments.
    [StructLayout(LayoutKind.Sequential)] internal struct Entry
    {
        public uint next, threads;
        public long privateWs, faults, cycles, created, user, kernel;
        public ushort length, capacity;
        public IntPtr image;
        public int priority;
        public nint pid, parent;
        public uint handles, session;
        public long key, peakVirtual, virtualSize, pageFaults, peakWs, ws, peakPaged, paged, peakNonPaged,
            nonPaged, pagefile, peakPagefile, commit, reads, writes, other, readBytes, writeBytes, otherBytes;
        public int Id => (int)pid;
    }
    static int size = 8 << 20;
    static IntPtr buffer = Marshal.AllocHGlobal(size);
    internal static Dictionary<int,Entry> Snapshot()
    {
        if (IntPtr.Size != 8) throw new PlatformNotSupportedException();
        while (NtQuerySystemInformation(5, buffer, size, out var required) != 0)
        {
            if (required <= size || required > 128 << 20) throw new IOException("Process inventory unavailable");
            size = required + (1 << 20);
            buffer = Marshal.ReAllocHGlobal(buffer, size);
        }
        var result = new Dictionary<int,Entry>();
        var ptr = buffer;
        while (true)
        {
            var e = Marshal.PtrToStructure<Entry>(ptr);
            result[e.Id] = e;
            if (e.next == 0) return result;
            ptr += (int)e.next;
        }
    }
    internal static string Name(Entry e) => Marshal.PtrToStringUni(e.image,e.length/2) ?? "";
    static string? Arguments(Process p)
    {
        var ptr = Marshal.AllocHGlobal(65536);
        try
        {
            if (NtQueryInformationProcess(p.Handle,60,ptr,65536,out _) != 0) return null;
            return Marshal.PtrToStringUni(Marshal.ReadIntPtr(ptr,8),Marshal.ReadInt16(ptr)/2);
        }
        finally { Marshal.FreeHGlobal(ptr); }
    }
    internal static Process? Host(Dictionary<int,Entry> snapshot, string target, bool fixture)
    {
        foreach (var e in snapshot.Values)
        {
            if (e.length == 0 || !Name(e).EndsWith(fixture ? ".exe" : ".scr",StringComparison.OrdinalIgnoreCase)) continue;
            if (fixture && (int)e.parent != Environment.ProcessId) continue;
            Process? p = null;
            try
            {
                p = Process.GetProcessById(e.Id);
                if (LongPath(p.MainModule!.FileName).Equals(target, StringComparison.OrdinalIgnoreCase)
                    && Arguments(p)?.TrimEnd().EndsWith(" /s",StringComparison.OrdinalIgnoreCase) == true)
                {
                    _ = p.Handle; // retain an independently readable exit code even after destruction
                    return p;
                }
            }
            catch { }
            p?.Dispose();
        }
        return null;
    }
    internal static string Role(int id)
    {
        try
        {
            using var p = Process.GetProcessById(id);
            var cmd = Arguments(p);
            if (cmd == null) return "unknown";
            foreach (var role in new[]{"renderer","gpu-process","utility","crashpad-handler"})
                if (cmd.Contains("--type="+role)) return role;
            return "browser";
        }
        catch { return "unknown"; }
    }
    internal static HashSet<int> Tree(Dictionary<int,Entry> all, int root)
    {
        HashSet<int> ids = [root];
        int count;
        do
        {
            count = ids.Count;
            foreach (var e in all.Values)
                if (ids.Contains((int)e.parent) && e.created >= all[(int)e.parent].created) ids.Add(e.Id);
        } while (count != ids.Count);
        return ids;
    }

    static long idle, total;
    static double? Cpu()
    {
        if (!GetSystemTimes(out var i,out var k,out var u)) return null;
        var dt = k+u-total;
        double? value = total>0 && dt>0 ? Math.Round(100.0*(1-(double)(i-idle)/dt),2) : null;
        (idle,total) = (i,k+u);
        return value;
    }

    // Optional installed NVIDIA driver API. No helper process, readbacks or device changes.
    const string Nv = @"C:\Windows\System32\nvml.dll";
    [DllImport(Nv)] static extern int nvmlInit_v2();
    [DllImport(Nv)] static extern int nvmlDeviceGetHandleByIndex_v2(uint index, out IntPtr device);
    [DllImport(Nv)] static extern int nvmlDeviceGetMemoryInfo(IntPtr device, long[] memory);
    [DllImport(Nv)] static extern int nvmlDeviceGetUtilizationRates(IntPtr device, int[] rates);
    [DllImport(Nv)] static extern int nvmlDeviceGetTemperature(IntPtr device,int sensor,out int degrees);
    static IntPtr device;
    internal static void Init()
    {
        try { if (nvmlInit_v2()==0) nvmlDeviceGetHandleByIndex_v2(0,out device); } catch { }
    }
    static object? Gpu()
    {
        if (device == IntPtr.Zero) return null;
        try
        {
            var mem = new long[3];
            var rates = new int[2];
            var ok = nvmlDeviceGetMemoryInfo(device,mem)==0;
            return new { used = ok ? (long?)mem[2] : null, free = ok ? (long?)mem[1] : null,
                total = ok ? (long?)mem[0] : null,
                pct = nvmlDeviceGetUtilizationRates(device,rates)==0 ? (int?)rates[0] : null,
                temp = nvmlDeviceGetTemperature(device,0,out var temp)==0 ? (int?)temp : null };
        }
        catch { return null; }
    }
    static readonly Dictionary<string,PerformanceCounter> counters = new();
    static double? Memory(string name)
    {
        try
        {
            var first = !counters.TryGetValue(name,out var c);
            if (first) counters[name] = c = new PerformanceCounter("Memory", name, true);
            double v = c!.NextValue();
            return first && name.EndsWith("/sec") ? null : Math.Round(v,1);
        }
        catch { return null; }
    }
    static long? GpuMemory(InstanceDataCollectionCollection? gpu,string key,HashSet<int>? ids)
    {
        if (gpu?[key] is not { } data) return null;
        var values = data.Values.Cast<InstanceData>().Where(x => ids == null || (x.InstanceName.StartsWith("pid_")
            && int.TryParse(x.InstanceName.Split('_')[1],out var pid) && ids.Contains(pid))).ToArray();
        return values.Length == 0 ? null : values.Sum(x => x.RawValue);
    }
    static InstanceDataCollectionCollection? Read(string category)
    {
        try { return new PerformanceCounterCategory(category).ReadCategory(); } catch { return null; }
    }
    static Dictionary<int,Entry> previous = new();
    static long last;
    internal static object Sample(Dictionary<int,Entry> all, Dictionary<int,string> roles,long freeDisk)
    {
        var tick = Environment.TickCount64;
        var ids = roles.Keys.ToHashSet();
        var tree = new List<object>();
        long commit=0, resident=0;
        foreach (var (id,role) in roles)
        {
            var e = all[id];
            var known = previous.TryGetValue(id,out var old) && old.created == e.created && tick>last;
            var cpu = known ? (double?)Math.Round((e.user+e.kernel-old.user-old.kernel)/
                (100.0*(tick-last)*Environment.ProcessorCount),3) : null;
            commit += e.commit;
            resident += e.privateWs;
            tree.Add(new object?[]{id,cpu,e.commit,e.privateWs,e.ws,e.handles,e.threads,e.readBytes,e.writeBytes});
        }
        previous = ids.ToDictionary(id=>id,id=>all[id]);
        last = tick;
        var gpu = ids.Count>0 ? Read("GPU Process Memory") : null;
        var adapter = Read("GPU Adapter Memory");
        var compression = all.Values.FirstOrDefault(e=>e.length>0 && Name(e)=="Memory Compression");
        return new { tree, commit = ids.Count>0 ? (long?)commit : null, resident = ids.Count>0 ? (long?)resident : null,
            dedicated=GpuMemory(gpu,"Dedicated Usage",ids),shared=GpuMemory(gpu,"Shared Usage",ids),
            systemShared=GpuMemory(adapter,"Shared Usage",null), systemDedicated=GpuMemory(adapter,"Dedicated Usage",null),
            gpu=Gpu(),cpu=Cpu(),freeDisk,available=Memory("Available Bytes"),systemCommit=Memory("Committed Bytes"),
            limit=Memory("Commit Limit"),pages=Memory("Pages/sec"),reads=Memory("Page Reads/sec"),output=Memory("Pages Output/sec"),
            compression = compression.Id>0 ? (long?)compression.ws : null, recorderWs=all[Environment.ProcessId].privateWs };
    }
}
