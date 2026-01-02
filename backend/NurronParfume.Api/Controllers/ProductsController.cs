using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NurronParfume.Api.DTOs;
using NurronParfume.Api.Services;
using System.Security.Claims;
using System.Text.Json;

namespace NurronParfume.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly ProductService _productService;
    private readonly FileService _fileService;

    public ProductsController(ProductService productService, FileService fileService)
    {
        _productService = productService;
        _fileService = fileService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] bool? isActive, [FromQuery] string? search, [FromQuery] string? brand, [FromQuery] string? category)
    {
        if (!string.IsNullOrEmpty(search) || !string.IsNullOrEmpty(brand) || !string.IsNullOrEmpty(category))
        {
            var products = await _productService.SearchProductsAsync(search, brand, category);
            return Ok(products);
        }

        var allProducts = await _productService.GetAllProductsAsync(isActive);
        return Ok(allProducts);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(string id)
    {
        var product = await _productService.GetProductByIdAsync(id);
        if (product == null)
            return NotFound();

        return Ok(product);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> Create([FromForm] string Name, [FromForm] string Brand, [FromForm] string Category, 
        [FromForm] string Variants, [FromForm] string Description, [FromForm] bool IsActive, [FromForm] IFormFile? image)
    {
        try
        {
            // DEBUG: Log raw variants JSON
            Console.WriteLine($"[DEBUG] Raw Variants JSON: {Variants}");
            
            // Parse variants JSON with case-insensitive property matching
            var options = new JsonSerializerOptions 
            { 
                PropertyNameCaseInsensitive = true 
            };
            var variantsList = JsonSerializer.Deserialize<List<ProductVariantDto>>(Variants, options);
            
            // DEBUG: Log parsed variants
            Console.WriteLine($"[DEBUG] Parsed variants count: {variantsList?.Count ?? 0}");
            if (variantsList != null)
            {
                foreach (var v in variantsList)
                {
                    Console.WriteLine($"[DEBUG] Variant: Size={v.Size}, Cost={v.CostPrice}, Sell={v.SellPrice}, Stock={v.Stock}");
                }
            }
            
            if (variantsList == null || variantsList.Count == 0)
            {
                return BadRequest(new { message = "Minimal 1 ukuran harus diisi" });
            }

            var dto = new CreateProductDto
            {
                Name = Name,
                Brand = Brand,
                Category = Category,
                Variants = variantsList,
                Description = Description,
                IsActive = IsActive
            };

            var imageUrl = "";
            if (image != null)
            {
                imageUrl = await _fileService.SaveProductImageAsync(image);
            }

            var product = await _productService.CreateProductAsync(dto, imageUrl);
            
            // DEBUG: Log created product
            Console.WriteLine($"[DEBUG] Created product with {product.Variants.Count} variants");
            
            return CreatedAtAction(nameof(GetById), new { id = product.Id }, product);
        }
        catch (JsonException ex)
        {
            Console.WriteLine($"[ERROR] JSON parsing failed: {ex.Message}");
            return BadRequest(new { message = "Format variants tidak valid" });
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[ERROR] Product creation failed: {ex.Message}");
            return BadRequest(new { message = ex.Message });
        }
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(string id, [FromForm] string Name, [FromForm] string Brand, [FromForm] string Category,
        [FromForm] string Variants, [FromForm] string Description, [FromForm] bool IsActive, [FromForm] IFormFile? image)
    {
        try
        {
            // Parse variants JSON with case-insensitive property matching
            var options = new JsonSerializerOptions 
            { 
                PropertyNameCaseInsensitive = true 
            };
            var variantsList = JsonSerializer.Deserialize<List<ProductVariantDto>>(Variants, options);
            if (variantsList == null || variantsList.Count == 0)
            {
                return BadRequest(new { message = "Minimal 1 ukuran harus diisi" });
            }

            var dto = new UpdateProductDto
            {
                Name = Name,
                Brand = Brand,
                Category = Category,
                Variants = variantsList,
                Description = Description,
                IsActive = IsActive
            };

            string? imageUrl = null;
            if (image != null)
            {
                imageUrl = await _fileService.SaveProductImageAsync(image);
            }

            var product = await _productService.UpdateProductAsync(id, dto, imageUrl);
            if (product == null)
                return NotFound();

            return Ok(product);
        }
        catch (JsonException)
        {
            return BadRequest(new { message = "Format variants tidak valid" });
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        var result = await _productService.DeleteProductAsync(id);
        if (!result)
            return NotFound();

        return NoContent();
    }
}
