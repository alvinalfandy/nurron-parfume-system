namespace NurronParfume.Api.DTOs;

// Product Variant DTO
public class ProductVariantDto
{
    public string Size { get; set; } = string.Empty; // "10ml", "30ml", "50ml"
    public decimal CostPrice { get; set; }
    public decimal SellPrice { get; set; }
    public int Stock { get; set; }
}

// Product DTOs
public class CreateProductDto
{
    public string Name { get; set; } = string.Empty;
    public string Brand { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public List<ProductVariantDto> Variants { get; set; } = new();
    public string Description { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
}

public class UpdateProductDto
{
    public string Name { get; set; } = string.Empty;
    public string Brand { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public List<ProductVariantDto> Variants { get; set; } = new();
    public string Description { get; set; } = string.Empty;
    public bool IsActive { get; set; }
}

public class ProductResponseDto
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Brand { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public List<ProductVariantDto> Variants { get; set; } = new();
    public string Description { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
}
