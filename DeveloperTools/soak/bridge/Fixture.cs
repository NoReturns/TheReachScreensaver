using System.Reflection;
using System.Text.Json;
using System.Threading.Channels;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using TheReachScreensaver.Diagnostics;

namespace TheReachScreensaver.Display;

// Stand-in for the uncalled fullscreen startup method. Never open the production pipe.
internal record DisplayLayout(DisplayRegion[] DisplaysLeftToRight);

internal static class Fixture
{
    [STAThread]
    static int Main(string[] args)
    {
        var dir = Path.Combine(Path.GetFullPath(args[0]), "bridge-"+Guid.NewGuid().ToString("N"));
        var site = Directory.CreateDirectory(Path.Combine(dir,"site")).FullName;
        File.WriteAllText(Path.Combine(site,"index.html"),"""
            <!doctype html><script>
            const s={routeIndex:0,destinationId:'earth',direction:'outbound',phase:{kind:'dwell',duration:60,elapsed:4},odometer:{roundTrips:0}};
            __reachSoak('restore',s,true,[{id:'earth',label:'Earth'}]);
            __reachSoak('checkpoint',s,true);
            __reachSoak('frame',{capture:()=>s,countdown:{phase:'DEPART',destinationId:'earth',secondsLeft:56}},
              null,{sentSequence:9},{renderer:{domElement:{width:16,height:16},info:{render:{calls:1,triangles:2}}},
              width:16,height:16},{position:{toArray:()=>[0,0,0]},quaternion:{toArray:()=>[0,0,0,1]}},null);
            </script>
            """);
        using var parent=new Form();
        _=parent.Handle;
        var exit=1;
        parent.BeginInvoke((Action)(async () =>
        {
            var log=new List<string>();
            try
            {
                if (Soak.Active) throw new Exception("Observer enabled by default");
                var channel=Channel.CreateBounded<string>(256);
                typeof(Soak).GetField("queue",BindingFlags.Static|BindingFlags.NonPublic)!.SetValue(null,channel);
                var env=await CoreWebView2Environment.CreateAsync(userDataFolder:Path.Combine(dir,"isolated"));
                using var timeout=new CancellationTokenSource(TimeSpan.FromSeconds(25));
                foreach (var display in Screen.AllScreens)
                {
                    var view=new WebView2();
                    parent.Controls.Add(view);
                    _=view.Handle;
                    await view.EnsureCoreWebView2Async(env).WaitAsync(timeout.Token);
                    var core=view.CoreWebView2;
                    core.Settings.IsWebMessageEnabled=false;
                    await Soak.Attach(core,display.DeviceName);
                    core.SetVirtualHostNameToFolderMapping("reach.example",site,CoreWebView2HostResourceAccessKind.DenyCors);
                    core.Navigate("https://reach.example/index.html?reach=1");
                    HashSet<string> expected=["restore","checkpoint","beat","mapping"];
                    while (expected.Count>0)
                    {
                        var line=await channel.Reader.ReadAsync(timeout.Token);
                        log.Add(line);
                        var msg=JsonSerializer.Deserialize<JsonElement>(line);
                        if (msg.GetProperty("display").GetString()!=display.DeviceName) continue;
                        var kind=msg.GetProperty("kind").GetString()!;
                        var data=msg.GetProperty("data");
                        if (kind=="mapping")
                        {
                            var id=data.GetProperty("renderer").GetInt32();
                            var all=SystemProbe.Snapshot();
                            if (!SystemProbe.Tree(all,Environment.ProcessId).Contains(id) || SystemProbe.Role(id)!="renderer")
                                throw new Exception("Unconfirmed renderer PID");
                        }
                        expected.Remove(kind=="web" ? data.GetProperty("event").GetString()! : kind);
                    }
                }
                exit=0;
            }
            catch(Exception e) { log.Add(e.GetType().Name+" "+e.Message); }
            finally
            {
                log.Add(exit==0?"PASS":"FAIL");
                File.WriteAllLines(Path.Combine(dir,"bridge.txt"),log);
                Application.ExitThread();
            }
        }));
        Application.Run();
        return exit;
    }
}
