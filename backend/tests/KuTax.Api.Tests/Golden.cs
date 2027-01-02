using System.Text;
using System.Text.Json;

namespace KuTax.Api.Tests;

/// <summary>Compares a generated snapshot with a committed golden file. Set UPDATE_GOLDENS=1 to rewrite the files.</summary>
internal static class Golden
{
    private static readonly JsonSerializerOptions Json = new() { WriteIndented = true };

    public static string Serialize<T>(T value) => JsonSerializer.Serialize(value, Json).Replace("\r\n", "\n") + "\n";

    public static void AssertMatch(string name, string actual)
    {
        actual = actual.Replace("\r\n", "\n");
        if (!actual.EndsWith('\n')) actual += "\n";
        var path = Path.Combine(AppContext.BaseDirectory, "Goldens", name);
        if (Environment.GetEnvironmentVariable("UPDATE_GOLDENS") == "1")
        {
            Directory.CreateDirectory(Path.GetDirectoryName(path)!);
            File.WriteAllText(path, actual, new UTF8Encoding(false));
            var source = SourcePath(name);
            if (source is not null)
            {
                Directory.CreateDirectory(Path.GetDirectoryName(source)!);
                File.WriteAllText(source, actual, new UTF8Encoding(false));
            }
            return;
        }
        Assert.True(File.Exists(path), $"Missing golden file {name}. Re-run with UPDATE_GOLDENS=1 after reviewing the change.");
        var expected = File.ReadAllText(path).Replace("\r\n", "\n");
        Assert.Equal(expected, actual);
    }

    private static string? SourcePath(string name)
    {
        var dir = new DirectoryInfo(AppContext.BaseDirectory);
        while (dir is not null)
        {
            var candidate = Path.Combine(dir.FullName, "Goldens", name);
            if (dir.Name == "KuTax.Api.Tests") return candidate;
            dir = dir.Parent;
        }
        return null;
    }
}
