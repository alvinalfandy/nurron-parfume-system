using MongoDB.Driver;
using NurronParfume.Api.DTOs;
using NurronParfume.Api.Models;

namespace NurronParfume.Api.Services;

public class ProductService
{
    private readonly MongoDbService _mongoDb;

    public ProductService(MongoDbService mongoDb)
    {
        _mongoDb = mongoDb;
    }

    public async Task<List<ProductResponseDto>> GetAllProductsAsync(bool? isActive = null)
    {
        var filter = isActive.HasValue
            ? Builders<Product>.Filter.Eq(p => p.IsActive, isActive.Value)
            : Builders<Product>.Filter.Empty;

        var products = await _mongoDb.Products
            .Find(filter)
            .SortByDescending(p => p.CreatedAt)
            .ToListAsync();

        return products.Select(MapToDto).ToList();
    }

    public async Task<ProductResponseDto?> GetProductByIdAsync(string id)
    {
        var product = await _mongoDb.Products
            .Find(p => p.Id == id)
            .FirstOrDefaultAsync();

        return product == null ? null : MapToDto(product);
    }

    public async Task<ProductResponseDto> CreateProductAsync(CreateProductDto dto, string imageUrl = "")
    {
        var product = new Product
        {
            Name = dto.Name,
            Brand = dto.Brand,
            Category = dto.Category,
            Variants = dto.Variants.Select(v => new ProductVariant
            {
                Size = v.Size,
                CostPrice = v.CostPrice,
                SellPrice = v.SellPrice,
                Stock = v.Stock
            }).ToList(),
            Description = dto.Description,
            ImageUrl = imageUrl,
            IsActive = dto.IsActive,
            CreatedAt = DateTime.UtcNow
        };

        await _mongoDb.Products.InsertOneAsync(product);
        return MapToDto(product);
    }

    public async Task<ProductResponseDto?> UpdateProductAsync(string id, UpdateProductDto dto, string? imageUrl = null)
    {
        var update = Builders<Product>.Update
            .Set(p => p.Name, dto.Name)
            .Set(p => p.Brand, dto.Brand)
            .Set(p => p.Category, dto.Category)
            .Set(p => p.Variants, dto.Variants.Select(v => new ProductVariant
            {
                Size = v.Size,
                CostPrice = v.CostPrice,
                SellPrice = v.SellPrice,
                Stock = v.Stock
            }).ToList())
            .Set(p => p.Description, dto.Description)
            .Set(p => p.IsActive, dto.IsActive);

        if (!string.IsNullOrEmpty(imageUrl))
            update = update.Set(p => p.ImageUrl, imageUrl);

        var product = await _mongoDb.Products
            .FindOneAndUpdateAsync(
                p => p.Id == id,
                update,
                new FindOneAndUpdateOptions<Product> { ReturnDocument = ReturnDocument.After }
            );

        return product == null ? null : MapToDto(product);
    }

    public async Task<bool> DeleteProductAsync(string id)
    {
        var result = await _mongoDb.Products.DeleteOneAsync(p => p.Id == id);
        return result.DeletedCount > 0;
    }

    public async Task<List<ProductResponseDto>> SearchProductsAsync(string? search, string? brand, string? category)
    {
        var filterBuilder = Builders<Product>.Filter;
        var filters = new List<FilterDefinition<Product>> { filterBuilder.Eq(p => p.IsActive, true) };

        if (!string.IsNullOrEmpty(search))
        {
            var searchFilter = filterBuilder.Or(
                filterBuilder.Regex(p => p.Name, new MongoDB.Bson.BsonRegularExpression(search, "i")),
                filterBuilder.Regex(p => p.Brand, new MongoDB.Bson.BsonRegularExpression(search, "i"))
            );
            filters.Add(searchFilter);
        }

        if (!string.IsNullOrEmpty(brand))
            filters.Add(filterBuilder.Eq(p => p.Brand, brand));

        if (!string.IsNullOrEmpty(category))
            filters.Add(filterBuilder.Eq(p => p.Category, category));

        var combinedFilter = filterBuilder.And(filters);

        var products = await _mongoDb.Products
            .Find(combinedFilter)
            .SortByDescending(p => p.CreatedAt)
            .ToListAsync();

        return products.Select(MapToDto).ToList();
    }

    private static ProductResponseDto MapToDto(Product product)
    {
        return new ProductResponseDto
        {
            Id = product.Id!,
            Name = product.Name,
            Brand = product.Brand,
            Category = product.Category,
            Variants = product.Variants.Select(v => new ProductVariantDto
            {
                Size = v.Size,
                CostPrice = v.CostPrice,
                SellPrice = v.SellPrice,
                Stock = v.Stock
            }).ToList(),
            Description = product.Description,
            ImageUrl = product.ImageUrl,
            IsActive = product.IsActive,
            CreatedAt = product.CreatedAt
        };
    }
}
