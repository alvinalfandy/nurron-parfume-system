namespace NurronParfume.Api.DTOs;

// Order DTOs
public class CreateOrderItemDto
{
    public string ProductId { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string VariantSize { get; set; } = string.Empty; // NEW: "10ml", "30ml", etc.
    public int Qty { get; set; }
    public decimal Price { get; set; }
}

public class CreateOrderDto
{
    public List<CreateOrderItemDto> Items { get; set; } = new();
    public string ShippingAddress { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Notes { get; set; } = string.Empty;
    public decimal ShippingCost { get; set; } = 10000; // Default Rp 10.000
}

public class OrderItemDto
{
    public string ProductId { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string VariantSize { get; set; } = string.Empty; // NEW: "10ml", "30ml", etc.
    public int Qty { get; set; }
    public decimal Price { get; set; }
}

public class OrderResponseDto
{
    public string Id { get; set; } = string.Empty;
    public string UserId { get; set; } = string.Empty;
    public string UserName { get; set; } = string.Empty;
    public string UserEmail { get; set; } = string.Empty;
    public List<OrderItemDto> Items { get; set; } = new();
    public decimal TotalAmount { get; set; }
    public string Status { get; set; } = string.Empty;
    public string ShippingAddress { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Notes { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public string? PaymentProof { get; set; } // Added field
}

public class UpdateOrderStatusDto
{
    public string Status { get; set; } = string.Empty;
}
