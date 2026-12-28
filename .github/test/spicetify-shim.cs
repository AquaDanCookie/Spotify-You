// Stands in for spicetify.exe on GitHub's Windows runner. Everything goes to the real
// Spicetify except "apply", which needs a signed-in Spotify client and is only logged.
using System;
using System.Diagnostics;
using System.IO;
using System.Linq;

static class SpicetifyShim
{
    static int Main(string[] args)
    {
        string log = Environment.GetEnvironmentVariable("SPICETIFY_LOG");
        if (args.Contains("apply"))
        {
            // Like a first-time setup: "apply" alone fails until "backup apply" ran.
            bool ready = args.Contains("backup") || (File.Exists(log) && File.ReadAllText(log).Contains("backup apply"));
            File.AppendAllText(log, string.Join(" ", args) + "\n");
            return ready ? 0 : 1;
        }

        string line = Environment.CommandLine;
        int end = line.StartsWith("\"") ? line.IndexOf('"', 1) + 1 : line.IndexOf(' ');
        string rest = end > 0 && end < line.Length ? line.Substring(end) : "";
        // The runner account is an administrator, which Spicetify refuses by default.
        var start = new ProcessStartInfo(Environment.GetEnvironmentVariable("REAL_SPICETIFY"), "--bypass-admin " + rest);
        start.UseShellExecute = false;
        using (var process = Process.Start(start))
        {
            process.WaitForExit();
            return process.ExitCode;
        }
    }
}
