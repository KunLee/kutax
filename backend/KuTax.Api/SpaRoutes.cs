using System.Text.RegularExpressions;

/// <summary>Known Angular routes. Unknown paths still receive the SPA shell, with HTTP 404.</summary>
public static partial class SpaRoutes
{
    private static readonly HashSet<string> Exact = new(StringComparer.OrdinalIgnoreCase)
    {
        "/", "/review", "/review/quick", "/summary", "/history", "/reports", "/help",
        "/settings", "/rules", "/users", "/privacy", "/terms", "/contact",
    };

    public static bool IsKnown(PathString path)
    {
        var value = path.Value;
        if (string.IsNullOrEmpty(value)) return true;
        if (value.Length > 1 && value.EndsWith('/')) value = value.TrimEnd('/');
        if (Exact.Contains(value)) return true;
        return GuidRoute().IsMatch(value) || InviteRoute().IsMatch(value);
    }

    public static bool IsHashedAsset(PathString path)
    {
        var value = path.Value ?? "";
        if (value.StartsWith("/media/", StringComparison.OrdinalIgnoreCase)) return true;
        return HashedFile().IsMatch(value);
    }

    [GeneratedRegex(@"^/(?:review|history|rules)/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", RegexOptions.CultureInvariant)]
    private static partial Regex GuidRoute();

    [GeneratedRegex(@"^/invite/[A-Za-z0-9_-]{20,100}$", RegexOptions.CultureInvariant)]
    private static partial Regex InviteRoute();

    [GeneratedRegex(@"-[A-Za-z0-9_-]{8,}\.[A-Za-z0-9]+$", RegexOptions.CultureInvariant)]
    private static partial Regex HashedFile();
}
