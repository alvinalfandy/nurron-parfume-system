using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NurronParfume.Api.Services;
using System.Text;

namespace NurronParfume.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class ReportsController : ControllerBase
{
    private readonly ReportService _reportService;

    public ReportsController(ReportService reportService)
    {
        _reportService = reportService;
    }

    [HttpGet("dashboard")]
    public async Task<IActionResult> GetDashboard([FromQuery] DateTime? from, [FromQuery] DateTime? to)
    {
        var stats = await _reportService.GetDashboardStatsAsync(from, to);
        return Ok(stats);
    }

    [HttpGet("sales")]
    public async Task<IActionResult> GetSalesReport([FromQuery] DateTime? from, [FromQuery] DateTime? to)
    {
        var report = await _reportService.GetSalesReportAsync(from, to);
        return Ok(report);
    }

    [HttpGet("export/sales")]
    public async Task<IActionResult> ExportSales([FromQuery] DateTime? from, [FromQuery] DateTime? to)
    {
        var report = await _reportService.GetSalesReportAsync(from, to);

        // Generate CSV
        var csv = new StringBuilder();
        csv.AppendLine("Order ID,Customer Name,Total Amount,Profit,Status,Created At");

        foreach (var item in report)
        {
            csv.AppendLine($"{item.OrderId},{item.CustomerName},{item.TotalAmount},{item.Profit},{item.Status},{item.CreatedAt:yyyy-MM-dd HH:mm:ss}");
        }

        var bytes = Encoding.UTF8.GetBytes(csv.ToString());
        return File(bytes, "text/csv", $"sales-report-{DateTime.UtcNow:yyyyMMdd}.csv");
    }
}
