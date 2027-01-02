using System.Text.Json.Nodes;

namespace KuTax.Api.Tests;

public sealed class OpenApiContractTests
{
    [Fact]
    public async Task Development_openapi_document_matches_the_endpoint_contract()
    {
        using var factory = new ApiFactory();
        using var client = factory.CreateClient();
        var response = await client.GetAsync("/openapi/v1.json", TestContext.Current.CancellationToken);
        response.EnsureSuccessStatusCode();
        var document = JsonNode.Parse(await response.Content.ReadAsStringAsync(TestContext.Current.CancellationToken))!.AsObject();
        var paths = document["paths"]!.AsObject();
        var contract = new SortedDictionary<string, object>(StringComparer.Ordinal);
        foreach (var (path, item) in paths)
        {
            if (item is not JsonObject methods) continue;
            var operations = new SortedDictionary<string, object>(StringComparer.Ordinal);
            foreach (var (method, operation) in methods)
            {
                if (operation is not JsonObject body) continue;
                operations[method] = new
                {
                    parameters = Names(body["parameters"]),
                    request = ContentTypes(body["requestBody"]),
                    responses = ResponseCodes(body["responses"]),
                };
            }
            contract[path] = operations;
        }
        Assert.Contains("/api/health/ready", contract.Keys);
        Assert.Contains("/api/auth/login", contract.Keys);
        Golden.AssertMatch("openapi-contract.json", Golden.Serialize(contract));
    }

    private static string[] Names(JsonNode? parameters) =>
        parameters is JsonArray array
            ? [.. array.OfType<JsonObject>().Select(item => item["name"]?.GetValue<string>() ?? "").Where(name => name.Length > 0).Order(StringComparer.Ordinal)]
            : [];

    private static string[] ContentTypes(JsonNode? body) =>
        body?["content"] is JsonObject content ? [.. content.Select(pair => pair.Key).Order(StringComparer.Ordinal)] : [];

    private static string[] ResponseCodes(JsonNode? responses) =>
        responses is JsonObject map ? [.. map.Select(pair => pair.Key).Order(StringComparer.Ordinal)] : [];
}
