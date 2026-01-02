using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace NurronParfume.Api.Models;

public class StockHistory
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; set; }

    [BsonElement("productId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string ProductId { get; set; } = string.Empty;

    [BsonElement("type")]
    public string Type { get; set; } = string.Empty; // "IN", "OUT", "ADJUST"

    [BsonElement("qty")]
    public int Qty { get; set; }

    [BsonElement("note")]
    public string Note { get; set; } = string.Empty;

    [BsonElement("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
