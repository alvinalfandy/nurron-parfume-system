using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NurronParfume.Api.DTOs;
using NurronParfume.Api.Services;

namespace NurronParfume.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class StocksController : ControllerBase
{
    private readonly StockService _stockService;

    public StocksController(StockService stockService)
    {
        _stockService = stockService;
    }

    [HttpPost("restock")]
    public async Task<IActionResult> Restock([FromBody] RestockDto dto)
    {
        var result = await _stockService.RestockAsync(dto);
        if (!result)
            return BadRequest(new { message = "Product not found" });

        return Ok(new { message = "Stock updated successfully" });
    }

    [HttpPost("adjust")]
    public async Task<IActionResult> Adjust([FromBody] AdjustStockDto dto)
    {
        var result = await _stockService.AdjustStockAsync(dto);
        if (!result)
            return BadRequest(new { message = "Product not found" });

        return Ok(new { message = "Stock adjusted successfully" });
    }

    [HttpGet("history")]
    public async Task<IActionResult> GetHistory([FromQuery] string? productId)
    {
        var history = await _stockService.GetStockHistoryAsync(productId);
        return Ok(history);
    }

    [HttpGet("low-stock")]
    public async Task<IActionResult> GetLowStock([FromQuery] int threshold = 10)
    {
        var products = await _stockService.GetLowStockProductsAsync(threshold);
        return Ok(products);
    }
}
