using System.Net;
using KuTax.Api.Setup;

namespace KuTax.Api.Tests;

public sealed class PublicSiteTests
{
    [Theory]
    [InlineData("/", true)]
    [InlineData("/privacy", true)]
    [InlineData("/terms", true)]
    [InlineData("/contact", true)]
    [InlineData("/review/quick", true)]
    [InlineData("/review/abc-123", true)]
    [InlineData("/history/pack1", true)]
    [InlineData("/invite/abcdefghijklmnopqrstuv", true)]
    [InlineData("/workspace", false)]
    [InlineData("/this-route-does-not-exist", false)]
    public void Spa_routes_distinguish_known_pages_from_unknown_ones(string path, bool known) =>
        Assert.Equal(known, SpaRoutes.IsKnown(path));

    [Fact]
    public async Task Public_responses_are_not_indexed_and_robots_txt_disallows_crawling()
    {
        using var factory = new ApiFactory();
        using var client = factory.CreateClient();
        var live = await client.GetAsync("/api/health/live", TestContext.Current.CancellationToken);
        Assert.Equal(HttpStatusCode.OK, live.StatusCode);
        Assert.Equal("noindex, nofollow", live.Headers.GetValues("X-Robots-Tag").Single());
        var robots = await client.GetAsync("/robots.txt", TestContext.Current.CancellationToken);
        Assert.Equal(HttpStatusCode.OK, robots.StatusCode);
        Assert.Contains("Disallow: /", await robots.Content.ReadAsStringAsync(TestContext.Current.CancellationToken));
    }
}
