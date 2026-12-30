using System.Text.RegularExpressions;

namespace KuTax.Api.Setup;

/// <summary>
/// Browser routes the Angular app actually serves. Unknown paths still return the SPA shell so the
/// client can show a not-found page, but with HTTP 404 so crawlers and monitors do not treat them as real pages.
/// </summary>
public static partial class SpaRoutes
{
    public static bool IsKnown(PathString path)
    {
        var value = path.Value ?? "/";
        if (value.Length > 1) value = value.TrimEnd('/');
        if (KnownExact.Contains(value)) return true;
        return ReviewId().IsMatch(value) || HistoryId().IsMatch(value) || InviteToken().IsMatch(value) || RulePackId().IsMatch(value);
    }

    private static readonly HashSet<string> KnownExact = new(StringComparer.OrdinalIgnoreCase)
    {
        "/", "/review", "/review/quick", "/summary", "/history", "/reports", "/help",
        "/settings", "/rules", "/users", "/privacy", "/terms", "/contact",
    };

    [GeneratedRegex("^/review/(?!quick$)[A-Za-z0-9._~-]+$", RegexOptions.CultureInvariant)]
    private static partial Regex ReviewId();

    [GeneratedRegex("^/history/[A-Za-z0-9._~-]+$", RegexOptions.CultureInvariant)]
    private static partial Regex HistoryId();

    [GeneratedRegex("^/invite/[A-Za-z0-9_-]{20,100}$", RegexOptions.CultureInvariant)]
    private static partial Regex InviteToken();

    [GeneratedRegex("^/rules/[A-Za-z0-9._~-]+$", RegexOptions.CultureInvariant)]
    private static partial Regex RulePackId();
}

/// <summary>Cache headers for the published Angular files.</summary>
public static class StaticAssetCache
{
    public static readonly Regex HashedFile = new(
        @"-[A-Za-z0-9_-]{8,}\.(?:js|css|mjs|map|woff2?|ttf|svg|png|ico|webp)$",
        RegexOptions.CultureInvariant | RegexOptions.IgnoreCase | RegexOptions.Compiled);

    public static void Apply(HttpContext context)
    {
        var path = context.Request.Path.Value ?? "/";
        if (path is "/" or "/index.html" || path.EndsWith("/index.html", StringComparison.OrdinalIgnoreCase))
        {
            context.Response.Headers.CacheControl = "no-cache, no-store, must-revalidate";
            return;
        }
        if (HashedFile.IsMatch(path))
        {
            context.Response.Headers.CacheControl = "public, max-age=31536000, immutable";
            return;
        }
        context.Response.Headers.CacheControl = "public, max-age=3600";
    }
}
