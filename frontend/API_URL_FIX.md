# Quick Fix Script - Update All API URLs

This script updates all remaining hardcoded localhost:5000 URLs to use the API config.

Run this PowerShell command in the frontend directory:

```powershell
# Update all remaining files
Get-ChildItem -Path "src/components" -Filter "*.jsx" -Recurse | ForEach-Object {
    (Get-Content $_.FullName) -replace 'http://localhost:5000', 'http://localhost:5128' | Set-Content $_.FullName
}
```

Or manually update these files to import and use API_ENDPOINTS from '../../config/api':

1. ProposalList.jsx
2. LogbookForm.jsx  
3. MonthlyReportForm.jsx
4. DefenseInfo.jsx
5. FeedbackViewer.jsx
6. ProposalReview.jsx
7. LogbookApproval.jsx
8. DefenseScheduler.jsx
9. EvaluationForm.jsx
10. WorkflowStatus.jsx
11. MeetingCounter.jsx
