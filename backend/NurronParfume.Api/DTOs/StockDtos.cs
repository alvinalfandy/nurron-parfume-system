namespace NurronParfume.Api.DTOs;

// Stock DTOs
public class RestockDto
{
    public string ProductId { get; set; } = string.Empty;
    public int Qty { get; set; }
    public string Note { get; set; } = string.Empty;
}

public class AdjustStockDto
{
    public string ProductId { get; set; } = string.Empty;
    public int Qty { get; set; }
    public string Note { get; set; } = string.Empty;
}

public class StockHistoryDto
{
    public string Id { get; set; } = string.Empty;
    public string ProductId { get; set; } = string.Empty;
    public string ProductName { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public int Qty { get; set; }
    public string Note { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}
