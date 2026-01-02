using MongoDB.Driver;
using NurronParfume.Api.DTOs;
using NurronParfume.Api.Models;

namespace NurronParfume.Api.Services;

public class OrderService
{
    private readonly MongoDbService _mongoDb;
    private readonly StockService _stockService;

    public OrderService(MongoDbService mongoDb, StockService stockService)
    {
        _mongoDb = mongoDb;
        _stockService = stockService;
    }

    public async Task<OrderResponseDto> CreateOrderAsync(string userId, CreateOrderDto dto)
    {
        // Calculate total (items + shipping)
        decimal itemsTotal = dto.Items.Sum(i => i.Price * i.Qty);
        decimal totalAmount = itemsTotal + dto.ShippingCost;

        // Create order
        var order = new Order
        {
            UserId = userId,
            Items = dto.Items.Select(i => new OrderItem
            {
                ProductId = i.ProductId,
                Name = i.Name,
                VariantSize = i.VariantSize,
                Qty = i.Qty,
                Price = i.Price
            }).ToList(),
            TotalAmount = totalAmount,
            Status = "Pending",
            ShippingAddress = dto.ShippingAddress,
            Phone = dto.Phone,
            Notes = dto.Notes,
            CreatedAt = DateTime.UtcNow
        };

        await _mongoDb.Orders.InsertOneAsync(order);

        // Deduct stock for each item
        foreach (var item in order.Items)
        {
            await _stockService.DeductStockAsync(item.ProductId, item.Qty, $"Order {order.Id}");
        }

        return await MapToDtoAsync(order);
    }

    public async Task<List<OrderResponseDto>> GetUserOrdersAsync(string userId)
    {
        var orders = await _mongoDb.Orders
            .Find(o => o.UserId == userId)
            .SortByDescending(o => o.CreatedAt)
            .ToListAsync();

        var result = new List<OrderResponseDto>();
        foreach (var order in orders)
        {
            result.Add(await MapToDtoAsync(order));
        }

        return result;
    }

    public async Task<List<OrderResponseDto>> GetAllOrdersAsync(string? status = null)
    {
        var filter = string.IsNullOrEmpty(status)
            ? Builders<Order>.Filter.Empty
            : Builders<Order>.Filter.Eq(o => o.Status, status);

        var orders = await _mongoDb.Orders
            .Find(filter)
            .SortByDescending(o => o.CreatedAt)
            .ToListAsync();

        var result = new List<OrderResponseDto>();
        foreach (var order in orders)
        {
            result.Add(await MapToDtoAsync(order));
        }

        return result;
    }

    public async Task<OrderResponseDto?> GetOrderByIdAsync(string id)
    {
        var order = await _mongoDb.Orders.Find(o => o.Id == id).FirstOrDefaultAsync();
        return order == null ? null : await MapToDtoAsync(order);
    }

    public async Task<bool> UpdateOrderStatusAsync(string id, string status)
    {
        var update = Builders<Order>.Update.Set(o => o.Status, status);
        var result = await _mongoDb.Orders.UpdateOneAsync(o => o.Id == id, update);
        return result.ModifiedCount > 0;
    }

    private async Task<OrderResponseDto> MapToDtoAsync(Order order)
    {
        var user = await _mongoDb.Users.Find(u => u.Id == order.UserId).FirstOrDefaultAsync();

        return new OrderResponseDto
        {
            Id = order.Id!,
            UserId = order.UserId,
            UserName = user?.Name ?? "Unknown",
            UserEmail = user?.Email ?? "Unknown",
            Items = order.Items.Select(i => new OrderItemDto
            {
                ProductId = i.ProductId,
                Name = i.Name,
                VariantSize = i.VariantSize,
                Qty = i.Qty,
                Price = i.Price
            }).ToList(),
            TotalAmount = order.TotalAmount,
            Status = order.Status,
            ShippingAddress = order.ShippingAddress,
            Phone = order.Phone,
            Notes = order.Notes,
            CreatedAt = order.CreatedAt,
            PaymentProof = (await _mongoDb.Payments.Find(p => p.OrderId == order.Id).FirstOrDefaultAsync())?.ProofUrl
        };
    }
}
