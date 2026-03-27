using MyFullStackApp.API.DTOs;

namespace MyFullStackApp.API.Services
{
    public interface IAuthService
    {
        Task<LoginResponse?> LoginAsync(LoginRequest request);
        Task<LoginResponse?> RegisterAsync(RegisterRequest request);
        Task<UserInfo?> GetUserByIdAsync(int userId);
    }
}
