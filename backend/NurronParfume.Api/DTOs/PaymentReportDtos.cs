namespace NurronParfume.Api.DTOs;

// Payment DTOs
public class UploadProofDto
{
    public string OrderId { get; set; } = string.Empty;
}

public class VerifyPaymentDto
{
    public string Status { get; set; } = string.Empty; // "Verified" or "Rejected"
}

public class PaymentResponseDto
{
    public string Id { get; set; } = string.Empty;
    public string OrderId { get; set; } = string.Empty;
    public string Method { get; set; } = string.Empty;
    public string ProofUrl { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime? VerifiedAt { get; set; }
    public DateTime CreatedAt { get; set; }
}

// Report DTOs
public class DashboardStatsDto
{
    public decimal TodayRevenue { get; set; }
    public decimal MonthRevenue { get; set; }
    public decimal TotalRevenue { get; set; }
    public int TotalOrders { get; set; }
    public decimal TotalProfit { get; set; }
    public List<TopProductDto> TopProducts { get; set; } = new();
    public List<DailySalesDto> DailySales { get; set; } = new();
}

public class TopProductDto
{
    public string ProductName { get; set; } = string.Empty;
    public int TotalSold { get; set; }
    public decimal Revenue { get; set; }
}

public class DailySalesDto
{
    public string Date { get; set; } = string.Empty;
    public decimal Revenue { get; set; }
    public int Orders { get; set; }
}

public class SalesReportDto
{
    public string OrderId { get; set; } = string.Empty;
    public string CustomerName { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
    public decimal Profit { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}
