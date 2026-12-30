using KuTax.Core.Claims;
using KuTax.Core.Receipts;

namespace KuTax.Api.Tests;

public sealed class TaxGoldenTests
{
    [Theory]
    [InlineData(2024)]
    [InlineData(2025)]
    public void Built_in_rule_pack_calculations_match_the_golden_file(int year)
    {
        var rules = TaxRuleCatalog.Rules.Where(rule => rule.FinancialYearStart == year).OrderBy(rule => rule.Category).ToArray();
        Assert.NotEmpty(rules);
        var snapshot = new
        {
            financialYearStart = year,
            rules = rules.Select(rule =>
            {
                var definition = RuleEngine.Definition(rule);
                return new
                {
                    rule.Version,
                    rule.Category,
                    rule.Label,
                    rule.Section,
                    rule.PaperReference,
                    rule.ClaimTypes,
                    rule.WholeAmountOnly,
                    definition.Parameters,
                    definition.Deductible,
                    checks = definition.Checks.Select(check => new { check.When, check.Status, check.Reason }),
                    examples = definition.Tests.Select(example =>
                    {
                        var outcome = RuleEngine.Evaluate(rule, example.Inputs, example.ClaimType);
                        return new
                        {
                            example.Name,
                            example.Inputs,
                            example.ClaimType,
                            status = outcome.Status,
                            deductible = outcome.Deductible,
                            reason = outcome.Reason,
                        };
                    }),
                };
            }),
            assessments = Assessments(year),
        };
        Golden.AssertMatch($"tax-fy{year}.json", Golden.Serialize(snapshot));
    }

    [Fact]
    public void Report_text_catalogues_match_the_golden_file()
    {
        var snapshot = new
        {
            en = KuTax.Infrastructure.Reports.ReportText.Catalogue("en"),
            zh = KuTax.Infrastructure.Reports.ReportText.Catalogue("zh"),
        };
        Golden.AssertMatch("report-text.json", Golden.Serialize(snapshot));
    }

    private static object[] Assessments(int year)
    {
        var date = new DateOnly(year, 8, 15);
        return
        [
            Assess(year, date, "UnionFees", 120.00m, 100m, 0m, null),
            Assess(year, date, "SoftwareSubscriptions", 88.50m, 80m, 0m, null),
            Assess(year, date, "PhoneInternet", 99.99m, 40m, 5.50m, null),
            Assess(year, date, "Donations", 50.00m, 100m, 0m, null),
            Assess(year, date, "SelfEducation", 200.00m, 100m, 0m, "K"),
            Assess(year, date, "ToolsEquipment", 301.00m, 100m, 0m, null),
        ];
    }

    private static object Assess(int year, DateOnly date, string category, decimal amount, decimal workUse, decimal reimbursement, string? claimType)
    {
        var transaction = new ReceiptTransaction { Merchant = "Synthetic Merchant", Date = date, Amount = amount, Status = "Confirmed" };
        var allocation = new ExpenseAllocation
        {
            Category = category,
            Amount = amount,
            WorkUsePercent = workUse,
            WorkReimbursement = reimbursement,
            ClaimType = claimType,
            EligibilityConfirmed = true,
            Basis = "Synthetic golden fixture",
        };
        var rule = TaxRuleSet.BuiltIn.Find(year, category);
        var result = TaxCalculator.Assess(transaction, allocation, rule, evidenceReady: true, ruleReviewed: true);
        return new
        {
            category,
            amount,
            workUse,
            reimbursement,
            claimType,
            result.Status,
            result.DeductibleAmount,
            result.RuleVersion,
            entry = result.DeductibleAmount is { } value ? TaxCalculator.EntryAmount([value]) : (decimal?)null,
        };
    }
}
