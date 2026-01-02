using MongoDB.Driver;
using NurronParfume.Api.DTOs;
using NurronParfume.Api.Models;

namespace NurronParfume.Api.Services;

public class PaymentService
{
    private readonly MongoDbService _mongoDb;
    private readonly OrderService _orderService;

    public PaymentService(MongoDbService mongoDb, OrderService orderService)
    {
        _mongoDb = mongoDb;
        _orderService = orderService;
    }

    public async Task<PaymentResponseDto> UploadProofAsync(string orderId, string proofUrl)
    {
        // Check if payment already exists
        var existingPayment = await _mongoDb.Payments
            .Find(p => p.OrderId == orderId)
            .FirstOrDefaultAsync();

        if (existingPayment != null)
        {
            // Update existing payment
            var update = Builders<Payment>.Update
                .Set(p => p.ProofUrl, proofUrl)
                .Set(p => p.Status, "Paid");

            await _mongoDb.Payments.UpdateOneAsync(p => p.Id == existingPayment.Id, update);
            existingPayment.ProofUrl = proofUrl;
            existingPayment.Status = "Paid";
            
            // Update order status to Paid
            await UpdateOrderStatus(orderId, "Paid");
            
            return MapToDto(existingPayment);
        }

        // Create new payment
        var payment = new Payment
        {
            OrderId = orderId,
            Method = "Transfer",
            ProofUrl = proofUrl,
            Status = "Paid",
            CreatedAt = DateTime.UtcNow
        };

        await _mongoDb.Payments.InsertOneAsync(payment);
        
        // Update order status to Paid
        await UpdateOrderStatus(orderId, "Paid");
        
        return MapToDto(payment);
    }
    
    private async Task UpdateOrderStatus(string orderId, string status)
    {
        Console.WriteLine($"[PaymentService] Updating order {orderId} status to {status}");
        var update = Builders<Order>.Update.Set(o => o.Status, status);
        var result = await _mongoDb.Orders.UpdateOneAsync(o => o.Id == orderId, update);
        Console.WriteLine($"[PaymentService] Update result - Modified: {result.ModifiedCount}, Matched: {result.MatchedCount}");
    }

    public async Task<bool> VerifyPaymentAsync(string orderId, string status)
    {
        var payment = await _mongoDb.Payments
            .Find(p => p.OrderId == orderId)
            .FirstOrDefaultAsync();

        if (payment == null)
            return false;

        // Update payment status
        var update = Builders<Payment>.Update
            .Set(p => p.Status, status)
            .Set(p => p.VerifiedAt, DateTime.UtcNow);

        await _mongoDb.Payments.UpdateOneAsync(p => p.Id == payment.Id, update);

        // If verified, update order status to Paid
        if (status == "Verified")
        {
            await _orderService.UpdateOrderStatusAsync(orderId, "Paid");
        }

        return true;
    }

    public async Task<List<PaymentResponseDto>> GetPendingPaymentsAsync()
    {
        var payments = await _mongoDb.Payments
            .Find(p => p.Status == "Pending")
            .SortBy(p => p.CreatedAt)
            .ToListAsync();

        return payments.Select(MapToDto).ToList();
    }

    public async Task<PaymentResponseDto?> GetPaymentByOrderIdAsync(string orderId)
    {
        var payment = await _mongoDb.Payments
            .Find(p => p.OrderId == orderId)
            .FirstOrDefaultAsync();

        return payment == null ? null : MapToDto(payment);
    }

    private static PaymentResponseDto MapToDto(Payment payment)
    {
        return new PaymentResponseDto
        {
            Id = payment.Id!,
            OrderId = payment.OrderId,
            Method = payment.Method,
            ProofUrl = payment.ProofUrl,
            Status = payment.Status,
            VerifiedAt = payment.VerifiedAt,
            CreatedAt = payment.CreatedAt
        };
    }
}
