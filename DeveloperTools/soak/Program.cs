using System.Diagnostics;
using System.IO.Pipes;
using System.Runtime.InteropServices;
using System.Text.Json;
using static Journal;

internal static class Program
{
    [DllImport("kernel32")] static extern bool GetNamedPipeClientProcessId(IntPtr pipe,out int id);
    static string root = "";
    static bool fixture;
    static string target = "";
    static string state = "starting";
    static readonly Dictionary<string,long> beats = new();
    static readonly HashSet<string> stalled = new();
    static readonly Dictionary<string,(long Seq,string Id,string Phase,double Left,long At)> latest = new();
    static string? leader;
    static volatile int closingPid;
    static readonly Dictionary<string,(long Frames, long Seq, string Pose, int Same)> counters=new();
    static void Status(string label,string? reason=null)
    {
        state=label;
        var path = Path.Combine(root,"status.json");
        File.WriteAllText(path+".tmp",JsonSerializer.Serialize(new { state, reason, pid=Environment.ProcessId, t=Now }));
        File.Move(path+".tmp",path,true);
    }
    static void Receive(Journal log,int pid,JsonElement msg)
    {
        var kind=msg.GetProperty("kind").GetString()!;
        var display=msg.GetProperty("display").GetString() ?? "";
        var data=msg.GetProperty("data");
        var evt=kind=="web" ? data.GetProperty("event").GetString() : kind;
        string? key=evt is "error" or "unhandledrejection" or "observerError" ?
            display+evt+(kind=="web" ? data.GetValueOrDefault("line") : data.ToString()) : null;
        log.Write("host",new { pid, msg },key);
        if (kind=="closing" && data.GetString() is "keyboard" or "mouse movement" or "mouse button") closingPid=pid;
        lock(beats)
        {
            if (kind=="layout")
            {
                beats.Clear(); stalled.Clear(); latest.Clear(); counters.Clear();
                foreach (var d in data.GetProperty("displays").EnumerateArray())
                {
                    var id=d.GetProperty("id").GetString()!;
                    if (d.GetProperty("primary").GetBoolean()) leader=id;
                    beats[id]=Now;
                }
            }
            if (evt!="beat") return;
            beats[display]=Now;
            if (stalled.Remove(display)) log.Write("resumed",display);
            var hud=data.GetProperty("hud");
            if (!data.TryGetProperty("seq",out var seq)) return;
            var frames=data.GetProperty("frames").GetInt64();
            var pose=data.GetValueOrDefault("pose");
            var same=0;
            if (counters.TryGetValue(display,out var old))
            {
                if (frames<=old.Frames || seq.GetInt64()<=old.Seq) log.Write("frozen",display);
                if (pose==old.Pose && hud[1].GetString()=="NEXT" && !data.TryGetProperty("finaleSeconds",out _))
                    same=old.Same+1;
                if (same==3) log.Write("cameraReview",display);
            }
            counters[display]=(frames,seq.GetInt64(),pose,same);
            latest[display]=(seq.GetInt64(),hud[0].GetString()!,hud[1].GetString()!,hud[2].GetDouble(),data.GetProperty("at").GetInt64());
            if (leader==null || !latest.TryGetValue(leader,out var a)) return;
            foreach (var (id,b) in latest)
            {
                if (id==leader || (display!=leader && display!=id) || Math.Abs(a.At-b.At)>1000) continue;
                if (b.Id!=a.Id || b.Phase!=a.Phase || Math.Abs(a.Left-b.Left)>1 || Math.Abs(a.Seq-b.Seq)>60)
                    log.Write("sync",new { id, delta=a.Seq-b.Seq, seconds=a.Left-b.Left, leaderAt=a.At, followerAt=b.At });
            }
        }
    }
    static string GetValueOrDefault(this JsonElement o,string key) => o.TryGetProperty(key,out var v) ? v.ToString() : "";

    static async Task Listen(Journal log, CancellationToken token)
    {
        do
        {
            using var pipe = new NamedPipeServerStream(fixture ? "Reach.Fixture."+Path.GetFileName(root) : "Reach.Soak.1",
                PipeDirection.In,1,PipeTransmissionMode.Byte,PipeOptions.CurrentUserOnly|PipeOptions.Asynchronous);
            await pipe.WaitForConnectionAsync(token);
            if (!GetNamedPipeClientProcessId(pipe.SafePipeHandle.DangerousGetHandle(),out var pid)) continue;
            try
            {
                using var p = Process.GetProcessById(pid);
                if (!SystemProbe.LongPath(p.MainModule!.FileName).Equals(target,StringComparison.OrdinalIgnoreCase)) continue;
            }
            catch { continue; }
            log.Write("connected",pid);
            using var reader=new StreamReader(pipe);
            while (!token.IsCancellationRequested)
            {
                string? line;
                try { line=await reader.ReadLineAsync(token); }
                catch (IOException) { break; }
                if (line==null) break;
                try { Receive(log,pid,JsonSerializer.Deserialize<JsonElement>(line)); }
                catch (Exception e) when (e is JsonException or KeyNotFoundException or InvalidOperationException or FormatException)
                { log.Write("invalid",pid,"invalid"); }
            }
            log.Write("disconnected",pid);
        } while (!token.IsCancellationRequested);
    }
    static Process SpawnFixture(string arguments) => Process.Start(new ProcessStartInfo(arguments.EndsWith(" /s") ? target : Environment.ProcessPath!)
    {
        UseShellExecute=false, CreateNoWindow=true, Arguments=$"\"{root}\" {arguments}"
    })!;
    static async Task Simulate()
    {
        using var child=SpawnFixture("dummy --type=renderer");
        using var pipe=new NamedPipeClientStream(".","Reach.Fixture."+Path.GetFileName(root),PipeDirection.Out,
            PipeOptions.CurrentUserOnly|PipeOptions.Asynchronous);
        pipe.Connect(0);
        using var writer=new StreamWriter(pipe){AutoFlush=true};
        foreach (var line in File.ReadLines(Path.Combine(root,"events.txt")))
            await writer.WriteLineAsync(line);
        await child.WaitForExitAsync();
        await Task.Delay(1500);
    }
    static async Task Run(Journal log)
    {
        using var cancel=new CancellationTokenSource();
        SystemProbe.Init();
        var all=SystemProbe.Snapshot();
        var settings=SystemProbe.Settings();
        Application.SetHighDpiMode(HighDpiMode.PerMonitorV2);
        var screens=Screen.AllScreens.OrderBy(s=>s.Bounds.X).Select(s=>new {
            id=s.DeviceName,primary=s.Primary,w=s.Bounds.Width,h=s.Bounds.Height,x=s.Bounds.X,y=s.Bounds.Y,
            dpi=SystemProbe.Dpi(s.Bounds.X,s.Bounds.Y) }).ToArray();
        var metadata=JsonSerializer.Deserialize<JsonElement>(File.ReadAllText(Path.Combine(root,"metadata.json")));
        // Optional session length from Soak.ps1 -Hours; 0 or absent records until the stop file appears.
        var limit=metadata.TryGetProperty("hours",out var hours) && hours.GetDouble()>0 ? (long)(hours.GetDouble()*3600000) : long.MaxValue;
        log.Write("start",new { schema=1, local=DateTimeOffset.Now, fixture, settings, screens,
            metadata,
            inventory=all.Values.Where(e=>e.Id>0).Select(e=>new[]{e.privateWs,e.commit,e.user+e.kernel}).ToArray() });
        if (!fixture && SystemProbe.Host(all,target,false)!=null) throw new InvalidOperationException("Already running");
        log.Write("baseline",SystemProbe.Sample(all,new(),log.Free));
        var listener=Listen(log,cancel.Token);
        if (listener.IsCompleted) await listener;
        log.Write("armed",true);
        log.Flush();
        Status("armed");
        using var client=fixture ? SpawnFixture("fixture-client /s") : null;
        Process? host=null;
        Dictionary<int,string> roles=new();
        long next=0, nextStatus=0, detected=0;
        var missingLayout=false;
        var clock=Stopwatch.StartNew();
        var timedOut=false;
        while (!File.Exists(Path.Combine(root,"stop")))
        {
            if (clock.ElapsedMilliseconds>=limit) { timedOut=true; break; }
            if (listener.IsCompleted) await listener;
            long t=clock.ElapsedMilliseconds;
            all=SystemProbe.Snapshot();
            if (host!=null && host.HasExited)
            {
                var normal=host.ExitCode==0 && host.Id==closingPid;
                log.Write("exit",new { pid=host.Id, code=host.ExitCode, normal, end=new DateTimeOffset(host.ExitTime).ToUnixTimeMilliseconds() });
                Status(host.ExitCode==0 ? "exited" : "unexpected termination");
                closingPid=0;
                lock(beats) beats.Clear();
                host.Dispose();
                host=null;
                roles.Clear();
                next=0;
            }
            if (host==null && (!fixture || t>=1000) && SystemProbe.Host(all,target,fixture) is { } p)
            {
                host=p;
                detected=t;
                missingLayout=false;
                log.Write("active",new { pid=p.Id, start=new DateTimeOffset(p.StartTime).ToUnixTimeMilliseconds(), settings=SystemProbe.Settings() });
                Status("active");
                next=0;
            }
            if (host!=null && all.ContainsKey(host.Id))
            {
                var ids=SystemProbe.Tree(all,host.Id);
                foreach (var id in roles.Keys.Except(ids).ToArray())
                {
                    log.Write("gone",new {id,role=roles[id]});
                    roles.Remove(id);
                }
                foreach (var id in ids.Except(roles.Keys))
                {
                    var role=id==host.Id ? "host" : SystemProbe.Role(id);
                    roles[id]=role;
                    log.Write("created",new {id,role,parent=(int)all[id].parent,created=all[id].created});
                }
                lock(beats)
                {
                    if (!missingLayout && beats.Count==0 && t-detected>15000)
                    {
                        log.Write("missing","host layout");
                        missingLayout=true;
                    }
                    foreach (var (id,last) in beats)
                        if (Now-last>15000 && stalled.Add(id)) log.Write("missing",id);
                }
            }
            if (t>=next && (host==null || all.ContainsKey(host.Id)))
            {
                var start=clock.ElapsedMilliseconds;
                var sample=SystemProbe.Sample(all,roles,log.Free);
                log.Write("sample",new { sample, ms=clock.ElapsedMilliseconds-start });
                next=t+5000;
            }
            log.Flush();
            if (t>=nextStatus) { Status(state); nextStatus=t+5000; }
            await Task.Delay((int)Math.Clamp(Math.Min(1000-(clock.ElapsedMilliseconds-t),next-clock.ElapsedMilliseconds),1,1000));
        }
        cancel.Cancel();
        try { await listener; } catch (OperationCanceledException) {}
        log.Write("stop",new { active=host!=null, timedOut });
        log.Flush(true);
        Status(timedOut ? "stopped at session end" : "stopped by owner");
    }
    static async Task<int> Main(string[] args)
    {
        root=args[0];
        if (args[1]=="dummy") { await Task.Delay(7500); return 0; }
        if (args[1]=="fixture-client") { await Simulate(); return 7; }
        // "fixture" replays events.txt through this program. "fixture <exe>" records a live test client, as smoke/ does.
        fixture=args.Length is 3 or 4 && args[2]=="fixture";
        target=!fixture ? SystemProbe.Installed : args.Length==4 ? SystemProbe.LongPath(Path.GetFullPath(args[3])) : Environment.ProcessPath!;
        try
        {
            using var log=new Journal(root,long.Parse(args[1]),fixture && args.Length==3 ? 32768 : 50_000_000);
            await Run(log);
            return 0;
        }
        catch(Exception e)
        {
            Status("failed",e.GetType().Name+": "+e.Message.Replace(Environment.UserName,"[user]"));
            return 1;
        }
    }
}
