using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using NurronParfume.Api.Models;
using NurronParfume.Api.Services;

namespace NurronParfume.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class DashboardController : ControllerBase
{
    private readonly MongoDbService _mongoDb;

    public DashboardController(MongoDbService mongoDb)
    {
        _mongoDb = mongoDb;
    }

    [HttpGet("stats")]
    public async Task<IActionResult> GetStats()
    {
        var orders = await _mongoDb.Orders.Find(Builders<Order>.Filter.Empty).ToListAsync();
        var productsCount = await _mongoDb.Products.CountDocumentsAsync(Builders<Product>.Filter.Empty);

        var stats = new
        {
            TotalRevenue = orders.Where(o => o.Status != "Cancelled").Sum(o => o.TotalAmount),
            TotalOrders = orders.Count,
            PendingOrders = orders.Count(o => o.Status == "Pending"),
            TotalProducts = productsCount
        };

        return Ok(stats);
    }
}
