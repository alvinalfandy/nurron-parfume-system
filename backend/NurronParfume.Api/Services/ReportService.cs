using MongoDB.Driver;
using NurronParfume.Api.DTOs;
using NurronParfume.Api.Models;

namespace NurronParfume.Api.Services;

public class ReportService
{
    private readonly MongoDbService _mongoDb;

    public ReportService(MongoDbService mongoDb)
    {
        _mongoDb = mongoDb;
    }

    public async Task<DashboardStatsDto> GetDashboardStatsAsync(DateTime? from = null, DateTime? to = null)
    {
        var fromDate = from ?? DateTime.UtcNow.Date;
        var toDate = to ?? DateTime.UtcNow.Date.AddDays(1);

        // Get orders in date range
        var orders = await _mongoDb.Orders
            .Find(o => o.CreatedAt >= fromDate && o.CreatedAt < toDate && o.Status != "Pending")
            .ToListAsync();

        // Calculate today's revenue
        var todayRevenue = orders
            .Where(o => o.CreatedAt.Date == DateTime.UtcNow.Date)
            .Sum(o => o.TotalAmount);

        // Calculate month's revenue
        var monthStart = new DateTime(DateTime.UtcNow.Year, DateTime.UtcNow.Month, 1);
        var monthOrders = await _mongoDb.Orders
            .Find(o => o.CreatedAt >= monthStart && o.Status != "Pending")
            .ToListAsync();
        var monthRevenue = monthOrders.Sum(o => o.TotalAmount);

        // Total orders and revenue
        var totalOrders = await _mongoDb.Orders.CountDocumentsAsync(o => o.Status != "Pending");
        var allTimeOrders = await _mongoDb.Orders.Find(o => o.Status != "Pending").ToListAsync();
        var totalRevenue = allTimeOrders.Sum(o => o.TotalAmount);

        // Calculate profit
        var allOrders = await _mongoDb.Orders.Find(o => o.Status != "Pending").ToListAsync();
        decimal totalProfit = 0;

        foreach (var order in allOrders)
        {
            foreach (var item in order.Items)
            {
                var product = await _mongoDb.Products.Find(p => p.Id == item.ProductId).FirstOrDefaultAsync();
                if (product != null)
                {
                    // Find the variant that was ordered
                    var variant = product.Variants.FirstOrDefault(v => v.Size == item.VariantSize);
                    if (variant != null)
                    {
                        totalProfit += (item.Price - variant.CostPrice) * item.Qty;
                    }
                }
            }
        }

        // Top products
        var productSales = new Dictionary<string, (string name, int qty, decimal revenue)>();
        foreach (var order in allOrders)
        {
            foreach (var item in order.Items)
            {
                if (!productSales.ContainsKey(item.ProductId))
                {
                    productSales[item.ProductId] = (item.Name, 0, 0);
                }
                var current = productSales[item.ProductId];
                productSales[item.ProductId] = (current.name, current.qty + item.Qty, current.revenue + (item.Price * item.Qty));
            }
        }

        var topProducts = productSales
            .OrderByDescending(p => p.Value.qty)
            .Take(5)
            .Select(p => new TopProductDto
            {
                ProductName = p.Value.name,
                TotalSold = p.Value.qty,
                Revenue = p.Value.revenue
            })
            .ToList();

        // Daily sales for last 7 days
        var dailySales = new List<DailySalesDto>();
        for (int i = 6; i >= 0; i--)
        {
            var date = DateTime.UtcNow.Date.AddDays(-i);
            var dayOrders = await _mongoDb.Orders
                .Find(o => o.CreatedAt.Date == date && o.Status != "Pending")
                .ToListAsync();

            dailySales.Add(new DailySalesDto
            {
                Date = date.ToString("yyyy-MM-dd"),
                Revenue = dayOrders.Sum(o => o.TotalAmount),
                Orders = dayOrders.Count
            });
        }

        return new DashboardStatsDto
        {
            TodayRevenue = todayRevenue,
            MonthRevenue = monthRevenue,
            TotalRevenue = totalRevenue,
            TotalOrders = (int)totalOrders,
            TotalProfit = totalProfit,
            TopProducts = topProducts,
            DailySales = dailySales
        };
    }

    public async Task<List<SalesReportDto>> GetSalesReportAsync(DateTime? from = null, DateTime? to = null)
    {
        var fromDate = from ?? DateTime.UtcNow.AddMonths(-1);
        var toDate = to ?? DateTime.UtcNow;

        var orders = await _mongoDb.Orders
            .Find(o => o.CreatedAt >= fromDate && o.CreatedAt <= toDate)
            .SortByDescending(o => o.CreatedAt)
            .ToListAsync();

        var result = new List<SalesReportDto>();

        foreach (var order in orders)
        {
            var user = await _mongoDb.Users.Find(u => u.Id == order.UserId).FirstOrDefaultAsync();

            decimal profit = 0;
            foreach (var item in order.Items)
            {
                var product = await _mongoDb.Products.Find(p => p.Id == item.ProductId).FirstOrDefaultAsync();
                if (product != null)
                {
                    // Find the variant that was ordered
                    var variant = product.Variants.FirstOrDefault(v => v.Size == item.VariantSize);
                    if (variant != null)
                    {
                        profit += (item.Price - variant.CostPrice) * item.Qty;
                    }
                }
            }

            result.Add(new SalesReportDto
            {
                OrderId = order.Id!,
                CustomerName = user?.Name ?? "Unknown",
                TotalAmount = order.TotalAmount,
                Profit = profit,
                Status = order.Status,
                CreatedAt = order.CreatedAt
            });
        }

        return result;
    }
}
