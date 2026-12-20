using System.Text.Json;

// One writer across pipe callbacks and independent samples. Bytes include the newline.
internal sealed class Journal(string root, long reserve, int limit = 50_000_000) : IDisposable
{
    readonly string session = Path.GetFileName(root);
    readonly DriveInfo drive = new(Path.GetPathRoot(root)!);
    public long Free => drive.AvailableFreeSpace;
    FileStream? file;
    int segment;
    long seq, opened, nextCheck;
    bool failed;
    record Burst(long First, long Last, int Count, object Example);
    readonly Dictionary<string,Burst> errors = new();
    public static long Now => DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();

    public void Write(string kind, object data, string? key = null)
    {
        lock(this)
        {
            if (failed) return;
            var t = Now;
            if (key != null)
            {
                if (errors.Count >= 128 && !errors.ContainsKey(key)) key = "overflow";
                if (errors.TryGetValue(key,out var b))
                {
                    errors[key] = b with { Last=t, Count=b.Count+1 };
                    return;
                }
                errors[key] = new(t,t,1,data);
            }
            Append(t,kind,data);
        }
    }
    void Append(long t,string kind,object data)
    {
        byte[] Encode() => JsonSerializer.SerializeToUtf8Bytes(new { session, seq=seq+1, t, kind, data });
        var line = Encode();
        if (line.Length+1>limit) throw new IOException("Record exceeds segment");
        if (file == null || file.Position+line.Length+1>limit)
        {
            file?.Dispose();
            file = new(Path.Combine(root,$"soak-{++segment:D3}.jsonl"),FileMode.CreateNew,FileAccess.Write,FileShare.Read,65536);
            if (segment>1 && t-opened < 3600000)
            {
                opened=t;
                Append(t,"rapidRotation",segment);
                line=Encode();
                if (file.Position+line.Length+1>limit) throw new IOException("Insufficient fixture segment space");
            }
            opened=t;
            nextCheck=0;
        }
        file.Write(line);
        file.WriteByte(10);
        seq++;
        if (file.Position>=nextCheck)
        {
            nextCheck=file.Position+1048576;
            CheckDisk();
        }
    }
    void CheckDisk()
    {
        if (Free>=reserve) return;
        failed=true;
        // The stop reason is also written to status if the last segment has no room.
        nextCheck=long.MaxValue;
        if (file != null && file.Position+512<=limit) Append(Now,"diskGuard",reserve);
        file?.Flush();
        throw new IOException("Disk reserve reached");
    }
    public void Flush(bool final=false)
    {
        lock(this)
        {
            if (failed) throw new IOException("Recording failed");
            CheckDisk();
            foreach (var (key,b) in errors.ToArray())
                if (final || Now-b.First >= 60000)
                {
                    if (b.Count>1) Append(Now,"repeats",b);
                    errors.Remove(key);
                }
            file?.Flush();
        }
    }
    public void Dispose() => file?.Dispose();
}
