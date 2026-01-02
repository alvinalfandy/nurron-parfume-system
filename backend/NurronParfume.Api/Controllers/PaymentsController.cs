using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NurronParfume.Api.DTOs;
using NurronParfume.Api.Services;

namespace NurronParfume.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PaymentsController : ControllerBase
{
    private readonly PaymentService _paymentService;
    private readonly FileService _fileService;

    public PaymentsController(PaymentService paymentService, FileService fileService)
    {
        _paymentService = paymentService;
        _fileService = fileService;
    }

    [HttpPost("upload-proof")]
    public async Task<IActionResult> UploadProof([FromForm] UploadProofDto dto, [FromForm] IFormFile proof)
    {
        if (proof == null)
            return BadRequest(new { message = "Proof file is required" });

        var proofUrl = await _fileService.SavePaymentProofAsync(proof);
        var payment = await _paymentService.UploadProofAsync(dto.OrderId, proofUrl);

        return Ok(payment);
    }

    [HttpGet("order/{orderId}")]
    public async Task<IActionResult> GetByOrderId(string orderId)
    {
        var payment = await _paymentService.GetPaymentByOrderIdAsync(orderId);
        if (payment == null)
            return NotFound();

        return Ok(payment);
    }

    [Authorize(Roles = "Admin")]
    [HttpGet("pending")]
    public async Task<IActionResult> GetPending()
    {
        var payments = await _paymentService.GetPendingPaymentsAsync();
        return Ok(payments);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{orderId}/verify")]
    public async Task<IActionResult> Verify(string orderId, [FromBody] VerifyPaymentDto dto)
    {
        var result = await _paymentService.VerifyPaymentAsync(orderId, dto.Status);
        if (!result)
            return NotFound();

        return Ok(new { message = "Payment verification updated successfully" });
    }
}
