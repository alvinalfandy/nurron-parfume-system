using Microsoft.AspNetCore.Mvc;
using NurronParfume.Api.DTOs;
using NurronParfume.Api.Services;

namespace NurronParfume.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AuthService _authService;

    public AuthController(AuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterDto dto)
    {
        var result = await _authService.RegisterAsync(dto);
        if (result == null)
            return BadRequest(new { message = "Email already exists" });

        return Ok(result);
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginDto dto)
    {
        var result = await _authService.LoginAsync(dto);
        if (result == null)
            return Unauthorized(new { message = "Invalid email or password" });

        return Ok(result);
    }

    [HttpPost("hash-password")]
    public IActionResult HashPassword([FromBody] HashPasswordDto dto)
    {
        var hash = _authService.HashPassword(dto.Password);
        return Ok(new HashResponseDto { Hash = hash });
    }
}
