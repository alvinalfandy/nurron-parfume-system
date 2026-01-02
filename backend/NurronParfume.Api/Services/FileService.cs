namespace NurronParfume.Api.Services;

public class FileService
{
    private readonly string _uploadPath;
    private readonly IWebHostEnvironment _environment;

    public FileService(IWebHostEnvironment environment)
    {
        _environment = environment;
        _uploadPath = Path.Combine(_environment.WebRootPath, "uploads");
        
        // Ensure upload directories exist
        Directory.CreateDirectory(Path.Combine(_uploadPath, "products"));
        Directory.CreateDirectory(Path.Combine(_uploadPath, "payments"));
    }

    public async Task<string> SaveProductImageAsync(IFormFile file)
    {
        return await SaveFileAsync(file, "products");
    }

    public async Task<string> SavePaymentProofAsync(IFormFile file)
    {
        return await SaveFileAsync(file, "payments");
    }

    private async Task<string> SaveFileAsync(IFormFile file, string folder)
    {
        if (file == null || file.Length == 0)
            throw new ArgumentException("File is empty");

        // Generate unique filename
        var extension = Path.GetExtension(file.FileName);
        var fileName = $"{Guid.NewGuid()}{extension}";
        var folderPath = Path.Combine(_uploadPath, folder);
        var filePath = Path.Combine(folderPath, fileName);

        // Save file
        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        // Return relative URL
        return $"/uploads/{folder}/{fileName}";
    }

    public void DeleteFile(string fileUrl)
    {
        if (string.IsNullOrEmpty(fileUrl))
            return;

        try
        {
            var filePath = Path.Combine(_environment.WebRootPath, fileUrl.TrimStart('/'));
            if (File.Exists(filePath))
            {
                File.Delete(filePath);
            }
        }
        catch
        {
            // Ignore errors
        }
    }
}
