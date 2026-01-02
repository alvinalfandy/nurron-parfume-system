using MongoDB.Driver;
using NurronParfume.Api.DTOs;
using NurronParfume.Api.Models;

namespace NurronParfume.Api.Services;

public class StockService
{
    private readonly MongoDbService _mongoDb;

    public StockService(MongoDbService mongoDb)
    {
        _mongoDb = mongoDb;
    }

    // NOTE: Stock management is now per-variant, these methods need to be refactored
    // Temporarily returning false/empty to allow compilation
    
    public async Task<bool> RestockAsync(RestockDto dto)
    {
        // TODO: Implement variant-specific stock management
        await Task.CompletedTask;
        return false;
    }

    public async Task<bool> AdjustStockAsync(AdjustStockDto dto)
    {
        // TODO: Implement variant-specific stock management
        await Task.CompletedTask;
        return false;
    }

    public async Task<bool> DeductStockAsync(string productId, int qty, string note)
    {
        // TODO: Implement variant-specific stock management
        await Task.CompletedTask;
        return false;
    }

    public async Task<List<StockHistoryDto>> GetStockHistoryAsync(string? productId = null)
    {
        var filter = string.IsNullOrEmpty(productId)
            ? Builders<StockHistory>.Filter.Empty
            : Builders<StockHistory>.Filter.Eq(h => h.ProductId, productId);

        var histories = await _mongoDb.StockHistories
            .Find(filter)
            .SortByDescending(h => h.CreatedAt)
            .Limit(100)
            .ToListAsync();

        var result = new List<StockHistoryDto>();

        foreach (var history in histories)
        {
            var product = await _mongoDb.Products.Find(p => p.Id == history.ProductId).FirstOrDefaultAsync();
            result.Add(new StockHistoryDto
            {
                Id = history.Id!,
                ProductId = history.ProductId,
                ProductName = product?.Name ?? "Unknown",
                Type = history.Type,
                Qty = history.Qty,
                Note = history.Note,
                CreatedAt = history.CreatedAt
            });
        }

        return result;
    }

    public async Task<List<ProductResponseDto>> GetLowStockProductsAsync(int threshold = 10)
    {
        // Get all active products
        var products = await _mongoDb.Products
            .Find(p => p.IsActive)
            .ToListAsync();

        // Filter products that have ANY variant with low stock
        var lowStockProducts = products
            .Where(p => p.Variants.Any(v => v.Stock <= threshold))
            .ToList();

        return lowStockProducts.Select(p => new ProductResponseDto
        {
            Id = p.Id!,
            Name = p.Name,
            Brand = p.Brand,
            Category = p.Category,
            Variants = p.Variants.Select(v => new ProductVariantDto
            {
                Size = v.Size,
                CostPrice = v.CostPrice,
                SellPrice = v.SellPrice,
                Stock = v.Stock
            }).ToList(),
            Description = p.Description,
            ImageUrl = p.ImageUrl,
            IsActive = p.IsActive,
            CreatedAt = p.CreatedAt
        }).ToList();
    }
}
