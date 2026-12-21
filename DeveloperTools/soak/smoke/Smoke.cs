using System.Diagnostics;
using System.IO.Pipes;
using System.Reflection;
using System.Text.Json;
using System.Threading.Channels;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using TheReachScreensaver.Diagnostics;

namespace TheReachScreensaver.Display;

// Stand-in for the fullscreen startup method, as in bridge/. The production pipe is never opened.
internal record DisplayLayout(DisplayRegion[] DisplaysLeftToRight);

/// <summary>
/// Plays a package's own web bundle in an ordinary window, with a new browser profile, and sends the program's own
/// telemetry (Soak.cs, soak.js) to the recorder that started it. Arguments: session folder, fixture-client, /s.
/// The /s only satisfies the recorder's process filter: nothing here goes fullscreen.
/// </summary>
internal static class Smoke
{
    [STAThread]
    static int Main(string[] args)
    {
        var dir=Path.GetFullPath(args[0]);
        var metadata=JsonSerializer.Deserialize<JsonElement>(File.ReadAllText(Path.Combine(dir,"metadata.json")));
        var smoke=metadata.GetProperty("smoke");
        var dist=smoke.GetProperty("dist").GetString()!;
        var exitAfter=smoke.GetProperty("exitAfter").GetDouble(); // seconds of process life, 0 until the end file appears
        const string display="SMOKE-1";
        var channel=Channel.CreateBounded<string>(256);
        typeof(Soak).GetField("queue",BindingFlags.Static|BindingFlags.NonPublic)!.SetValue(null,channel);
        var pump=Task.Run(async () =>
        {
            using var pipe=new NamedPipeClientStream(".","Reach.Fixture."+Path.GetFileName(dir),PipeDirection.Out,
                PipeOptions.CurrentUserOnly|PipeOptions.Asynchronous);
            pipe.Connect(5000);
            using var writer=new StreamWriter(pipe){AutoFlush=true};
            await foreach (var line in channel.Reader.ReadAllAsync()) await writer.WriteLineAsync(line);
        });
        using var form=new Form { ClientSize=new Size(960,540), ShowInTaskbar=false, Text="Soak smoke test" };
        using var view=new WebView2 { Dock=DockStyle.Fill };
        form.Controls.Add(view);
        var start=Process.GetCurrentProcess().StartTime;
        using var timer=new System.Windows.Forms.Timer { Interval=100 };
        timer.Tick+=(_,_) =>
        {
            var life=(DateTime.Now-start).TotalSeconds;
            if (exitAfter>0 && life>=exitAfter) Soak.Send("closing","keyboard");
            else if (!File.Exists(Path.Combine(dir,"end"))) return;
            timer.Stop();
            form.Close();
        };
        var failed=0;
        form.Shown+=async (_,_) =>
        {
            try
            {
                var region=form.ClientSize;
                Soak.Send("layout",new { mode="Basic", displays=new[] { new { id=display, primary=true, dpi=form.DeviceDpi, x=0, y=0, w=region.Width, h=region.Height } } });
                var environment=await CoreWebView2Environment.CreateAsync(userDataFolder:Path.Combine(dir,"profile"));
                await view.EnsureCoreWebView2Async(environment);
                var core=view.CoreWebView2;
                await Soak.Attach(core,display);
                core.SetVirtualHostNameToFolderMapping("reach.example",dist,CoreWebView2HostResourceAccessKind.DenyCors);
                core.Navigate("https://reach.example/index.html?reach=1");
                timer.Start();
            }
            catch (Exception e) { File.WriteAllText(Path.Combine(dir,"client-error.txt"),e.ToString()); failed=1; form.Close(); }
        };
        Application.Run(form);
        channel.Writer.TryComplete();
        pump.Wait(3000);
        // The program's own clock, to compare with the recorder's figures.
        File.WriteAllText(Path.Combine(dir,"client.json"),JsonSerializer.Serialize(new {
            start=new DateTimeOffset(start).ToUnixTimeMilliseconds(), end=DateTimeOffset.Now.ToUnixTimeMilliseconds() }));
        return failed;
    }
}
