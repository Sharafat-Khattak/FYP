-- Add Evaluation Committee Role if it doesn't exist
IF NOT EXISTS (SELECT 1 FROM [dbo].[Roles] WHERE Name = 'Evaluation Committee')
BEGIN
    INSERT INTO [dbo].[Roles] (Name, Description)
    VALUES ('Evaluation Committee', 'Evaluation Committee role for evaluating project defenses');
    PRINT 'Evaluation Committee role added';
END

-- Add test user for Evaluation Committee if it doesn't exist
IF NOT EXISTS (SELECT 1 FROM [dbo].[Users] WHERE Email = 'evaluator@test.com')
BEGIN
    -- Use the same password hash as other test users
    DECLARE @PasswordHash NVARCHAR(MAX);
    SELECT TOP 1 @PasswordHash = PasswordHash FROM [dbo].[Users] WHERE Email = 'student@test.com';
    
    INSERT INTO [dbo].[Users] (Email, PasswordHash, FirstName, LastName, CreatedAt, IsActive)
    VALUES ('evaluator@test.com', @PasswordHash, 'Evaluator', 'Committee', GETDATE(), 1);
    PRINT 'Evaluator user added';
END

-- Link user to Evaluation Committee role
DECLARE @UserId INT = (SELECT Id FROM [dbo].[Users] WHERE Email = 'evaluator@test.com');
DECLARE @RoleId INT = (SELECT Id FROM [dbo].[Roles] WHERE Name = 'Evaluation Committee');

IF @UserId IS NOT NULL AND @RoleId IS NOT NULL
BEGIN
    IF NOT EXISTS (SELECT 1 FROM [dbo].[UserRoles] WHERE UserId = @UserId AND RoleId = @RoleId)
    BEGIN
        INSERT INTO [dbo].[UserRoles] (UserId, RoleId, AssignedAt)
        VALUES (@UserId, @RoleId, GETDATE());
        PRINT 'User linked to Evaluation Committee role';
    END
END

-- Verify the setup
SELECT 
    u.Id AS UserId,
    u.Email,
    u.FirstName + ' ' + u.LastName AS FullName,
    r.Name AS RoleName,
    ur.AssignedAt
FROM [dbo].[Users] u
INNER JOIN [dbo].[UserRoles] ur ON u.Id = ur.UserId
INNER JOIN [dbo].[Roles] r ON ur.RoleId = r.RoleId
WHERE r.Name = 'Evaluation Committee';
