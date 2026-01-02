using MongoDB.Driver;
using NurronParfume.Api.Configuration;
using NurronParfume.Api.Models;

namespace NurronParfume.Api.Services;

public class MongoDbService
{
    private readonly IMongoDatabase _database;

    public MongoDbService(MongoDbSettings settings)
    {
        var client = new MongoClient(settings.ConnectionString);
        _database = client.GetDatabase(settings.DatabaseName);
    }

    public IMongoCollection<User> Users => _database.GetCollection<User>("users");
    public IMongoCollection<Product> Products => _database.GetCollection<Product>("products");
    public IMongoCollection<StockHistory> StockHistories => _database.GetCollection<StockHistory>("stockHistories");
    public IMongoCollection<Order> Orders => _database.GetCollection<Order>("orders");
    public IMongoCollection<Payment> Payments => _database.GetCollection<Payment>("payments");
}
