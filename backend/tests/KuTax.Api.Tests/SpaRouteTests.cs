namespace KuTax.Api.Tests;

public sealed class SpaRouteTests
{
    [Theory]
    [InlineData("/")]
    [InlineData("/review")]
    [InlineData("/review/quick")]
    [InlineData("/privacy")]
    [InlineData("/terms")]
    [InlineData("/contact")]
    [InlineData("/review/aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee")]
    [InlineData("/invite/abcdefghijklmnopqrstuv")]
    public void Known_spa_routes_are_recognised(string path) => Assert.True(SpaRoutes.IsKnown(path));

    [Theory]
    [InlineData("/workspace")]
    [InlineData("/unknown")]
    [InlineData("/review/not-a-guid")]
    public void Unknown_paths_are_not_spa_routes(string path) => Assert.False(SpaRoutes.IsKnown(path));

    [Theory]
    [InlineData("/main-TTYDZ34L.js")]
    [InlineData("/styles-T4PORNJA.css")]
    [InlineData("/media/dm-mono-latin-400-normal-ASEO4XL4.woff2")]
    public void Hashed_build_files_are_recognised(string path) => Assert.True(SpaRoutes.IsHashedAsset(path));

    [Theory]
    [InlineData("/")]
    [InlineData("/index.html")]
    [InlineData("/robots.txt")]
    [InlineData("/favicon.svg")]
    public void Unhashed_files_are_not_treated_as_immutable(string path) => Assert.False(SpaRoutes.IsHashedAsset(path));
}
