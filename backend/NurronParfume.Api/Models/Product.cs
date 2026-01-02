using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace NurronParfume.Api.Models;

public class ProductVariant
{
    [BsonElement("size")]
    public string Size { get; set; } = string.Empty; // "10ml", "30ml", "50ml"

    [BsonElement("costPrice")]
    public decimal CostPrice { get; set; }

    [BsonElement("sellPrice")]
    public decimal SellPrice { get; set; }

    [BsonElement("stock")]
    public int Stock { get; set; }
}

public class Product
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; set; }

    [BsonElement("name")]
    public string Name { get; set; } = string.Empty;

    [BsonElement("brand")]
    public string Brand { get; set; } = string.Empty;

    [BsonElement("category")]
    public string Category { get; set; } = string.Empty;

    [BsonElement("variants")]
    public List<ProductVariant> Variants { get; set; } = new();

    [BsonElement("description")]
    public string Description { get; set; } = string.Empty;

    [BsonElement("imageUrl")]
    public string ImageUrl { get; set; } = string.Empty;

    [BsonElement("isActive")]
    public bool IsActive { get; set; } = true;

    [BsonElement("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
